# Use one shared PMO component core

PMO and PMO Corporate will use one shared foundation and component core, with product modifiers limited to intentional identity, role, product-label, or content differences. This prevents local CSS from creating component forks while allowing the two portals to retain meaningful context.


## 2026-11-02 — Website-local CSS ownership

The user explicitly requires each website to own its design.css and core.css and forbids cross-folder references to PMO Corporate CSS. This supersedes the original physical single-source delivery choice. PMO Corporate, PMO, UTC, PMO Plus, and Corporate Website now use independent local files with the same layer structure. Initial contracts align with PMO Corporate; changes are maintained independently and do not synchronize automatically. See ../agents/portal-css-audit.md for current entrypoints.
