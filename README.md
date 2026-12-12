# CampusPulse — Student Support & Scholarship Workspace

CampusPulse helps students discover scholarships, compare preliminary eligibility, prepare documents, understand application defects/rejections, find official support offices, and discover practical student services.

## Main modules

- **Overview:** scholarship deadlines closing soon (source snapshot), saved schemes, personal reminders and student-service shortcuts.
- **Scholarship directory:** named scholarship references with current source/date notes, criteria and official links.
- **Eligibility checker:** guided rules comparison and tickable document checklist. Results are preliminary, not official decisions.
- **Document intelligence:** consent-gated review of one redacted PDF/image. It describes apparent document type/purpose and visible quality issues; it cannot authenticate a certificate.
- **Rejection analyser:** interprets the exact portal remark and separates defective/returned applications from rejected applications. It never promises a rejection can be reversed.
- **Student services:** Karnataka student bus-pass guidance, DigiLocker, ABC/APAAR, PM-Vidyalaxmi and student education-plan tools such as GitHub, Azure, JetBrains, Figma, Autodesk, Notion, Microsoft and Google education services.
- **Scholarship office finder:** city/district map search plus official NSP scheme-wise and district-wise nodal officer links. Public officer names appear only when an official directory publishes them.
- **Tracker and planner:** local saved schemes, next actions and personal reminders.

> CampusPulse is an independent guide, not a government portal. Scholarship eligibility, deadlines, service routes and software benefits are controlled by their respective providers. A college email alone does not guarantee every education offer.

## Run locally

Requirements: Node.js 20.9+ (Node 22 recommended), npm 10+.

```powershell
git clone https://github.com/mdibrahim-ux/CampusPulse.git
cd CampusPulse
npm install
Copy-Item .env.example .env.local
npm run dev
```

Open http://localhost:3000. The root route opens the overview dashboard.

## AI analysis configuration

Create an OpenAI API key, then place it only in `.env.local`:

```env
OPENAI_API_KEY=your_key_here
OPENAI_MODEL=gpt-4.1
```

Restart `npm run dev`. API usage is billed separately from ChatGPT subscriptions. Uploaded documents and rejection text are sent to the configured AI provider for analysis. Redact Aadhaar, NSP OTR, bank details, phone numbers, full addresses and QR/barcodes before uploading. CampusPulse does not persist uploaded documents.

## Quality checks

```powershell
npm run lint
npm run typecheck
npm run build
```

## Source and deadline policy

Research notes are in `docs/RESEARCH.md`. The overview's near-deadline cards are dated source snapshots from NSP AY 2026–27, checked 17 November 2026; they are not a live feed. Check the official scheme page before applying.

## Local storage and privacy

Profile, tracker and reminders use browser `localStorage`. The local-first build does not synchronise data across devices. Do not enter portal passwords, OTPs, Aadhaar/OTR numbers, bank account numbers or other unnecessary identity data.

## Office and officer information

The office finder performs a map search using the city and department relevant to the selected scheme. NSP's official scheme-wise/district-wise officer directories remain the source of truth. CampusPulse will not guess names, locations or contact details when the authority has not published them.

## Backend roadmap

The Supabase migration remains a foundation. Hosted authentication, cross-device persistence, admin data curation and automated live source ingestion are not represented as complete in this release.

## License

MIT — see [`LICENSE`](LICENSE).

## System-wide Indian language support

CampusPulse includes a global language selector with 23 language options: English, Hindi, Kannada, Tamil, Telugu, Malayalam, Marathi, Bengali, Gujarati, Punjabi, Odia, Urdu, Assamese, Sanskrit, Konkani, Kashmiri, Maithili, Nepali, Sindhi, Bodo, Dogri, Manipuri and Santali.

The language preference is saved in this browser and applies across the app. Page text, headings, navigation, buttons, form labels, placeholders and accessibility labels are translated. User-entered values and uploaded-document analysis content are not run through the page translator; document and rejection reports are requested directly in the selected language.

### How language switching works

CampusPulse has a global language selector with 23 Indian-language options. The browser stores the selected language and applies translations to visible interface text, navigation, buttons, labels, placeholders and accessibility labels. Text entered by a student and AI-generated document/rejection analysis reports are excluded from the page translator.

