# Style guide audit — 2026-11-03

Target: `public-mutual-visual-style-guide copy.html`.
Reference: current PMO Corporate local design/core, with browser comparisons against both PMO Corporate View Account and PMO Dashboard. This record supersedes the earlier piecemeal button corrections.

## Source and corrections

- Replaced the outdated hand-copied component CSS with independent embedded snapshots of PMO Corporate design.css and core.css. Both snapshots match the parsed source CSS at this audit (formatting may differ). No cross-folder CSS links or automatic synchronization were introduced.
- Embedded the actual local Bootstrap CSS and Montserrat font files. The old guide declared Montserrat without supplying its font faces.
- Removed guide-only rules for Clear, pink disabled buttons, quiet/red hover, destructive/security buttons and enlarged component dimensions. Current portal rules now determine their states.
- Retained the requested three button groups, without Midnight or Header Utility. Quiet uses the real compact Transact class combination; its background/border are transparent.
- Clear is shown in a small isolated public-login preview, with the same embedded local styles, to preserve its real public-shell appearance instead of inheriting signed-in button overrides. No external resource is loaded by that preview.
- Removed the guide's global form-example font-size override. Corrected label weight/colour, focus-ring text, category badge tokens, analytical hover shading and shadow descriptions. Replaced table action spans with keyboard-focusable buttons.
- Fixed the guide's mobile grid selector and undefined guide colour variables; corrected section numbering.

## Existing portal exception

Within `body[data-pmo-shell]`, an existing portal rule maps primary and danger button aliases to navy by default and brand red on hover. The Delete sample faithfully reflects that behaviour. The underlying danger token is #b42318; the danger-outline variant uses a tinted red surface. The guide now states this explicitly. Portal CSS was not changed by this task.

## Verification

- 38 displayed component probes × 4 states × 3 widths × 2 portals = **912 comparisons, zero computed-style differences**. Widths: 1440, 768, 390px. States: default, hover, keyboard focus, disabled. Compared font family/size/weight/line height, colours, borders, radius, padding, minimum height, opacity, focus shadows and text treatment. Transitions were frozen on the probed element to compare stable endpoints.
- Public-login Clear: **4 state comparisons, zero differences** against the actual Corporate homepage Clear button.
- Password visibility toggle passed. The earlier search/filter example passed before its removal; the final guide omits that example, and its obsolete event handlers were removed. No guide script errors or horizontal page overflow at the three tested widths.
- Independent design/core snapshots parse to the same CSS as the Corporate files, no external stylesheet links. Desktop and mobile button screenshots inspected.
- Evidence: `/tmp/guide-all-audit-result.json`, `/tmp/guide-extra-result.json`, `/tmp/guide-buttons-audited.png`, `/tmp/guide-buttons-mobile-audited.png`. The final broad audit checks only examples currently present in the guide; absent search and accordion examples are excluded.

## Coverage limits

The current guide has nine sections: libraries, typography, colour, buttons, forms, feedback, tables, elevation and spacing. It does not display complete navigation/footer, PAC and registration steps, modal/security flows, table sorting/filtering/pagination, or accordion examples. These are not claimed as verified guide examples. The document/card layout is presentation for the guide, not a reproduction of a portal page. Screenshot review is not a pixel-identical whole-page portal comparison.


## Visible Clear correction

The earlier style-only Clear comparison missed the altered label and layout width. The preview now says `Clear`, uses a flex row to stretch the button, and at the 1440px reference viewport measures 159 × 47px against the homepage's 159.03125 × 47px. Text, font, colour, fill, border, radius and padding match. Current computed font is 700 14px/21px Montserrat; the guide description was corrected accordingly. Width is a contextual layout measurement, not a global component size token. Evidence: `/tmp/check-clear-visible.cjs` and `/tmp/corrected-guide-clear.png`.

## User palette update — 2026-11-04

The standalone guide now intentionally customizes the earlier portal snapshot: Primary Red #ED1C24, Primary Navy #293C4F, Secondary Navy #3B5A7F, Green #12A634, Grey #8D9BB0, Light Blue #06FCE9. Updated guide tokens, colour cards, matching hard-coded colours/RGB channels and CSS descriptions. Light Blue is available as --light-blue. Portal website CSS remains separately maintained. Earlier exact-source and portal comparison results describe the pre-palette revision; they are not claims that this new palette matches the portals. Six colour tokens/cards and responsive overflow checked at 1440/768/390px.

