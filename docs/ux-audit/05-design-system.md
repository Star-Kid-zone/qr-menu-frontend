# 05 — Design System

**Direction:** keep the current identity and execute it consistently:
- indigo primary;
- cool neutral greys;
- white cards;
- Plus Jakarta Sans;
- the light/dark toggle.

The system already has most of the right tokens in `src/app/globals.css`, but the codebase bypasses them: for example 591 arbitrary `text-[Npx]` sizes, 846 raw palette colours and 18 hand-built dialogs. This document defines **one** source of truth and the rules for using it.

> The guest-facing pages (`/{slug}`, menu) have per-restaurant themes and are **out of scope** here, except for the shared consistency rules in 06 §24–25.

---

## 1. Typography

**Font family:**
- **Plus Jakarta Sans** for all admin UI.
- Monospace for codes and URLs: a system mono stack (`ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`) until a mono font is actually loaded. Today `--font-mono` names "JetBrains Mono", which is never loaded.
- Load only what the admin uses. Fraunces, Newsreader, Outfit and Space Mono are loaded on every page today. Move them to the guest-theme layouts that need them.

| Token (existing utility) | Size / line | Weight | Use for |
|---|---|---|---|
| `text-display` | 32 / 40 | 700 | Marketing / empty-state hero only |
| `text-h1` | 24 / 32 | 700 | **Page title** (one per page) |
| `text-h2` | 20 / 28 | 600 | Section title |
| `text-h3` | 16 / 24 | 600 | Card title, dialog title |
| `text-body` | 14 / 20 | 400 | Body text, table cells, inputs |
| `text-body-medium` | 14 / 20 | 500 | **Labels**, buttons, nav items |
| `text-caption` | 12 / 16 | 500 | Secondary text, helper text, metadata, badges |
| `text-overline` | 11 / 16 | 600 | Rare: small group headers (e.g., sidebar "TEAM"). Max **one** per card. |

**Rules**
1. **Minimum size is 12 px** for anything a user must read, and 11 px only for `text-overline`. Remove `text-[8px]`, `[9px]` and `[10px]`.
2. **Sentence case** for labels, buttons, tabs, chips and headings. ALL CAPS only via `text-overline`.
3. **One `<h1>` per page**, rendered by `PageHeader`. The top bar shows breadcrumb text, not a heading.
4. Numbers in tables and statistics use `.tabular-figures`.
5. **Helper text** is `text-caption text-muted-foreground`, placed **under** the field. **Error text** is `text-caption text-destructive`, with an icon.

---

## 2. Spacing

Scale (Tailwind steps): **4 · 8 · 12 · 16 · 24 · 32 · 48 · 64 px** → `1 · 2 · 3 · 4 · 6 · 8 · 12 · 16`.

| Context | Value |
|---|---|
| Inside a button / chip | 8 × 12 (sm), 8 × 16 (md) |
| Between a label and its field | 8 |
| Between fields in a form | 16 (vertical), 16 (column gap) |
| Card padding | 24 desktop · 16 mobile |
| Between cards in a section | 16 |
| Between page sections | 32 |
| Page header → first content | 24 |
| Page padding | 32 desktop · 24 tablet · 16 mobile |

Ban odd steps (`p-5`, `gap-7`, `mt-[18px]`) in new code.

---

## 3. Colour

Keep the HSL tokens; restrict their **use**.

| Token | Light | Dark | Use only for |
|---|---|---|---|
| `primary` | 243 75% 59% | 243 75% 65% | **One** primary button per view, active nav, links, focus ring, selected state |
| `accent` / `accent-foreground` | 243 75% 94% / 30% | 243 75% 20% / 85% | Selected chips, active nav background, subtle highlights |
| `background` | 240 5% 96% | 240 10% 4% | App canvas |
| `card` | white | 240 10% 8% | Surfaces |
| `muted` / `muted-foreground` | 240 5% 92% / 40% | 240 10% 15% / 65% | Secondary surfaces / secondary text (≥ 12 px only) |
| `border` / `input` | 240 5% 84% | 240 10% 20% | Dividers, input borders |
| `success` | 152 68% 35% | 152 55% 48% | "Online", "Available", "Done" |
| `warning` (+ `warning-foreground`) | 38 98% 50% | 38 90% 58% | "Needs attention", "Reconnect needed" — text uses `warning-foreground` for contrast |
| `info` | 200 90% 40% | 200 90% 60% | Neutral notices |
| `destructive` | 350 88% 54% | 350 85% 62% | Delete / remove / errors **only** |

**Rules**
1. **No raw palette classes** (`bg-red-500`, `text-emerald-600` …) in admin features. Exception: third-party brand colours (Instagram, Facebook, Google), which go into named tokens: `--brand-instagram` and similar.
2. Remove the legacy aliases `clay-*`, `bg-clay-gradient*` and the `neu`/`clay` shadows after migration.
3. Status is never shown by colour alone. Always pair it with text or an icon (e.g., "● Online").
4. Contrast targets:
   - Body text **4.5:1**.
   - Large text and UI component boundaries **3:1**.
   - `muted-foreground` on `muted` must be checked at 12 px. Today the grey-on-grey chips fail; use `foreground` text on `muted` chips.

---

## 4. Radius & elevation

| Token | Value | Use |
|---|---|---|
| `rounded-md` (`--radius`) | 8 px | Inputs, buttons, chips |
| `rounded-lg` (`--radius-lg`) | 12 px | Cards, dialogs, drawers, menus |
| `rounded-full` | — | Avatars, status dots, pill toggles only |

Fix the self-referencing `@theme` radius mapping. Remove `rounded-[1.5rem]`, `rounded-[2rem]` and `rounded-2xl` variants from dialogs and cards.

Elevation:
- **`shadow-sm`** for cards (or border only).
- **`shadow-lg`** for popovers, menus, dialogs and drawers.
- No hover-lift (`hover:-translate-y-0.5`) on non-clickable cards.

---

## 5. Layout

| Element | Spec |
|---|---|
| **Sidebar** | 272 px expanded (existing 17 rem), 72 px collapsed. **Expanded by default** at ≥ 1280 px, collapsed at 1024–1279, drawer below 1024. Remember the user's choice. Same component for admin and super admin (merge the two 80%-duplicate files). |
| **Top bar** | 56 px. Left: menu toggle (drawer only) + breadcrumb. Right: restaurant switcher (if > 1), help, **account menu** (name, role, theme, sign out). |
| **Content width** | Max **1280 px** for list/dashboard pages, **880 px** for forms and settings, centred. The current 1800 px max lets lines and grids stretch too far on large screens. |
| **Page padding** | 32 / 24 / 16 px (desktop / tablet / mobile) |
| **Page header** | Title (h1) + one-line description + primary action (right). Secondary actions grouped in a "⋯ More" menu when > 2. Optional tabs directly under the header. |
| **Grid** | 12 columns, 24 px gutter (16 px mobile). Statistic tiles: max 4 per row. Card grids: 3 columns at ≥ 1280, 2 at ≥ 768, 1 below. |
| **Preview panel** (Website, Dish, Social) | 360 px right column at ≥ 1280. Below that, a "Preview" button opening a sheet (exists on Website; reuse it). |
| **Breakpoints** | `sm` 640 · `md` 768 · `lg` 1024 · `xl` 1280 · `2xl` 1536. Retire `xxs`, `xs` and `sm-mobile` (used 34 times in total) unless a guest template needs them. |

---

## 6. Components

Standards for each shared primitive in `src/components/ui`. **"Status" says what work is needed.**

