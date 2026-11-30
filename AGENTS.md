## Agent skills

### Required checks before every UI change

- For every requested UI modification, inspect the current implementation, Master Style Guide, relevant existing stylesheets, and comparable pages before designing or editing. Repeat this check for each new modification request; do not rely only on earlier assumptions.
- Reuse existing page structures, components, CSS classes, spacing, typography, and interactions. Do not invent new CSS, visual treatments, or page designs when existing patterns cover the request.
- Preserve and reuse the established header and footer for the relevant page type. Do not replace, simplify, omit, or redesign them unless the user explicitly requests it.
- Keep static prototype content directly in HTML when requested; do not introduce JavaScript-rendered placeholders without a task-specific need.
- Verify the result against the reference pages and Master Style Guide before reporting completion.

### Mandatory page replication rules

- When a page must replicate another page, inspect the actual reference page and reuse its complete implementation. Do not independently design, invent, simplify, or substitute any part of the layout.
- Match every applicable detail of the reference: page shell, header and footer, title and top Back button, print header, containers, widths, card hierarchy, sections, tables, typography, spacing, icons, statuses, action bars, button order, interactions, responsive behavior, and completion states. Do not copy only the main content and omit surrounding elements.
- Only change task-specific content and destinations required by the user's requested workflow. Any other design difference requires the user's explicit approval before implementation.
- If no existing design or reference covers a required element or state, ask the user before creating or changing its design. Do not fill the gap with an invented design.
- Before reporting completion, compare every affected state with the reference at desktop and mobile widths, explicitly checking for missing controls and sections as well as visual differences. Resolve all unapproved discrepancies first.

### Issue tracker

Issues and PRDs live in this repository's GitHub Issues. See `docs/agents/issue-tracker.md`.

### Triage labels

Use the default five labels. See `docs/agents/triage-labels.md`.

### Domain docs

This is a single-context repository. Read `CONTEXT.md` and relevant `docs/adr/` decisions before implementation. See `docs/agents/domain.md`.
