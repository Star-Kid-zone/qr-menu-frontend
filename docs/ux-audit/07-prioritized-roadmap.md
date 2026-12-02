# 07 — Prioritized UX Roadmap

## Priority levels
- **P0:** blocks, misleads or risks harm.
- **P1:** major friction.
- **P2:** consistency.
- **P3:** polish.

## Complexity
- **S:** ≤ 1 day.
- **M:** 2–4 days.
- **L:** 1–2 weeks.

Complexity covers frontend work unless marked **BE**, which needs a backend change. BE items touch business logic, so they need your explicit approval.

## Shared dependencies
Most items rely on four foundation pieces:
- **DS-1:** design-system foundation.
- **NAV:** shell and navigation rework.
- **CONF:** confirmation patterns.
- **FB:** feedback patterns.

These are described in [08](./08-implementation-plan.md).

---

## P0 — Critical usability problems

| ID | Page / component | Current problem | Proposed solution | Why necessary | User benefit | Cx | Depends on |
|---|---|---|---|---|---|---|---|
| P0-1 | Login redirect + `PermissionGuard` | Staff land on the Dashboard and get a 403. "Back to Dashboard" loops back to the same 403. The error shows the internal key "analytics". | Redirect each role to its landing page (03 §4). Guard `/admin/home` too. The no-permission state links to the role's home and uses plain language. | Staff's very first screen is an error. | Staff can start work right after signing in. | S | — |
| P0-2 | Website hub (and every data page) | A load failure shows the first-run "Create your workspace" state. | Separate the `loading` / `error` / `empty` states. Show the error with Try again; never offer to create on error. | Owners may create a new restaurant believing their site is gone. | No false alarms; no accidental duplicate restaurants. | S | FB |
| P0-3 | Social "Publish now" / history "Publish now" / "Cancel"; Reviews "Send reply", both "Auto-reply" buttons; Menu "Bulk price"; super admin "Freeze account" | Irreversible public or bulk actions run on one click. | Confirmation dialog stating the consequence. Bulk price shows a before/after preview and the item count. "Suspend" requires typing the restaurant name. | These post publicly, change every price, or lock a restaurant out, and can't be undone. | Prevents costly mistakes. | M | CONF |
| P0-4 | Shifts (manager) | The staff dropdown is empty because `GET /staff` is owner-only; there's no error. | **BE:** allow managers to read the team list. **FE:** show load errors inside the dialog. | Managers can't do a core task. | Rosters can be built by managers. | S + BE | FB |
| P0-5 | Forgot password | The flow ends after "send"; there's no screen to reset. | Add the "Enter code + new password" step using the existing `resetPassword` service. Make the copy consistent ("code"). | Locked-out users can't recover their account. | Self-service recovery. | M | — |
| P0-6 | Register | The verification code is displayed on screen and in a toast. | Hide it behind a dev-only environment flag. | It defeats verification if shipped. | Real phone verification. | S | — |

---

## P1 — Major UX improvements

