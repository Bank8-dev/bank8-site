---
sidebar_position: 1
title: "eTeller - Product guide"
sidebar_label: "Product guide"
mdx:
  format: md
custom_edit_url: https://github.com/Bank8-dev/bank8-eteller/edit/main/PRODUCT.md
---
# eTeller - staff terminal

The branch staff experience: customer search, account servicing,
posting operations - behind the same live Shield authorization as every
app. A teller's access is decided per request against roles resolved
live from the identity plane; a demotion takes effect on the next
request, not at token expiry.

## What it demonstrates

- **Role-based teller operations** - the terminal's capabilities expand
  and contract with the signed-in staff member's live role set.
- **Same BFF discipline** - no direct service clients, tokens
  server-side, CSRF on every mutation.
- **Audited actions** - every posting override and servicing action
  lands in the platform's audit journal before the response returns.

## Full documentation

The complete detail lives in this product's sub-pages:

