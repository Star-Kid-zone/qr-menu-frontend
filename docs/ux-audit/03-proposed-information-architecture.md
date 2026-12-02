# 03 — Proposed Information Architecture

## 1. Principles used

1. **Group by the job the user is doing, not by database table.** "Change how my site looks" and "Enter my tax number" are different jobs, even though both are saved through `PUT /workspace` today.
2. **Separate daily work from one-time setup.** Menu, reviews and checklists are used weekly or daily. Payment link, tax details and account connections are set once, so they move to **Settings**.
3. **One name per thing, everywhere.** The sidebar label, page title, top-bar title, buttons, toasts and route all use the same word.
4. **Everyone lands somewhere they can use.** The landing page depends on role.
5. **No new features.** Every item below maps to functionality that already exists; only the grouping, naming and layout change.

---

## 2. Restaurant area — proposed navigation

```
┌──────────────────────────────┐
│  [Logo] Vimal Restaurant  ▾  │  ← location switcher lives here (one place, always visible)
├──────────────────────────────┤
│  ⌂  Home                     │
│  🍴 Menu                      │
│  🌐 Website                   │
│  ★  Reviews                  │
│  📣 Social posts              │
│                              │
│  TEAM                        │
│  🗓 Shifts                    │
│  ☑  Checklists               │
│  👥 Team members   (owner)    │
│                              │
├──────────────────────────────┤
│  ⚙  Settings                 │
│  ◐  Maya Patel · Manager  ▾  │  ← account menu: theme, sign out
└──────────────────────────────┘
```

| New item | Contains (existing functionality) | Comes from | Who sees it |
|---|---|---|---|
| **Home** | Website status (live address, view site, copy link) · Setup progress · Visitor insights (current dashboard charts) | `/admin/home` | Owner, Manager |
| **Menu** | Dish list, search, categories, sold-out toggle · **Add dish** · **Edit dish** · More ▾ (Scan a menu photo, Import CSV, Export CSV, Change prices in bulk) | `listmenu`, `addmenu`, `editmenu`, Menu header controls | Owner, Manager, Staff |
| **Website** | Sub-sections: **Look & feel** · **Content** · **Offers** · **Address & QR codes** | Website hub tabs: Website, Banners, Story & Stats, Gallery, FAQs, Offers, Public site + **QR assets page** | Owner, Manager (Staff: see §4) |
| **Reviews** | Review feed with filters · Reply · Auto-reply settings (drawer) | `listreview`, `addreview`, Website › Google Reviews (curation becomes a "Show on website" toggle per review) | Owner, Manager |
| **Social posts** | **Create post** · **Planned & sent** · **Media library** | Marketing tabs 1–3 | Owner, Manager |
| **Team › Shifts** | Weekly roster | `schedule` | All (staff: read-only) |
| **Team › Checklists** | Today · Checklist templates | `checklists` | All (templates: owner/manager) |
| **Team › Team members** | Logins and roles | `staff` | Owner |
| **Settings** | **Business details** (name, contact, address, opening hours, social links, industry) · **Taxes & charges** (GSTIN, service charge, prices include GST) · **Bill payment** (link or QR image) · **Connected accounts** (Google Business, Facebook, Instagram, X, LinkedIn) · **Website visibility** (online/offline switch) | Website › Businesses tab, Payments pages, Marketing › Connected accounts, Reviews › Google connection, Menu › Set industry | Owner (Manager: all except visibility, if you agree) |

### What changes in plain words

| Today | Proposed | Why |
|---|---|---|
| 10 sidebar items under "Guest touchpoints / Growth / Operations / Team" | 9 items; only one group header ("Team") | The vague group names add reading cost. Five top-level items are self-explanatory. |
| Website = 9 tabs | Website = 4 sections; business facts move to Settings | Separates *what guests see* from *facts about my business* |
| QR assets is its own page under "Growth" | **Website › Address & QR codes** | A QR code is just the website address printed; the two are edited together, and changing the address must warn about QR codes |
| Payments = 3 pages in the main menu | **Settings › Bill payment**, one page with inline edit | It is set once |
| Google connection on Reviews; social connections inside Marketing | **Settings › Connected accounts**, one place for all external accounts | One mental model: "connect accounts in Settings" |
| Industry set on Menu **and** Business | **Settings › Business details** only; Menu shows a prompt if missing | Removes duplicate control and an unlabelled dropdown |
| Google reviews shown on Reviews **and** Website | Reviews page only, with "Show on my website" toggle per review | One place to manage reviews |
| Dashboard | **Home**: status + next steps first, charts second | Answers "Is my restaurant online and what should I do next?" |
| Sidebar collapsed to icons by default | **Expanded by default** on ≥1280 px, remembers user choice | Labels are the navigation |

