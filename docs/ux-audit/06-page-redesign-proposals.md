# 06 — Page Redesign Proposals

## How to read this document
- **Coverage:** every route is covered. Related routes are combined where the proposal merges them.
- **Problems:** listed in detail in [02](./02-current-ux-problems.md). Only the key points are repeated here.
- **Wireframes:** structural only. They use the design system in [05](./05-design-system.md).
- **Shared shell:** every restaurant-area page uses the shell shown in 03 §2: an expanded sidebar, a 56 px top bar with breadcrumb and account menu, and a single `PageHeader`.

---

## 1. Home (was Dashboard) — `/admin/home`

**Existing:**
- **Header:** the business name with a "Live" pill, then 7 controls (date filter, Export and 3 shortcuts).
- **Body:** 5 statistics and 4 chart cards.
- **Problems:** no next step, mislabelled metrics, an ambiguous chart, and staff get a 403.

**Proposed:**
- **Status first:** lead with whether the restaurant is online and where. Setup progress follows. Insights come last, with the date filter scoped to the Insights section only.
- **Shortcuts:** the three header shortcuts go away; Setup progress and the sidebar cover them.

```
PAGE HEADER ─────────────────────────────────────────────────────
Good morning, Vimal                                   
Here's how Admin Business is doing.

STATUS ──────────────────────────────────────────────────────────
┌ ● Website online ────────────────────────────────────────────┐
│ vimalrestaurant.qrmenu.app        [Copy link] [View website ↗]│
└──────────────────────────────────────────────────────────────┘

SET UP YOUR RESTAURANT  (3 of 6 done)                [Hide]
┌──────────────────────────────────────────────────────────────┐
│ ✓ Review your menu          ✓ Choose your look               │
│ ○ Add bill payment  →       ○ Connect Google reviews  →      │
│ ✓ Download QR codes         ○ Add your team  →               │
└──────────────────────────────────────────────────────────────┘

INSIGHTS                                  [Last 7 days ▾] [Export]
┌ Visits 101 ┐┌ Visitors 8 ┐┌ Button taps 2 ┐┌ Menu searches 2 ┐
└────────────┘└────────────┘└───────────────┘└─────────────────┘
┌ Visits per day (every day plotted, dated axis) ───────────────┐
└───────────────────────────────────────────────────────────────┘
┌ What guests searched for ────┐┌ Dishes by category ──────────┐
│ margherita 1 · truffle 1     ││ Dessert 5 · Mains 4 · …      │
│ Searches with no match: none ││ 34 dishes · 2 sold out       │
└──────────────────────────────┘└──────────────────────────────┘
```

**Why it's better:**
- It answers "Is my restaurant online? What should I do next?" in the first screen.
- Metrics use honest names.
- The date filter is next to the data it controls.

---

## 2. Menu — `/admin/listmenu`

**Existing:**
- **Header:** 8 controls, including an unlabelled, truncated industry dropdown.
- **Body:** a permanent banner, 2 rows of category chips, and cards that repeat "Available" and "PRICE".
- **Bugs:** mobile renders the list twice; delete shows a double toast.

**Proposed:**
- **One primary action** ("Add dish"). Bulk tools move into a "More" menu.
- **Grouped list (table by default).** Each row has a labelled "On menu" switch.
- **Categories** become a dropdown once there are more than 6.
- **Restaurant type** is set in Settings; this page shows a notice only when it's missing.

```
PAGE HEADER ─────────────────────────────────────────────────────
Menu                                        [More ▾] [+ Add dish]
34 dishes in 14 categories        More ▾: Scan a menu photo
                                          Import from spreadsheet
                                          Export to spreadsheet
                                          Change prices in bulk
TOOLBAR ─────────────────────────────────────────────────────────
[🔍 Search dishes…        ] [All categories ▾] [Popular] [Sold out]
                                               Showing 34 of 34  [▦ ▤]
LIST ────────────────────────────────────────────────────────────
│ [img] Buffalo Wings   Appetizers · Non-veg   $12.49  On menu [●] ⋯│
│ [img] Loaded Nachos   Appetizers · Veg       $10.49  On menu [●] ⋯│
│ [—]   Special Truffle Burger  Burgers        $18.50  On menu [●] ⋯│
                                         ⋯ = Edit · Duplicate · Delete
(mobile: rows become stacked cards — ONE rendering only)
```

