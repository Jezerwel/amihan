---
for: Any Amihan view with actions, links, buttons, fields or error messages.
materials:
  - components/variants/v2.css
  - components/variants/shared.tsx
  - components/booking/book.css
---

## Usage

Restraint: the page's actions are underlined text, and a filled button is kept
for the booking hand-off. A guest should see at a glance which words go
somewhere. Buttons are a verb and an object in sentence case: "Book a stay"
for the group, "Request to book" on a place.

## Rules

- Filled button ("Request to book", "Book on Airbnb"): `--action` ground,
  `--action-ink` text, Albert Sans 500–600, 8px radius, 44px tall, 24px side
  padding; hover `--action-hover`, press `--action-pressed` at 0.97 scale.
  Stretches full width in the phone drawer.
- Focus: a 2px `--focus-ring` outline; filled controls add the `--focus-halo`
  halo.
- "See details": action green text, weight 600, underline in
  `--action-underline` offset 5px, at least 40px tall; on hover the text steps
  to `--action-hover` and the underline goes solid.
- Channel links (Airbnb, Booking.com): ink text with the channel's 18px icon,
  underline in `--line`, solid on hover.
- Nav and footer links: weight 500, underline transparent or `--line` at rest,
  solid on hover (200ms).
- Close: a 44px icon button (Tabler X, 20px), paper on hover, 0.96 on press.
- Fields sit on `--surface` with a `--line-control` edge; an invalid field takes
  `--error-line`, and its error sits next to it with the circled "!" and words
  that state the fact and the next step.
- Known gap: DESIGN.md keeps one filled button per view, inside the details
  dialog, yet each register row also shows a filled "Request to book" when the
  Direct channel is on. The client has not decided between them. Do not add
  further filled buttons; ask before changing either.

## Never

- Never make a second filled button in a view to add emphasis; step it down to
  an underlined text action.
- Never style a link as a pill, chip or ghost button; use the underlined text
  action.
- Never put an error only in a toast or banner when one field caused it; put it
  beside the field.
- Never recolour the Airbnb icon or use it as Amihan's mark; it is Airbnb's
  trademark.