### Pages removed from primary navigation (still reachable)
| Page | New access path |
|---|---|
| Add dish / Edit dish | Buttons on Menu (keep as full pages — the form is large, see 06) |
| Payment add/edit | Inline on Settings › Bill payment |
| Add review link | "Choose your business on Google" step inside Settings › Connected accounts › Google, also linked from Reviews empty state |
| `/admin/analytics` | Remove the redirect route or point it to Home › Insights |

---

## 3. Super admin area — proposed navigation

```
  Overview
  Restaurants              ← was "Users & tenants"
  Analytics

  COMMUNICATION
  Announcements            ← was "Broadcasts" / route announcements
  Weekly posters           ← was orphaned

  CONTENT LIBRARY
  Starter menus            ← was "Onboarding templates" / "Blueprints"
  Creative studio
  Prompt library
```

**Restaurant detail** (was 9 tabs) → **6 tabs**

| New tab | Contains |
|---|---|
| **Profile** | Business details, brand assets & story, website features (switches), QR style (read-only) |
| **Menu** | Dishes, "Apply starter menu" |
| **Website content** | Photos, offers, reviews & FAQs (read-only) |
| **Payments & links** | Bill payment, Google review link, link redirects |
| **Team** | Staff logins (read-only) |
| **Activity** | Visitor analytics |

The header names the **restaurant** (title) and the **owner** (subtitle), with actions: *View website ↗*, *Sign in as this restaurant*, and a ⋯ menu holding *Suspend account*.

**Creative studio** keeps its 4 tools, but each tool becomes a clearly named section with a one-line explanation (see 06 §23).

---

## 4. Role-based landing and visibility

| Role | Lands on | Sidebar | Notes |
|---|---|---|---|
| Owner | Home | All | |
| Manager | Home | All except Team members | Shifts must load the staff list for managers. This is a backend permission fix: `GET /staff` is owner-only. |
| Staff | **Checklists** (today) | Menu, Shifts, Checklists (+ Website if you keep that permission) | Never route to a page the role can't open. "Back to …" buttons go to the role's own landing page. |
| Super admin | Overview | Super admin nav | If the super admin also opens the restaurant area, show a clear "You are viewing *Superadmin Business*" chip. |

> **Decision needed from you (business logic, not UI):** today the `staff` role holds `workspace`, which lets floor staff change the website address (breaking printed QR codes), tax ID and business address. Recommended: staff get Menu + Operations only, with Website read-only. This audit does **not** assume the change; the IA works either way.

---

## 5. Terminology glossary

Use the right-hand column everywhere: UI copy, toasts and docs. Internal code names can stay.

| Today (visible to users) | Use instead | Notes |
|---|---|---|
| Workspace, tenant, "shared brand layer" | **Restaurant** (owner side) · **Restaurant / account** (super admin side) | |
| Location chip "vimalrestaurant" | **Restaurant name** (e.g., "Admin Business") | Show the slug only where the address is edited |
| Slug, Public slug, Store URL slug, subdomain, routing URLs | **Web address** (e.g., `vimalrestaurant.qrmenu.app`) | |
| Landing page / Storefront | **Website** (home page) | |
| Digital menu / Guest menu URL | **Menu page** | |
| Website (hub), Business profile, listbusiness | **Website** (look & content) · **Business details** (facts) | |
| QR assets, Generate QR, QR Code Generator | **QR codes** | |
| Quiet zone (4b) | **White border** (Small / Medium / Large) | |
| Data pattern / Module shape | **Dot style** | |
| Corner eye pattern / Positioning markers | **Corner style** | |
| Export resolution 256px @300dpi | **Print size** (Small 3 cm · Medium 6 cm · Large 9 cm) + "Download for print (PNG)" / "Download for designers (SVG)" | |
| Payment Methods (plural), Payment gateway URL | **Bill payment** · **Payment link** | |
| Pay now / Pay online / Settle bill securely | **Pay bill** | Guest side, one label |
| Reviews & AI Auto-Reply · Gemini AI / Gemini 2.5 Flash | **Reviews** · "Suggest a reply" | Vendor and model names belong in super admin settings only |
| Draft AI Reply / Manual | **Suggest reply** / **Write reply** | |
| Auto-Reply threshold | **Reply automatically to** (e.g., "4–5 star reviews") | |
| Sync now / Synchronize review / Last synced | **Refresh reviews** · "Updated 3 days ago" | |
| Google Map Intelligence / Place discovery | **Find your business on Google** | |
| Marketing / Compose & Publish / Launchpad / Targeting | **Social posts** · **Create post** · **Publish** · **Post to** | |
| Media asset / Poster library | **Image or video** · **Media library** | |
| Recurring post (Autopilot) / Smart automation | **Repeat this post** | |
| Unified caption (mirrored across all connected platforms) | **Same caption for all networks** (toggle) | |
| Token health / Auto token refresh / Creator API | **Connected** / **Reconnect needed** | |
| Campaign title (optional internal note) | **Post name (only you see this)** | |
| Schedule | **Shifts** | |
| Template (checklists) | **Checklist template** (button and modal agree) | |
| Staff & Team / Team member / Sub-users | **Team members** | |
| Floor staff | **Staff** | |
| Access role | **Role** | |
| Search intelligence | **What guests searched for** | |
| Menu catalog distribution | **Dishes by category** | |
| Total clicks — link & button interactions | **Button taps** (e.g., Pay, Call, Directions) | |
| Conversion rate — clicks per visit | **Taps per visit** (or remove) | It is not a conversion rate |
| Live (pill) | **Website online** / **Website offline** | Tie it to the real visibility switch |
| Industry | **Restaurant type** (Café, Pizzeria …) | |
| Type (dish) | **Dish type** with helper text | |
| Super admin: Infrastructure overview / Pulse monitor / Telemetry | **Platform overview** | |
| Users & tenants / Account directory / Identity / Access / Slug name | **Restaurants** · columns Restaurant, Owner, Role, Status, Phone, Web address | |
| Entity name | **Business name** | |
| Freeze account | **Suspend account** | |
| Login as tenant / Support mode | **Sign in as this restaurant** / banner "You are viewing *X* as support" | |
| Onboarding templates / Blueprints / Starter blueprint / Starter menu pack / Seeding strategy | **Starter menus** · "Add to current menu" / "Replace current menu" | |
| Broadcasts / Broadcast dispatcher / Communication hub / tenant reads | **Announcements** · "Seen by N restaurants" | |
| Creative Studio: Vault, Dispatch, Reverse-engineer flyer (Decoder), Browser automation (CDP), Synthesis | **Saved assets** · **Send to restaurants** · **Copy a flyer's layout** · **Generate with ChatGPT/Ideogram (your login)** · **Generate** | |
| Negative prompt, Recommended model | Keep. The super admin audience is technical, but add helper text. | |

