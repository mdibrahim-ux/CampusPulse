# CampusPulse manual acceptance checklist

## Scholarship-only scope
- [ ] Sidebar and landing page show only scholarship workflows.
- [ ] Old `/opportunities` and `/sources` routes redirect to `/scholarships`.
- [ ] Directory contains only scholarship schemes with source, rule version and caveats.

## Eligibility checker
- [ ] Fill current study level, course mode, income and relevant scheme fields.
- [ ] Tick the available documents and run the checker.
- [ ] Verify potential / more-information / no-match states, matched criteria, unknowns and missing documents.
- [ ] Clear the form and confirm answers are not persisted after refresh.
- [ ] Confirm missing documents are not treated as automatic ineligibility.

## Document review (requires server-side OpenAI API key)
- [ ] Without `OPENAI_API_KEY`, the route returns a clear setup message.
- [ ] Without consent, file upload is blocked by the route.
- [ ] Test a redacted PDF, JPG and PNG under 8 MB.
- [ ] Reject unsupported types and oversized files.
- [ ] Result identifies apparent type, use, visible fields, issues and limitations.
- [ ] Confirm the result never calls a certificate authentic / fake and masks visible identifiers.
- [ ] Confirm file does not appear in localStorage or Supabase.

## Rejection analyser (requires server-side OpenAI API key)
- [ ] Paste a defect remark and choose `Defected`.
- [ ] Paste a rejection remark and choose `Rejected`.
- [ ] Confirm the report explains difference; does not promise reversal or invent appeal rights.
- [ ] Confirm it requests removal of application IDs, OTR and personal numbers.

## Tracker / planner / quality
- [ ] Save and remove a scholarship; refresh and confirm persistence.
- [ ] Update progress, notes, next action and personal date.
- [ ] Create, complete and delete personal reminder.
- [ ] Test keyboard focus and mobile navigation.
- [ ] Test `prefers-reduced-motion`.
- [ ] Run `npm run lint`, `npm run typecheck`, `npm run build`.


## Material You / Material 3 Expressive visual system

- [ ] One stylesheet source of truth: app/globals.css; the old appended override layer is not imported.
- [ ] Semantic primary / secondary / tertiary / surface / container / outline roles are used consistently.
- [ ] Foreground and container pairs remain readable at all component states.
- [ ] Cards, forms, chips, statuses and navigation share the same shape, spacing and tonal-elevation scales.
- [ ] No neo-brutalist heavy outline, hard offset shadow, neon glow, excessive gradient or artificial glass effect remains.
- [ ] Desktop app bar stays on one row at 1280px and 1440px without overlap.
- [ ] Tablet widths use a labelled navigation rail without crushing main content.
- [ ] Compact navigation exposes all primary destinations and all workspace routes.
- [ ] The workspace sheet closes on Escape and outside/close actions, traps focus while open, and offers language selection.
- [ ] Services hero category shortcuts actually filter the service directory; search and chip filters combine correctly.
- [ ] Test overview, scholarship directory, scheme detail, checker, document review, rejection, services, tracker, planner and profile.
- [ ] No horizontal overflow at 360px, 375px, 520px, 760px, 900px, 1024px, 1280px or 1440px.
- [ ] Keyboard focus is visible on links, buttons, form controls and menus.
- [ ] Reduced-motion preference disables nonessential transitions.
- [ ] Run npm run lint, npm run typecheck and npm run build.
