---
title: "Bank8:Branch - Architecture (DDD)"
sidebar_label: "Architecture (DDD)"
mdx:
  format: md
custom_edit_url: https://github.com/Bank8-dev/bank8-branch/edit/main/DESIGN.md
---
# Bank8:Branch - Detailed Design Document

## 1. Scope & Context

Bank8:Branch owns: the `branch` schema (schema-per-service - domain
tables + `branch.outbox` / `branch.audit_journal` producer tables), the
office hierarchy, staff records, tellers, cashier sessions, cash
allocation and settlement, denomination counts, the shift summary, the
vault position, cash in transit, and the `bank8:branch:*` event family.

It does NOT own: money movement or balances (Bank8:Ledger), the book of
account (Bank8:Accounting), customer records (Bank8:Ledger), the teller
UI (apps/eteller), staff credentials or sign-in (Sentin8:Auth), or
delegation journeys (Sentin8:BFF / Sentin8:Auth).

```mermaid
graph TD
    subgraph platform["Sentin8 platform"]
        AUTH["Sentin8:Auth"]
        BUS["Sentin8:Bus"]
        BFF["Sentin8:BFF"]
        STAT["Sentin8:Stat"]
    end
    subgraph vertical["bank8 vertical"]
        BRN["Bank8:Branch"]
        LEDGER["Bank8:Ledger"]
        ACC["Bank8:Accounting"]
        PG[("bank8 database")]
    end
    ET["apps/eteller"] --> BFF --> BRN
    BRN <-->|"verify tokens"| AUTH
    BRN -->|"cash movements (public posting API)"| LEDGER
    LEDGER -->|"internal account reads (public API)"| BRN
    BRN -->|"branch events"| BUS
    BUS -->|"cash postings"| ACC
    BRN -->|"telemetry"| STAT
    BRN <-->|"schema branch"| PG
```

## 2. Runtime Architecture

Boot is shell-owned; this service spawns no embedded worker. It is a
synchronous, request-driven service: the terminal drives sessions,
counts, and movements, and each movement is one ledger posting.

```mermaid
graph TD
    subgraph shell["sentin8-shell boot"]
        POOL["capped PgPool"]
        ENG["Shield engine boot_full"]
        RELAY["outbox relay"]
        JP["journal pusher"]
    end
    subgraph state["build_state"]
        CFG["BranchConfig + m2m source"]
        LED["LedgerClient (bank8::ledger)"]
        AS["AppState"]
    end
    POOL --> AS
    LED --> AS
```

**Cash is a ledger position.** The service holds no cash balance. Every
allocation, settlement, or counter cash movement builds a posting batch
and submits it to `POST /v1/postings` against the seeded internal
accounts (`cash_deposit`, `cheque_clearing`, `clearing`, `suspense`,
`liquidity`).

### 2.1 Posting mapping (normative)

The ledger classifies an instruction by its **type**
(`debits_source()` in `bank8-ledger/src/handlers/postings.rs`) and
applies `debit -= amount`, `credit += amount`. Cash movements are all
debit-direction:

| Business event | Batch legs |
|---|---|
| Vault → teller float | `WITHDRAWAL`: vault account → teller drawer account |
| Teller → vault settlement | `WITHDRAWAL`: teller drawer → vault account |
| Teller → teller transfer | `WITHDRAWAL`: source drawer → destination drawer |
| Counter cash deposit | `WITHDRAWAL`: teller drawer → customer account |
| Counter cash withdrawal | `WITHDRAWAL`: customer account → teller drawer |
| Cash in transit out | `WITHDRAWAL`: source → *suspense* account |
| Cash in transit receipt | `WITHDRAWAL`: *suspense* → destination |

```mermaid
sequenceDiagram
    participant T as teller terminal
    participant B as Bank8:Branch
    participant L as Bank8:Ledger
    participant X as Sentin8:Bus
    T->>B: POST /v1/cashiers/{id}/close {counted: [...]}
    B->>B: load movements in session
    B->>B: expected = sum(recorded deltas), variance = counted - expected
    alt variance != 0
        B->>X: branch:cash:variance (outbox)
    end
    B->>B: persist closed summary (immutable)
    B-->>T: shift summary (server-generated)
```

The shift summary is computed from `cash_transactions` recorded during
the session - never from a client-supplied total. A client count is
input to the variance, not to the expected figure.

## 3. Data Model

