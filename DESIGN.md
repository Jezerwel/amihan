---
name: Amihan Luxury Estate Collection
description: Seven places to stay in the Philippines, set as a large-type register on a cream ground and booked on Airbnb.
colors:
  cream: "#f3eee5"
  paper: "#e8e0d2"
  ink: "#1b2620"
  muted: "#596059"
  green: "#1e3a2b"
  action: "#2e5741"
  action-hover: "#234633"
  surface: "#fbf8f3"
  error: "#8c1d18"
  gold: "#8a6a32"
  gold-text: "#765823"
  gold-light: "#d8b878"
  line: "color-mix(in oklab, #1b2620 16%, transparent)"
typography:
  display:
    fontFamily: "Gloock, Georgia, serif"
    fontSize: "clamp(36px, 4.4vw, 64px)"
    fontWeight: 400
    lineHeight: 1.06
    letterSpacing: "0em"
  name:
    fontFamily: "Gloock, Georgia, serif"
    fontSize: "clamp(34px, 3.7vw, 56px)"
    fontWeight: 400
    lineHeight: 1.05
    letterSpacing: "0em"
  headline:
    fontFamily: "Gloock, Georgia, serif"
    fontSize: "clamp(34px, 3.4vw, 48px)"
    fontWeight: 400
    lineHeight: 1.1
    letterSpacing: "0em"
  title:
    fontFamily: "Gloock, Georgia, serif"
    fontSize: "clamp(26px, 2.2vw, 32px)"
    fontWeight: 400
    lineHeight: 1.15
    letterSpacing: "0em"
  price:
    fontFamily: "Gloock, Georgia, serif"
    fontSize: "24px"
    fontWeight: 400
    lineHeight: 1.2
    fontFeature: "tnum"
  body:
    fontFamily: "Albert Sans, system-ui, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.6
  body-small:
    fontFamily: "Albert Sans, system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.6
  label:
    fontFamily: "Albert Sans, system-ui, sans-serif"
    fontSize: "13px"
    fontWeight: 500
    lineHeight: 1.4
    letterSpacing: "0.01em"
rounded:
  hairline: "2px"
  photo: "4px"
  button: "8px"
  sheet: "12px"
  pill: "999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "48px"
  gutter-phone: "24px"
  gutter-tablet: "40px"
  gutter-desktop: "120px"
  section: "112px"
  section-phone: "72px"
components:
  button-primary:
    backgroundColor: "{colors.green}"
    textColor: "{colors.cream}"
    typography: "{typography.body}"
    rounded: "{rounded.button}"
    height: "44px"
    padding: "0 24px"
  link-action:
    textColor: "{colors.green}"
    typography: "{typography.body}"
    height: "40px"
  link-book:
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    height: "40px"
  register-row-name:
    textColor: "{colors.ink}"
    typography: "{typography.name}"
  register-row-name-active:
    textColor: "{colors.green}"
    typography: "{typography.name}"
  group-heading:
    textColor: "{colors.green}"
    typography: "{typography.title}"
    padding: "16px 0 6px"
  photo-frame:
    backgroundColor: "{colors.paper}"
    rounded: "{rounded.photo}"
  booking-field:
    backgroundColor: "{colors.green}"
    textColor: "{colors.cream}"
    padding: "112px 0"
  details-sheet:
    backgroundColor: "{colors.cream}"
    textColor: "{colors.ink}"
    rounded: "{rounded.hairline}"
    width: "min(960px, calc(100vw - 48px))"
  gallery-button:
    backgroundColor: "{colors.cream}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    size: "44px"
  gallery-count:
    backgroundColor: "{colors.cream}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: "4px 12px"
---

# Design System: Amihan Luxury Estate Collection

## Overview

**Creative North Star: "The Guest Register"**