Final palette placement: Light Blue #06FCE9 is a Brand Color. Green #12A634 appears in the semantic Success card, not in Brand Colors.

## Page-only CSS cleanup — 2026-11-04

Removed unused CSS from the standalone guide only. The seven embedded style blocks retain their IDs because the isolated Clear preview reads four of them. Kept rules that can match the guide or Clear document, including pseudo-elements and hover/focus states, and retained applicable media queries and referenced animation keyframes. Removed unreachable custom-property declarations; embedded Montserrat font faces remain available. CSS order was preserved and retained declarations were formatted for readability.

- Selector rules: 3,710 → 315 (3,395 removed).
- CSS declarations: 9,180 → 1,058.
- HTML size: 2,002,551 → 1,390,816 bytes; most remaining payload is the embedded font data.
- Removed unused navigation, footer, dashboard, modal and unrelated Bootstrap/component styles. No website CSS files changed.
- Before/after verification: 21 checks at 1440/768/390px; all computed element/pseudo-element styles excluding unused custom properties, geometry, full-page screenshot pixels and default/hover/focus/disabled/password/checkbox states matched. The final formatted file also receives a separate screenshot and interaction smoke check.
- Evidence: `/tmp/guide-unused-before.html`, `/tmp/guide-unused-stats.json`, `/tmp/guide-prune-verification-full.json`, `/tmp/guide-clean-final-result.json`.

The embedded portal blocks are now page-specific subsets rather than full portal snapshots. Earlier exact snapshot equality checks are historical and do not apply to these pruned blocks.

Final installed-file validation passed 12 checks: full-page PNG pixels identical at 1440/768/390px, Clear preview present, password visibility toggle working, no page overflow or script errors. A comment-formatting semicolon introduced during pretty-printing was identified by the final comparison and removed before these checks passed.

Latest colour/font check: all six configured colours verified in the browser. Success alert and status formerly used hard-coded rgb(22,101,52); both now use --success #12A634 with derived tint surfaces. Light Blue remains a Brand Color via --light-blue #06FCE9. Removed the unused embedded Montserrat 300 face; 400/500/600/700 faces remain. The pasted attachment is an earlier snapshot and does not update with the guide.

## Complete button inventory — 2026-11-04

Audited every actual button in the guide and isolated Clear document, plus the native `input[type=file]` button. No website CSS files changed.

| Type/state | Live example | CSS explanation |
| --- | --- | --- |
| Primary | Login, Next Step | Buttons / Primary |
| Loading | Verifying | Buttons / Loading and spinner |
| Disabled | Disabled | Buttons / Disabled |
| Clear | Isolated login Clear preview | Buttons / Clear |
| Red secondary | Secondary Action | Buttons / Red |
| Compact outline | View in Buttons and table rows | Buttons / Outline / Table action |
| Delete | Delete Record | Buttons / Delete |
| Security | Activate Kill Switch | Buttons / Security |
| Large | 48px sizing sample | Adjacent sizing CSS |
| Standard | 40px sizing sample | Adjacent sizing CSS |
| Compact | 32px sizing sample | Adjacent sizing CSS |
| Password visibility | Show / Hide in the actual password input group | Forms / Show / Hide |
| Native file selection | Choose File in the actual file input | Forms / Choose File |

Data attributes link specimens to their CSS snippets without adding visible class-name descriptions. Shared Primary details are inherited by size/state snippets to avoid repeating the same colours and font details. The CSS descriptions are checked against computed values, including hover and focus sections. The current independent guide has a `.pmo-app-shell` body without the signed-in `data-pmo-shell` marker: Delete is #B42318, and Primary retains Navy on focus with a 24% red ring. Descriptions now reflect this actual context rather than an older signed-in snapshot. The file button description includes its right divider and that divider's focus colour.

Restored the empty `guide-button-spin` keyframe to rotate the loading indicator. No Quiet variant has been reintroduced.

Regression check: `tests/styleguide-button-coverage.cjs` scans all live button-like controls instead of relying on a fixed page count. An unknown class combination, missing specimen/description, or mismatch between documented CSS and computed styles fails the check. It also verifies focus visibility, spinner keyframes, Show/Hide operation, actual file selection, script errors and responsive overflow.

