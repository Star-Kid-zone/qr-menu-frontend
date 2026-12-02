# 08 — Implementation Plan

> Nothing in this plan has been implemented. It is a proposal awaiting approval.
>
> Paths are relative to `qr-frotnend/qr-menu-frontend/src/`, except **BE** items, which are relative to `qr-backend/qr-menu-backend/src/`.
>
> The plan follows the repo conventions in `AGENTS.md` and `.agents/frontend-architect.md`:
> - feature slices
> - `api.service.ts` for HTTP
> - `getApiErrorMessage` for error text
> - `Notice` / `ConfirmationDialog` primitives

---

## 1. Component architecture

### 1.1 Foundation pieces (build first)

| Key | Piece | Location | Purpose |
|---|---|---|---|
| **DS-1** | Design tokens and type scale | `app/globals.css`, `lib/motion.ts` | Define the missing motion tokens. Fix radius mapping. Add brand colour tokens. Retire `clay-*`/`neu`. Add a lint rule (ESLint `no-restricted-syntax` or a Tailwind plugin) that bans `text-[Npx]`, raw palette colours and hex in className for `features/**`. |
| DS-1 | `FormField` v2 | `components/ui/FormField.tsx` | Auto-generated `id`; label always linked; `hint` / `error` linked with `aria-describedby`; consistent required marker. |
| DS-1 | `Modal` / `Drawer` | `components/Modal.tsx` → `components/ui/Modal.tsx`, new `components/ui/Drawer.tsx` | One accessible overlay contract (role, focus trap, Escape, restore focus). Sizes sm/md/lg. |
| DS-1 | `Button`, `IconButton` | `components/ui/button.tsx` | Collapse variants to primary / secondary / ghost / destructive. One `icon` prop. `IconButton` requires `label`. |
| DS-1 | `Badge` | `components/ui/Badge.tsx` | 12 px, sentence case, tones. |
| **FB** | `AsyncBoundary` / `usePageData` | `components/ui/AsyncState.tsx`, `hooks/usePageData.ts` | One loading → error → empty → content state machine for page data. `error` never falls through to `empty`. Wraps the existing `useAsyncData`. |
| FB | `EmptyState` variants | `components/ui/EmptyState.tsx` | Variants: `first-run`, `no-results`, `error`, `no-permission`. |
| FB | `Notice` adoption | `components/ui/Notice.tsx` | Inline persistent messages. Delete `StatusMessage.tsx` (0 uses). |
| FB | Toast ownership rule | `components/ui/ConfirmDeleteModal.tsx`, callers | The modal stops toasting when the caller handles the request, or the reverse. Pick one: the **caller** owns it. |
| **CONF** | `ConfirmationDialog` v2 | `components/ui/ConfirmationDialog.tsx` | `tone`, `consequence`, `confirmLabel`, `typeToConfirm`, optional `preview` slot (for bulk price). Replaces `window.confirm` in Blueprints. |
| **NAV** | `AppShell`, `AppSidebar`, `TopBar`, `AccountMenu` | `components/layouts/` | Merge `Sidebar.tsx` + `SuperadminSidebar.tsx` into one config-driven sidebar (`config/navigation.ts`). The top bar shows a breadcrumb (no `<h1>`). The account menu uses the real session name and role. Add a skip link, `aria-current`, and an Escape-closable drawer with focus management. |
| NAV | Role landing | `config/navigation.ts`, `app/(auth)/login/page.tsx`, `components/auth/PermissionGuard.tsx`, `hooks/useProtectedSessionGuard` | `getLandingRoute(role, permissions)` used by login and by every "go back" action. |
| — | `PageHeader` v2 | `components/ui/PageHeader.tsx` | Title (the only h1), description, primary action, overflow ⋯ for secondary actions, tabs slot, back link. |
| — | `SettingsCard` | `components/ui/SettingsCard.tsx` (new) | Read view → inline edit → Save/Cancel. Used by Website, Settings and Bill payment. |
| — | `ResponsiveList` | `components/ui/ResponsiveList.tsx` (new) | Table at ≥ 768 px, stacked cards below. **Renders only one.** |
| — | `DishImage` | `features/menu/components/DishImage.tsx` (new) | One image with a placeholder fallback on error. |