**Why it's better:**
- **Header:** goes from 8 to 2 controls.
- **Sold-out control:** labelled and findable.
- **Missing photos:** shown one way, as a neutral placeholder; broken URLs fall back to it.
- **Rows:** scan faster than a 5-column image grid. The image grid stays available as a view.

---

## 3. Add dish / Edit dish — `/admin/addmenu`, `/admin/editmenu/[id]`

**Existing:**
- **Validation:** none at field level.
- **Price:** hard-coded "$".
- **Labels:** not linked to their fields.
- **Scan:** hidden behind a button on this page.
- **Edit:** uses a different header and shows the record id as its title.

**Proposed:**
- **One shared form page** for Add and Edit.
- **Essentials first;** details collapsed.
- **Scan** moves to Menu › More.

```
PAGE HEADER ─────────────────────────────────────────────────────
← Menu
Add dish                                        [Cancel] [Add dish]
(Edit: "Edit Buffalo Wings"  [Cancel] [Save changes]; ⋯ Delete dish)

┌ BASICS ───────────────────────────────┐ ┌ GUEST PREVIEW ───────┐
│ Dish name *         [               ] │ │  [photo]             │
│ Price (₹) *         [      ]          │ │  Buffalo Wings       │
│ Category *          [Appetizers ▾] + New category             │
│ Dish type           [Non-veg ▾]   ⓘ e.g. Veg, Non-veg, Vegan  │
│ Description         [               ] │ │  ₹ 12.49             │
└───────────────────────────────────────┘ └──────────────────────┘
┌ PHOTOS & VIDEO ───────────────────────┐
│ [+ Add photo] (up to 5)  [+ Add video]│
└───────────────────────────────────────┘
▸ MORE DETAILS  (dietary tags, allergens, spice level, calories,
                 serving times, mark as popular)
[sticky bottom bar on mobile: Cancel · Add dish]
```

**Why it's better:**
- A new user can add a dish by filling 3 fields.
- Errors appear next to the field.
- The currency is correct.
- Add and Edit look identical.

---

## 4. Website — `/admin/listbusiness` (+ QR assets `/admin/addqrcode`)

**Existing:**
- **Structure:** 9 tabs, sub-pills and two levels of Edit.
- **Hidden controls:** colours and fonts hide under "Additional information".
- **Misplaced content:** business and tax data sit here.
- **Errors:** an error shows "Create your workspace".

**Proposed:**
- **4 sub-sections** in a left sub-nav (desktop) or top tabs (mobile).
- **Preview:** the live preview stays.
- **Business facts** move to Settings (§11).

```
PAGE HEADER ─────────────────────────────────────────────────────
Website                                   [View website ↗]
What guests see when they scan your QR code.

[Look & feel] [Content] [Offers] [Address & QR codes]   ┌ PREVIEW ┐
                                                         │ Website │
LOOK & FEEL ─────────────────────────────────────────    │ │ Menu  │
┌ Theme ──────────────────────────────── [Edit] ┐        │ [phone] │
│ [thumb] Brutalist Industrial · Tabbed layout   │        │         │
└───────────────────────────────────────────────┘        │         │
┌ Colours ────────────────────────────── [Edit] ┐        │         │
│ ■ Buttons  ■ Cards  ■ Background  ■ Menu accent│        └─────────┘
└───────────────────────────────────────────────┘
┌ Fonts ──────────────────────────────── [Edit] ┐
┌ Sections shown ─────────────────────── [Edit] ┐
│ Menu button ✓  Pay bill ✓  Reviews ✓  Offers ✓ │
└───────────────────────────────────────────────┘
▸ Advanced: loading screen, card corners, hero overlay

CONTENT  → cards: Announcement bar · Our story & highlights ·
           Photos (gallery) · Questions guests ask (FAQs)
OFFERS   → list + [Add offer] (dialog)
ADDRESS & QR CODES →
┌ Web address ───────────────────────────────────────────────────┐
│ vimalrestaurant.qrmenu.app      [Copy] [Open ↗] [Change…]       │
│ Menu page: vimalrestaurant.qrmenu.app/menu      [Copy]          │
└────────────────────────────────────────────────────────────────┘
┌ QR codes ──────────────────────────────────────────────────────┐
│ Links to: (•) Menu page  ( ) Website       [QR preview]         │
│ Print size: [Small 3cm] [Medium 6cm] [Large 9cm]                │
│ ▸ Customise design (dot style, corner style, colours, logo)     │
│ [Download for printing (PNG)] [Download for designers (SVG)]    │
└────────────────────────────────────────────────────────────────┘
```

