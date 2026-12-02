# 04 — Proposed User Flows & Interaction Conventions

Part A defines the **conventions** every flow must follow. Part B applies them to the 15 most important journeys. Each journey lists its **current friction** (observed) and the **proposed flow**.

---

## Part A — Interaction conventions (apply everywhere)

### A1. Choosing the right container
| Situation | Pattern | Examples |
|---|---|---|
| Record with **≤ 6 fields**, created from a list | **Dialog** (shared `Modal`) | Offer, FAQ, Shift, Team member, Checklist template, Announcement |
| Record with **many fields, media or a preview** | **Full page** with sticky action bar | Dish, Starter menu, Prompt |
| A **setting** with one value or a small group | **Inline edit in place** (view → edit → save, same card) | Bill payment, Business details, Taxes, Web address |
| **Contextual detail** while keeping the list visible | **Drawer** (right side) | Review reply, Auto-reply settings, Post details |
| Purely **destructive or external** confirmation | **Confirmation dialog** | Delete, Publish, Send, Suspend |

Never use a separate page for a single-record setting (today: Payments). Never put two levels of "Edit" on one screen (today: Website).

### A2. Create
1. The primary button sits **top-right of the page header**, labelled **"Add {thing}"** (Add dish, Add offer, Add shift, Add team member). Use "Create" only for things with no prior existence in the user's mind (Create post).
2. The form opens in the container from A1.
3. The submit button repeats the verb: **"Add dish"**. Use "Save" only for edits.
4. On success: close the container, show a toast **"{Thing} added"**, highlight the new row for 2 s.
5. In empty states, use the same button label as the header.

### A3. View
- **Lists** show the most useful 3–5 facts per row, a status badge if any, and row actions (Edit, ⋯ more).
- Lists with **> 10 records** get search. Filters appear as chips only when there are **≤ 6 options**; otherwise use a dropdown.
- A **detail** view is only needed where the record has more than its form (Tenant detail). Elsewhere, *Edit* is the detail.

### A4. Edit
- Same form and layout as Create, title **"Edit {thing}"**, submit **"Save changes"**, secondary **"Cancel"**.
- **Settings cards** show values as **readable text**, not disabled inputs. A single **"Edit"** link per card switches that card to inputs, with **Save / Cancel** at the card's bottom.
- Navigating away with unsaved changes → "Discard unsaved changes?" dialog.

### A5. Delete and other destructive or external actions
| Action type | Pattern |
|---|---|
| Delete a single record | Row ⋯ menu → **Delete** → dialog: "Delete *Buffalo Wings*? Guests will no longer see it. This can't be undone." → **[Cancel] [Delete dish]**. The red button names the object. |
| Affects many records | Dialog shows **what will change** ("34 dishes · prices +10% · e.g., Buffalo Wings $12.49 → $13.74") before **[Apply to 34 dishes]** |
| Publishes outside the app (social, Google, all restaurants) | Dialog: "Post to Instagram and Facebook now? This can't be unpublished from here." → **[Cancel] [Post now]** |
| Changes something guests rely on (web address, site offline, suspend) | Dialog explains the consequence ("Printed QR codes will stop working") and asks the user to type the restaurant name for the highest-risk cases (suspend, change address) |
| Reversible toggles (sold out, show on website) | **No dialog**, toast with **Undo** |

Destructive buttons are **never** placed beside the primary action in a header; they live in a ⋯ menu or a "Danger zone" at the bottom of a settings page.

### A6. Search and filter
- Search box first, filters after, a result count ("12 of 34 dishes") and **"Clear filters"** when anything is applied.
- Filters persist in the URL query string (Website already does this with `?tab=`), so Back works.
- An empty result says what was searched: "No dishes match 'truffle'".

