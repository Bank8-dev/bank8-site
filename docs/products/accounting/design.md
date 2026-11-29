---
title: "Bank8:Accounting - Architecture (DDD)"
sidebar_label: "Architecture (DDD)"
mdx:
  format: md
custom_edit_url: https://github.com/Bank8-dev/bank8-accounting/edit/main/DESIGN.md
---
# Bank8:Accounting - Detailed Design Document

## 1. Scope & Context

Bank8:Accounting owns: the `accounting` schema (schema-per-service -
domain tables + `accounting.outbox` / `accounting.audit_journal`
producer tables), the chart of accounts, the product→GL activity
mapping, the journal projection, the trial balance and financial
statements, the period-close lifecycle, the FX rate catalogue, the
revaluation engine, and the `bank8:accounting:*` event family.

It does NOT own: money movement, balances, or posting atomicity
(Bank8:Ledger), payment orchestration (Bank8:Payments), regulatory
filing (Bank8:Reporting), prudential measurement (Bank8:Risk), AML
detection (Bank8:Compliance), tenant-authored hooks (Sentin8:Func),
document bytes (Sentin8:Storage), schedule timing (Sentin8:Cron), or
metric aggregation (Sentin8:Stat).

```mermaid
graph TD
    subgraph platform["Sentin8 platform"]
        AUTH["Sentin8:Auth"]
        BUS["Sentin8:Bus"]
        CRON["Sentin8:Cron"]
        STAT["Sentin8:Stat"]
    end
    subgraph vertical["bank8 vertical"]
        ACC["Bank8:Accounting<br/>(API + embedded projection worker)"]
        LEDGER["Bank8:Ledger"]
        CMP["Bank8:Compliance"]
        RPT["Bank8:Reporting"]
        PG[("bank8 database")]
    end
    LEDGER -->|"posting:created + public journal read"| ACC
    ACC -->|"revaluation postings (public API)"| LEDGER
    ACC -->|"gl:imbalance"| BUS
    BUS -->|"alert"| CMP
    ACC -->|"statements / periods (public API)"| RPT
    CRON -->|"period close + revaluation trigger"| ACC
    ACC -->|"telemetry"| STAT
    ACC <-->|"schema accounting"| PG
```

## 2. Runtime Architecture

Boot is shell-owned (`sentin8::shell`): pool, policy engine, outbox
relay, audit-journal pusher, PQ-TLS. `build_state` adds this service's
wiring and spawns the **embedded projection worker**.

```mermaid
graph TD
    subgraph shell["sentin8-shell boot"]
        POOL["capped PgPool"]
        ENG["Shield engine boot_full"]
        RELAY["outbox relay"]
        JP["journal pusher"]
    end
    subgraph state["build_state"]
        CFG["AccountingConfig + m2m source"]
        LED["LedgerClient (bank8::ledger)"]
        AS["AppState"]
    end
    subgraph tasks["service-spawned tasks"]
        PW["projection worker<br/>SSE consume posting:created"]
    end
    POOL --> AS
    LED --> AS
    AS --> PW
```

**Access-decision order** (principles §4.7 - membus → bus → API):
(1) MemBus state refresh first, so the admin dashboards update
surgically (fail-soft); (2) durable `bank8:accounting:*` events through
the local outbox → relay → Bus; (3) owner HTTP APIs for synchronous
aggregates (trial balance, statements) and for the ledger's public
posting API when revaluing.

**Projection is the load-bearing path.** Accounting is a *derived*
service: it consumes committed ledger postings and produces journal
entries. It holds no lock on the money path and is never consulted
during a posting's commit.

```mermaid
sequenceDiagram
    participant L as Bank8:Ledger
    participant B as Sentin8:Bus
    participant W as accounting projection worker
    participant A as accounting schema
    L->>L: commit posting batch (balances+journal+audit+outbox atomically)
    L->>B: bank8:ledger:posting:created
    B-->>W: SSE deliver (env + posting_id + idempotency key)
    W->>W: resolve mapping for (product_type, instruction_type)
    alt mapping resolves
        W->>A: UPSERT journal_entry + journal_lines (idempotent per posting_id)
        W->>A: apply deltas to gl_account_balances (period bucket)
        W->>B: accounting:journalentry:posted (accounting.outbox)
    else mapping missing or ambiguous
        W->>A: park entry as unmapped (no guess, no partial book)
        W->>B: accounting:gl:imbalance (accounting.outbox)
    end
```

