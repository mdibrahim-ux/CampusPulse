# CampusPulse Material You design system

This web system is inspired by documented Material You and Material 3 Expressive foundations. It is a web adaptation, not a claim that any unreleased Android interface has been reproduced.

## Foundations

### Color roles
- Primary: electric blue for key actions, active navigation and focus states.
- Secondary: teal for positive progression, verified references and supporting actions.
- Tertiary: magenta / rose for expressive contrast and selected feature areas.
- Supporting expressive containers: purple, coral, orange, yellow, blue and green.
- Neutral surfaces: warm near-white, lavender-tinted surface containers and charcoal ink.
- Every saturated container has a paired foreground token. Use the matching foreground role for text and icons.

### Typography
Roboto is the base family. Use display headings for page-level emphasis, headline / title levels for section hierarchy, body for explanatory copy and label sizes for controls. Keep body copy readable and avoid reducing essential helper text below 10 px.

### Shape and spacing
- Shape scale: 8, 12, 16, 22, 28 and 34 px, plus full pill.
- Spacing rhythm: 4 px base unit; components use 8 / 12 / 16 / 20 / 24 / 32 / 40 px.
- Circular containers are for compact action icons; rounded rectangles support larger icon and content groups.
- Do not use heavy black outlines or hard offset shadows.

### Elevation and motion
Use surface tone and shape before shadow. Shadows are low contrast and reserved for floating menus, focused overlays and subtle hover separation. Motion communicates entry, selection, press and navigation, while respecting reduced-motion preferences.

## Navigation and adaptive layouts
- Large screens: horizontal app bar, primary links, workspace dropdown, language selector and profile.
- Compact screens: primary bottom navigation with four destinations plus a workspace sheet for saved items, planner, document review, rejection help and profile.
- Dense forms and data layouts collapse to one column on narrow widths; they do not simply scale down.

## Component patterns
- Buttons: filled primary, tonal secondary and transparent text actions, all pill-shaped with focus / pressed / disabled states.
- Inputs: outlined fields with clear labels, 48 px minimum control height, visible focus and error states.
- Cards: semantic container roles to group related content, with internal dividers and hierarchy instead of repetitive blank white cards.
- Chips: pill selection with distinct selected states and readable foreground / background pairs.
- Status: semantic teal, amber, rose and blue containers for success, caution, issue and informational states.
- Dialogs / sheets / dropdowns: anchored, keyboard-dismissable and separated through surface tone and elevation.
- Icons: Lucide icons with consistent stroke weight and aligned circular or rounded-square containers.

## References
- Material 3 in Jetpack Compose: https://developer.android.com/develop/ui/compose/designsystems/material3
- Material Design 3 Expressive: https://m3.material.io/
- Android 17 December 2026 customization update: https://blog.google/products-and-platforms/platforms/android/android-17-december-2026-release/
- Android 18 Beta 1 release notes: https://developer.android.com/about/versions/18/release-notes

Android 18 Beta 1 is an evolving platform release. Android-specific changes not documented by Google are not treated as established interface patterns.