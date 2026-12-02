# 02 — Current UX Problems

Each problem is tagged with its proposed priority:
- **P0** = blocks or misleads users.
- **P1** = major friction.
- **P2** = consistency.
- **P3** = polish.

It is also tagged with its evidence:
- 🖥 = seen in the live browser.
- 📄 = confirmed in code.

The roadmap in [07](./07-prioritized-roadmap.md) uses the same IDs.

---

## 1. The ten problems that matter most

| # | Problem | Why it matters | Pri |
|---|---|---|---|
| 1 | **Staff sign in to a page they are not allowed to see.** Every staff login lands on the Dashboard, which shows *"Failed to load dashboard — Your staff role does not have access to "analytics""*. Restricted pages offer "Back to Dashboard", which is the forbidden page again, so staff go round in a loop. 🖥 [`02`](./screenshots/02-staff-lands-on-forbidden-dashboard.png) [`31`](./screenshots/31-staff-role-owner-only-page.png) | The first thing a floor-staff member ever sees is an error. | **P0** |
| 2 | **A failed load looks like "you have nothing".** When the Website data request failed (429), the page showed **"Create your workspace / Set up the shared brand layer"**. The preview switched to a default theme and the location chip vanished. 🖥 [`05`](./screenshots/05-website-error-shown-as-create-workspace.png) | An owner may click **Create workspace** and believe their site was lost. | **P0** |
| 3 | **Irreversible public actions have no confirmation.** These fire on one click: Marketing "Publish to N channels now", History "Publish now / Cancel", Reviews "Send reply", both "Auto-reply" buttons (which post AI replies to **every** pending Google review), Menu "Bulk price", and Super admin "Freeze account". 📄 | These publish to Google or social networks, or change every price. They can't be undone. | **P0** |
| 4 | **Managers cannot schedule shifts.** The "Staff member" dropdown is empty for managers because the staff list is owner-only (403). No error is shown. 🖥 [`16`](./screenshots/16-manager-add-shift-empty-staff-list.png) | A core manager task silently fails. | **P0** |
| 5 | **Password recovery is a dead end.** "Forgot password" sends a code, but no screen exists to enter the code and a new password. The page says "reset link"; the side panel says "verification code". 📄 | Locked-out users can't get back in. | **P0** |
| 6 | **"Website" is nine unrelated pages in one.** Tabs: Website, Businesses, Public site, Banners, Offers, Gallery, Story & Stats, FAQs, Google Reviews. Inside, each has sub-tabs and section pencils. Tax numbers, web address, theme fonts and FAQs share one screen. 🖥 [`04`](./screenshots/04-website-hub.png) | The biggest source of "too much in one place". | **P1** |
| 7 | **Developer vocabulary everywhere.** Examples: workspace, tenant, slug, subdomain, routing URLs, blueprint, quiet zone, module shape, telemetry, token health, Launchpad, OAuth, CDP, PosterSpec JSON, Gemini 2.5 Flash, "Sub-users", "Entity name". See the glossary in [03 §5](./03-proposed-information-architecture.md#5-terminology-glossary). | Owners need to know how the app was built to understand it. | **P1** |
| 8 | **The same thing has many names.** Examples below; also see the "Naming drift" table under Navigation issues. 🖥📄 | Users can't build a mental map. | **P1** |
|   | – Website = "Business profile" = `listbusiness` = "workspace". | | |
|   | – QR assets = "Generate QR" = "QR Code Generator" = `addqrcode`. | | |
|   | – Pay = "Pay now" = "Pay online" = "Settle bill securely". | | |
|   | – Onboarding templates = "Blueprints" = "Starter menu pack". | | |
| 9 | **Every create/edit flow behaves differently.** | Nothing is predictable. | **P1** |
|   | – Dishes: separate pages, and Add and Edit use different headers. | | |
|   | – Payments: 3 pages for one record. | | |
|   | – Offers / FAQs / Staff / Shifts: modals. | | |
|   | – Website: read-only view that flips into edit mode, with two levels of "Edit". | | |
|   | – Validation is mostly a single toast ("Please fill in all required fields."), not field messages. | | |
| 10 | **Mobile Menu renders every dish twice** (compact list, then the full grid). 🖥 [`07`](./screenshots/07-menu-mobile-rendered-twice.png) | Phone users get a page roughly twice as long, with every dish duplicated. | **P1** |

---

## 2. Cross-cutting issues

### 2.1 Navigation issues
- **The sidebar collapses to unlabelled icons by default.** On a 1440 px screen the owner sees ten icons and no words, and has to hover to learn them. The super admin sidebar is open by default and shows a description under each item. The admin sidebar has descriptions in code (`Sidebar.tsx`) but never shows them. 🖥📄
- **The page title appears twice.** The top bar shows the title ("Menu") and the page shows it again ("Menu Items"), so each page has **two `<h1>` headings**. 🖥
- **The top-bar title is wrong on 5 routes** because it falls back to the URL. Edit dish shows **"312"**, Edit payment shows **"Editpayment"**. 🖥 [`09`](./screenshots/09-edit-menu-item-title-shows-id.png)
- **Identity is wrong for staff.** The sidebar footer and top bar always say "AD · Administrator · v2.0.0", even when a staff member is signed in. 📄
- **No account menu.** There's no profile, settings or help entry. Theme toggle and Log out sit as loose buttons in the top bar. 🖥
- **Orphan and redirect routes.** `/superadmin/weekly-posters` isn't in the menu. `/admin/analytics` silently redirects to Dashboard. `routes.ts` defines `listSetting`/`addSetting`, which don't exist. 📄
- **Grouping labels are vague.** "Guest touchpoints" (Website, Menu, Payments, Reviews) and "Growth" (Marketing, QR assets). QR codes are not "growth"; Payments is a one-time setting, not a daily touchpoint. 🖥

### 2.2 Information congestion
| Page | Congestion signal (measured) |
|---|---|
| Website | 9 tabs; 2nd-level pills; up to 5 per-section "Edit" buttons; the 9th tab is hidden behind a scroll arrow at 1440 px |
| Marketing | 4 tabs; 4 numbered steps; recurring "Autopilot"; 8 hashtag chips; 3 quick-time chips; a phone preview; duplicate header buttons |
| Reviews | Two Google connections, AI engine settings, 4 statistics, a feed with a primary button per card |
| Menu | 8 header controls, 2 rows of category chips, a persistent "Starter menu loaded" banner, "Available" + "PRICE" repeated on every card |
| Tenant detail (super admin) | 5 statistics + 9 tabs + a dense overview with 4 sections |
| Creative Studio | 4 separate tools as tabs, 5 zero-value statistics on an empty vault |
| Prompt library | 869 words above the fold, 2 filter rows, 5 actions per card |

### 2.3 Visual hierarchy
- **No single primary action per screen.**
  - Dashboard: 7 header controls where a date filter sits beside "Add menu item".
  - Reviews: 5 identical solid-purple "Draft AI reply" buttons.
  - Payments: red "Remove" sits next to "Edit". 🖥
- **Saved settings look disabled.** Website shows its current choices in greyed-out dropdowns until you press Edit, then Edit again. 🖥
- **Tiny text.** Rendered font sizes measured on the Menu page: **209 elements at 10 px and 35 at 9 px**. In code, `text-[10px]` appears 363 times and `text-[9px]` 51 times. The badge component itself is 9 px. 🖥📄
- **Over-use of ALL CAPS** for labels, chips, buttons and section titles ("PHONE NUMBER", "MORNING", "ALL ROLES"). This reduces readability. 🖥

### 2.4 A failed load looks like "you have nothing"
- **Website** shows the first-time "Create your workspace" state on any load error. 🖥
- **Dashboard** has a proper error state ("Failed to load dashboard / Try again"), but it is a full-page red panel and leaks permission keys. 🖥
- **Location switcher** fails silently and disappears. 📄
- **Many pages report load failures only as a toast**, then render empty. 📄
- **Unknown public addresses are handled inconsistently.** `/{bad}` gives "Page not found", but `/{bad}/menu` gives "Something went wrong". 🖥

### 2.5 Feedback and confirmation
- **Double or contradictory toasts.** Deleting a dish or removing payment shows two success toasts. If it fails, it shows "Failed…" **and** "…deleted successfully". 📄
- **The documented `Notice` component is used 0 times** in restaurant features. Inline messages don't exist; everything is a toast that disappears. 📄
- **Confirmation styles differ.** There's a shared confirm modal, bespoke modals (Offer, FAQ, Gallery, Google), and browser `window.confirm` (Blueprints). 📄

### 2.6 Roles and permissions as experienced
- **Staff can change things they probably shouldn't.**
  - In the Website area: the public web address (which breaks every printed QR code), tax ID (GSTIN), service charge and business address.
  - In Menu: bulk-reprice and delete dishes.
  - This is permission data (`staff: menu, workspace, operations`), so changing it is a **business decision for you**, not a UI fix. It is flagged in 07.
- **Staff role descriptions are inaccurate.**
  - "Staff — limited to managing Menu items & Store content" leaves out Schedule and Checklists.
  - "Manager — Full access…" doesn't mention that managers can't manage staff. 🖥
- **"Manager" is detected by checking the `dashboard` permission** (Schedule, Checklists). This is fragile. 📄

### 2.7 Accessibility (summary; detail in [05 §9](./05-design-system.md#9-accessibility-standards))
- **Touch targets:** at 375 px, every tap target on the four pages measured is under 44 px. Filter chips are 24–26 px tall; Staff edit/delete buttons are 28×28. 🖥
- **Labels not linked to fields** on the Add dish, Add shift, New staff, New broadcast and Payment pages, so screen readers announce "edit text". 🖥
- **18 hand-built dialogs** have no `role="dialog"`, no Escape key handling and no focus trap. Only the shared `Modal` does this correctly. 📄
- **Keyboard:** focus uses the browser default outline (visible, not designed). Input focus rings are near-invisible (`ring-primary/5`). There's no "skip to content" link: a keyboard user tabs through 13 shell controls before reaching the page. 🖥📄
- **Low contrast:** dietary/allergen chips are grey on grey (Add dish), and there's muted 9–10 px text. 🖥

### 2.8 Data quality visible to users (verify — may be seed data)
- **Guests can see test text.** The guest site banner says "LIVE E2E SYNC TEST: 20% OFF WEEKEND SPECIAL!", and the Website preview shows it too. 🖥
- **Five dishes show broken images** with alt text spilling over the card. Three different "no photo" treatments are used. 🖥
- **Super admin Users table shows slug `test` for every account.** Likely a binding bug. 🖥
- **Tenant detail shows contradictory hours.** "09:00 AM–10:00 PM", while Friday shows "09:00–00:00". 🖥
- **"Popular" is meaningless.** 23 of 34 dishes are marked Popular. 🖥

---

## 3. Page-by-page problems

Problems already covered above are referenced, not repeated.

### Sign in — `/login` 🖥 [`01`](./screenshots/01-login.png)
- **Staff must remember to tick "I'm signing in as a staff member"**, or they get "Invalid phone number or password".
- **The password placeholder `••••••••` looks like a saved password.**
- **Labels are ALL CAPS.**
- **The success toast "Signed in successfully! Redirecting…" lingers** over the next page, while the dashboard shows a blurred full-screen loader.

### Register — `/register` 📄
- **"Store URL Slug"** is jargon. The hint "Your public QR menu web link" helps, but the label doesn't.
- **"Starter Menu Pack (Optional)"** lists emoji options next to "Platform Default (Recommended)", with no preview.
- **The verification step prints the code on screen** ("Verification code is: 000000"). That's fine for dev, but it must not ship.

### Forgot password — `/forgot-password` 📄
- **Dead end** (see §1, item 5).

### Dashboard — `/admin/home` 🖥 [`03`](./screenshots/03-owner-dashboard.png) [`18`](./screenshots/18-dashboard-mobile.png)
- **The page doesn't say what to do.**
  - The H1 is the business name, with an unexplained green "Live" pill.
  - There's no setup progress, no "your site is live at …" and no "view my website".
- **The header mixes a date filter with three shortcuts.** On phones they wrap to 3 rows before any data.
- **Metrics are mislabelled:**
  - "Conversion rate = Clicks per visit" is not a conversion rate.
  - "Total clicks — Link & button interactions" is jargon.
- **The traffic chart only plots days that had visits:**
  - "30D" shows 6 bars with single-letter labels (F S S T F S).
  - The date range is in ISO format (2026-10-16).
- **Some section titles are jargon:** "Search intelligence", "Menu catalog distribution".

### Website — `/admin/listbusiness` 🖥 [`04`](./screenshots/04-website-hub.png) [`17`](./screenshots/17-public-site-tab.png) [`19`](./screenshots/19-website-mobile.png)
- **9 tabs; the last one is hidden behind a scroll arrow.**
- **The "Website" tab** shows only *layout* by default. Colours, fonts, wording and visibility hide under a generic **"Additional information → Expand all"**, even though they are what owners change most.
- **Editing takes two levels:** page "Edit", then section "Edit layout / Edit colors / Edit text…". Both show at once.
- **Businesses tab:**
  - It is plural, but shows only the first business.
  - It mixes contact info, **tax (GSTIN, service charge, "Prices include GST")**, social links, opening hours and "Operational status: Visible to guests". The last one is the switch that **takes the whole site offline**, buried mid-form.
- **Public site tab:**
  - "Public slug", "Manage your public subdomain and routing URLs".
  - Editing the slug has no warning that it breaks printed QR codes.
- **"Banners"** = "Manage global workspace announcements". This is unclear and can be confused with super admin broadcasts.
- **Google Reviews tab** duplicates the Reviews page.
- **Strength to keep:** the live phone preview is excellent and should stay.

### Menu — `/admin/listmenu` 🖥 [`06`](./screenshots/06-menu-list.png) [`07`](./screenshots/07-menu-mobile-rendered-twice.png)
- **The header is overloaded.** It has 8 controls. The unlabelled "Set industry" dropdown is truncated ("Cafés & Coffee Sh") and its chevron has detached to the far right edge (layout bug at 1440 px).
- **Changing "industry" here silently changes the category/type lists** used by every dish form.
- **Bulk price, Import and Export are hidden below 640 px.** That's acceptable, but only "Add item" remains.
- **The "Starter menu loaded" banner is permanent** until dismissed and pushes content down.
- **Cards repeat "Available" and "PRICE" on every dish.** The sold-out toggle is a small badge with a tooltip, which is hard to discover.
- **Five broken images** (alt text overflow) and **mobile double rendering** (see §1).

### Add / Edit menu item — `/admin/addmenu`, `/admin/editmenu/[id]` 🖥 [`08`](./screenshots/08-add-menu-item.png) [`09`](./screenshots/09-edit-menu-item-title-shows-id.png)
- **Labels are not linked to inputs.**
- **"Price ($)" is hard-coded** while the restaurant currency may be ₹.
- **"Type" is unexplained.** It really means the dish type list defined per industry.
- **"+ New" category/type writes to a list shared by every restaurant in that industry.** The UI gives no hint of this. 📄
- **Validation is only a toast:** "Please fill in all required fields."
- **"Scan menu image" is the fastest way to build a menu**, but it is hidden as a small button on the single-dish form.
- **Serving-time chips are ALL CAPS** and their behaviour is unclear (are they multi-select? is "All day" exclusive?).
- **The Edit page uses a different header component** and shows the dish id as the top-bar title.

### Payments — `/admin/listpayment`, `/admin/addpayment`, `/admin/editpayment` 🖥 [`10`](./screenshots/10-payments.png)
- **One setting is spread over three pages.**
- **The title "Payment Methods" is plural** for a single record.
- **There's a large empty panel** around a small QR.
- **"Gateway URL configured"** is jargon.
- **The "Supported gateways" chips look clickable but do nothing.**
- **"Add" silently overwrites** the existing method.

### Reviews — `/admin/listreview`, `/admin/addreview` 🖥 [`11`](./screenshots/11-reviews.png)
- **Two concepts share the page:**
  - "Google link" (which business to read reviews from).
  - "Google account connection" (permission to post replies).
  - Owners won't understand why both are needed.
- **The title advertises the AI vendor:** "Reviews & AI Auto-Reply — … automate responses with Gemini AI".
- **Every card has a primary "Draft AI Reply" plus an ambiguous "Manual" button.** Replies are possible to start even while **Not connected**.
- **No filters** (needs reply / rating), and no "last synced 6 weeks ago — sync now" nudge.
- **Add review link page** uses "Google Map Intelligence / Place Discovery / Synchronize Review", and its title is "Add" even when editing.

### Marketing — `/admin/social-media` 🖥 [`12`](./screenshots/12-marketing-compose.png)
- **No page title.** The tab strip is the first thing on the page.
- **0 of 5 accounts are connected, yet the full composer is shown.** You can't publish anywhere, and the connect step is in tab 4.
- **The pre-selected media is a broken image labelled "PHOTO READY".**
- **The preview shows a fabricated "148 likes".**
- **Jargon:** "Launchpad", "Targeting:", "Autopilot / Smart automation", "Unified caption (mirrored…)", "Token health", "Auto token refresh every 6h", "Creator API".
- **Publishing happens without confirmation.**

### QR assets — `/admin/addqrcode` 🖥 [`13`](./screenshots/13-qr-generator.png)
- **Well-organised page; keep its structure.**
- **The default export is 256 px (about 2.2 cm), too small for table tents.**
- **Jargon:** "Quiet zone (4b)", "Data pattern / Module shape", "Corner eye pattern / Positioning markers", "@300dpi".
- **"Storefront" vs "Digital menu"** doesn't match the "Landing / Menu" naming used elsewhere.
- **The "Active" badge** really means "selected target".

### Schedule — `/admin/schedule`
- **Managers have an empty staff dropdown** (see §1).
- **Plain staff see "Your upcoming shifts"** — good — but they are routed through an error page first.

### Checklists — `/admin/checklists` 🖥 [`15`](./screenshots/15-checklists.png)
- **Focused and clear.**
- **No date or completion owner is shown.**
- **The red asterisk (= required) is unexplained.**
- **The Today/Templates switch is an oversized full-width bar.**
- **"New template" opens "New checklist".**

### Staff — `/admin/staff` 🖥 [`14`](./screenshots/14-staff.png)
- **4 KPI cards for 6 people.**
- **The role description card is repeated on every person.**
- **"Manage role permissions"** promises more than two fixed roles.
- **The phone number cannot be changed after creation**, and the user only learns this inside the form.

### Super admin — Overview, Users, Tenant detail 🖥 [`20`](./screenshots/20-superadmin-overview.png) [`21`](./screenshots/21-superadmin-users.png) [`22`](./screenshots/22-superadmin-tenant-detail.png)
- **Overview has no actionable content.** It shows 4 totals plus 2 cards that repeat menu items. Its wording ("Infrastructure overview", "Pulse monitor", "Global deployments", "Registered entities") reads as engineering jargon.
- **Users:**
  - Column names are internal ("Identity / Access / Phone num / Slug name").
  - The slug is `test` on all rows.
  - Rows have no visible "open" affordance.
- **Tenant detail:**
  - It is titled with the person ("Admin User") rather than the restaurant.
  - It has 9 tabs, including "Sub-Users / Staff", "Tenant Analytics" and "Workspace architecture".
  - **"Freeze account" has no confirmation.** "Apply blueprint → Replace" wipes the menu.

### Super admin — Templates, Broadcasts, Analytics 🖥 [`23`](./screenshots/23-superadmin-analytics.png) [`24`](./screenshots/24-superadmin-onboarding-templates.png) [`25`](./screenshots/25-superadmin-broadcasts.png)
- **Templates:**
  - The menu says "Onboarding templates". The page says "Onboarding restaurant blueprints · Full storefront preloading".
  - Cards stack about 6 badge chips + categories + 4 dishes + 4 actions.
- **Broadcasts:**
  - Labels "Communication hub · Broadcast dispatcher" and "0 tenant reads".
  - The red delete button sits next to Activate.
  - Type options include colour names ("Emerald", "Slate").
- **Analytics:**
  - The "conversion funnel" step 2 (47 menu sessions) is larger than step 1 (9 visitors). Sessions and visitors are mixed, so the funnel is mathematically wrong.
  - Jargon: "Platform analytics suite · Global intelligence & telemetry".

### Super admin — Creative Studio, Prompt library, Weekly posters 🖥 [`26`](./screenshots/26-superadmin-creative-studio.png) [`27`](./screenshots/27-superadmin-weekly-posters-orphan.png)
- **Creative Studio:**
  - Four unrelated tools share one page, with the heaviest jargon in the product.
  - The page shows 5 statistic cards of "0".
- **Prompt library:** information-dense, with 5 actions per card.
- **Weekly posters:**
  - Not in the menu.
  - No field labels, a raw browser file picker, and an empty white box where a list or empty state belongs.

### Guest website and menu — `/{slug}`, `/{slug}/menu` 🖥 [`28`](./screenshots/28-public-landing-mobile.png) [`29`](./screenshots/29-public-menu-mobile.png)
- **Two navigation rows:** "Menu · Pay online · Reviews · Offers" and "Menu · About · Gallery · Reviews · Visit". The second is cut off at 390 px.
- **"Signature dishes" show placeholder images** while the same dishes have photos further down.
- **The website and menu look like two different brands** (dark/orange vs cream/red), which feels like leaving the restaurant.
- **The pay button has three names.**
- **A broken slug on `/menu` shows "Something went wrong"** instead of a friendly "We couldn't find this restaurant".