Run:

```sh
PLAYWRIGHT_MODULE=/path/to/playwright node tests/styleguide-button-coverage.cjs
```

Result: **13 types/states, 48 controls across 1440/768/390px, 132 computed-style checks, all passed.** Native file pseudo-element transitions are allowed to finish before comparison. Montserrat and other page components were preserved.

## Bootstrap-style document categories — 2026-11-04

Reorganized the same standalone HTML into five categories, following the user's requested grouping and the Bootstrap 5.3 documentation navigation reference (https://getbootstrap.com/docs/5.3/components/placeholders/):

- Overview: Getting started, Colors.
- Layout: Spacing & responsive.
- Content: Typography, Tables.
- Forms: Form controls and their CSS notes.
- Components: Buttons, Alerts & status, Shadows.

Preserved the nine existing example topics, their aria-labelledby targets, button metadata and CSS explanations. Added a sticky desktop sidebar, compact mobile category navigation, native fragment links, visible current category and a keyboard skip link. The heading hierarchy is H1 document → H2 category → H3 topic → H4 example group. No cross-website stylesheet reference was introduced.

Validation: 1440/1024/768/390px navigation and overflow checks passed; five category targets, nine topic targets and all directory links resolved; no duplicate IDs or script errors. Fixed the existing duplicate Bootstrap style/script resource ID by renaming only the script ID. Narrow desktop sizing examples stack to avoid overlap. Desktop and mobile screenshots inspected (`/tmp/guide-categories-desktop.png`, `/tmp/guide-categories-mobile.png`). Button regression remains green: 13 types/states, 48 control instances across three widths, 132 style checks. Inline scripts also pass syntax parsing.

## Cleanup after removing the side menu — 2026-11-04

The side-menu stylesheet and observer had already been removed when the plain full-page layout was restored. This follow-up removes 21 additional unmatched rules and 3 unreachable variables from this guide only, preserving the existing category headings and original parallel example layout.

Removed rules include the inactive signed-in `body[data-pmo-shell]` overrides, an obsolete scoped fs-7 utility, unused validation-wrapper/hidden-focus helpers and `code.guide-code`. Removed variables: `--bs-border-radius-lg`, `--text-muted`, `--control-height`. Clear's isolated public-login document was included in selector matching. Hover/focus selectors, all applicable media queries, fonts, file-selector-button rules and the restored spinner keyframe were retained. Source order and retained declaration text were preserved.

Evidence is in `/tmp/guide-no-menu-cleanup/`: `before.html`, `candidate-with-variable-removal.html`, `stats-with-variable-removal.json`, and `verification.json`. Main-document and Clear-frame element/pseudo-element styles and geometry match at 1440/768/390px. Raw full-page PNG pixels match at 1440 and 390px. At 768px the raw comparison records one red-channel difference (235 → 236) in one rounded-card-edge pixel at x286/y3991; all computed colours, geometry and other pixels match. The exact screenshot threshold was not relaxed, and this is not reported as a byte-identical screenshot pass. A conservative variant retaining the three variables had the same one-channel difference.

Final installed-file button audit passed: **13 types/states, 48 control instances across three widths, 132 CSS comparisons**, including keyboard focus, Clear, Show/Hide, native file selection and loading animation. No website CSS or page content was changed.

## Developer handoff additions — 2026-11-04

Added the four requested handoff items inside the existing five categories, with no side menu and no changes to existing CSS or JavaScript:

- Overview: CSS responsibilities, local ownership, six-file loading order, current local token values and a short developer acceptance checklist.
- Layout: actual 768px form/table breakpoint, the 900px button-sizing-example breakpoint, required 390/768/1440px checks and a copyable responsive grid example. Corrected the old prose that promised full-width mobile buttons even though the live specimens use intrinsic widths.
- Forms: concise error/read-only/disabled/accessibility rules and labelled validation HTML, beside the existing Input/Label/Focus CSS notes.
- Content / Tables: three additional live previews for empty/loading/error states, a complete five-column table HTML example and replaceable state rows. Table scrolling stays inside the existing frame. Loading example is intentionally a static busy-state specimen, not an API request.
- Components: copyable button and feedback HTML next to their existing CSS notes. Code blocks are selectable and keyboard-focusable; no extra Copy button or button type was introduced.