| ID | Page / component | Current problem | Proposed solution | Why | Benefit | Cx | Depends on |
|---|---|---|---|---|---|---|---|
| P1-1 | Sidebar + top bar (both shells) | Icons-only by default; wrong identity ("Administrator") for staff; vague groups; no account menu; duplicate H1; wrong titles ("312", "Editpayment"). | One shared `AppSidebar`, expanded by default, new IA labels (03 §2). Top bar shows a breadcrumb and an account menu with real name and role. One H1 per page. | Navigation is the map of the product. | Users find features by reading, not guessing. | M | DS-1 |
| P1-2 | Website hub | 9 mixed tabs; two levels of Edit; key controls hidden under "Additional information". | Restructure into Look & feel / Content / Offers / Address & QR codes. Readable values with one Edit per card. Keep the live preview. | Main congestion problem. | Owners change the look or content in 2 clicks. | L | NAV, DS-1 |
| P1-3 | Settings (new grouping) | Business facts, tax, payment and account connections are scattered across Website, Payments, Marketing and Reviews. | Create a Settings area that reuses the existing forms (03 §2, 06 §11). | Separates set-once facts from daily work. | One predictable place for configuration. | M | P1-2 |
| P1-4 | QR codes | A separate page with 4 different names; not print-ready by default; jargon. | Move it into Website › Address & QR codes. Print-size presets (default Medium ≈ 6 cm). Plain labels. | QR and address belong together, so changing the address can warn about reprinting. | QR codes print correctly the first time. | M | P1-2 |
| P1-5 | Bill payment | 3 pages for one setting; "Add" overwrites silently; double toast on remove. | One inline-edit card in Settings; Remove in ⋯ with a confirmation. | Fewer pages, safer. | Set up in under a minute. | S | P1-3, CONF |
| P1-6 | Reviews | Two Google concepts; vendor and model names shown; 5 primary buttons; no filters; reply possible while not connected. | Filters (Needs reply default), a Reply drawer with "Suggest a reply", Google connection moved to Settings, and an auto-reply drawer. | Highest-complexity daily page. | Owners clear unanswered reviews quickly. | M | P1-3, CONF |
| P1-7 | Social posts | Full composer shows with 0 accounts; jargon; duplicate buttons; fake likes in the preview. | Connect-first empty state; simplified single-page composer; connections moved to Settings; plain wording. | The page is unusable until you know the hidden order of steps. | First post in minutes. | M | P1-3, CONF |
| P1-8 | Menu list | 8 header controls; unlabelled industry select; sold-out toggle hard to find; **mobile renders the list twice**. | "Add dish" + "More ▾"; labelled "On menu" switch; category dropdown; fix the duplicate render; restaurant type moves to Settings. | Most-used page. | Faster daily menu upkeep. | M | DS-1 |
| P1-9 | Add / Edit dish | Toast-only validation; "$" hard-coded; labels not linked; Add and Edit differ. | One shared form page; inline errors; currency from settings; collapsed "More details". | Frequent task. | Fewer failed saves; correct prices. | M | DS-1, FB |
| P1-10 | Global copy | Developer vocabulary across the app. | Apply the glossary (03 §5) to labels, toasts and empty states. | First-time users can't decode the UI. | Self-explanatory screens. | M | — |
| P1-11 | Feedback pattern | Double or contradictory toasts; inline `Notice` unused; errors only shown as toasts. | One toast per action, owned by the request site. Inline `Notice` for persistent errors. Field-level errors. | Trust in what the app says. | Users know exactly what happened. | M | FB |
| P1-12 | Home (Dashboard) | No purpose or next step; mislabelled metrics; ambiguous chart. | Status card, setup progress (derived from existing data) and honest insights (06 §1). | First impression for every owner. | Owners know what to do next. | M | NAV |
| P1-13 | Login | Hidden staff checkbox; fake password placeholder. | Owner / Team member segmented control; inline errors with a "switch role" hint. *(Optional **BE:** auto-detect role.)* | Most frequent staff failure point. | Fewer failed sign-ins. | S | — |
| P1-14 | Super admin Restaurant detail | 9 tabs; titled with the person; destructive actions exposed; contradictory hours. | 6 tabs; restaurant as the title; ⋯ menu for Suspend; one hours display. | Main support tool. | Faster support, fewer mistakes. | M | CONF |
| P1-15 | Super admin nav + Weekly posters | Orphan page; jargon; terms differ between menu, page and route. | Grouped nav (03 §3); add Weekly posters; rename to Restaurants / Announcements / Starter menus. | Can't find features. | Complete, consistent admin. | S | P1-1 |

---

## P2 — Consistency improvements

| ID | Page / component | Problem | Solution | Why | Benefit | Cx | Depends on |
|---|---|---|---|---|---|---|---|
| P2-1 | All dialogs | 18 hand-built overlays without dialog role, Esc or focus trap; three visual styles. | Migrate to the shared `Modal` / `Drawer` (a11y contract). | Accessibility and consistency. | Keyboard and screen-reader users can use every dialog. | L | DS-1 |
| P2-2 | All forms | Labels not linked; inconsistent required markers; mixed form components. | `FormField` with a mandatory `htmlFor`; "(required)" convention; inline errors. | WCAG 1.3.1 / 3.3.1. | Clear forms for everyone. | M | DS-1 |
| P2-3 | Page headers | PageHeader vs 9 hand-rolled `<h1>`s vs the top-bar `<h1>`. | `PageHeader` everywhere; top bar shows a breadcrumb only. | One structure per page. | Predictable layout. | S | P1-1 |
| P2-4 | Typography | `text-[8–11px]` used 591 times; ALL CAPS everywhere; Badge at 9 px. | Map to tokens (05 §1), 12 px minimum, sentence case; lint rule. | Readability. | Easier to read, especially on phones. | M | DS-1 |
| P2-5 | Colour usage | 846 raw palette colours, hex in classNames, legacy `clay-*` aliases. | Semantic tokens only; brand colours as named tokens; remove aliases. | Theming and dark-mode correctness. | Consistent look in light and dark. | M | DS-1 |
| P2-6 | Buttons and icons | 293 raw `<button>`; duplicate variants; 6 icon libraries. | `Button` / `IconButton` everywhere; Phosphor only. | Consistency and a11y. | Uniform controls. | M | DS-1 |
| P2-7 | Lists | Card grids used for tabular data (Staff, Starter menus); only Menu has a mobile fallback. | Table on desktop and stacked cards on mobile via one `ResponsiveList` pattern. | Scanability. | Faster to scan and compare. | M | DS-1 |
| P2-8 | Empty, loading and error states | Mixed; full-screen blurred overlay after login. | `EmptyState` variants (first-run, no-results, error, no-permission); skeletons. | Predictability. | Users always know the page state. | S | FB |
| P2-9 | Checklists / Team members / Shifts copy | "New template" vs "New checklist"; inaccurate role descriptions; no date. | Align copy; show the date and "Required". | Small but constant confusion. | Clarity. | S | P1-10 |
| P2-10 | Guest site + menu | Pay label ×3; two nav rows; the two pages look like different brands; `/{bad}/menu` crashes. | Single "Pay bill" label; one nav row; shared header identity; friendly not-found page. | Guests' trust. | Smooth guest journey. | M | — |
| P2-11 | Routes (optional) | Dev-named routes (`listbusiness`, `addqrcode`). | Rename with permanent redirects (03 §7). | URL hygiene and shareable links. | Readable links. | M | P1-1 |
| P2-12 | Super admin Analytics | The "funnel" mixes sessions and visitors (step 2 > step 1). | Count visitors at every step, or rename it "Activity breakdown". | Misleading data. | Correct decisions. | S (+BE?) | — |
| P2-13 | Super admin Users table | The slug column shows `test` on every row. | Fix the data binding. | Wrong data. | Correct support info. | S | — |

