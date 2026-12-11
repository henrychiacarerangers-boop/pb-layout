# Public Mutual Design System

An independent, general-purpose PMB component library and developer reference. The original Corporate Website, PMO corporate, Master style and New-Corporate directories are unchanged.

## Start here

- `index.html`: the 13-chapter Master Style Guide, including 55 live specimens with copyable HTML.
- `tokens.html`: the complete shared-token inventory, searchable by name, value, category or source, with copyable CSS references.
- `palette.html`: a dedicated Colour Palette displaying the actual shared colour variables, with brand red and navy first.

Open these files directly, or serve the repository locally:

```sh
python3 -m http.server 8765
```

Then open `http://127.0.0.1:8765/design-system/`.

## Application setup

```html
<link rel="stylesheet" href="/design-system/vendor/bootstrap.min.css">
<link rel="stylesheet" href="/design-system/css/design-system.css">
```

Wrap component markup in `.ds-components`. `design-system.css` is the only public CSS entry and loads local fonts, icons, shared tokens, base styles, components and utilities. The directory does not retain a full Master CSS snapshot or a second `master.css` entry.

Bootstrap 5.3.0 is provided locally. Applications that already load a compatible Bootstrap version must not load it twice. Load `vendor/bootstrap.bundle.min.js` once for Dropdown, Tabs, Accordion, Offcanvas and Modal behaviour. Application-specific Bootstrap customisations still require integration testing.

## Directory responsibilities

| Location | Purpose |
| --- | --- |
| `css/tokens/01-palette.css` | Existing brand values, type scales, spacing, radii, shadows, sizes, motion and layer variables |
| `css/tokens/02-semantic.css` | Semantic text, surface, status and border values, plus aliases |
| `css/modes/density.css` | Opt-in Corporate and Secure density modes |
| `css/base/` | Global reset and typography from the original Master |
| `css/components/` | General reusable PMB components |
| `css/patterns/navigation-shell.css` | Optional PMB Navbar/Footer shell; excluded from the core entry |
| `css/utilities.css` | Original shared utility classes |
| `fonts/`, `icons/`, `images/` | Local assets used by the library and reference specimens |
| `examples/components/` | Static HTML source examples used to generate the guide |
| `tools/build-style-guide.py` | Standard-library-only static documentation generator |
| `docs/verification.md` | Verification results and their limits |

`css/preview.css`, `css/style-guide.css` and `css/palette.css` are documentation-only styles. Do not include them in application pages.

## Tokens and density

Token names and values are retained from the original Master rather than recreated as a second palette. `tokens.html` lists every declaration in the public token files and scoped density declarations. It distinguishes raw values, aliases, source files and mode scopes. Bootstrap internals and component-local CSS variables are not part of that shared-token inventory.

Use `var(--token-name)` in application styles instead of copying a resolved colour or dimension.

- `data-pmb-density="corporate"`: 48px controls and 24px card-body spacing.
- `data-pmb-density="secure"`: 40px controls and 16px card-body spacing.

Apply the mode to the `.ds-components` root or a container within it. Defaults remain unchanged when no mode is selected. These modes affect the documented controls and cards; they do not automatically redesign an entire website.

## Components and naming

Exported product component classes use the general `pmb-*` prefix. The original portals retain their own names. Existing generic Master and Bootstrap class names remain where they are established contracts.

| Component | Contract |
| --- | --- |
| Buttons | `pmb-button`; navy `--primary`, red `--brand-red`, `--secondary`, `--outline-red`, `--quiet`, `--danger`, sizes and icon combinations |
| Form | Bootstrap `form-control`, `form-select`, `form-check-*`; explicit labels and associated validation text |
| Table | `pmb-table-frame > pmb-data-table`, explicit number/date/status/action column roles |
| Card | `pmb-card > pmb-card__body`, optional `pmb-card--summary` |
| Badge | `pmb-status` with success, pending or danger modifiers; meaningful status text |
| Alert and Toast | `pmb-alert` and `pmb-toast`, shared semantic colour roles |
| Modal and Drawer | Bootstrap structure with `pmb-modal` or `pmb-drawer` |
| Navigation | Optional Master Navbar/Footer specimens and `pmb-primary-nav`, `pmb-sidebar`, `pmb-breadcrumb` |
| Dropdown | Bootstrap structure inside `pmb-dropdown` |
| Tabs and Accordion | `pmb-tab` / `pmb-tabs`, Bootstrap Accordion with `pmb-accordion` |
| Empty State | `pmb-empty-state`, existing folder/search icons, explanatory copy and optional action |
| Pagination | Bootstrap structure mapped to Master navy current page, red hover and existing focus treatment |
| Loading | Existing small Bootstrap spinner and approved static `pmb-skeleton` blocks |
| Tooltip and Search | Existing Master appearance, general PMB wrappers and accessible example controls |

Brand red and semantic danger red have different meanings. Do not use the destructive variant as an alternative primary brand colour.

## Interaction and copy controls

The guide contains static preview HTML and escaped source code. Content remains readable without JavaScript. The copy controller reports success; if clipboard access fails, it opens and selects the code for manual copying. Clipboard permission depends on the browser and context.

Example controllers update state without injecting business HTML:

- `js/style-guide.js`: copy controls and Tooltip tap/Escape demonstration.
- `js/pagination-example.js`: page state and summary only, without dataset requests.
- `js/search-example.js`: filters existing component links and handles the search overlay.
- `js/guide-demos.js`: Toast and reference navigation demonstrations.
- `js/tokens.js`: filters the static token inventory.

Applications own requests, routing, permissions, authentication, validation, error recovery, busy flags and live-region updates. Prefer native `disabled`; `aria-disabled` alone does not suppress events. Keep identifiers unique when reusing multiple instances.

## Sources and compatibility

The initial tokens, base styles, original button references, Tooltip, Search Modal, shell references and utilities were split from `Master style/css/master-pmb-style.css`. Subsequent extensions are documented in their files.

Existing PMO Corporate patterns provide Button, Form, Table, Card, Badge, Alert, Modal, navigation, Dropdown, Tabs and Accordion references. The independent package exports general PMB names; it is not restricted to PMO.

User-approved additions include the two density modes, Master-mapped Pagination, semantic Toast variants and static Skeletons. Skeletons use `surface-muted` without shimmer. Modal examples retain the existing completion-dialog structure; they do not perform password or payment operations.

The global reset and utility classes are not fully scoped. Optional navigation classes use the pmb-* namespace. Bootstrap and Master share some class names and differ in `!important` use. Verify the cascade in each application; this package does not replace customised portal vendor files automatically.

CSS imports are suitable for this development delivery. A bundled/minified production build is not included. Local Montserrat font files and relative asset paths must be preserved.

## Rebuild the documentation

After editing source examples or public tokens:

```sh
python3 design-system/tools/build-style-guide.py
```

The generator produces `index.html`, `palette.html`, `tokens.html` and `css/palette.css`. It requires only the Python standard library. All documentation pages and Markdown files are maintained in English.

## Optional navigation shell

The core design-system.css does not load a website shell. Add css/patterns/navigation-shell.css explicitly only when using the PMB Navbar/Footer references. All exported shell selectors use pmb-* names; no compatibility aliases or original Master button family remain. The guide loads the optional stylesheet to display those specimens.