The seven place names are the page. They are set large in Gloock, as an index read north to south by island group, on a warm cream ground. Brushed gold is line work: the destination marks, the place names at half size, the line under the name in hand, and the amihan, the north-east monsoon, drawn as faint gold streamlines drifting from the top right to the bottom left behind the title and the whole register. Photographs are framed, never full bleed; one stands beside the register and changes with the row at the reading line, carried in by a gust of the same wind.

The density is that of a printed guest register: generous type, thin rules, few colors, no boxes. Facts a guest compares (place, type, size, guests, price a night) sit directly under each name, in Albert Sans at text size. The system is flat and light only; depth comes from tone (cream, paper, green) and from the one dialog that floats over the page.

Motion follows one grammar: one slow ambient field (the wind), one scroll-linked emphasis (the reading line), one morph (the photograph growing into the details dialog). The wind ties them together: the scroll's speed gusts it, and its gusts carry each photograph into the frame. The wind follows the guest, never only itself: it travels with the scroll and fades behind every word. All of it settles to a still, complete state under reduced motion.

**Key Characteristics:**
- Large serif place names as the primary visual element, not photographs or cards.
- Cream ground, ink text, a green that marks only what can be pressed, the deep brand green for the booking field, gold for line work only.
- Thin rules (1px line, 2px ink above each island group) instead of containers.
- One deep green field per page, carrying the booking hand-off.
- Photographs framed at 4px radius with a 1px inset edge, labelled stand-ins.
- Text links with underlines as the page's actions; filled buttons only for the final hand-off: "Request to book" (each row and the details dialog, while the Direct channel is on) or "Book on Airbnb" (the details dialog, when it is off).

## Colors

A warm, low-chroma palette from the client's brand board: cream paper, green-black ink, a deep forest green, and brushed gold.

### Primary
- **Forest Green** (green, green-900): the brand ground. It fills the booking field and nothing else.
- **Action Green** (action, green-700): everything that can be pressed, and nothing that cannot: the filled "Request to book" and "Book on Airbnb" buttons, "See details", the focus ring, the selected dates. Hover steps to green-800, press to green-900, the focus ring adds a green-200 halo. 7.1:1 on cream, and light enough to read apart from the ink.

### Scales
Green and gold each run 50 to 900 in OKLCH on the brand's own hue (`components/variants/v2.css`); green-900 and gold-600 are the brand board's values. Pick a step; never mix a new shade in place. Code names colours by role (`--action`, `--action-subtle`, `--gold-text`, `--surface`, `--line-control`, `--error`, `--focus-halo`), and the roles point at scale steps.

### Secondary
- **Brushed Gold** (gold, gold-600): line work on cream: the destination marks (28px Tabler line icons, stroke 1.25), the 1.5px line under the name in hand, and the wind streamlines behind the title and the register (at 34% alpha). 4.3:1 on cream, so icons, lines and large text only.
- **Gold Text** (gold-text, gold-700): gold at text size: the short place name after each name, the expiry clock, today in the calendar. 5.7:1 on cream.
- **Light Gold** (gold-light): the thin streaks at the front of a photo gust, and the text selection highlight.

### Neutral
- **Cream** (cream): the page ground, the top bar (94% with a 10px backdrop blur over the wind and the register; write `-webkit-backdrop-filter` before `backdrop-filter`, or the CSS build drops both, which `lib/css-build.test.ts` checks), the details dialog and drawer, the text on green, and the browser theme color.
- **Paper** (paper): the empty photo frame behind images, and the close button's hover.
- **Surface** (surface): fields, the ID drop zone and the Dashboard's cards, one step lighter than the cream.
- **Register Ink** (ink): body text, place names at rest, prices.
- **Sage Muted** (muted): lead paragraph, facts lines, "a night", captions, legal line.
- **Line** (line): 1px rules between rows, under the top bar, above the legal line; the faint underline under book links.
- **Control line** (line-control): the edge of fields, steppers and outline buttons, #7f837b, ink 50% into cream (3.3:1 on cream).
- **Error** (error, error-line, error-subtle): error text, the invalid field's edge and the alert's ground. An error always carries a circled "!" and words, never the colour alone.

