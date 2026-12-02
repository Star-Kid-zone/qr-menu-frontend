# 01 — Product Understanding

> **Audit date:** 4 Nov 2026 · **Status:** Phase 1 (understanding) complete. No application source code was modified.
> Evidence screenshots are in [`screenshots/`](./screenshots/).

## 1. How this audit was done

| Activity | Detail |
|---|---|
| **Live browser exploration** | Drove the running app (frontend `localhost:3000`, backend `localhost:7000`) in real Google Chrome using Playwright 1.64. This is the same engine as the configured Playwright MCP server; the MCP tools were not yet loaded into the session, so the Playwright library was scripted directly. |
| **Accounts used** | The seeded local demo accounts from `qr-backend/src/db/seed.ts`: Owner `1234567890`, Super admin `0987654321`, Manager `9000000001`, Staff `9000000002`. |
| **Coverage** | All 31 routes opened as the relevant role(s). Dialogs, tabs and drawers were opened and cancelled. Pages were captured at 375 / 390 / 430 / 768 / 1024 / 1366 / 1440 px. Keyboard tab order, touch-target sizes and rendered font sizes were measured. |
| **Code inspection** | Routing, layouts, permission model, shared UI primitives, design tokens and every feature folder were read to confirm what each screen is meant to do. |

### Deliberately NOT done (safety rules)
- No saving, deleting, publishing, sending, AI generation, OAuth connecting or payments.
- Not submitted: **Register**, **Send poster**, **Publish broadcast**, **Publish to social**, **Send reply**, **Auto-reply**, **Freeze account**, **Login as tenant**, **Apply blueprint**.