The worker is **idempotent per ledger posting id** and **never
fabricates a side**. An unresolvable mapping parks the entry and emits
`gl:imbalance` - the service prefers a visible gap over a plausible
wrong number.

## 3. Data Model

```mermaid
erDiagram
    GL_ACCOUNT ||--o{ GL_ACCOUNT : "parent of"
    GL_ACCOUNT ||--o{ MAPPING_RULE : "debited by"
    GL_ACCOUNT ||--o{ MAPPING_RULE : "credited by"
    GL_ACCOUNT ||--o{ JOURNAL_LINE : "appears in"
    GL_ACCOUNT ||--o{ GL_ACCOUNT_BALANCE : "balances per period"
    GL_PERIOD ||--o{ GL_ACCOUNT_BALANCE : "buckets"
    GL_PERIOD ||--o{ CLOSE_RUN : "closed by"
    JOURNAL_ENTRY ||--|{ JOURNAL_LINE : "contains"
    FX_RATE }o--|| CURRENCY_PAIR : "quotes"
    REVALUATION_RUN ||--o{ JOURNAL_ENTRY : "produces"

    GL_ACCOUNT {
        uuid id PK
        uuid env_id
        text code
        text name
        text account_type
        text normal_balance
        uuid parent_id FK
        boolean active
    }
    MAPPING_RULE {
        uuid id PK
        uuid env_id
        text product_type
        text instruction_type
        uuid debit_gl_account_id FK
        uuid credit_gl_account_id FK
        int priority
    }
    JOURNAL_ENTRY {
        uuid id PK
        uuid env_id
        uuid ledger_posting_id
        date value_date
        date booking_date
        text source
        text status
    }
    JOURNAL_LINE {
        uuid id PK
        uuid entry_id FK
        uuid gl_account_id FK
        numeric debit
        numeric credit
        text denomination
    }
    GL_PERIOD {
        uuid id PK
        uuid env_id
        date period_start
        date period_end
        text status
    }
    FX_RATE {
        uuid id PK
        uuid env_id
        text base_currency
        text quote_currency
        numeric rate
        date effective_from
    }
```

| Table | Purpose | RLS tier |
|---|---|---|
| `gl_accounts` | Chart of accounts: code, name, type, normal balance, parent, active | env |
| `gl_account_balances` | Per (period, gl account, currency) debit/credit totals - the trial-balance hot read | env |
| `mapping_rules` | `(product_type, instruction_type) → (debit GL, credit GL)` with priority for specificity | env |
| `journal_entries` | One row per projected ledger posting; `ledger_posting_id` unique per env (the idempotency key) | env |
| `journal_lines` | Balanced debit/credit lines per entry | env |
| `gl_periods` | Accounting periods with status (`open`, `closed`) | env |
| `close_runs` | Period-close executions, idempotent per period | env |
| `fx_rates` | Effective-dated, append-only rate catalogue per pair | env |
| `revaluation_runs` | Period-end revaluation executions, idempotent per (period, account, currency) | env |
| `accounting.outbox` / `accounting.audit_journal` | Producer tables (relay/pusher) | FORCE |

**Money precision:** every amount column is `NUMERIC(28,10)` - the same
scale the ledger uses for transactions. Rounding is applied once, at
statement presentation, never at projection.

## 4. API Surface

