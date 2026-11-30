---
sidebar_position: 1
---

# The bank8 apps

Three Flutter experiences - customer, staff, and
admin - every one thin by design: all backend access rides the
Sentin8:BFF proxy, and no token ever reaches a client bundle.
(The recipient app - the former eFintech - moved to the OpenFin8
vertical as [eOpenCA](https://openfin8.dev/docs/apps/openfin8-eopenca/).)

| App | Who it serves |
|---|---|
| [eBank](/docs/apps/ebank) | retail & business customers (web + Android) |
| [eTeller](/docs/apps/eteller) | branch staff - teller operations, lending, cash control |
| [Bank8 Admin](/docs/apps/admin) | staff administration (SDUI in Dash) |

## eBank - customer banking

Account opening, balances and transactions, internal transfers,
external payment history, statements, notifications - plus lending
(loan products, my loans) and the customer side of FDX consent review
and revocation. Also carries a small staff admin surface (instance
overview, ledger product activation, FDX provider administration).

- Bootstrap is fail-closed: unknown host or missing runtime context
  renders the error scaffold, never a guessed config.
- Every backend read is a `DataState<T>` hook over a typed BFF client.
- Customer provisioning is idempotent (`ensureLedgerCustomer` -
  replays tolerated as 409).
- Transfer command shape: one `POST /v1/postings` with
  `idempotency_key` - retries safe by construction.
- Android target ships from the same code with a separate app
  instance (`bank8-ebank-mobile`): own hostname, OAuth client and
  scope whitelist, so mobile and web sessions cannot be swapped.

## eTeller - the staff terminal

Teller operations: customer search and onboarding, account servicing,
cash and cheque deposits, withdrawals, transfers - behind the same
Shield authorization as every app; a teller's live role resolution
decides access, not an embedded claim.

It is also the staff-side surface for the three capability services:

| Nav | Backs onto |
|---|---|
| Lending | `bank8-lending` - loans, schedules, disburse, repay |
| Collections | `bank8-lending` - the arrears queue |
| Branch Shift | `bank8-branch` - cashier open, shift summary, close |
| Decisions / Tasks | `bank8-payments` manual decisions and approval tasks |

## Bank8 Admin - staff dashboard

Instance overview, product activation, and per-service administration
rendered as SDUI definitions in Sentin8:Dash with zero compile-time
coupling to the platform's admin host. The admin console reaches every
service through its BFF proxy, so a new service's `GET /v1/admin/ui/{page}`
becomes a screen without an app release.

## Deep dive

Each app's reference section carries its full docs trio: [eBank](/docs/reference/ebank/),
[eTeller](/docs/reference/eteller/),
[Admin](/docs/reference/admin/).