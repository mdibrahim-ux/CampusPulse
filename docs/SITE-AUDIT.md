# CampusPulse website audit

## Project architecture
- Framework: Next.js App Router, React and TypeScript.
- Styling: global design entry point with ordered CSS modules; Lucide icons; Framer Motion for restrained route/card transitions.
- Data: scholarship records and deterministic eligibility evaluation in `lib/scholarships.ts`; services in `lib/services.ts`; language registry in `lib/languages.ts`.
- Local state: profile, saved tracker entries and personal reminders use the existing local-storage helpers. Eligibility answers are not persisted by default.
- Server API routes: document analysis, rejection analysis and language translation. No API contracts were changed in this redesign.

## Route inventory
| Route | Purpose |
|---|---|
| `/dashboard` | Student overview, current local scheme snapshot, saved schemes and personal reminders |
| `/scholarships` | Searchable and filterable scheme directory |
| `/scholarships/[id]` | Scheme detail, published criteria, documents, caveats and officer finder |
| `/eligibility-checker` | Four-step local eligibility comparison |
| `/document-review` | Redacted file review with consent and API-backed analysis |
| `/rejection-analyzer` | Portal remark interpretation with API-backed analysis |
| `/services` | External student resource catalogue with category and search filters |
| `/tracker` | Saved scheme status, next action, notes and personal dates |
| `/planner` | Local personal reminders |
| `/profile` | Local academic profile, export and clear controls |
| `/` | Root entry; routes to dashboard |
| `/opportunities`, `/opportunities/[id]`, `/sources`, `/get-started` | Compatibility routes/redirects retained from the existing project |

## Existing functionality preserved
- Scholarship source links, scheme criteria, documents, caveats and data identifiers.
- Deterministic eligibility rule evaluation and distinction between unknown answers, unmet conditions and missing documents.
- Document review consent, size/type guardrails and redaction warnings.
- Rejection analysis request fields and distinction between defected/rejected portal statuses.
- Local tracker, planner and profile persistence/events, profile export and clear workflow.
- Language registry (23 configured choices) and translation provider.
- Public NSP scheme/district officer directories and official-source monitor.
- Student service content and external provider URLs.

## Problems addressed in this implementation
- Desktop-to-mobile navigation previously collapsed into a bottom bar on tablet. Medium screens now have a labelled navigation rail.
- Workspace drawer lacked the language selector and did not explicitly contain keyboard focus. It now includes language selection, Escape handling, focus containment and focus restoration.
- Workspace dropdown did not close on outside pointer interaction. It now does.
- Dashboard's quick-start panel claimed four stages while showing two actions; the label is now accurate.
- Dashboard language count was fixed at 23; it now derives from the language registry.
- Student service hero categories were presentation-only. They now select a real category and scroll to the filtered directory.
- Services search and filters have a clear empty state and reset action.
- Scheme cards no longer leave an empty art region when no branding asset is available or an external image fails.
- Scholarship detail's decorative rupee badge is replaced with the actual indicative support text from the scheme record.
- Tool pages now use context-specific heading icons.
- The previous large, undifferentiated CSS file is split into ordered role-based modules with a single global entry point and central token file.

## Known boundaries
- The scheme dataset still reflects the source dates stored in each record. The interface labels it as a reference snapshot and directs users to official scheme pages; this visual redesign does not silently rewrite or infer new eligibility rules.
- External brand imagery remains dependent on source availability; card art has a local icon fallback.
- Live external service/NSP availability and the AI-provider workflows depend on their providers and environment configuration.