### 1.2 Feature restructuring (reuse existing forms and hooks)
Settings is a **new route group**. Its sections *move* existing components; nothing is rewritten from scratch:
- `features/business/components/BusinessForm.tsx` → split into the **Business details** and **Taxes & charges** cards.
- `features/payments/components/PaymentForm.tsx` → inline inside **Bill payment**.
- `features/social/components/AccountsTab.tsx` + the Google connect UI from `features/reviews/components/GoogleAutoReplyPanel.tsx` → **Connected accounts**.
- `features/reviews/components/AddReviewPage.tsx` search UI → a "Find your business on Google" dialog in Connected accounts.
- `features/qr-codes/components/QrGeneratorPage.tsx` → embedded in **Website › Address & QR codes**, next to `PublicSiteTab.tsx`.

---

## 2. Files likely to be affected

### By roadmap item

| Item | Files |
|---|---|
| P0-1 role landing | `app/(auth)/login/page.tsx`, `components/auth/PermissionGuard.tsx`, `hooks/useProtectedSessionGuard*`, `features/dashboard/components/AdminDashboardPage.tsx` (guard), `config/routes.ts` |
| P0-2 error ≠ empty | `features/business/components/BusinessHubPage.tsx`, `features/business/hooks/useBusinessHubState.tsx`, `features/business/components/WebsiteTab.tsx`, `components/layouts/WorkspaceSwitcher.tsx` (show an error instead of disappearing); audit every `useAsyncData` consumer |
| P0-3 confirmations | `features/social/components/ComposeTab.tsx`, `SocialMediaPage.tsx` (history actions), `features/reviews/components/ListReviewPage.tsx`, `ReplyModal.tsx`, `GoogleAutoReplyPanel.tsx`, `features/menu/components/*BulkPrice*`, `features/superadmin/users/components/UserDetailPage.tsx`, `hooks/useUserDetailState.tsx` |
| P0-4 manager shifts | `features/schedule/components/SchedulePage.tsx`, `ShiftModal.tsx`; **BE** `routes/staff.ts` (decision D2) |
| P0-5 reset password | `app/(auth)/forgot-password/page.tsx`, new `app/(auth)/reset-password/page.tsx`, `services/auth.service.ts` (existing `resetPassword`), `app/(auth)/layout.tsx` copy |
| P0-6 register code | `app/(auth)/register/page.tsx` (lines that print the code), env flag |
| P1-1 shell | `app/admin/layout.tsx`, `components/layouts/SuperadminLayout.tsx`, `Sidebar.tsx`, `SuperadminSidebar.tsx`, `Navbar.tsx`, `GlobalLoaderOverlay.tsx`, new `config/navigation.ts` |
| P1-2 Website | `features/business/components/BusinessHubPage.tsx`, `constants.tsx` (tabs), `WebsiteTab.tsx`, `WorkspaceSettingsForm`, `PublicSiteTab.tsx`, `ContentTab.tsx`, `features/workspace/components/ListOffers.tsx`, `ListFaqs.tsx`, `ListGallery.tsx`, `ListGoogleReviews.tsx` (→ Reviews) |
| P1-3 Settings | new `app/admin/settings/**/page.tsx`, new `features/settings/`, `features/business/components/BusinessesTab.tsx`, `BusinessForm.tsx` |
| P1-4 QR | `features/qr-codes/components/QrGeneratorPage.tsx`, `app/admin/addqrcode/page.tsx` (redirect) |
| P1-5 Payment | `features/payments/components/ListPaymentPage.tsx`, `AddPaymentPage.tsx`, `EditPaymentPage.tsx`, `PaymentForm.tsx`, `app/admin/{list,add,edit}payment/page.tsx` (redirects) |
| P1-6 Reviews | `features/reviews/components/ListReviewPage.tsx`, `ReviewStatsBar.tsx`, `ReplyModal.tsx` → Drawer, `GoogleAutoReplyPanel.tsx`, `DisconnectModal.tsx`; delete the unused `features/social/components/GoogleBusinessCard.tsx` |
| P1-7 Social | `features/social/components/SocialMediaPage.tsx` (3,750 LOC, split by tab), `ComposeTab.tsx`, `AccountsTab.tsx`, `SocialPostPreview.tsx` |
| P1-8/9 Menu | `features/menu/components/MenuListPage.tsx`, `hooks/useMenuListState.ts` (double toast), `sections/MenuGridList.tsx` + `MenuTableList.tsx` (double render), `IndustryOnboardingBanner.tsx`, `AddMenuPage.tsx`, `EditMenuPage.tsx` → shared `DishForm.tsx`, `MenuScanModal.tsx`, `MenuImportModal.tsx` |
| P1-12 Home | `features/dashboard/components/AdminDashboardPage.tsx` |
| P1-13 Login | `app/(auth)/login/page.tsx` |
| P1-14/15 Super admin | `features/superadmin/users/components/UserListPage.tsx`, `UserDetailPage.tsx`, `UserOverviewTab.tsx`, `TenantRedirectsPanel.tsx`, modals; `features/superadmin/dashboard/components/SuperadminDashboardPage.tsx`; `blueprints/components/BlueprintsPage.tsx`, `BlueprintCard.tsx`; `announcements/components/AnnouncementsPage.tsx`, `CreateAnnouncementModal.tsx`; `weekly-posters/components/WeeklyPostersPage.tsx`; `creative-studio/components/*Tab.tsx`; `prompts/components/PromptsPage.tsx` |
| P2-1 dialogs | The 18 overlays listed in 02 §2.7, e.g. `features/staff/components/StaffModal.tsx`, `schedule/components/ShiftModal.tsx`, `checklists/components/TemplateModal.tsx`, `reviews/components/ReplyModal.tsx`, `DisconnectModal.tsx`, `menu/components/MenuScanModal.tsx`, superadmin `CreateAnnouncementModal.tsx`, `BlueprintEditorModal.tsx`, `BlueprintPreviewModal.tsx`, `PromptModal.tsx`, `PromptLightbox.tsx`, `UserMenuEditModal.tsx`, `UserBlueprintSeedModal.tsx`, `VaultTab.tsx`, `UserGalleryTab.tsx`, `BusinessHubPage.tsx` |
| P2-10 Guest | `app/(public)/[slug]/menu/page.tsx` (not-found), `(public)/TenantLandingPage.tsx`, `(public)/menu/TenantMenuPage.tsx`, `components/templates/landing/_shared/BaseTemplate.tsx`, `components/templates/menu/_shared/makeMenuTemplate.tsx` |
| P2-12/13 | `features/superadmin/analytics/components/*Funnel*`, `UserListPage.tsx` (slug binding) |
| P3-4 fonts | `app/layout.tsx` |

