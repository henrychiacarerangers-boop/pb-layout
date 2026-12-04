# Use one shared PMO component core

## 2026-11-30 — PMO Corporate Master foundation

At the user's explicit request, Corporate uses a local exact copy of `Master style/css/master-pmb-style.css` as its foundation. Master CSS must not be modified for portal customisation. The original design.css/core.css business rules are consolidated into the applicable before-login.css or after-login.css, with duplicate foundation presets removed. Custom tables use the same component contract in both business entries and reference unchanged Master tokens. Bootstrap's conflicting foundation utility presets are trimmed locally; its grid and JavaScript behaviour remain. Other portals keep their independent local CSS structure. This supersedes the Corporate portion of the 2026-11-02 delivery decision below.

PMO and PMO Corporate will use one shared foundation and component core, with product modifiers limited to intentional identity, role, product-label, or content differences. This prevents local CSS from creating component forks while allowing the two portals to retain meaningful context.


## 2026-11-02 — Website-local CSS ownership

The user explicitly requires each website to own its design.css and core.css and forbids cross-folder references to PMO Corporate CSS. This supersedes the original physical single-source delivery choice. PMO Corporate, PMO, UTC, PMO Plus, and Corporate Website now use independent local files with the same layer structure. Initial contracts align with PMO Corporate; changes are maintained independently and do not synchronize automatically. See ../agents/portal-css-audit.md for current entrypoints.