| Component | Standard | Status |
|---|---|---|
| **PageContainer** | Applies max-width + padding by `variant="list" \| "form"` | Exists, used in 2 files → use on every page |
| **PageHeader** | `title`, `description`, `primaryAction`, `secondaryActions[]` (overflow into ⋯), `breadcrumb`, `tabs` slot. Renders the only `<h1>`. | Exists, used in 27 → use on all; remove hand-rolled headers (9 files) |
| **SectionHeader** | `title` (h2), optional description and action | Exists, used 0 times → adopt |
| **Card** | Header (title + optional action link) · body · optional footer with actions right-aligned | Exists |
| **Button** | Variants: `primary`, `secondary` (outline), `ghost`, `destructive`. Sizes: `sm` 32 px, `md` 40 px, `lg` 44 px. Icon-only buttons need `aria-label`. One `icon` prop. | Remove `danger`/`subtle` duplicates and 6 icon-prop aliases |
| **IconButton** | 40 × 40 (44 on touch), required `label` → `aria-label` + tooltip | New thin wrapper over Button |
| **FormField** | `label` (required), `htmlFor` (**required**, auto-generated id), `hint`, `error`, `required` marker shown as "(required)" text or an asterisk with a legend | Make `htmlFor` mandatory |
| **Input / Select / Textarea** | 40 px height, visible focus ring `ring-2 ring-primary/40`, `invalid` style. Implement `startSlot`/`endSlot` or remove them (currently dropped silently). | Fix focus ring |
| **Toggle / Switch** | Visible label to the left, state text optional. Use for on/off settings only. | `ToggleCard` exists |
| **Tabs** | Underline tabs for page-level sections (max 6, never scrolled at ≥ 1024). Segmented control for 2–3 view options. `role="tablist"`. | `SubTabPills`, `ScrollableTabRow` → consolidate |
| **Table** | Use `TableContainer` for lists of records. On < 768 px, render rows as stacked cards **instead of** (not in addition to) the table. | Fix duplicate render on Menu |
| **Modal (Dialog)** | Shared `Modal` only: `role="dialog"`, focus trap, Esc, focus restore, scroll lock. Header: title (h3) + close. Footer: secondary left of primary, right-aligned. Width sm 480 / md 640 / lg 800. | Replace 18 hand-rolled overlays |
| **Drawer** | Right side, 480 px (full-width on mobile), same a11y contract as Modal | New: build on Modal |
| **ConfirmationDialog** | Props: `tone` (`destructive` \| `default`), `title`, `consequence` text, `confirmLabel` naming the object/action, optional `typeToConfirm` | Today always shows a red bin icon → add `tone` |
| **Badge** | Tones: neutral, info, success, warning, danger. 12 px, sentence case, optional dot. | Today 9 px uppercase → fix |
| **Notice (inline alert)** | Tones: info, success, warning, error. Title + text + optional action. Used for page/card-level messages that must persist. | Exists, used 0 times → adopt. Delete `StatusMessage`. |
| **Toast** | One per action, 4 s (errors 6 s, with action). Optional **Undo**. | Exists |
| **EmptyState** | Icon, title, one sentence, one primary action matching the header label. Variants: `first-run`, `no-results` (with Clear filters), `error` (with Try again), `no-permission`. | Add `error` + `no-permission` variants |
| **Skeleton / loading** | Skeleton matching the final layout for page loads. Spinner only inside buttons. No full-screen blurred overlay after login. | Remove `GlobalLoaderOverlay` blur for normal navigation |
| **Navigation item** | Icon + label always visible when expanded. `aria-current="page"` on active. Visible focus style. Optional description only in the super admin. | Merge two sidebars |
| **Account menu** | Avatar + name + role → menu: Theme (Light/Dark/System), Help, Sign out | New |

---

## 7. Motion

- Define the tokens that code already references:
  - `--duration-fast: 120ms`, `--duration-base: 200ms`, `--duration-slow: 320ms`.
  - `--ease-out: cubic-bezier(.16,1,.3,1)`.
  - Today `duration-base` and `lib/motion.ts` point at nothing.
- Either install `tw-animate-css` or remove the `animate-in / zoom-in / slide-in-*` classes. Today they do nothing.
- Respect `prefers-reduced-motion` for Framer Motion too, not only CSS keyframes.

## 8. Icons

- **Phosphor only** (`react-icons/pi`), Regular weight in content and Bold in navigation.
- Replace the `hi`, `lu`, `ri`, `si` and `md` imports (19 files), including in `Modal` and `ConfirmationDialog`.
- Icon size: 16 px inline, 20 px in buttons/nav, 24 px in empty states.

## 9. Accessibility standards

| Area | Standard |
|---|---|
| Touch targets | ≥ 44 × 44 px on touch layouts; ≥ 24 × 24 with spacing on desktop (WCAG 2.5.8). Today: filter chips are 24–26 px high and row actions are 28 px. |
| Focus | Visible custom ring (`ring-2 ring-primary/40 ring-offset-2`) on every interactive element. Remove bare `outline-none` (53 files). |
| Skip link | "Skip to content" as the first focusable element in both shells. |
| Labels | Every input has a programmatic label. Placeholders are examples, never labels. |
| Dialogs & drawers | Focus trap, Esc, return focus, `aria-labelledby`. Mobile sidebar drawer included. |
| Live feedback | Toasts `role="status"` (exists). Inline errors linked via `aria-describedby`. |
| Colour | Never the only signal. Contrast as in §3. |
| Headings | One h1; logical h2/h3 order. |
| Language | Plain words; no internal keys in messages ("does not have access to 'analytics'"). |