**Backend items (only after your decisions D1–D4):**
- `constants/permissions.ts`
- `routes/staff.ts`
- `controllers/auth.controller.ts` (role auto-detect, OTP display)
- industry category/type creation endpoints

No database schema changes are required for any item.

---

## 3. Implementation strategy

1. **Ship behind small, reviewable PRs.** Each PR covers one roadmap ID and has before/after screenshots at 375 and 1440 px.
2. **Foundation first** (DS-1, FB, CONF, NAV), so feature PRs consume primitives instead of creating more one-offs.
3. **Move, don't rewrite.**
   - Settings and the Website restructure re-host existing forms and hooks.
   - Business logic, API calls and payload shapes stay unchanged.
   - Example: `PUT /workspace` continues to receive the same body, just from different screens.
4. **Labels before routes.** Apply the IA labels and the glossary (P1-10) on the current routes first. Route renames (P2-11) come later, with redirects in `next.config.ts` (`permanent: true`).
5. **Copy lives in one place.** Add `constants/copy.ts`, or per-feature `copy.ts`, for nav labels, button verbs and empty-state text, so terminology stays consistent and translation-ready.
6. **Ratchet the lint rules.** Ban arbitrary text sizes, raw colours and raw `<button>`/overlay patterns in *new or changed* files first, then burn down the existing counts:
   - `text-[Npx]`: 591
   - raw colours: 846
   - raw `<button>`: 293
   - hand-rolled overlays: 18