### Limitations (documented, not guessed)
| Area | Limitation |
|---|---|
| `/menu` (host-based guest menu) | It resolves the restaurant from the sub-domain, so it can't be opened on plain `localhost`. The path-based equivalent `/{slug}/menu` was tested instead. |
| Multi-location switcher | There is no `workspace_members` seed data, so only the single-location state was seen. |
| Impersonation ("Support mode") | Reviewed in code only; not triggered. |
| Register OTP step, password reset | Screens were opened but forms were not submitted. The reset flow was traced in code. |
| Rate limiting | Fast crawling triggered backend `429` responses on some 1024/1366 px captures. This accidentally exposed how the UI handles load failures (see [02 §2.4](./02-current-ux-problems.md#24-a-failed-load-looks-like-you-have-nothing)). |

---

## 2. Application overview

**What it is:** a multi-tenant SaaS that gives a restaurant one place to:
- publish a **guest website + digital menu** reached by a QR code;
- take **bill payment** through an external link or a UPI/QR image;
- collect and answer **Google reviews**;
- **post to social media**;
- run light **front-of-house operations**: staff shifts and opening/closing checklists.

A platform **super admin** manages every restaurant, starter content, platform announcements and AI creative tooling.

**Stack (frontend):**
- Next.js 16 App Router, React 19, Tailwind CSS v4.
- Custom UI primitives in `src/components/ui`, a custom toast store, Phosphor icons through `react-icons/pi`.
- Feature-sliced folders under `src/features/<feature>`.
- Pages in `src/app` are thin wrappers.

**Brand as currently executed:**
- Indigo primary (`hsl(243 75% 59%)`) on a cool-grey background, white cards.
- Plus Jakarta Sans.
- A light/dark toggle.
- Guest-facing pages use per-restaurant themes, for example "Brutalist Industrial".

---

## 3. User roles

| Role | How they sign in | Lands on | Can access (sidebar) | Notes |
|---|---|---|---|---|
| **Owner** (`users.role = admin`) | `/login`, phone + password | `/admin/home` | Everything | Shown as "Administrator" everywhere. |
| **Manager** (staff table, `manager`) | `/login` **with** "I'm signing in as a staff member" ticked | `/admin/home` | All except Staff | Can't load the staff list, so can't schedule shifts (bug, see 02). |
| **Staff** (staff table, `staff`) | Same checkbox | `/admin/home` → **403 error page** | Website, Menu, Schedule, Checklists | Can edit the guest website and the public web address. Can bulk-reprice and delete dishes. |
| **Super admin** (`users.role = superadmin`) | `/login` | `/superadmin` | Platform area (7 menu items + 1 orphan page) | Also owns a demo restaurant, so can open `/admin/*`. |
| **Guest / diner** (not logged in) | — | `/{slug}` website, `/{slug}/menu` | Public pages | Mobile-first. Pay and review go to external links. No ordering. |

**Permission units** (backend `constants/permissions.ts`):
- Units: `dashboard, analytics, workspace, menu, payments, reviews, marketing, qr-assets, operations`.
- Manager has all of them. Staff has `menu, workspace, operations`.
- The Staff page is owner-only.

---

## 4. Feature inventory

Complexity: **L** = low, **M** = medium, **H** = high (number of concepts a user must hold to use the page).

### 4.1 Restaurant area (`/admin/*`)

| # | Page (sidebar label → route) | Purpose | Intended user | Primary action | Secondary actions | Related pages | Main current UX problems | Cx |
|---|---|---|---|---|---|---|---|---|
| 1 | **Dashboard** → `/admin/home` (also `/admin/analytics` redirect) | Guest traffic overview | Owner, Manager | *(none clear)* | 7D/30D/All, Export, Add menu item, Business profile, Generate QR | Menu, Website, QR | No clear purpose or next step. Shortcuts mixed with filters. Mislabelled "Conversion rate". Chart is ambiguous. Staff land here and get 403. | M |
| 2 | **Website** → `/admin/listbusiness` | Everything about the guest website **and** the business record | Owner, Manager, Staff | Edit | 9 tabs × sub-pills × per-section edit | QR, Reviews, Payments, Menu | 9 unrelated tabs: design, tax, URL, banner, offers, gallery, story, FAQs, reviews. Read-only state looks disabled. Two levels of "Edit". A load error shows "Create your workspace". | **H** |
| 3 | **Menu** → `/admin/listmenu` | Manage dishes | Owner, Manager, Staff | Add item | Set industry, Grid/List, Bulk price, Import, Export, search, category chips, sold-out toggle, edit, delete | Add/Edit item, Website | 8 header controls. Unlabelled "Set industry". Broken images. On mobile the list renders twice. Double toast on delete. | M |
| 4 | **Add menu item** → `/admin/addmenu` | Create a dish, or AI-scan a menu photo | Owner, Manager, Staff | Create item | Scan menu image, + New category/type, photos, video | Menu | Fields not linked to labels. Only a toast for validation. "Price ($)" hard-coded. "Type" unexplained. Scan feature buried. | M |
| 5 | **Edit menu item** → `/admin/editmenu/[id]` | Edit a dish | Same | Save changes | Remove photo/video | Menu | Top-bar title shows the database id ("312"). Different header component from Add. | M |
| 6 | **Payments** → `/admin/listpayment` | Show the single bill-payment method | Owner, Manager | Edit | Remove | Add/Edit payment, guest site | Plural title for one record. Three separate pages for one setting. Red "Remove" next to Edit. | L |
| 7 | **Add / Edit payment** → `/admin/addpayment`, `/admin/editpayment` | Set the payment link or QR image | Owner, Manager | Add payment / Save | Link vs QR image | Payments | Two pages for the same form. Top bar shows "Editpayment". Decorative "Supported gateways" chips. "Payment gateway" jargon. | L |
| 8 | **Reviews** → `/admin/listreview` | Read and reply to Google reviews, AI auto-reply | Owner, Manager | *(unclear)* Draft AI reply ×N | Sync now, Edit Google link, Connect Google, Auto-reply settings, Manual reply | Add review link, Website › Google Reviews | Two different "Google" connections. Five identical primary buttons. Auto-reply posts publicly with no confirmation. No filters. | **H** |
| 9 | **Add review link** → `/admin/addreview` | Find the business on Google Maps | Owner, Manager | Synchronize review | Copy link | Reviews | "Google Map Intelligence / Place Discovery" jargon. "Add" title also used when editing. | L |
| 10 | **Marketing** → `/admin/social-media` | Compose, schedule and publish social posts | Owner, Manager | Publish now | Schedule, recurring, library, history, connect accounts | Super admin weekly posters | Full composer shown with 0/5 accounts connected. 4 tabs + 4 steps + autopilot. Header duplicates tabs. "Launchpad / Targeting / Token health" jargon. Publishes without confirmation. | **H** |
| 11 | **QR assets** → `/admin/addqrcode` | Design and download the table QR code | Owner, Manager | Save changes | SVG, PNG, random style, logo | Website › Public site | Four different names for one page. Default 256 px (2.2 cm) is not print-ready. "Quiet zone / Corner eye" jargon. | M |
| 12 | **Schedule** → `/admin/schedule` | Weekly shift roster | Owner, Manager (edit); Staff (view) | Add shift | Week navigation, edit/delete shift | Staff, Checklists | Managers get an empty staff list. "Manager" is detected via the dashboard permission. | L |
| 13 | **Checklists** → `/admin/checklists` | Daily opening/closing tasks | All | Tick items | Templates tab, New template | Schedule | "New template" opens "New checklist". No date shown. Unexplained red asterisk. Owner sees "Ask a manager…". | L |
| 14 | **Staff** → `/admin/staff` | Create phone logins for team members | Owner | Add team member | Search, role filter, edit, delete | Schedule | 4 statistic cards for 6 people. Role descriptions are inaccurate. Card grid instead of a list. | L |

### 4.2 Super admin area (`/superadmin/*`)

| # | Page | Purpose | Primary action | Main current UX problems | Cx |
|---|---|---|---|---|---|
| 15 | **Overview** `/superadmin` | Platform totals | *(none)* — "Deep analytics" | "Infrastructure overview / Pulse monitor / telemetry / Global deployments" jargon. Two big cards just repeat menu items. | L |
| 16 | **Users & tenants** `/superadmin/users` | Directory of accounts | Open a row | Columns "Identity / Access / Phone num / Slug name". **Every row shows slug `test`** (likely data/binding bug). Restaurant name and person name are mixed. | L |
| 17 | **Tenant detail** `/superadmin/users/[id]` | Support one restaurant | Login as tenant | 9 tabs plus a 5-number strip. Titled with the person, not the restaurant. Contradictory hours. "Freeze account" has no confirmation. Replace-menu is destructive. | **H** |
| 18 | **Onboarding templates** `/superadmin/blueprints` | Starter menus for new sign-ups | Create blueprint / Set as default | Called template, blueprint and starter pack in different places. Very dense cards. `window.confirm` dialogs. | M |
| 19 | **Broadcasts** `/superadmin/announcements` | Banners on every restaurant dashboard | New broadcast | "Communication hub / Broadcast dispatcher / tenant reads". Delete sits next to Activate. Colour names in type options. | L |
| 20 | **Analytics** `/superadmin/analytics` | Cross-restaurant traffic | Change period / Export | "Funnel" step 2 (47) is larger than step 1 (9). Jargon: "High-intent conversions, Demand gaps, Telemetry". | M |
| 21 | **Creative Studio** `/superadmin/creative-studio` | AI images/video, flyer decoder, automation, publishing to restaurants | Generate / Publish | Heaviest jargon in the product ("Reverse-engineer flyer (Decoder)", "Browser automation (CDP)", "PosterSpec JSON", "Vault", "Dispatch"). Four tools in one page. | **H** |
| 22 | **Prompt library** `/superadmin/prompts` | Saved AI prompts | New prompt | 869 words on first view, 2 filter rows, 5 actions per card. | M |
| 23 | **Weekly posters** `/superadmin/weekly-posters` | Send one poster to every restaurant | Send poster | **Not in the menu (orphan).** Unlabelled inputs, raw file picker, empty white box. | L |

### 4.3 Public and auth pages

| # | Page | Purpose | Main current UX problems | Cx |
|---|---|---|---|---|
| 24 | **Guest website** `/{slug}` | Restaurant landing page | Test banner text visible to guests. Two nav rows (one cut off). Placeholder images for "Signature dishes". Unknown slug → "Page not found" (fine). | M |
| 25 | **Guest menu** `/{slug}/menu`, `/menu` | Browse dishes, pay bill | Looks like a different brand from the website. Pay button has 3 different names across pages. Unknown slug → "Something went wrong" crash page instead of not-found. | M |
| 26 | **Sign in** `/login` | Owner, staff and super admin login | Staff must remember to tick a checkbox. Password placeholder `••••••••` looks pre-filled. All-caps labels. | L |
| 27 | **Register** `/register` | Create a restaurant account | "Store URL slug" jargon. The verification code is displayed on screen (dev shortcut). "Starter menu pack" vs "blueprint" naming. | M |
| 28 | **Forgot password** `/forgot-password` | Recover access | **Dead end**: no screen exists to enter the code and a new password. The copy says "reset link"; the side panel says "verification code". | L |

---

## 5. Duplicated, split or mis-grouped features

| Finding | Where |
|---|---|
| **Google reviews in 3 places** | Reviews page; Website › Google Reviews tab; an unused `GoogleBusinessCard` component |
| **"Industry" set in 2 places** | Menu header "Set industry"; Website › Businesses › Industry |
| **Payment = 3 pages for 1 setting** | `listpayment`, `addpayment`, `editpayment` |
| **QR code separated from the web address it encodes** | QR assets page vs Website › Public site tab |
| **Business facts (tax, address, hours, social links) inside "Website"** | Website › Businesses tab — these are settings, not website design |
| **Social account connections inside the composer page** | Marketing › Connected accounts. Google connection lives on Reviews. Two "connected accounts" concepts. |
| **Dashboard shortcuts duplicate the sidebar** | Add menu item, Business profile, Generate QR |
| **Composer header buttons duplicate its own tabs** | "Post history", "Poster library" |
| **Two auto-reply "run" buttons** | Reviews header + auto-reply panel |
| **Two slug-editing implementations** | Website › Public site and the hub, with different success messages |
| **"Blueprint" means two different things** | Super admin starter menus vs Creative Studio poster layouts |
| **Orphan page** | `/superadmin/weekly-posters` is not in the menu |

---

## 6. Main user journeys (as they exist today)

| # | Journey | Who | Path today |
|---|---|---|---|
| J1 | **First-time setup** — make the guest site look right and go live | New owner | Register → (code shown) → Dashboard (empty charts) → *must discover* Website (9 tabs) → Menu → QR assets → Payments |
| J2 | **Add or update a dish** | Owner/Manager/Staff | Menu → Add item (separate page) → Create → back to list |
| J3 | **Mark a dish sold out** | Staff | Menu → small toggle on card |
| J4 | **Print table QR codes** | Owner | QR assets → choose Storefront/Digital menu → PNG (256 px default) |
| J5 | **Set up bill payment** | Owner | Payments → Add payment (page) → link or image → Add |
| J6 | **Reply to a Google review** | Owner/Manager | Reviews → (connect Google on the same page) → Draft AI reply / Manual → Send (posts publicly) |
| J7 | **Post on social media** | Owner/Manager | Marketing → connect accounts (tab 4) → back to Compose → 4 steps → Publish now |
| J8 | **Build next week's roster** | Owner/Manager | Schedule → Add shift (modal) → staff, date, time |
| J9 | **Do the opening checklist** | Staff | Login (tick staff box) → 403 dashboard → sidebar → Checklists → tick |
| J10 | **Add a team member** | Owner | Staff → Add team member (modal) |
| J11 | **Recover a password** | Anyone | Forgot password → enter phone → *dead end* |
| J12 | **Support a restaurant** | Super admin | Users & tenants → row → 9-tab detail → Login as tenant |
| J13 | **Announce something to all restaurants** | Super admin | Broadcasts → New broadcast (modal) → Publish |
| J14 | **Diner pays the bill** | Guest | Scan QR → website or menu → "Pay now" / "Settle bill securely" → external link |

These journeys are re-designed step by step in [04-proposed-user-flows.md](./04-proposed-user-flows.md).
