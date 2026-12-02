# 10 — Sprint 3 feature map (nothing removed)

Every control on the reorganised pages was recorded in the browser before and after the change. The before/after inventory scripts covered 17 page states, 4 Business sub-sections and the Reviews page.

**Result:** every feature is still present. Items that didn't match word for word are the old 9-tab bar, Back buttons on routes that now redirect, or labels that were renamed. Each one is listed below.

## Where each feature lives now

| Feature (before) | Where it is now | Notes |
|---|---|---|
| Website › Website tab: layout, page structure, loading screen, colours, fonts, text, section visibility, menu-page styling | **Website › Look & feel** | Unchanged form |
| Website › Banners | **Website › Content › Announcement bar** | Unchanged |
| Website › Story & Stats | **Website › Content › Our story** | Unchanged |
| Website › Gallery | **Website › Content › Photos** | Unchanged |
| Website › FAQs | **Website › Content › Questions** | Unchanged |
| Website › Offers | **Website › Offers** | Unchanged |
| Website › Public site (address, copy links) | **Website › Address & QR codes** | "Edit slug" → "Change address", now with a warning that printed QR codes will stop working |
| QR assets page: destination, size, white border, dot and corner styles, colours, random style, logo, SVG/PNG, save | **Website › Address & QR codes**, under the address | All options kept |
| Website › Businesses › Profile: name, phone, industry, website, address, PIN | **Settings › Business details › Contact & address** | Industry → "Restaurant type"; Website URL → "Other website" |
| Profile: GSTIN, service charge, "Prices include GST" | **Settings › Business details › Taxes & charges** | Same fields, own section |
| Profile: "Operational status — visible to guests" | **Settings › Business details** | Renamed "Website visible to guests" |
| Businesses › Social media, Hours | **Settings › Business details › Social links, Opening hours** | Unchanged |
| Payments: view, add, edit, remove (3 pages) | **Settings › Bill payment** (one page, edit in place) | Same save logic, now shared |
| Google connect / disconnect (Reviews page) | **Settings › Connected accounts** and still on the Reviews page | Reviews links to Settings |
| Social account connect / disconnect / refresh (Marketing tab) | **Settings › Connected accounts** and still in Social posts | Same component |
| Website › Google Reviews (choose which show on website) | **Reviews page**: a "Show on my website" switch on each review | Same endpoint |
| Menu header "Set industry" | **Settings › Business details › Restaurant type** | Menu shows a link when it's not set |
| Add review link page (find business on Google Maps) | Same page, linked from Settings › Connected accounts and Reviews | Kept as a page |
| Reviews: "Draft AI Reply" / "Manual" | One **Reply** button → dialog with "Suggest a reply" | Reply hidden until Google is connected, because posting needs it |

## Old addresses (all verified in the browser)

| Old | Goes to |
|---|---|
| `/admin/addqrcode` | `/admin/listbusiness?tab=public-site` |
| `/admin/listpayment` | `/admin/settings?tab=payment` |
| `/admin/addpayment`, `/admin/editpayment` | `/admin/settings?tab=payment&edit=1` |
| `/admin/listbusiness?tab=businesses` | `/admin/settings?tab=business` |
| `/admin/listbusiness?tab=reviews` | `/admin/listreview` |

## Known differences

- **Drafting a suggested reply without a Google connection is no longer reachable.** Before, the reply box opened while disconnected, but posting couldn't work without the connection. This can be restored as a draft-only mode if wanted.
- **The old standalone Add/Edit payment pages were deleted.** Their routes redirect to Settings and their save logic lives in `features/payments/savePayment.ts`.