7. **Feature flag the big moves.** Website restructure and Settings go behind a `NEXT_PUBLIC_NEW_IA` flag, so they can be compared side by side and rolled back.
8. **Guest pages** follow the same ID-by-ID approach, but every change must be checked against all landing and menu themes (see the `templates/` folders).

---

## 4. Testing & validation strategy

### 4.1 Automated (in repo)
| Layer | What | Tool |
|---|---|---|
| Unit / component | Primitives: `FormField` label linkage; `Modal`/`Drawer` focus trap and Escape; `ConfirmationDialog` `typeToConfirm`; `AsyncState` never renders `empty` on error; `ResponsiveList` renders exactly one variant; `getLandingRoute` for each role | Vitest + React Testing Library (existing) |
| Feature | Login redirect per role; PermissionGuard "go back" target; one toast per delete; bulk price confirmation shows the count; publish requires confirmation | Vitest + RTL with mocked `api.service` |
| End-to-end | The four seeded roles sign in and land correctly; every sidebar item opens without a console 4xx/5xx; no horizontal overflow at 375/768/1024/1440; Menu renders 34 items once on mobile | Playwright. The audit scripts used for this report can be turned into specs. |
| Accessibility | axe-core scan of every page per role (zero serious/critical); keyboard-only path for sign-in → add dish → save | `@axe-core/playwright` |
| Visual regression | Key pages at 375 and 1440, light and dark | Playwright screenshots |
| Lint | No new arbitrary font sizes, raw palette colours, hex classNames or raw overlays in changed files | ESLint |

### 4.2 Usability validation (people)
Run a **5-participant moderated test** before and after Sprints 3–4. Participants: 3 restaurant owners or managers who haven't used the app, plus 2 floor staff. Tasks:

1. "Make the website's buttons your brand colour."
2. "Mark the Buffalo Wings as sold out."
3. "Download a QR code big enough to print on a table card."
4. "Set up a way for guests to pay the bill."
5. "Reply to the 1-star review."
6. *(Staff)* "Sign in and complete the opening checklist."
7. *(Manager)* "Add a shift for Arun on Friday."

**Measure:**
- task success
- time on task
- wrong-page visits
- Single Ease Question (1–7)

**Targets after redesign:**
- ≥ 90% success
- every task under 2 minutes
- zero "where is X?" moments on tasks 2, 4 and 6

### 4.3 Product signals (if analytics exist)
- Share of new restaurants that complete all six setup steps within 7 days.
- Staff sign-in errors per week. The current staff checkbox mistakes should drop.
- Reviews replied to within 7 days.
- Support requests that mention "workspace", "slug" or "can't find".

### 4.4 Definition of done (per roadmap item)
1. Matches the wireframe in 06 and the conventions in 04 Part A.
2. Uses only design-system tokens and primitives (05).
3. Glossary terms applied (03 §5).
4. Works at 375 / 768 / 1024 / 1440 in light and dark mode.
5. axe: zero serious or critical issues; keyboard reachable.
6. Unit and E2E tests added or updated; no new console errors.
7. Before/after screenshots attached to the PR.