```mermaid
erDiagram
    OFFICE ||--o{ OFFICE : "parent of"
    OFFICE ||--o{ STAFF : "employs"
    OFFICE ||--o{ TELLER : "hosts"
    OFFICE ||--|| VAULT : "holds"
    TELLER ||--o{ CASHIER_SESSION : "opens"
    CASHIER_SESSION ||--o{ CASH_TRANSACTION : "records"
    CASHIER_SESSION ||--o{ DENOMINATION_COUNT : "counts at close"
    CASH_TRANSACTION }o--|| LEDGER_POSTING : "posts as"
    VAULT ||--o{ VAULT_TRANSFER : "moves"

    OFFICE {
        uuid id PK
        uuid env_id
        text code
        text name
        text hierarchy
        uuid parent_id FK
        boolean active
    }
    TELLER {
        uuid id PK
        uuid env_id
        uuid office_id FK
        text name
        numeric txn_limit
        numeric shift_limit
        text status
    }
    CASHIER_SESSION {
        uuid id PK
        uuid env_id
        uuid teller_id FK
        text status
        timestamp opened_at
        timestamp closed_at
        numeric expected_cash
        numeric counted_cash
        numeric variance
    }
```

| Table | Purpose | RLS tier |
|---|---|---|
| `offices` | Hierarchy: code, name, dot-path `hierarchy`, parent, active | env |
| `staff` | Staff bound to an office (business record; no credentials) | env |
| `tellers` | Cash-handling positions with per-transaction and per-shift limits | env |
| `cashier_sessions` | Open/close with expected, counted, and variance | env |
| `cash_transactions` | Every movement with its `ledger_posting_id` and denomination breakdown | env |
| `denominations` | The currency's note/coin catalogue per environment | env |
| `denomination_counts` | Per-session physical counts by denomination | env |
| `vaults` | The branch's vault position object | env |
| `vault_transfers` | Vault↔vault and vault↔logistics movements | env |
| `cash_in_transit` | In-flight movements with source, destination, and receipt | env |
| `branch.outbox` / `branch.audit_journal` | Producer tables | FORCE |

**Hierarchy querying.** `offices.hierarchy` stores the dot-path
(e.g. `.0001.0007.`). A subtree is a prefix scan, so "all offices under
this branch" is an indexed range query rather than a recursive walk.

**Money precision:** all amounts `NUMERIC(28,10)`; counted denominations
are integers times the denomination value.

## 4. API Surface

| Audience | Routes | Auth gate | Events emitted |
|---|---|---|---|
| Offices | `GET/POST /v1/offices`, `GET/PUT /v1/offices/{id}`, `POST …/{id}/deactivate` | `bank8:branch:offices:read` / `:write` | `office:created`, `office:updated` |
| Staff | `GET/POST /v1/staff`, `GET/PUT /v1/staff/{id}` | `bank8:branch:staff:read` / `:write` | `staff:created`, `staff:updated` |
| Tellers | `GET/POST /v1/tellers`, `GET/PUT /v1/tellers/{id}` | `bank8:branch:tellers:read` / `:write` | `teller:created`, `teller:updated` |
| Sessions | `POST /v1/cashiers/{id}/open`, `POST /v1/cashiers/{id}/close`, `GET /v1/cashiers/{id}/shift-summary`, `GET /v1/cashiers` | `bank8:branch:cashiers:read` / `:write` | `cashier:opened`, `cashier:closed`, `cash:variance` |
| Cash | `POST /v1/cash-transactions`, `GET /v1/cash-transactions`, `POST /v1/cashiers/{id}/allocate`, `POST /v1/cashiers/{id}/settle` | `bank8:branch:cash:read` / `:write` | `cash:allocated`, `cash:settled` |
| Vault | `GET /v1/vault/position`, `POST /v1/vault/transfers`, `POST /v1/vault/transfers/{id}/receive` | `bank8:branch:vault:read` / `:write` | `vault:transferred` |
| Denominations | `GET/POST /v1/denominations` | `bank8:branch:offices:read` / `:write` | - |
| Admin/SDUI | `GET /v1/admin/ui/{page}`, `GET /v1/admin/overview` | `bank8:branch:admin` | - |

**Shift summary contract** (server-generated, immutable after close):

```
GET /v1/cashiers/{id}/shift-summary

200 { "session_id": "...", "teller_id": "...", "office_id": "...",
      "opened_at": "...", "closed_at": "...",
      "movements": [ { "kind": "cash_deposit", "amount": "…",
                       "denomination": "CAD",
                       "ledger_posting_id": "…" } ],
      "expected_cash": "…", "counted_cash": "…",
      "variance": "0.00", "variance_explained": false }
```

`variance` is always present: a zero is an explicit assertion that the
drawer balanced. `variance_explained` flips only when an audited
adjustment referencing the session is recorded.

**Admin/SDUI pages:** `overview`, `offices`, `staff`, `tellers`,
`sessions`, `vault`, `denominations`.

