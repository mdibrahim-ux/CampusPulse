# CampusPulse architecture

## Application
- Next.js App Router + TypeScript + React.
- Scholarship-only routes: dashboard, scholarship directory and scheme detail, eligibility checker, document review, rejection analyser, saved scholarship tracker, personal planner and student services.
- The root route redirects to `/dashboard`. Legacy `/opportunities` and `/sources` URLs redirect to `/scholarships`.
- Domain logic stays in `lib/`; interactive page state stays close to its route; shared navigation, language controls, scheme cards, officer finder and section headers live in `components/`.
- Server routes remain under `app/api/`. Visual redesigns must not move API contracts, data snapshots, storage keys or eligibility evaluation rules without a separately reviewed product change.

## Design system
- `app/globals.css` is the single entry point and imports ordered modules in `app/styles/`: tokens, navigation, primitives, dashboard, scholarships, services, forms, workspace, scheme detail, content and responsive rules. Semantic colour roles are centralised in `tokens.css`.
- Palette roles include primary electric blue, secondary teal, tertiary magenta / rose, expressive purple, coral, orange and warm yellow supporting containers; each has matching foreground and container roles. Use semantic token pairs rather than arbitrary raw colours.
- Surfaces are separated through tonal contrast first, with restrained shadow elevation. Do not reintroduce neo-brutalist black outlines, hard offset shadows, neon glow, artificial glass effects or decorative gradients.
- Shape scale is intentionally expressive: 8 / 12 / 16 / 22 / 28 / 34 px and fully rounded pill controls. Use circular icon containers for compact actions and rounded-square containers for larger feature icons.
- Roboto is the primary typeface. Preserve a legible display / headline / title / body / label hierarchy with responsive type sizing and comfortable line height.
- Motion uses short, purposeful transitions for press, selection, navigation and menus, and respects `prefers-reduced-motion`.
- Wide desktop uses a horizontal app bar; medium/tablet layouts use a labelled adaptive navigation rail; compact phones use a four-destination bottom bar plus a keyboard-managed workspace sheet.

## Domain logic
- `lib/scholarships.ts` contains scheme metadata, rule snapshots, required document IDs and a deterministic condition evaluator. Match state is calculated from user answers: potential match / needs more information / not a match. Documents missing are shown separately from eligibility conflicts.
- `app/eligibility-checker` keeps answers in component memory only; it does not persist income, category or disability inputs in localStorage.
- The scholarship directory and dashboard use the scholarship reference records in `lib/scholarships.ts`.
- Profile, saved tracker items and personal reminders use the existing browser-storage helpers in `lib/storage.ts`. Keep their event names and serialized shapes stable when changing the interface.

## AI routes
- `POST /api/analyze-document`: multipart file, one PDF or supported image, <=8 MB, explicit consent, optional intended use. File is converted to base64 in memory and passed to Responses API. No database / localStorage write.
- `POST /api/analyze-rejection`: text-only portal reason, scheme, stage and status. Prompt distinguishes defected from rejected and forbids invented appeal paths or reversal guarantees.
- `lib/openai-response.ts` keeps API key server-side, calls Responses API with `store: false` and extracts output text. Set `OPENAI_API_KEY` in `.env.local`; `OPENAI_MODEL` defaults to `gpt-4.1`.
- User-provided files / reasons are still sent to the configured AI provider for analysis. UI requires explicit consent and warns users to redact Aadhaar, OTR, bank and unrelated personal identifiers.

## Storage
- Profile, tracker and reminders use browser localStorage.
- Checker answers are not persisted by default.
- Uploaded documents are not saved by CampusPulse.
- Supabase migration is a starting schema only; authentication, server-side persistence and production admin ingestion are not enabled by this release.

## Security notes
- Never place `OPENAI_API_KEY` or Supabase service-role keys in `NEXT_PUBLIC_*` variables.
- Keep identity numbers and application credentials out of client forms.
- AI responses are preliminary guidance; never present them as an authentic-document verdict, official eligibility decision, or guarantee of appeal success.