### A7. Saving and feedback
| Event | Feedback |
|---|---|
| Saved | Toast (success, 4 s): "Changes saved". Button returns from "Saving…" to normal. |
| Field invalid | **Inline message under the field** (red text + icon), the field outlined, focus moved to the first invalid field. Never only a toast. |
| Request failed (user can retry) | Inline `Notice` (error) at the top of the affected card with **Try again**. Keep the user's input. |
| Page data failed to load | Page-level error state: "We couldn't load your website settings. [Try again]". **Never show an empty/first-run state on error.** |
| No permission | Plain-language message, no internal keys: "Only the owner can manage team members." Button: "Go to {role landing page}". |
| Long-running (scan, sync, import) | Progress in the button + non-blocking toast when done. |

Only **one** toast per action. The component that performs the request owns the toast. Today both caller and modal toast, which must be fixed.

### A8. Button vocabulary
| Use | Label |
|---|---|
| Primary create | Add {thing} |
| Primary save | Save changes |
| Cancel | Cancel |
| Destructive | Delete {thing} / Remove {thing} |
| External | Post now · Send reply · Send to all restaurants |
| Navigation back | ← {Parent page name} (e.g., "← Menu") |
| Retry | Try again |

Sentence case everywhere ("Add team member", not "ADD TEAM MEMBER" or "Add Team Member").

---

## Part B — Journeys

Format per journey: **Start · Needs · Steps · System feedback · Next step · Done · Errors & recovery**.

### F1. First-time setup (new owner) — *J1*
**Today:** after registering, the owner lands on a dashboard of empty charts. They have to discover Website (9 tabs), Menu, QR assets and Payments on their own, in no suggested order.

**Proposed:**

- **Start:** after verifying the phone code.
- **Needs:** restaurant name and web address (asked at sign-up).
- **Steps:**
  1. Land on **Home**. The top card says: **"Your website is online at vimalrestaurant.qrmenu.app"** with [View website ↗] [Copy link].
  2. **Setup progress card** (4–6 items, each computed from existing data, each linking to an existing page):
     - Review your menu (dishes > 0)
     - Choose your look
     - Add bill payment
     - Connect Google reviews
     - Download your QR codes
     - Add your team
  3. Each item opens the target page. Returning to Home shows it ticked.
- **Feedback:** progress "3 of 6 done". The card collapses to a slim bar once complete and can be dismissed.
- **Next:** the charts (Insights) appear below once there are visits. Until then, the empty state reads "Visits appear here after guests scan your QR code".
- **Errors:** if the status can't load, show an inline retry. Never show "create your restaurant".

### F2. Sign in (any role) — *J9*
**Today:** staff must tick "I'm signing in as a staff member". If they forget, they see "Invalid phone number or password". They then land on a 403 page.

**Proposed** (UI only; keep the two backend endpoints):

| Step | Detail |
|---|---|
| 1 | Phone + password. Labels in sentence case. Password placeholder empty; add a "Show" toggle. |
| 2 | Replace the checkbox with a clear segmented control above the form: **[Owner] [Team member]**, remembered on this device. *(Optional, backend: try owner login, then staff login, so the choice disappears entirely.)* |
| 3 | On failure, use an inline message under the form: "That phone number and password don't match. Are you a team member? [Switch to team member sign-in]". |
| 4 | Redirect to the role's landing page (§4 of 03). |
| Errors | Session expired → banner on the login page (exists). Deactivated staff → "Your account has been switched off. Ask the owner to turn it back on." |

### F3. Forgot password — *J11*
**Today:** dead end.

**Proposed:** uses the existing `resetPassword` service.

1. **Forgot password:** enter phone → [Send code].
2. **New screen:** "Enter the 6-digit code we sent to •••••3210" → code + new password + confirm → [Reset password].
   - Inline errors for a wrong or expired code.
   - Show the password rule before typing.
   - "Resend code" link with a 60 s timer.
3. Success → sign-in screen with a success notice: "Password changed. Sign in with your new password."

### F4. Add a dish — *J2*
**Today:** the button opens a separate page. Validation is only a toast. Price is fixed to "$". "+ New" category silently writes to a shared list.