| Audience | Routes | Auth gate | Events emitted |
|---|---|---|---|
| Chart of accounts | `GET/POST /v1/gl-accounts`, `GET/PUT /v1/gl-accounts/{id}`, `POST /v1/gl-accounts/{id}/deactivate` | `bank8:accounting:gl:read` / `:write` | `glaccount:created`, `glaccount:updated` |
| Mapping | `GET/POST /v1/mapping-rules`, `GET/PUT/DELETE /v1/mapping-rules/{id}`, `GET /v1/mapping-rules/resolve` | `bank8:accounting:mapping:read` / `:write` | `mappingrule:upserted` |
| Journal | `GET /v1/journal-entries`, `GET /v1/journal-entries/{id}`, `GET /v1/journal-entries/unmapped` | `bank8:accounting:journal:read` | - |
| Statements | `GET /v1/trial-balance`, `GET /v1/statements/profit-loss`, `GET /v1/statements/balance-sheet` | `bank8:accounting:statements:read` | - |
| Periods | `GET /v1/periods`, `POST /v1/periods`, `POST /v1/periods/{id}/close`, `POST /v1/periods/{id}/reopen` | `bank8:accounting:periods:read` / `:write` | `period:closed`, `period:reopened` |
| FX | `GET/POST /v1/fx-rates`, `GET /v1/fx-rates/{base}/{quote}` | `bank8:accounting:fx:read` / `:write` | `fx:rate:upserted` |
| Revaluation | `POST /v1/revaluation/run`, `GET /v1/revaluation/runs` | `bank8:accounting:revaluation:read` / `:write` | `revaluation:completed` |
| Internal | `POST /v1/internal/schedules/run` (Cron proxy-back: period reminders, revaluation) | Shield + M2M | - |
| Admin/SDUI | `GET /v1/admin/ui/{page}`, `GET /v1/admin/overview` | `bank8:accounting:admin` | - |

**Trial balance contract:**

```
GET /v1/trial-balance?period=2026-11
200 {
  "period": "2026-11",
  "balanced": true,
  "lines": [ { "gl_account_id", "code", "name", "type",
               "opening_debit", "opening_credit",
               "period_debit", "period_credit",
               "closing_debit", "closing_credit" } ],
  "totals": { "debit": "…", "credit": "…" }
}
409 when totals disagree (body carries the delta and the offending entries)
```

A `409` is the designed response for a broken book - the service fails
closed rather than returning an unbalanced statement.

**Statement derivation:**

| Statement | Derivation |
|---|---|
| Profit & loss (period) | Sum of period activity on `income` and `expense` accounts, normal balance applied |
| Balance sheet (as of) | Closing debit/credit on `asset`, `liability`, `equity` + accumulated result to date |
| Retained earnings | Rolled at `period:closed` from the period's net result |

**Admin/SDUI pages:** `coa`, `mapping`, `journal`, `trial-balance`,
`statements`, `periods`, `fx`, `revaluation`, `overview`.

## 5. Cross-Cutting Concerns

- **Auth**: platform token pipeline; Shield is the only gate. `scope`
  is a pre-filter, never the decision.
- **Tenant + RLS**: `set_tenant_context` awaited on the same
  connection/transaction as the data query; explicit `WHERE env_id = $N`
  on every statement. Every table `ENABLE` + `FORCE ROW LEVEL SECURITY`;
  the service role is `NOBYPASSRLS`.
- **Identity**: the projection worker's certificate-presenting Bus
  client is the single outbound identity (CERTFREE-4V). A failed
  certificate mint fails the consume closed - no static-token fallback.
- **Reads from the ledger**: only through the public API
  (`GET /v1/journal-events`, `GET /v1/postings/{id}/instructions`,
  `GET /v1/products`). Never a cross-schema grant; a cross-schema grant
  is a defect.
- **Event emission**: MemBus refresh (fail-soft) → durable outbox row in
  the same transaction as the domain write → relay → Bus.
- **Idempotency**: journal projection keyed on `ledger_posting_id`;
  revaluation keyed on `(period, account, currency)`; close keyed on
  `period`. All use partial unique indexes, so re-delivery collides on
  insert rather than relying on a read-then-write check.
- **Audit**: `accounting.audit_journal` in the same transaction, plus
  Sys audit push.
- **TLS**: PQ-TLS via `sentin8-tls`.

## 6. Failure Modes & Recovery

```mermaid
flowchart TD
    A[posting:created] --> B{entry exists for posting_id?}
    B -->|yes| C[skip - idempotent]
    B -->|no| D{mapping resolves?}
    D -->|no| E[park as unmapped + emit gl:imbalance]
    D -->|yes| F{entry balances?}
    F -->|no| G[reject entry + emit gl:imbalance]
    F -->|yes| H[write entry + lines + balance deltas]
    H --> I[outbox journalentry:posted]
    J[worker crash] --> K[replay from Valkey stream; posting_id dedupe absorbs it]
    L[ledger unreachable] --> M[projection stalls; GL lags, money path unaffected]
    M --> N[backfill via GET /v1/journal-events on resume]
```

