# 09 — Design Pattern: "The back office"

This file defines the visual and writing rules for the restaurant admin and super admin. [05-design-system.md](./05-design-system.md) holds the tokens and component specs; this file says **how to use them**. Every UI change is checked against it.

## 1. Subject, audience, job

| | |
|---|---|
| **Subject** | The back office of an independent restaurant. |
| **Audience** | Owners and managers who aren't designers or developers, plus floor staff working on a phone between services. |
| **Primary job** | Get one task done in under a minute: change a price, reply to a review, tick the opening checklist. Then get back to the floor. |

## 2. The decision this pattern makes

The current UI is built from a generic "SaaS card kit". Everything is chopped into identical rounded cards with soft shadows. Each section gets a tracked ALL-CAPS eyebrow ("PULSE MONITOR", "COMMUNICATION HUB"). Gradient washes, blur blobs and monospace data labels sit on top, and the copy sounds like a product launch ("Global Intelligence & Telemetry").

The pattern swaps that for **a quiet working surface**:

- **Hierarchy comes from type and space, not boxes.**
  - A page is a column of left-aligned sections: a heading, a sentence of context, the content.
  - Sections are separated by space (32px), not borders.
- **Cards are reserved for real objects.**
  - A dish, a review, a team member, a payment method are each a card.
  - "Settings", "Statistics" and "Additional information" are not objects, so they aren't cards.
- **One accent per screen.**
  - Indigo is used for the single primary action, the active nav item, links and focus.
  - Everything else is neutral.
- **The one bold element is the restaurant itself.**
  - The shell shows the restaurant's own name and whether its website is online.
  - That is the thing an owner cares about, so it gets the emphasis. Nothing else competes.

## 3. Rules

### Layout
1. Left-align text. Centre only empty states and single-purpose auth screens.
2. Keep one page header per page: the title (the only `<h1>`), one sentence, and the primary action at the top right.
3. Don't put more than one primary (filled indigo) button on a screen. Everything else is secondary, ghost, or in a "More" menu.
4. Use only the spacing scale: 4 · 8 · 12 · 16 · 24 · 32 · 48. Sections 32, cards 24 (16 on mobile), fields 16, label→field 8.
5. Corners: 8px for controls (inputs, buttons, chips), 12px for objects (cards, dialogs). Never 16px+ and never `rounded-[2rem]`.
6. Shadows only on things that float: menus, dialogs, drawers, toasts. Cards use a 1px border or nothing.
7. Don't add wrapper `<div>`s that only add a border, padding or `flex` around a single child. Apply the style to the child, or drop it.

### Type
8. Use the type tokens only (`text-h1`, `h2`, `h3`, `body`, `body-medium`, `caption`). The minimum is 12px.
9. Use sentence case everywhere: labels, buttons, tabs, headings.
10. Don't use ALL-CAPS eyebrows or tracked-out labels above headings. If a heading needs a label to make sense, rewrite the heading.
11. Don't accent one word in a heading (no single bold, coloured or italic word).
12. Use monospace only for things people copy or type exactly: codes, web addresses.

### Colour
13. Use semantic tokens only (`primary`, `muted`, `success`, `warning`, `destructive`, …). No raw palette classes like `bg-amber-500`, and no hex values in `className`.
14. Third-party brand colours (Instagram, Google) go in named tokens and appear only on that brand's mark.
15. Never show status by colour alone. Pair it with a word: "● Online", "Sold out".
16. Notices keep body text in the foreground colour. The tone lives in the icon and the left rule.
17. No gradient washes, blur blobs, glows or decorative patterns in the admin.

### Motion
18. Motion only answers an action: opening, closing, confirming, or what changed.
19. No entrance animations on page sections, no hover lifts on cards, no endless background motion. Always respect `prefers-reduced-motion`.