Eight snippets are marked `data-guide-copy`; HTML is escaped as text and does not create duplicate live controls or IDs. Existing nine example topics remain, with three documentation topics added (CSS usage, checklist, responsive rules).

Validation:

- Existing eight style-block texts and both inline script texts match the pre-addition file exactly.
- `/tmp/check-guide-handoff.cjs`: 78 checks at 1440/768/390px passed: five categories preserved, no duplicate IDs or side menu, eight snippets, three table-state previews, no page overflow/script errors, and 20 existing component probes preserve their font, colour, border, radius, spacing and dimensions.
- `tests/styleguide-button-coverage.cjs`: all 13 types/states, 48 controls and 132 computed-style checks still pass, including native file selection, password toggle and loading animation.
- Desktop and mobile table-state screenshots inspected: `/tmp/guide-table-states-desktop.png`, `/tmp/guide-table-states-mobile.png`.
- Baseline: `/tmp/guide-before-developer-handoff.html`.

Latest presentation preference: removed all seven visible HTML usage snippets and their headings. CSS loading order is now a short text sequence; current CSS token definitions, component CSS notes, live table states, responsive rules and checklist remain. Form/state guidance uses brief behaviour descriptions instead of HTML-attribute instructions. No styles, scripts, controls, categories or side menu were added or changed by this removal.

## Audit after removing HTML usage — 2026-11-04

Rechecked the current guide and isolated Clear preview. The ordinary selector scan found no newly orphaned code-display CSS: remaining CSS explanations still use the same presentation classes. A deeper check of unsupported compatibility selectors proved that `.form-floating` and `.form-control-plaintext` are absent in both documents. Removed 3 obsolete floating-label rules (4 selector alternatives) and their sole remaining `--bs-body-color-rgb` variable. No active component declaration or script was changed. Only the Bootstrap style block was replaced, preserving the latest HTML content and the other style blocks.

Corrected and completed visible CSS explanations without restyling existing controls:

- Table header now includes its mobile 11px size and 10px/8px padding. Notes clarify 20px outer-column padding and that the declared 52px table height can grow when text wraps.
- Added checkbox/radio/switch notes from the actual portal-core overrides: 20×20px checks/radios, 32×20px switch, Navy checked state, focus ring and disabled opacity. These are not Bootstrap's unmodified 16px/blue defaults.
- Colour-only non-button snippets use `background-color`, so copying an input note does not imply resetting its existing padding-box background clipping.
- Common Alert notes list border width/style separately, leaving each variant's border colour explicit.

Added `tests/styleguide-component-notes.cjs`. It parses visible CSS notes and compares their resolved values against live specimens. It checks 18 note groups, typography labels, all colour swatches, outer table padding, category order, no duplicate IDs, no displayed HTML snippets or side menu, and breakpoints at 767/768 and 900/901px. For table cell height it checks the computed declaration via Typed OM, because table layout may expand the used height for wrapped content. Equivalent CSS colour serializations are normalized to RGBA before comparison.

Final validation:

- Component notes: **18 groups × six widths (1440/901/900/768/767/390), 168 state comparisons passed**.
- Button coverage: **13 types/states, 48 controls, 132 comparisons passed**.
- Active element/pseudo-element styles and geometry match at 1440/768/390px before versus after CSS cleanup. No page script errors.
- Project-standard screenshot metric is unchanged from `tests/corporate-css-visual.mjs`: pixelmatch threshold 0.1, includeAA false, with the original 0.0001 changed-pixel limit. The separate diagnostic metric found **0 changed pixels at all three widths**. Raw RGBA image equality is not claimed: fresh captures recorded 416 edge pixels (maximum channel delta 50) at 1440px, 2 pixels (delta 1) at 768px and 0 at 390px. Raw images/reports are retained rather than suppressing these renderer-edge differences.

Evidence: `/tmp/guide-post-html-cleanup/` contains the task baseline, pre-install and post-install HTML, selector-removal statistics, computed-style/geometry report, raw images, raw pixel counts and the unchanged project-standard visual metric. The audit follows the current file's retained examples; it does not restore previously deleted HTML or table-state sections.