**Why it's better:**
- 9 tabs become 4 clearly named jobs.
- What owners change most (look, content) shows first.
- Values are readable text, not disabled inputs, with one "Edit" per card.
- The QR code sits next to the address it encodes, so changing the address can warn about reprinting.
- **Error handling:** a load error shows an error state, never "Create workspace".

---

## 5. Reviews — `/admin/listreview`, `/admin/addreview`

**Existing:**
- **Google:** two separate Google connections, plus AI vendor branding.
- **Buttons:** 5 primary buttons, and Reply is enabled while not connected.
- **Filters:** none.

```
PAGE HEADER ─────────────────────────────────────────────────────
Reviews                                       [⚙ Auto-reply: Off]
What guests say about you on Google.

[ⓘ Connect Google Business to reply from here.  [Connect]]  ← only if not connected

┌ 3.4 ★★★☆☆ ┐┌ 5 reviews ┐┌ 0 replied ┐   Updated 6 weeks ago · [Refresh]
[Needs reply (5)] [All] [★ 1–2] [★ 3] [★ 4–5]

│ Siva Sankar ★★★★★ · a month ago                         [Reply] │
│ "Feedback about Mini Thalli… quality and quantity very good…"   │
│ ☐ Show on my website                                            │
│─────────────────────────────────────────────────────────────────│
│ Ramji Srinivasan ★☆☆☆☆ · a year ago                     [Reply] │
REPLY DRAWER → review · [Suggest a reply] · textarea · [Send reply]
               (Send → "This reply will be public on Google.")
```

- **"Find your business on Google"** (old `/addreview`) moves to Settings › Connected accounts › Google, as a picker dialog.

**Why it's better:**
- One Google concept per place.
- One calm action per review.
- Owners see what needs attention first.
- Public actions are confirmed.
- Website curation lives with the reviews themselves.

---

## 6. Social posts (was Marketing) — `/admin/social-media`

**Existing:**
- **Header:** no page header.
- **Structure:** 4 tabs plus a 4-step composer, shown even with 0 connected accounts.
- **Copy:** duplicate buttons and jargon.
- **Safety:** no publish confirmation.

```
PAGE HEADER ─────────────────────────────────────────────────────
Social posts                                        [+ Create post]
[Create post] [Planned & sent] [Media library]

(if no account connected)
┌ EMPTY STATE ───────────────────────────────────────────────────┐
│ Connect Instagram or Facebook to start posting.                 │
│ [Connect accounts]  → Settings › Connected accounts             │
└────────────────────────────────────────────────────────────────┘

CREATE POST ─────────────────────────────────────  ┌ PREVIEW ────┐
1  Image or video   [Upload] [Choose from library]  │ Instagram ▾ │
2  Post to          [✓ Instagram] [✓ Facebook] [X – Connect]     │
3  Caption          [                          ]    │             │
                    ☑ Same caption for all networks │             │
                    Suggested: #DailySpecial #FoodLovers …        │
4  When             (•) Now  ( ) Schedule [date/time]             │
▸ More options: repeat this post · post name (only you see this)  │
                                         [Post now] → confirm     │
```

**Why it's better:**
- The page states what's needed before showing the full composer.
- Connection management moves to Settings with the other accounts.
- Fake engagement numbers are removed from the preview.

---

## 7. Shifts (was Schedule) — `/admin/schedule`

```
PAGE HEADER ─────────────────────────────────────────────────────
Shifts                                               [+ Add shift]
Who's working and when.
[‹]  This week · 2–8 Nov 2026  [›]   [Today]
┌ Mon 2 ┐┌ Tue 3 ┐┌ Wed 4 (today) ┐┌ Thu 5 ┐┌ Fri 6 ┐┌ Sat 7 ┐┌ Sun 8 ┐
│ Maya  ││ + Add ││ Arun 09–17    ││       ││       ││       ││       │
│ 09–17 ││       ││ Kitchen       ││       ││       ││       ││       │
(mobile: one day per row, list)
STAFF VIEW: "Your shifts" list only, no add/edit.
```