| Failure | Behaviour |
|---|---|
| Ledger API unavailable | Projection stalls and reports lag; **the money path is unaffected**. Backfill on resume from the journal read API. |
| Mapping missing | Entry parked as unmapped, `gl:imbalance` emitted. No partial book. |
| Mapping ambiguous (two rules match) | Highest `priority` wins; equal priority is rejected at write time, so the ambiguity cannot exist at projection time. |
| Posting replay | Absorbed by the `ledger_posting_id` unique index. |
| Close re-run | Absorbed by the `(period)` unique index on `close_runs`. |
| `gl:imbalance` | Consumed by Bank8:Compliance as an alert; the trial balance refuses to serve. |

## 7. Concurrency & Performance Model

Pool capped (3–5). The hot path is the projection UPSERT: one journal
entry, N lines, and N balance-delta updates per posting - all in one
transaction, bounded by the posting's instruction count. Reads are
aggregate queries over `gl_account_balances`, which is pre-bucketed by
period so the trial balance is a range scan, not a join fan-out.

Projection is single-writer per environment (consumer group), so no
contention on the same entry; concurrent environments proceed in
parallel. Statement reads are lock-free.

## 8. Invariants

1. **Balanced per entry.** Every `journal_entries` row's lines satisfy
   `SUM(debit) == SUM(credit)`. Enforced by a post-insert check inside
   the same transaction; a violation rolls back and emits
   `gl:imbalance`.
2. **Exactly once per posting.** `UNIQUE (env_id, ledger_posting_id)` on
   `journal_entries`.
3. **Closed periods are immutable.** No entry may reference a
   `gl_periods.status = 'closed'` period; the projection routes a late
   posting to the next open period and records the remap.
4. **Rates are append-only.** No UPDATE or DELETE on `fx_rates` -
   corrections are new effective-dated rows.
5. **No cross-service table access.** Accounting reads ledger data only
   through the ledger's public API; it holds no grant on `ledger.*`.
6. **No guessed sides.** An unresolved mapping parks the entry; the
   service never invents a GL account to keep the flow moving.
7. **Inactive accounts cannot receive new lines.** Deactivating an
   account with posted history is rejected; a mapping to an inactive
   account fails at product activation.

## 9. Testing Strategy

- **Contracts crate** - shared GL/mapping/statement shapes consumed by
  the SDK facade and by tests.
- **Policy suite** (`tests/policy.rs`) - the seeded scope-mirror text
  with the handler-action parity matrix.
- **DB invariants** (`tests/db_invariants.rs`, against a live bank8 DB):
  FORCE-RLS rejection for another tenant; `ledger_posting_id`
  uniqueness absorbs a duplicate event; an unbalanced entry is
  rejected and emits `gl:imbalance`; close re-run rolls retained
  earnings once; `fx_rates` rejects UPDATE; a mapping to an inactive
  account fails validation; no `accounting` view references
  `ledger.*`.
- **Projection fixtures** - a recorded ledger posting set projected to
  a known journal, with trial balance, P&L, and balance sheet asserted
  against hand-calculated totals.
- **OpenAPI drift** (`tests/openapi_drift.rs`) - router ↔ spec sweep.
- **E2E** - UI-only through the BFF, alongside the existing lifecycle
  spec; no live-regulator interaction.

## 10. Open Questions

- Multi-entity segmentation: entity as a COA segment vs. an environment
  dimension. Deferred - the current model assumes one book per
  environment.
- Whether statutory XBRL taxonomies are produced here or remain
  exclusively with Bank8:Reporting. Current position: Reporting owns
  filing formats; Accounting owns the book.
- Revaluation policy for accounts denominated in a currency with no
  catalogue rate - currently a hard failure (fail closed) rather than a
  carry-forward guess.

---

**Architecture & Design:** bank8:accounting and its underlying concepts were designed by [Hamid Jahanzad](https://www.linkedin.com/in/hamidjahanzad/).