## 5. Cross-Cutting Concerns

- **Auth**: platform token pipeline; Shield is the only gate. Staff
  identity is the platform's; Branch holds only the business record.
- **Tenant + RLS**: `set_tenant_context` on the same connection as the
  query; explicit `WHERE env_id = $N`; every table `ENABLE` + `FORCE ROW
  LEVEL SECURITY`.
- **Ledger interaction**: posting via `POST /v1/postings`; internal
  account reads via the public account API (staff-realm, internal-account
  scoped). No grant on `ledger.*`.
- **Idempotency**: every cash movement carries
  `branch:{session}:{kind}:{sequence}` as its ledger idempotency key, so
  a retried terminal submission cannot double-move cash. Session open and
  close are unique per teller while open, and close is unique per
  session.
- **Event emission**: outbox row in the same transaction as the domain
  write → relay → Bus. A variance emits on close only.
- **Audit**: `branch.audit_journal` in the same transaction plus Sys
  audit push. Session close, adjustment, transfer receipt, and limit
  changes all record an actor.
- **TLS**: PQ-TLS via `sentin8-tls`.

## 6. Failure Modes & Recovery

```mermaid
flowchart TD
    A[cash movement] --> B{session open at source?}
    B -->|no| C[409 - open a session first]
    B -->|yes| D{within limit and available cash?}
    D -->|no| E[422 - refused, no partial state]
    D -->|yes| F[post to ledger]
    F -->|rejected| G[surface error; no local record]
    F -->|accepted| H[record cash_transaction + posting id]
    H --> I[outbox cash event]
    J[terminal crash mid-shift] --> K[reload: expected recomputed from recorded movements]
```

| Failure | Behaviour |
|---|---|
| Movement without an open session | `409` with an explicit reason; nothing written. |
| Limit exceeded | `422`; the movement is refused before any posting. |
| Ledger rejects | Branch surfaces the ledger's reason verbatim; no local cash record is created. |
| Local commit fails after ledger accept | Compensating reversal posting plus alert, mirroring the lending pattern. |
| Terminal crash mid-shift | Expected cash is recomputed from recorded movements on reload - the client's cached total is never authoritative. |
| Double-submitted movement | Absorbed by the deterministic ledger idempotency key. |
| Cash in transit never received | Visible as open in-transit with age; never silently landed. |

## 7. Concurrency & Performance Model

Pool capped (3–5). The hot path is a single cash movement: one ledger
posting plus one local row. Session rows are row-locked on write so two
terminals cannot close the same shift concurrently; the ledger's
balance-row serialization handles the money side.

Shift summary is computed from indexed reads scoped by `session_id`;
the vault position is derived from movements, not maintained as a
mutable counter.

## 8. Invariants

1. **No session, no cash.** A movement requires an open session at both
   source and destination where applicable.
2. **Every movement is a posting.** `cash_transactions.ledger_posting_id`
   is mandatory.
3. **Limits are enforced pre-posting,** not reported afterwards.
4. **Closed summaries are immutable.** Corrections are new audited
   adjustment records referencing the session.
5. **Variance is always recorded,** including zero.
6. **In-transit lands only on receipt.**
7. **Offices with open work cannot be deactivated.**
8. **No cross-service table access.**

## 9. Testing Strategy

- **Policy suite** (`tests/policy.rs`) - seeded scope-mirror text with
  the handler-action parity matrix.
- **DB invariants** (`tests/db_invariants.rs`, live bank8 DB): FORCE-RLS
  rejection; a single open session per teller; movement without a session
  rejected; closed summary immutability (UPDATE rejected); variance
  persisted including zero; in-transit cannot be marked received twice;
  `offices.hierarchy` prefix query returns the correct subtree; no
  `branch` view references `ledger.*`.
- **Shift arithmetic tests** - expected cash equals the sum of recorded
  movements across deposit, withdrawal, allocation, and settlement mixes;
  variance computed from a counted breakdown.
- **OpenAPI drift** (`tests/openapi_drift.rs`).
- **E2E** - UI-only through the BFF, driven by eTeller: open shift,
  deposit, withdraw, close with a count, assert the summary and variance.

## 10. Open Questions

- Whether the vault is modelled as a teller with special limits or as a
  distinct object. Current design: distinct, so drawer and vault
  reconcile independently.
- Multi-currency drawers: a drawer per denomination vs. one drawer with a
  cross-denomination count.
- Whether cash-in-transit includes external logistics providers or stays
  internal to the branch network.

---

**Architecture & Design:** bank8:branch and its underlying concepts were designed by [Hamid Jahanzad](https://www.linkedin.com/in/hamidjahanzad/).

