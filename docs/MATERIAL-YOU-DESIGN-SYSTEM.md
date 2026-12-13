# CampusPulse Material You / Material 3 Expressive design system

This is a web adaptation of documented Material You and Material 3 Expressive principles. Android 17/18 are a visual and adaptive-design reference, not a claim that this website duplicates the Android System UI or implements undocumented Android features.

## Research basis

- Google Design describes M3 Expressive as a research-led system informed by 46 studies and more than 18,000 participants. Its expressive levers are colour, shape, size, motion and containment. The research also warns that expression must respect familiar interaction patterns and the context of the task.
- The Android Developers Material 3 guidance describes five key colours and tonal palettes, semantic colour roles, tonal elevation alongside restrained shadows, and adaptive navigation: bottom navigation for compact devices, navigation rail for medium screens, and drawers for larger layouts.
- Android 17's official release direction is adaptive-first, including large-screen resizing and navigation adaptation. Android 18 Beta 1 was released 3 December 2026 and its published changes focus on platform behaviour, privacy, font customisation and adaptive form factors; it does not announce a replacement Material visual language.
- Google's Pixel Drop coverage of Material 3 Expressive and the Google Design M3 Expressive introduction video were used as visual references for real Quick Settings, notification, tile and app-control compositions.

## Foundations

### Semantic color architecture
- Primary: cobalt/electric blue for key actions, active navigation and keyboard focus.
- Secondary: teal for positive progress and verified-source states.
- Tertiary: magenta/rose for expressive contrast and selected feature areas.
- Supporting roles: purple, coral, orange, yellow, green and blue containers, each paired with legible foreground tokens.
- Surface roles: warm near-white, lavender-tinted container levels, surface-variant and inverse-surface roles.
- Status roles: success, warning, error and information have dedicated tokens and paired foregrounds.
- Saturated backgrounds are used selectively for page-level focus and important shortcuts. Routine forms, reading and long data lists remain calmer.

### Typography
Roboto is the primary typeface, using display, headline, title, body and label tokens. Flexible line wrapping is preferred over fixed-height text frames so content adapts to viewport widths and different typeface metrics.

### Shape and spacing
- Shape scale: 8, 12, 16, 22, 28 and 34 px, with pill only where the interaction warrants it.
- Spacing rhythm: 4 px base unit; common steps 8, 12, 16, 20, 24, 32 and 40 px.
- Circular or rounded-square icon containers are used when they clarify function or group a shortcut; decorative geometry is not added without purpose.

### Elevation and motion
Surface tone and containment establish hierarchy first. Shadows are low-contrast and used only for menus, sheets and subtle separation. Motion communicates state changes, press feedback, selection and route transitions. All nonessential motion respects `prefers-reduced-motion`.

## Adaptive navigation
- Wide desktop: horizontal app bar with primary destinations, workspace menu, language selector and profile.
- Medium screens / tablet: labelled navigation rail for primary and workspace routes, preserving main content width.
- Compact screens: four-destination bottom navigation plus a workspace sheet for secondary routes and language selection.
- The workspace sheet closes on Escape, route navigation and explicit close; keyboard focus remains within the open sheet.

## Route-specific page composition
- Dashboard: solid cobalt hero, real eligibility and directory actions, local saved/reminder counts, source-snapshot deadlines and scheme category totals.
- Scholarship directory: solid teal introduction, official-source context, category filtering, search and data-backed scheme cards.
- Scholarship details: published criteria, required document preparation, caveats, indicative support data and official nodal-office links.
- Student services: solid rose introduction, working category shortcuts, featured provider resources and searchable/filterable service directory.
- Eligibility, document review and rejection analysis: calm, focused form layouts with clear privacy, consent, error and result states.
- Tracker, planner and profile: data-dense but readable workspace layouts with local-storage behaviour preserved.

## Component patterns
- Buttons: filled primary, tonal secondary, outlined/tertiary and text styles with pressed, focus, disabled and loading states.
- Inputs: clear labels, helper text, 48 px baseline height, outlined focus and validation feedback.
- Cards: different treatment by role; real data and clear actions rather than blank image frames or decorative placeholder content.
- Chips: compact filters and selected states with semantic container/foreground pairs.
- Status: success, warning, issue and information states use dedicated semantic tokens.
- Dropdowns and sheets: anchored, keyboard-dismissable, focus-managed and separated through surface tone/elevation.
- Icons: Lucide family with consistent stroke weights; use context-specific icons rather than emojis or unrelated illustrations.

## Official references
- Google Design — Expressive Design research: https://design.google/library/expressive-material-design-google-research
- Material 3 in Jetpack Compose: https://developer.android.com/develop/ui/compose/designsystems/material3
- Material Design 3 Expressive: https://m3.material.io/
- Google Pixel — Material 3 Expressive Pixel Drop: https://blog.google/intl/en-in/products/hardware/material-3-expressive-updates-in-the-latest-pixel-drop/
- Google Design — Introducing Material 3 Expressive: https://www.youtube.com/watch?v=n17dnMChX14
- Android 17 official release direction: https://android-developers.googleblog.com/2026/06/Android-17.html
- Android 18 Beta 1 release notes: https://developer.android.com/about/versions/18/release-notes

Android 18 Beta 1 is an evolving platform release. Unannounced Android system visual features are not treated as established guidance.

## Public landing page — hero and storytelling direction

The home page now uses a deliberate editorial split hero rather than a centered headline over a generic gradient:
- Left column: one clear value proposition, short explanation, a primary directory action and a secondary eligibility action.
- Right column: an illustrated product-preview composition built from real CampusPulse interface concepts. This makes the service tangible without using stock photography or pretending that sample metrics are live data.
- Supporting section: a four-card bento grid gives equal visual weight to the four actual user journeys; the cards link to existing routes.
- Process section: a clear three-step horizontal journey on desktop, stacked on smaller screens.
- Service section: an editorial text-and-support-board split, followed by one strong closing action.

Research references used:
- HeroGrids' hero pattern library was reviewed for split-screen and product-preview hero compositions.
- Hero-section UX guidance was used to keep one primary message, visible actions, and a layout that reflows deliberately on mobile.
- Curated section-design galleries were used as secondary reference for product-preview floating cards and bento-style feature blocks.

The implementation uses bold, solid cobalt, yellow, coral, mint and deep-indigo color fields. Color is reserved for the hero, feature cards and important actions; reading sections retain calmer neutral surfaces. The preview illustration is decorative and contains no fabricated live statistics or eligibility claims.