---

## 6. Page relationships

```
                          ┌──────────── Settings ────────────┐
                          │ Business details  Taxes & charges│
                          │ Bill payment      Website online │
                          │ Connected accounts (Google, Meta…)│
                          └───────┬───────────────┬──────────┘
                                  │ feeds         │ enables
 Home ──► status / next steps ────┼──► Website ◄──┘  ──► Address & QR codes ──► printed QR
   │                              │       │ shows        (change address ⇒ warn: reprint QR)
   │                              ▼       ▼
   │                            Menu ──► guest Menu page ──► Pay bill (Settings › Bill payment)
   │                              ▲
   ├──► Reviews ──► "Show on website" ─► Website
   ├──► Social posts ──► Media library ◄── Super admin Weekly posters
   └──► Team: Shifts ◄── Team members ──► Checklists
```

**Cross-links to add** (all pointing at existing pages):
- Home status card → *View website* and *Copy link*.
- Menu with no restaurant type set → *Set restaurant type* (Settings).
- Reviews with no Google business → *Connect Google* (Settings › Connected accounts).
- Social posts with no account → *Connect an account* (Settings › Connected accounts).
- Website › Address → *Download QR codes* (same section).
- Shifts with no team members → *Add team members* (owner) or a "Ask the owner to add team members" message (manager/staff).

---

## 7. Route map (optional rename, with redirects)

Renaming routes is **P2**. The IA works with today's URLs; only labels must change. If routes are renamed, keep permanent redirects from the old paths.

| Current | Proposed |
|---|---|
| `/admin/home`, `/admin/analytics` | `/admin` |
| `/admin/listmenu` · `/admin/addmenu` · `/admin/editmenu/[id]` | `/admin/menu` · `/admin/menu/new` · `/admin/menu/[id]` |
| `/admin/listbusiness?tab=…` | `/admin/website/look` · `/content` · `/offers` · `/address` |
| `/admin/addqrcode` | `/admin/website/address` (QR section) |
| `/admin/listreview` · `/admin/addreview` | `/admin/reviews` · (Google business picker inside Settings) |
| `/admin/social-media` | `/admin/social` · `/admin/social/planned` · `/admin/social/library` |
| `/admin/schedule` · `/admin/checklists` · `/admin/staff` | `/admin/team/shifts` · `/admin/team/checklists` · `/admin/team/members` |
| `/admin/listpayment` · `addpayment` · `editpayment` | `/admin/settings/payment` |
| — | `/admin/settings/business` · `/taxes` · `/accounts` |
| `/superadmin/users[/id]` | `/superadmin/restaurants[/id]` |
| `/superadmin/blueprints` · `/announcements` | `/superadmin/starter-menus` · `/superadmin/announcements` |