### Named Rules
**The One Green Field Rule.** Forest green fills one band per page, the booking field.

**The Green Means Press Rule.** Action green marks what can be pressed and nothing else. Headings, rules, the row in hand and the dialog's fact icons are ink or muted.

**The Gold Is Line Rule.** Gold is drawn, never filled: the marks and the short place name. No gold buttons, backgrounds or badges.

## Typography

**Display Font:** Gloock (with Georgia, serif), weight 400 only.
**Body Font:** Albert Sans (with system-ui, sans-serif).

**Character:** A high-contrast, slightly condensed serif for every name, heading and price, against a clean geometric sans for facts and actions. Both load through next/font and are also set on `:root`, so the portalled dialog and drawer use them.

### Hierarchy
- **Display** (400, clamp(36px, 4.4vw, 64px), 1.06): the booking statement on the green field, max 14ch.
- **Name** (400, clamp(34px, 3.7vw, 56px), 1.05, balanced wrap): each place name in the register. 26px below 640px in the plain list, 30px in the photo list. The short place name follows at 0.5em in gold (15px muted on phones).
- **Headline** (400, clamp(34px, 3.4vw, 48px), 1.1): the page h1, max 18ch, balanced. 32px on phones.
- **Title** (400, clamp(26px, 2.2vw, 32px), 1.15): island group headings, in ink. The details title is 32px/40px (24px/30px on phones); the frame caption name is 22px (19px on phones); the footer tagline is 24px.
- **Price** (400, 24px, 1.2, tabular figures): the price a night beside each name, 17px on phones. "a night" follows in 14px muted Albert Sans.
- **Body** (400, 16px, 1.6): running text; 18px in the booking field; lead and captions capped at 36–42ch.
- **Body small** (400, 15px): facts lines, captions, phone nav. 14px for legal, booking terms and the gallery counter.
- **Label** (500, 13px, 0.01em, sentence case): the amenities list label in the details dialog.

### Named Rules
**The Seven Names Rule.** The place names are the largest recurring type on the page. Nothing in the register competes with them: no photo hero, no card titles.

**The Peso in Gloock Rule.** Prices and the ₱ sign are set in Gloock, because Albert Sans has no peso glyph. Figures are tabular.

**The Upright Rule.** Every face is upright and tracked at 0 or wider. Emphasis comes from Gloock or weight 500–600, never italics.

## Layout

A centred wrap of `min(1200px, 100vw − 2 × gutter)`; the gutter is 24px on phones, 40px from 640px and 120px from 1280px. The top bar is sticky, 72px tall (60px on phones), with the lockup at 40px (32px on phones) and island anchors; `scroll-padding-top` matches the bar.

From 1024px the intro and the register use an 8:4 grid with 48px between. Each register row is a three-column grid: 28px mark, name and facts, right-aligned price, with the actions under the name; rows are padded 18px/14px and separated by 1px rules. The 4:5 photo frame sits sticky at 104px from the top in the 4-column track, with the place's name, location, price and summary under it. Island groups stand 32px apart; the register ends 120px above the booking field.

Below 1024px the register has no photo frame, on purpose: each row leads with its own photograph, so the pictures are large on narrow screens. On tablets the row is a 5:6 split (4:3 photo beside name, price and actions); below 640px it stacks (full-width 3:2 photo, then name, price, actions). The marks are hidden below 1024px. The booking field is a 7:5 grid with 112px vertical padding (72px on phones). The footer is logo (104px), tagline and right-aligned links, collapsing to one column on phones.

## Elevation & Depth

The page is flat. Depth comes from tone (cream ground, paper behind photographs, the green field). Shadows appear only on what floats above the page: the details dialog and the gallery's buttons. Shadows and overlays take the ink's hue (`oklch(0.22 0.03 160)`), never black.