**Proposed:**

- **Start:** Menu → [Add dish].
- **Needs:** name, price, category (required); everything else optional.
- **Steps:** full page with 3 grouped cards plus a live preview:
  - **Basics:** name, price in the restaurant currency, category, dish type, description.
  - **Photos & video.**
  - **More details** (collapsed by default): dietary tags, allergens, spice level, calories, serving times, "Mark as popular".
- **Feedback:**
  - Inline errors.
  - [Add dish] stays enabled; clicking it with errors scrolls to the first invalid field.
- **Done:** returns to Menu with the dish highlighted. Toast "Buffalo Wings added · [Add another]".
- **Errors:** upload too large → inline under Photos ("Photos must be under 5 MB").
- **Note on categories:** if creating a new category writes to a shared list, the dialog must say so. Otherwise keep it restaurant-local; that is a backend decision, flagged in 07.

### F5. Mark a dish sold out — *J3*
**Today:** a small "Available" badge doubles as a toggle, explained only by a tooltip.

**Proposed:**
- Each row gets a labelled switch **"On menu"**, or a ⋯ menu item "Mark sold out".
- Toast: "Buffalo Wings marked sold out · [Undo]".
- A "Sold out" filter chip shows only sold-out dishes.
- Staff land on Checklists, so add a Menu shortcut card on that page: "Something sold out? Update the menu".

### F6. Change how the website looks — *J1*
**Today:** you have to go Website tab → read-only greyed fields → page "Edit" → section "Edit layout" → open "Additional information" to find colours.

**Proposed:**
1. Website › **Look & feel**. Four cards, each showing its current value as text plus an **Edit** link:
   - **Theme** (with thumbnail)
   - **Colours** (swatches)
   - **Fonts**
   - **Sections shown** (list of toggles)
2. Edit one card → its inputs appear inline. The live preview on the right updates as you type.
3. **[Save changes]** at the card's bottom. Toast "Website updated".
4. **Errors:** inline per card. Unsaved changes prompt when leaving.

### F7. Change web address and print QR codes — *J4*
**Today:** these live on different pages. The address is editable with no warning about printed QR codes. The default QR export is 256 px.

**Proposed:** Website › **Address & QR codes**.

1. **Web address** card shows `vimalrestaurant.qrmenu.app` with [Copy] [Open ↗] [Change].
   - "Change" opens a dialog that states: "QR codes you've already printed will stop working." It runs a live availability check (exists) before [Change address].
2. **QR codes** card:
   - Choose **Website** or **Menu page**.
   - Style options (dot style, corner style, colours, logo) collapsed under "Customise design".
   - **Print size:** Small / Medium / Large, with cm shown.
   - Downloads: [Download PNG for printing] [Download SVG for designers].
3. Saving the style: [Save design] (no separate page-level save).

### F8. Set up bill payment — *J5*
**Today:** 3 pages; "Add" silently overwrites the existing method.

**Proposed:** Settings › **Bill payment**, one card.

- **Empty state:** "Let guests pay the bill from their phone" → [Add payment link] / [Upload payment QR].
- **Set:** shows the current method and a guest preview ("This is what guests see when they tap Pay bill").
- **Edit inline** → Save changes. **Remove** sits in ⋯ with a confirmation: "Guests will no longer see a Pay bill button."
- **Validation inline:** "Payment link must start with https://".

### F9. Reply to a Google review — *J6*
**Today:** 2 Google connections; AI vendor branding; reply enabled while not connected; auto-reply posts publicly without confirmation.

**Proposed:**
1. Reviews. A filter row: **Needs reply** (default) · All · ★ rating. A refresh line: "Updated 3 days ago · [Refresh]".
2. If Google is not connected: one notice at top, "Connect your Google Business account to reply from here" → Settings › Connected accounts. The reply buttons are hidden; reviews stay readable.
3. A review card has one secondary action, **[Reply]**, which opens a **drawer** with:
   - the review;
   - a reply box;
   - [Suggest a reply] that fills the box and can be edited;
   - [Send reply].