**Changes:**
- **Empty days:** clicking one adds a shift for that date.
- **Today:** highlighted.
- **Team list fails to load:** an inline error with retry appears inside the dialog.
- **Team is empty:** the dialog links to Team members, or tells a manager to ask the owner.

---

## 8. Checklists — `/admin/checklists`

```
PAGE HEADER ─────────────────────────────────────────────────────
Checklists                              [+ Add checklist template]
[Today] [Templates]          (Templates tab: owner & manager only)

Tuesday 4 November
┌ Opening checklist           2 of 3 done ┐┌ Closing checklist 0 of 3 ┐
│ ☑ Unlock and inspect the dining area  Required                     │
│ ☑ Prepare the till and payment terminal  Required                  │
│ ☐ Set music, lights, and menu boards                               │
│ Completed by Arun · 9:42 AM (when done)                            │
```

**Changes:**
- **Date:** shown.
- **Required items:** say "Required" in words.
- **Naming:** button and dialog names match.
- **Tabs:** normal size, not a full-width bar.
- **Owner with no templates:** the owner sees "Create your first checklist", not "Ask a manager".

---

## 9. Team members (was Staff) — `/admin/staff`

```
PAGE HEADER ─────────────────────────────────────────────────────
Team members                                   [+ Add team member]
People who can sign in to help run Admin Business.

[🔍 Search name or phone]  [All roles ▾]                6 people
│ Name            Phone        Role      Status    Added      ⋯ │
│ Maya Patel      9000000001   Manager   ● Active  24 Sep     ⋯ │
│ Arun Kumar      9000000002   Staff     ● Active  24 Sep     ⋯ │
ROLE GUIDE (collapsible, once, below the table)
  Manager — everything except team members.
  Staff — menu, shifts and checklists.   (text must match real permissions)
```

**Why it's better:**
- **Format:** a list of people reads as a list.
- **Statistics:** the 4 statistic cards are dropped; the count is one line.
- **Role descriptions:** written once, and accurate.

---

## 10. Bill payment (was Payments ×3) — `/admin/listpayment`, `addpayment`, `editpayment`

```
SETTINGS › BILL PAYMENT ─────────────────────────────────────────
Bill payment
How guests pay when they tap "Pay bill".

┌ Payment link ───────────────────────────────── [Edit]  ⋯ ┐
│ https://example.com/payment/admin              [Open ↗]   │
│ ● Shown to guests                                         │
│ Guest preview: [Pay bill] button → opens this link        │
└───────────────────────────────────────────────────────────┘
EDIT (inline): ( ) Payment link [https://…]   ( ) Payment QR image [Upload]
               [Cancel] [Save changes]
⋯ → Remove payment option (confirm: "Guests will no longer see Pay bill.")
EMPTY: "Let guests pay from their phone." [Add payment link] [Upload payment QR]
```

---

## 11. Settings (new grouping of existing screens)

```
Settings
[Business details] [Taxes & charges] [Bill payment] [Connected accounts] [Website visibility]

BUSINESS DETAILS  — cards: Contact (name, phone, website), Address, Opening hours,
                    Social links, Restaurant type   (each: view text · [Edit])
TAXES & CHARGES   — GSTIN, service charge %, "Menu prices include GST" switch + helper
CONNECTED ACCOUNTS
  │ Google Business  ● Connected · Vimal Restaurant, Chennai  [Change business] [Disconnect]
  │ Instagram        ○ Not connected                           [Connect]
  │ Facebook Page    ○ Not connected                           [Connect]
  │ X / LinkedIn     ○ Not connected                           [Connect]
  │ TikTok           Coming soon
WEBSITE VISIBILITY — "Your website is online." [Take website offline…] (confirm)
```

**Why it's better:**
- **One home for set-once facts:** tax, address and hours.
- **One place for every external account.**
- **Clearer risk:** the site-offline switch is no longer buried inside a business form.

---

## 12. Sign in — `/login`