---

## P3 — Minor visual refinements

| ID | Item | Solution | Cx |
|---|---|---|---|
| P3-1 | Touch targets < 44 px (chips 24–26 px, row actions 28 px) | Increase hit areas on touch layouts (05 §9) | S |
| P3-2 | Focus styles: default outline only; input ring invisible | Custom focus ring; skip-to-content link | S |
| P3-3 | Motion tokens referenced but undefined (`duration-base`, `animate-in`) | Define tokens or remove the classes; reduced-motion for Framer Motion | S |
| P3-4 | Five fonts loaded on every admin page | Load guest-theme fonts only in guest layouts | S |
| P3-5 | Broken image fallbacks (3 styles) | One `DishImage` component with fallback | S |
| P3-6 | Dashboard chart axis (single letters, ISO dates) | Show every day of the period with formatted dates | S |
| P3-7 | Content width 1800 px | Max 1280 px (lists) / 880 px (forms) | S |
| P3-8 | Decorative chips (Most popular / High revenue / Supported gateways) | Remove or make them meaningful | S |
| P3-9 | Test data visible ("LIVE E2E SYNC TEST", hours mismatch, 23/34 popular) | Clean the seed and demo data; warn in the admin when banner text looks like a test | S |
| P3-10 | `README.md` says Geist; docs show the wrong `Notice` / `ConfirmationDialog` API | Update the docs | S |

---

## Decisions needed from you (business logic — not assumed)

| # | Question | Recommendation |
|---|---|---|
| D1 | Should **staff** keep the `workspace` permission (edit website, web address, tax ID)? | Staff: Menu + Operations only; Website read-only. |
| D2 | Should **managers** be able to read the team list (needed for shifts)? | Yes, read-only. |
| D3 | Should "+ New category / dish type" write to the **shared industry list** used by all restaurants? | Make it restaurant-local, or show a clear notice. |
| D4 | Should sign-in **auto-detect** owner vs team member? | Yes, if phones are unique across both tables (registration already enforces this). |
| D5 | Route renames (P2-11): now or later? | Later; labels first. |

---

## Implementation sequence

```
Sprint 1  (safety)        P0-1 … P0-6   + FB (feedback/state primitives) + CONF (confirm dialog)
Sprint 2  (foundation)    DS-1 tokens/typography/FormField/Modal contract, P1-1 shell & nav, P1-10 copy, P1-15
Sprint 3  (biggest pain)  P1-2 Website restructure, P1-3 Settings, P1-4 QR, P1-5 Payment
Sprint 4  (daily work)    P1-8 Menu, P1-9 Dish form, P1-6 Reviews, P1-12 Home, P1-13 Login
Sprint 5  (growth/admin)  P1-7 Social posts, P1-14 Restaurant detail, P2-10 guest pages, P2-12/13
Sprint 6+ (consistency)   P2-1 … P2-9, P2-11, all P3
```

**Rationale:**
- **Sprint 1:** removes harm and dead ends first.
- **Sprint 2:** builds the shared pieces everything else depends on, so later pages don't re-invent them.
- **Sprints 3–4:** tackle the two biggest congestion sources and the most-used pages.
- **Sprints 5–6:** consistency work can run alongside.