### Shadow Vocabulary
- **Dialog lift** (`box-shadow: 0 1px 2px oklch(0.22 0.03 160 / 0.08), 0 8px 24px oklch(0.22 0.03 160 / 0.12), 0 24px 64px oklch(0.22 0.03 160 / 0.16)`): the centred details dialog, over a 50% ink overlay (`oklch(0.2 0.03 160 / 0.5)`).
- **Control lift** (`box-shadow: 0 1px 2px oklch(0.22 0.03 160 / 0.14), 0 4px 12px oklch(0.22 0.03 160 / 0.16)`): the round previous and next buttons over gallery photographs.

### Named Rules
**The Flat Page Rule.** Nothing that sits in the page flow carries a shadow. Only the dialog and controls laid over a photograph lift.

## Shapes

Corners are nearly square. Photographs (frame, row photos, thumbnails) take a 4px radius and a 1px inset outline in black at 10% so a light photo keeps its edge on cream. The details dialog is 2px; the phone drawer has 12px top corners and a 40×4px grip. Filled buttons take 8px. Round shapes are kept for controls over photographs: 44px circular gallery buttons and a pill counter. Rules carry the structure: 1px line between rows, 2px ink above each island group.

## Components

### Buttons
Restrained: a filled button only where the hand-off is final, "Request to book" on the Direct channel or "Book on Airbnb" without it.
- **Shape:** gently rounded (8px), 44px tall.
- **Primary ("Request to book", "Book on Airbnb"):** action green ground, cream text, Albert Sans 500, 24px side padding, the Airbnb icon on a cream disc before the label and a drawn arrow after it. Stretches full width in the phone drawer.
- **States:** hover green-800, pressed green-900 and 0.97 scale, focus a 2px green-700 ring with a green-200 halo; the arrow moves 3px right on hover on fine pointers.
- **Close:** a 44px icon button (Tabler X, 20px), paper on hover, scales to 0.96 on press.

### Text actions
The register's actions are underlined text, 40px tall, weight 600.
- **See details:** action green, underline in green-300, offset 5px; on hover the text steps to green-800 and the underline goes solid; green-900 on press.
- **Airbnb:** ink with an 18px Airbnb icon, underline in the line color, solid on hover.
- **Nav and footer links:** weight 500, underline transparent or line-colored at rest, solid on hover (200ms).

### Register row (signature)
One place per row: gold mark, the name in Gloock with its short place name in gold, the facts line in muted Albert Sans (location in ink, 500), the price in Gloock with "a night", then the actions: "Request to book" (a filled action-green button, 40px, while the Direct channel is on), "See details", "Airbnb" and, where the place has a listing, "Booking.com". The row at the reading line (42% down the viewport) is the one active row: its name is full ink, a 1.5px gold line draws under the name from left to right (800ms, on every line of a wrapped name), its mark goes to full opacity and scales to 1.15, and the frame shows its photograph. From 1024px every other name rests at ink 58% into cream; every other mark rests at 45% opacity. Hover and focus also make a row active. On tablets and phones, where there is no frame, every name stays at full ink and the gold line alone carries the reading line.

### Photo frame
A sticky 4:5 frame on paper with every place's photograph stacked. The active photograph arrives in a gust (`GustFrame`, WebGL): a soft front of wind crosses the frame from the top right to the bottom left in 1400ms (easing `1 − (1 − t)^2.4`, quick to arrive, slow to settle); the old photograph is carried down-wind and the new one blown in, both drawn out into fine streaks along the wind with a short smear, and thin light-gold streaks run where the front is hardest. The first and last frames are exactly the old and the new photograph, so the canvas hands back to the stack without a seam. If the reading line moves on during a gust, the next gust starts from where it ends. If "See details" opens the place a gust is still carrying in, the gust ends at once so the dialog grows out of that photograph. Without WebGL the active photograph wipes up over the last instead (clip-path, 700ms, `cubic-bezier(0.16, 1, 0.3, 1)`) while settling from 1.06 to 1 scale (1200ms); with reduced motion it changes at once. Below 1024px each row's own photograph is blown in as it scrolls into view (a diagonal mask from the top right, 6px blur and 1.08 scale settling, CSS scroll-driven; shown still where `animation-timeline` is unsupported). A caption under the frame gives the name, location and price, and the summary.