4. [Send reply] → confirmation dialog: "This reply will be public on Google." → Toast "Reply posted".
5. **Auto-reply** lives in a "⚙ Auto-reply" drawer on the page:
   - Off/On; reply automatically to (star range); tone.
   - "Reply to the 3 waiting reviews now" requires a confirmation that lists the count.

### F10. Post on social media — *J7*
**Today:** the full composer shows with 0 accounts connected; publishing has no confirmation.

**Proposed:** Social posts › **Create post**.

- **No account connected:** the page shows an empty state "Connect Instagram or Facebook to start posting" → [Connect accounts] (Settings). The composer stays hidden.
- **Steps on one page:**
  1. Choose image or video (upload / media library).
  2. Choose networks (connected ones only; others greyed "Not connected · Connect").
  3. Caption, with "Same caption for all networks" toggle and suggested hashtags.
  4. When: [Post now] or [Schedule…] with quick picks.
  5. "Repeat this post" collapsed under "More options".
- **Post now** → confirmation listing the networks → toast "Posted to Instagram and Facebook · [View in Planned & sent]".
- **Errors:**
  - A network rejects the post → the item in "Planned & sent" shows "Failed · [Try again]".
  - Token expired → "Reconnect needed" badge, linking to Settings.

### F11. Build the weekly roster — *J8*
**Today:** managers see an empty staff list.

**Proposed:**
- Fix the data access (backend). If the list can't load, show inline "We couldn't load your team. [Try again]" inside the dialog.
- If the team is empty: "Add team members first" → (owner) Team members, or (manager) "Ask the owner to add team members".
- Add shift from the header **or** by clicking an empty day (prefills the date).
- Toast "Shift added for Maya, Mon 9:00–17:00".

### F12. Daily opening checklist (staff) — *J9*
1. A staff member signs in and lands on **Checklists · Today, Tue 4 Nov**.
2. Tick items. Required items are marked "Required" (text, not just an asterisk). Progress shows "2 of 3 done".
3. When all required items are done, a success notice reads "Opening checklist complete · 9:42 AM".
4. **Errors:** a failed tick reverts with toast "Couldn't save — check your connection".

### F13. Add a team member — *J10*
Team members → [Add team member] → dialog:
- Name, phone, role (cards whose descriptions **match real permissions**), password with "Show".
- The note "The phone number is their username and can't be changed later" appears **before** typing.

Done → toast "Maya can now sign in as a team member" with [Copy sign-in instructions].

### F14. Super admin supports a restaurant — *J12*
1. **Restaurants:** search by restaurant, owner or phone. Each row shows restaurant name, owner, web address, status and a last-active date. Click a row → Restaurant detail (6 tabs).
2. Header: [View website ↗] [Sign in as this restaurant]. Signing in shows a confirmation: "You'll see their dashboard as support. All changes are made on their behalf."
3. The support banner in the restaurant area (exists) offers [Return to super admin].
4. "Suspend account" sits in the ⋯ menu, with a confirmation that requires typing the restaurant name.

### F15. Announce to all restaurants — *J13*
Announcements → [New announcement] → dialog with:
- Type (Info, New feature, Maintenance, Offer). No colour names.
- Title, message, optional button.
- A live preview of the dashboard banner.

[Publish to all restaurants] → confirmation "This appears on every restaurant dashboard immediately." The list shows "Live", "Ended" or "Draft", and "Seen by 12 restaurants".

### F16. Guest pays the bill — *J14*
Guest scans the QR → website or menu → **one** button label, **"Pay bill"**, everywhere (website hero, sticky bar on menu). It opens the payment link in the same tab, or shows the payment QR in a sheet ("Scan with any UPI app"). The sheet includes [Back to menu].
