# Bank8:Site - bank8.dev
[![License: Apache 2.0](https://img.shields.io/badge/License-Apache_2.0-blue.svg)](../LICENSE)
[![Docs](https://img.shields.io/badge/docs/read-3aa757.svg)](https://bank8.dev/docs/services/site)
[![Website](https://img.shields.io/badge/website-bank8.dev-1a73e8.svg)](https://bank8.dev/docs/products/bank8-site)

> The Bank8 public website at [bank8.dev](https://bank8.dev): every
> product, app, and SDK of the finance vertical, with its banking
> invariants and inherited security posture front and center. Built on
> `@sentin8/site-engine` (Docusaurus v3). Program design of record:
> `design/sentin8-websites-design.md` (WEB §4.5).

## 1. Summary

bank8.dev is the finance vertical's product site: a landing page
detailing all eight services (ledger, payments, accounting, lending,
branch, reporting, risk, compliance) composed with the OpenFin8 vertical
for open banking, three apps (ebank, eteller, admin; the recipient app
eOpenCA lives on openfin8.dev), and the bank8 SDK; per-product pages with
use cases in detail and API surface tables; the vertical's security
invariants; developer lifecycle; samples; and a **Reference** section
harvested at build time from each unit repo's own docs trio - the
repositories stay the source of truth.

## 2. Motivation

Bank8's eight services carry nearly 600 endpoints of maintainer-grade docs, but
nothing explains to a bank's evaluation team *what the vertical does for
them*: the double-entry guarantees, consent-checked open banking, the
detection/filing separation, lending and branch cash control, and the
cross-vertical story (hotel8 and bill8 both delegate payments here). This
site is that layer - with architecture deep-dives harvested so marketing
can never drift from the code.

## 3. Architecture

```mermaid
graph TD
    SJ["site.json (8 services · 3 apps · 1 SDK)"]
    ENGINE["@sentin8/site-engine (pinned)"]
    DOCS["docs/** (hand-authored)"]
    REF["docs/reference/** (harvested, gitignored)"]
    BUILD["docusaurus build"]
    PAGES["GitHub Pages (bank8.dev)"]
    SJ --> BUILD
    ENGINE --> BUILD
    DOCS --> BUILD
    REPOS["Bank8-dev repos (public)"] -- "harvest.mjs" --> REF
    REF --> BUILD
    BUILD --> PAGES
```

## 4. Content map

| Route | Content |
|---|---|
| `/` | Hero · product cards (8) · apps (3) · SDK · invariants strip · platform & cross-vertical showcase |
| `/docs/` | Vertical overview (architecture diagram, product table) |
| `/docs/products/{unit}` | Per product: use cases in detail · API table · invariants |
| `/docs/apps/{app}` | Per app: purpose, what it demonstrates |
| `/docs/sdk/` | The bank8 facade: import paths, conventions |
| `/docs/security/` | Vertical invariants + inherited platform pillars |
| `/docs/developers/` | Single-repo story, lifecycle, Make targets |
| `/docs/samples/` | cURL + Dart first calls |
| `/docs/reference/{unit}/` | Harvested README/DESIGN/BUSINESS per unit |
| `/privacy` · `/terms` | Vertical legal pages: Privacy Policy and Terms of Service (also every footer legal link target) |

## 5. Development

```bash
npm install
npm run harvest   # renders docs/reference/ from sibling repos (offline)
npm start
npm run build     # fails on broken links
```

Adding a unit: edit `site.json` → add it to `openapi/config.json` with its
spec (when it serves an API) → run `npm run harvest`, which emits the
reference pages and the interactive API tree. A unit that ships a
`PRODUCT.md` gets its product page harvested from its own repository;
otherwise add `docs/products/{slug}/index.md` by hand (harvest leaves the
overview voice to the maintainer). Then name it in the landing hero's
`mapPlanes` in `src/pages/index.jsx` and in the product table on
`docs/index.md`.

## 6. Deployment

Push to `main` → `ci.yml` calls `Sentin8/sentin8-ci site.yml@ci-v3` →
harvest → build → deploy to GitHub Pages. A pull request builds without
deploying; the weekly schedule re-harvests harvested content; workflow_dispatch
rebuilds on demand. The site carries no release lane - the push lane is the
publish path. Custom domain (bank8.dev) via `static/CNAME`
(operator DNS step:).

---

**Architecture & Design:** Bank8:Site and its underlying concepts were designed by [Hamid Jahanzad](https://www.linkedin.com/in/hamidjahanzad/).