The translation route uses this provider order:

1. **LibreTranslate / Argos Translate** — open-source translation engine, queried first. The default public instance is no-key and best-effort. You can point it to your own instance with `LIBRETRANSLATE_URL`; use `LIBRETRANSLATE_API_KEY` only when that instance requires a key.
2. **BHASHINI** — optional Indic-language provider when `BHASHINI_USER_ID` and `BHASHINI_ULCA_API_KEY` are configured server-side.
3. **MyMemory** — keyless fallback for language pairs not listed by public Argos instances. It has a documented anonymous daily character quota of 5,000 characters and returns partial results when it cannot translate a segment.
4. **OpenAI** — optional final fallback when `OPENAI_API_KEY` is configured.

Set server-side environment variables in `.env.local` for local development or Vercel Project → Settings → Environment Variables:

```env
LIBRETRANSLATE_URL=https://translate.argosopentech.com
LIBRETRANSLATE_API_KEY=

# Optional BHASHINI coverage:
BHASHINI_USER_ID=
BHASHINI_ULCA_API_KEY=
BHASHINI_PIPELINE_ID=64392f96daac500b55c543cd

# Optional AI fallback / document analysis:
OPENAI_API_KEY=
OPENAI_MODEL=gpt-4.1
```

No key is embedded in client-side JavaScript or committed to GitHub. Do not add private keys to `NEXT_PUBLIC_*` variables. A public free translation instance can be rate-limited, unavailable, or missing models for a language pair. CampusPulse shows a partial/error status in that case and leaves untranslatable text in English instead of claiming the entire page was translated. For dependable production coverage, run a maintained LibreTranslate instance with the language models you need or configure a BHASHINI project.

The app caches successful translations in local browser storage to reduce repeated requests. MyMemory is a third-party translation-memory fallback, not an open-source model; review its current privacy and usage terms before using it at scale.

## Automatic NSP officer-source monitoring

A GitHub Actions workflow checks the official NSP Officers and Public pages every day at 09:00 India time and updates `public/data/officer-source-status.json` with page availability and the portal's own “Last update” marker.

The workflow does **not** scrape officer names, emails or phone numbers. NSP's scheme-wise and district-wise officer pages are interactive filtered forms and may require CAPTCHA. Students open the official live form, choose their scheme or district, and complete the portal's checks to see the currently assigned officer. CampusPulse's map is a department/location search, not a government-maintained office register.

Manual refresh: GitHub → Actions → “Refresh official scholarship officer sources” → Run workflow.


## Full UI/UX redesign — Editorial Neo-Brutalism

The current visual system uses Midnight Ink, Electric Cobalt, Scholar Amber, Jade, Signal Coral and Cloud neutrals. Navigation, cards, forms, controls, icons, spacing and mobile breakpoints follow one shared system. The stylesheet was consolidated into one design system rather than layering additional overrides.

The overview now has a focused editorial hero, a short deadline strip, three student task paths, saved scholarships and a student-services panel. The scholarship directory has a searchable/filterable layout and scheme/provider imagery.

### Scholarship image provenance

Each scholarship card identifies its image as scheme artwork or an issuing-authority logo. Images are not recoloured or presented as a unique scheme logo when the source only represents the provider:
- PM-USP CSSS: Ministry of Education identity asset from SATHEE / IIT Kanpur.
- AICTE Pragati: published scheme artwork.
- AICTE Saksham: published scheme poster.
- Top Class SC: Government of India National Emblem from the UX4G approved logo library.
- DEPwD Post-Matric: official DEPwD scholarship-scheme artwork.

The official scheme source links remain the authority for current rules and application dates. The full design rationale is in `docs/DESIGN-REDESIGN-PLAN.md`.


## Dark product redesign

The current experience is a dark editorial neo-brutalist workspace with a floating translucent navigation layer. The content surfaces remain opaque for legibility. The overview contains an interactive explanation of the three actual product stages (student details, scholarship rule comparison and preparation actions), a deadline module sourced from explicit student-deadline fields, and a category chart computed from the five curated scheme records in `lib/scholarships.ts`. The category chart is not a national distribution or user-outcome metric.

The design research and implementation decisions are recorded in `docs/DARK-REDESIGN-PLAN.md`.
