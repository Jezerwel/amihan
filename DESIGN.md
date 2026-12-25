---
name: Amihan Luxury Estate Collection
description: Seven places to stay in the Philippines. A plain list of places on a cream ground, each with a photo, the facts and the price, beside a map, and a request-to-book form.
colors:
  ground: "#f3eee5"
  ink: "#1b2620"
  muted: "#596059"
  action: "#2e5741"
  error: "#8c1d18"
  line: "color-mix(in oklab, #1b2620 14%, #f3eee5)"
  line-strong: "color-mix(in oklab, #1b2620 32%, #f3eee5)"
  line-field: "color-mix(in oklab, #1b2620 50%, #f3eee5)"
  tint: "color-mix(in oklab, #2e5741 10%, #f3eee5)"
typography:
  t1: "14px, Albert Sans"
  t2: "16px, Albert Sans (body)"
  t3: "20px, Gloock"
  t4: "28px, Gloock"
  t5: "40px, Gloock"
  t6: "56px, Gloock (home heading, wide screens)"
spacing: [4, 8, 12, 16, 24, 32, 48, 64, 96]
rounded:
  all: "8px"
---

# Design System: Amihan Luxury Estate Collection

The live values are in `app/(site)/site.css` (public pages) and `components/dashboard/tailwind.css` (dashboard). Both use only the tokens below. If a screen needs a value that is not here, change the layout, not the scale.

## Rules

- **Five colours.** Ground, ink, muted, action and error, all from the client's brand board. Lines and tints are mixes of two of them. Do not add colours. Ask the client before changing a brand value.
- **Gold** stays in the logo only.
- **No gradients, no shadows, no decorative motion.** Only short colour changes on hover and focus.
- **Spacing scale:** 4 8 12 16 24 32 48 64 96 px. Page gutter 16 / 24 / 48 px at 0 / 640 / 1024 px.
- **Type scale:** 14 16 20 28 40 px, and 56 px for the home heading on a wide screen only. Gloock (400) at 20 px and up, Albert Sans below. Sentence case. No italics.
- **Numbers that change are tabular** (`font-variant-numeric: tabular-nums`): prices, totals, counts, dates, timers.
- **No taglines, helper text or secondary labels.** A label names the field. If a screen needs an explanation to make sense, fix the layout.
- **Contrast.** Text is at least 4.5:1 on its ground, the edge of a field at least 3:1 (`line-field`).
- **Controls.** Buttons and fields on the public pages are at least 44 px tall. Focus is a 2 px outline in the action colour.
- **Errors** sit beside the field that caused them, in words, never by colour alone, and say what to do next.
- **Channel names and marks.** Never recolour the Airbnb icon or use it as Amihan's mark; it is Airbnb's trademark.
- **One main action per screen.** On a place page that is "Request to book".

## Pages

- **Home** is a list beside a map. Places run north to south, headed by where they are, because two pairs share a name. Layout, guests and price sit in the same spot on every row, so places compare down the page. The map sits on the page's one deep green panel, beside the heading; it stays in view on a wide screen and comes before the list on a phone. Photographs are large: 400 px wide beside the facts, the full width on a phone. Beach places lead with the beach.
- **A place** opens with its name and photographs, then what it has beside a panel with the price and the button. On a phone the price and button stay at the bottom of the screen.

## Layout shifts

Nothing may move after it appears, on load or after input.

- Every image has a width and height or a fixed aspect ratio (3:2 for cards, list rows and the phone gallery; 5:2 for the photographs across a wide place page, side by side up to three and a carousel beyond that).
- Widths never depend on the web font: use px measures, not `ch`.
- Server and client render the same thing. The book calendar renders two months on the server and hides the second below 760 px with CSS.
- Calendars use `fixedWeeks`, so a month is always six rows.
- Button labels that change ("Send request" / "Sending…") are stacked in one grid cell, so the button keeps the width of the longest label.
- Error lines and status messages are always rendered with a reserved height, so text appears without pushing content down.
- A form that becomes active (block nights) is always rendered and disabled until it can be used.

## Content

- Say what it is, plainly. Facts over adjectives: name, place, layout, size, guests, price a night.
- Pesos with the sign and thousands comma: ₱2,400. Times in 24-hour form: 14:00.
- Never invent proof: no ratings, review counts or guest quotes.
