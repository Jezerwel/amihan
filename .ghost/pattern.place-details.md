---
for: 'Building, changing or reviewing a place''s details: the dialog and phone drawer that open from "See details", the place''s own page at /places/<slug>, and the photo gallery in them.'
materials:
  - components/CondoDetails.tsx
  - app/(site)/places/[slug]/page.tsx
  - components/booking/book.css
  - components/Gallery.tsx
  - public/assets/site.css
---

## Usage

The guest's second question, after the row: "what is it like, and how do I
book it". The details hold everything for one place and end in the booking
hand-off.

## Rules

- From 640px: a centred Radix dialog, 960px max, two columns (gallery left,
  facts right), 2px radius, dialog lift over a 50% ink overlay. Below 640px: a
  Vaul bottom drawer up to 92% of the screen, 12px top corners, a 40×4px grip,
  a 16:9 gallery on top; Vaul's tall overscroll filler is removed.
- The text column holds, in order: title (Gloock 32px/40px, 24px/30px on
  phones), location, price, summary, facts with 20px muted Tabler line icons,
  the amenities in two columns under a sentence-case label, check-in and
  check-out rows, then the filled button ("Request to book" when the Direct
  channel is on, otherwise "Book on Airbnb").
- The gallery is an Embla carousel: drag or swipe, arrow keys, a bar along the
  foot with a pill counter ("2 / 3") on the left and two 44px round buttons on
  the right; disabled ends stay focusable at 40% opacity.
- Close is a 44px icon button with an accessible name.
- Every place also has its own page, `/places/<slug>`, with the same body: the
  photographs framed at 4:5 and sticky beside the text (3:2 and first below
  640px), the name as the h1. Each page has its own title, description,
  canonical link and a 1200×630 share image cropped from the main photograph.
- "See details" is a real link to that page. A plain click opens the dialog or
  drawer in place and focus returns to the link on close; a click with a
  modifier key, a copied link and search engines get the page.

## Never

- Never make a plain click on "See details" leave the register; open the dialog
  or drawer in place, and keep the page for links that are shared or opened in
  a new tab.
- Never put green on the fact icons; they are muted, because they cannot be
  pressed.