```
┌──────────────────────────────┐   (keep right-hand brand panel)
│ [QR] Sign in                 │
│ I am:  [Owner] [Team member] │
│ Phone number                 │
│ [                         ]  │
│ Password            [Show]   │
│ [                         ]  │
│ ☐ Keep me signed in   Forgot password?
│ [          Sign in          ]│
│ New here? Start a 14-day free trial
└──────────────────────────────┘
```

**Changes:**
- **Placeholder:** no fake password dots.
- **Labels:** sentence case.
- **Role choice:** visible, not a forgotten checkbox.
- **Errors:** inline, with a hint to switch role.

---

## 13. Register — `/register`

**Step 1 — "Create your restaurant"** asks for:
- Restaurant name.
- **Web address** — prefilled from the name, shown as `name.qrmenu.app`, with a live check.
- Phone ("you'll sign in with this").
- Password, with the rule shown upfront.
- **Starter menu**: radio cards with a 1-line description and dish count, instead of an emoji dropdown.

**Step 2 — "Verify your phone":**
- A 6-box code input with Resend.
- **Never display the code**; gate the dev shortcut behind an env flag.

## 14. Forgot password — `/forgot-password` (+ new reset step)

See flow F3 in [04](./04-proposed-user-flows.md#f3-forgot-password--j11).
- **Screen 1:** phone → [Send code].
- **Screen 2:** code + new password → [Reset password].
- **Copy:** consistent everywhere ("code", not "link").

---

## 15. Restaurant-area error and permission states (all pages)

```
┌ EMPTY STATE: error ───────────────────────────┐   ┌ EMPTY STATE: no permission ──────┐
│ ⚠ We couldn't load your menu.                  │   │ 🔒 Only the owner can manage     │
│ Check your connection and try again.           │   │ team members.                    │
│ [Try again]                                    │   │ [Go to Checklists]  (role home)  │
└────────────────────────────────────────────────┘   └──────────────────────────────────┘
```

---

## 16. Super admin — Overview — `/superadmin`

```
Platform overview                               [Refresh]
┌ Restaurants 7 ┐┌ Active this week 3 ┐┌ Visits (7 days) 49 ┐┌ Suspended 1 ┐
NEEDS ATTENTION
│ 1 restaurant suspended · 2 never published a menu · 1 announcement live │
RECENT SIGN-UPS
│ Cedar & Smoke Bistro · 2 days ago · [Open]                              │
```

**Changes:**
- **Duplicate cards:** the two cards that repeat menu items are removed.
- **Actionable content:** totals now lead to lists. All data comes from existing endpoints; anything the API can't provide is left out rather than invented.

## 17. Super admin — Restaurants — `/superadmin/users`

```
Restaurants                                             [Export CSV]
[🔍 Restaurant, owner, phone or web address] [Role ▾] [Status ▾]
│ Restaurant            Owner        Web address        Status    │
│ Cedar & Smoke Bistro  —            cedar-smoke ↗      ● Active  │ ›
│ Admin Business        Admin User   vimalrestaurant ↗  ● Active  │ ›
```

**Changes:**
- **Columns:** plain names.
- **Web address column:** fix the binding bug (it shows `test` on every row).
- **Rows:** clearly clickable (chevron).

## 18. Super admin — Restaurant detail — `/superadmin/users/[id]`

```
← Restaurants
Admin Business                     [View website ↗] [Sign in as this restaurant] [⋯]
Owner: Admin User · 1234567890 · Joined 16 Aug 2026 · ● Active     ⋯ → Suspend account
[Profile] [Menu 34] [Website content] [Payments & links] [Team 6] [Activity]
PROFILE → Business details (one hours display, consistent) · Brand & story ·
          Website features (switches + [Save]) · QR style (read-only)
```

**Changes:**
- **Tabs:** 9 become 6.
- **Title:** the restaurant, not the person.
- **Destructive actions** move into ⋯ and require confirmation.
- **Hours:** one consistent display (today they contradict each other).

## 19. Super admin — Starter menus (was Onboarding templates) — `/superadmin/blueprints`

```
Starter menus                                         [+ Add starter menu]
Menus new restaurants can start with at sign-up.
┌ Use a starter menu for new sign-ups  [● On]   Default: Italian Bistro & Pizzeria ┐
│ Artisan Cafe & Bakery     8 dishes · 4 categories · 2 offers     [Preview] [Edit] ⋯ │
│ Italian Bistro & Pizzeria 8 dishes · ★ Default for sign-ups      [Preview] [Edit] ⋯ │
⋯ → Set as default · Reset to original · Delete
```

**Changes:**
- **Card density:** the dense cards become rows.
- **Decorative tags** ("Most popular", "High revenue") are removed.
- **Confirmations:** `window.confirm` is replaced with ConfirmationDialog.

## 20. Super admin — Announcements (was Broadcasts) — `/superadmin/announcements`

```
Announcements                                       [+ New announcement]
Banners shown on every restaurant's dashboard.
[Live] [Ended] [All]
│ System maintenance window   Maintenance · 5 Sep · Seen by 0   [● Live]  ⋯ │
⋯ → Edit · End now · Delete
```

**Changes:**
- **Copy:** the jargon is removed, and type options drop their colour names.
- **Delete** moves into a menu, away from the activate switch.

## 21. Super admin — Analytics — `/superadmin/analytics`

```
Platform analytics                         [Last 7 days ▾] [Export CSV]
┌ Visitors 9 ┐┌ Page views 47 ┐┌ Button taps 2 ┐┌ Pay/WhatsApp/Review taps 1 ┐┌ Active restaurants 3 ┐
[Traffic] [What guests search for] [Top dishes] [Busy times & devices] [Restaurant ranking]
TRAFFIC: Visitors vs page views chart
         Guest journey (visitors → viewed menu → tapped a dish → tapped Pay/Review)
         ← every step counts VISITORS, so each step ≤ the previous one
```

## 22. Super admin — Prompt library — `/superadmin/prompts`

**Changes:**
- **Filters:** keep the filters but collapse categories into a dropdown.
- **Card actions:** cards show title, type, tags, [Copy] and [Use in studio]; Edit, Star and Delete go into ⋯.
- **Header:** "Load presets" moves into a header ⋯ menu ("Restore default prompts…", confirmed).
- **Helper text** explains "Negative prompt" and "Recommended model".

## 23. Super admin — Creative studio — `/superadmin/creative-studio`

```
Creative studio
Make marketing images and videos, then send them to restaurants.
[Saved assets] [Generate image or video] [Copy a flyer's layout] [Generate with your ChatGPT/Ideogram login]
SAVED ASSETS → filter: [All] [Images] [Videos] [Layouts] · [Sent] [Not sent] · search
             EMPTY: "Nothing saved yet. Generate an image or copy a flyer's layout to start."
             (no row of five "0" statistics on an empty library)
Each tool tab starts with one sentence: what it does · what it costs (AI credits) · result.
"Send to restaurants" → dialog: All · by restaurant type · chosen restaurants → confirm count.
```

## 24. Super admin — Weekly posters (orphan) — `/superadmin/weekly-posters`

```
(add to sidebar under COMMUNICATION)
Weekly posters                                         
One poster every restaurant can post to their social accounts.
┌ Send this week's poster ─────────────────────────────────────┐
│ Title [            ]   Week of [04 Nov 2026]                  │
│ Poster image [Choose image…]  (styled upload, preview)        │
│                                [Send to all restaurants] → confirm │
└──────────────────────────────────────────────────────────────┘
PREVIOUS POSTERS → grid; EMPTY: "No posters sent yet."
```

---

## 25. Guest website — `/{slug}` (per-restaurant themes; structural rules only)

**Rules for every theme:**
- **One navigation row.** Merge "Menu · Pay · Reviews · Offers" with the section tabs, and make it scroll-snap with a fade edge so cut-off items look scrollable.
- **One pay label:** "Pay bill".
- **Signature dishes:** if a dish has a photo, show it; otherwise use a theme-styled placeholder. Never mix the two in the same section.
- **No test copy in production data:** add an admin warning when the banner text contains "test".

## 26. Guest menu — `/{slug}/menu`, `/menu`

**Rules:**
- **Visual continuity with the website:** use the same primary colour and logo in the header, even when the menu theme differs.
- **Pay:** a sticky **"Pay bill"** button.
- **Not found:** an unknown restaurant shows a friendly not-found page ("We couldn't find this restaurant. Check the QR code or ask staff."), never "Something went wrong".
- **Accordion:** keep it, but open the first category and add a sticky category chip bar for jumping.