### Details dialog and drawer
From 640px, a centred Radix dialog (960px max, two columns: gallery left, facts right) that grows out of the frame's photograph through a 520ms view transition; otherwise it rises from 0.96 (250ms in, 150ms out). Below 640px, a Vaul bottom drawer at up to 92% of the screen with a 16:9 gallery on top; the drawer scrolls, so Vaul's tall overscroll filler (its `::after`) is removed to leave no empty scroll space under the content. The text column holds the title, location, price, summary, facts with 20px Tabler line icons in muted, the amenities in two columns under a label, check-in and check-out rows, and the primary button.

### Place page
Each place also has its own page, `/places/<slug>`, for links that are shared and for search engines. It holds the same content as the dialog: the photographs framed at 4:5 and held in view (sticky at 104px) beside the text column, which opens with the place's name as the page h1 at the headline size; below 640px the photographs come first at 3:2. "See details" is a link to that page; a plain click opens the dialog or drawer instead, and a click with a modifier key opens the page. Each page has its own title, description, canonical link and a 1200×630 share image cropped from its main photograph (`scripts/build-share-images.py`).

### Gallery
An Embla carousel filling the dialog's photo column: drag or swipe, arrow keys, and a bar along the foot with a pill counter ("2 / 3") on the left and two 44px round buttons on the right. Disabled ends stay focusable at 40% opacity; buttons scale to 0.94 on press.

### Booking field
The one green field: the display statement on the left, a short paragraph at 18px in cream (85% into green) and the check-in and check-out times on the right. No wind crosses it.

### Amihan wind field
A canvas of tapered gold streamlines curving from the north-east to the south-west, on cream, as one field fixed to the screen behind the title and the whole register (`WindField follow`). That field is clipped to the page's main content, so it shows from under the top bar down to the booking field. The air travels with the page as it scrolls, and the scroll's speed gusts it: a fast scroll quickens the streamlines up to about four times, a stop lets them calm. Streamlines bend away from the pointer, fade to 12% behind the headings, names, prices, actions and photographs, run only while on screen, and draw one settled frame with no motion under reduced motion (then one screen tall from the top of the page, scrolling with it).

### Navigation
A sticky top bar: the Amihan lockup left; island anchors (Luzon, Visayas, Mindanao) and Booking right, weight 500, 28px apart. On phones only "Places" and "Booking" show. A 1px line closes the bar.

## Do's and Don'ts

### Do:
- **Do** let the place names lead: Gloock 400 at up to 56px, one name per row, read north to south by island group.
- **Do** keep one active row at a time, full ink with its mark lit, and rest the others at ink 58% into cream.
- **Do** set prices in Gloock with tabular figures, written as ₱2,400, followed by "a night".
- **Do** let each row lead with its own large photograph below 1024px instead of a shared frame.
- **Do** frame every photograph at 4px with the 1px inset black 10% outline, and keep it marked as a stand-in.
- **Do** use underlined text links for page actions, and the filled action green only for the booking hand-off ("Request to book", or "Book on Airbnb" without the Direct channel).
- **Do** pick colours from the green and gold scales by role; check text at 4.5:1 and control edges at 3:1.
- **Do** give every motion a still, complete state under reduced motion.

### Don't:
- **Don't** fill anything with gold; gold is line work only.
- **Don't** add a second green field, or shadows to anything in the page flow.
- **Don't** use green for anything that cannot be pressed, or show an error by colour alone.
- **Don't** use italics, negative letter-spacing, uppercase labels or label lines above headings.
- **Don't** show ratings, review counts, testimonials or Airbnb badges; none exist.
- **Don't** use the retired Alibio system (`design-system/tokens.json`, `components.css`), its EB Garamond and Jost pairing or its blue action color.
