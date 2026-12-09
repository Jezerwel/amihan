---
for: 'Building, changing or reviewing what opens from "See details": the details dialog, the phone drawer and the photo gallery inside them.'
materials:
  - components/CondoDetails.tsx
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

## Never

- Never send a guest to a new page for details; open the dialog or drawer in
  place.
- Never put green on the fact icons; they are muted, because they cannot be
  pressed.