### Words
20. Name things by what the restaurant does, not how the system is built. Use the glossary in [03 §5](./03-proposed-information-architecture.md#5-terminology-glossary).
21. Buttons say exactly what happens, and the toast repeats the verb: **Post now** → "Posted to Instagram". **Change 34 prices** → "34 prices changed".
22. Banned in UI copy: *intelligence, telemetry, infrastructure, suite, hub, engine, launchpad, vault, dispatch, synthesize, seamless, supercharge, empower, elevate, unleash, robust, leverage, magic, powered by <vendor>*. Also banned: model and vendor names (Gemini 2.5 Flash, CDP, OAuth) outside super admin settings.
23. Errors say what happened and what to do next: "We couldn't load your menu. Check your connection and try again." Don't apologise ("Oops!") and don't be vague ("Something went wrong").
24. Empty states invite the next action in one sentence and one button.
25. No exclamation marks in system messages ("Reply submitted!" becomes "Reply posted on Google").

## 4. Before and after (applied so far)

| Screen | Before | After |
|---|---|---|
| Sign-in side panel | ALL-CAPS "✦ WELCOME BACK" eyebrow, gradient wash + radial glow, two blur blobs, 3 feature chips, endless zoom | Photo, one flat scrim, a heading and one sentence |
| Sign-in form | Fake `••••••••` placeholder, hidden staff checkbox, toast errors | Empty fields, Show/Hide, one form for everyone, inline error |
| Notice | Amber text on amber background (fails contrast) | Body-colour text; tone in icon + left rule; `role="alert"` for errors |
| Form labels | `PHONE NUMBER` (caption, uppercase, tracked) | "Phone number" (body-medium, sentence case); "Required" in words |
| Dialogs | 2rem radius, black-weight 24px title, heavy shadow, blur scrim, no-op animation classes | 12px radius, `text-h2` title, `shadow-lg`, flat scrim |
| Confirmations | Big red bin icon on every dialog, even "Post now" | Text-first; red only for destructive; type-to-confirm for suspend |
| Bulk price | "Bulk Price Adjustment", warning paragraph | "Change prices in bulk", live before → after preview, button "Change 34 prices" |

## 5. Baseline to burn down

Measured on 4 Nov 2026 by `slop-scan.mjs` over 241 admin `.tsx` files (guest templates and marketing excluded). Each sprint must lower these numbers and never raise them.

| Rule | Count |
|---|---|
| Odd spacing steps (5, 7, 3.5, 4.5…) | 848 |
| Raw palette colours | 518 |
| Arbitrary font sizes `text-[Npx]` | 382 |
| Raw `<button>` | 248 |
| ALL-CAPS tracked labels | 163 |
| Oversized radius | 89 |
| Arbitrary spacing values | 47 |
| Hex in className | 28 |
| Hand-rolled overlays | 26 |
| Gradient washes | 26 |
| Heavy shadows | 23 |
| Hover lifts | 12 |
| Banned copy words (excluding code false positives) | ~30 |

### Progress

| Rule | Baseline (Sprint 1) | After Sprint 2 | After Sprint 6 |
|---|---|---|---|
| Odd spacing steps | 848 | 220 | 185 |
| Raw palette colours | 518 | 55 | 38 |
| Arbitrary font sizes | 382 | 34 | 32 |
| Raw `<button>` | 248 | 247 | 209 |
| ALL-CAPS tracked labels | 163 | 12 | 11 |
| Hand-rolled overlays | 26 | 24 | 3 (Modal itself, mobile menu drawer, loading overlay) |
| Hover lifts | 12 | 4 | 1 (loading screen picker) |
| Banned copy words in admin UI | ~30 | ~6 | 0 visible (remaining hits are code identifiers such as `React.Dispatch` and the `vault` tab id) |
| ESLint errors (whole frontend) | 177 | – | 1 (see below) |

What remains is mostly allowed by the rules:
- The spacing count is mainly 2px steps (`py-0.5`, `mt-0.5`) in badges and tight rows, and `pl-9` making room for a search icon.
- The raw colours are dark backdrops behind photos and videos, and the Instagram-style gradient in Compose. Both imitate something specific on purpose.
- Guest templates, phone previews, the Instagram post mock-up and loading screens are excluded from the scan, because they imitate other visual languages.

The one ESLint error left is in `ListReviewPage.tsx`: the page opens the settings panel after the Google sign-in redirect by reading the address bar in an effect. Every alternative either causes a hydration mismatch or changes when the panel opens.

### Permissions on first render

`usePermissions()` returns `ready: false` on the server and during hydration. While it is false, `permissions` is `null`, which also means "owner", so any request that depends on a permission must wait for `ready`. `PermissionGuard` renders nothing until then.

### Marketing page

Rebuilt from scratch (`features/marketing/`). It uses the product's own tokens and typeface, so it follows dark mode and looks like the dashboard people sign in to. All copy lives in `content.ts`, and every line there describes something the product does today. There are no stats, testimonials, pricing, ordering or table payments. Add a claim only after checking the code.

The hero illustration is a printed table card next to the guest menu on a phone. The QR pattern is decorative and doesn't encode a link. The phone shows only real menu features: search, categories, veg/non-veg marks, spice level, Pay bill and Review.

### Dialogs

Every dialog uses `Modal` (or `ConfirmationDialog`, which is built on it): title, optional description, body, and a `ModalFooter` with Cancel on the left of the primary action. No `window.confirm`. Anything that deletes data asks first and says what else disappears with it.
