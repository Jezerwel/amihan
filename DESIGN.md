---
name: Amihan Stays and Resorts
description: Seven places to stay in the Philippines. A beach photograph under the tagline, then the places as cards of one size, each with a photo, the facts and the price, and a request-to-book form.
colors:
  ground: "#ffffff"
  ivory: "#f3e9df"
  ink: "#1e1c1c"
  action: "#076d6f"
  navy: "#013160"
  paper: "#ffffff"
  muted: "color-mix(in oklab, #1e1c1c 74%, #ffffff)"
  error: "#8c1d18"
  line: "color-mix(in oklab, #1e1c1c 14%, #ffffff)"
  line-strong: "color-mix(in oklab, #1e1c1c 32%, #ffffff)"
  line-field: "color-mix(in oklab, #1e1c1c 56%, #ffffff)"
  tint: "color-mix(in oklab, #076d6f 10%, #ffffff)"
  quiet: "color-mix(in oklab, #013160 7%, #ffffff)"
typography:
  t1: "14px, Figtree"
  t2: "16px, Figtree (body)"
  t3: "20px, Noto Serif Display"
  t4: "28px, Noto Serif Display"
  t5: "40px, Noto Serif Display"
  t6: "56px, Noto Serif Display (page headings)"
  t7: "84px, Noto Serif Display (home heading, wide screens)"
spacing: [4, 8, 12, 16, 24, 32, 48, 64, 96]
rounded:
  controls: "8px"
  photographs and panels: "16px"
---

# Design System: Amihan Stays and Resorts

The live values are in `app/(site)/site.css` (public pages) and `components/dashboard/tailwind.css` (dashboard). The dashboard keeps its own ground and single 8 px corner. If a screen needs a value that is not here, change the layout, not the scale.

## Rules

- **The brand kit's five colours** (December 2026): Warm Ivory `ivory`, Charcoal `ink`, Blue Green `action`, Navy Blue `navy`, and Avocado, which the public pages do not use now. The page is white, as in the kit's logos. Muted text, lines and tints are mixes of two of them; `error` is the one addition. Do not add colours. Ask the client before changing a brand value.
- **The photographs carry the colour.** The page is white and quiet around them. Solid colour is kept for two blocks at the end of the home page: the booking band (Blue Green) and the footer (Navy Blue). Warm Ivory is for the panel a guest books from.
- **One colour, one meaning.** Blue Green means booking: buttons, links, the chosen nights, the booking band. Navy Blue is Amihan itself: the logo, headings, what is chosen in the finder, the footer.
- **Type.** The kit names TT Ramillas and Proxima Nova, which need a paid web licence. Noto Serif Display and Figtree stand in for them until there is one (`components/fonts.ts`).
- **No gradients, no shadows, no decorative motion.** Only short colour changes on hover and focus.
- **Spacing scale:** 4 8 12 16 24 32 48 64 96 px. Page gutter 16 / 24 / 64 px at 0 / 640 / 1024 px; the page is 1312 px wide at most.
- **Type scale:** 14 16 20 28 40 56 px, and up to 84 px for the home heading on a wide screen only. Noto Serif Display (500) at 20 px and up, Figtree below. Sentence case. No italics.
- **Numbers that change are tabular** (`font-variant-numeric: tabular-nums`): prices, totals, counts, dates, timers.
- **The tagline** ("Places that feel like home") is the home heading and sits under the footer logo, nowhere else.
- **No helper text or secondary labels.** A label names the field. If a screen needs an explanation to make sense, fix the layout.
- **The guest calendar** shows unavailable nights in the error red, on a red tint and with a line through them, so colour is never the only sign; nights in the past are only pale. The chosen stay is one Blue Green band. A key above the months names the two.
- **Contrast.** Text is at least 4.5:1 on its ground, the edge of a field at least 3:1 (`line-field`).
- **Controls.** Buttons and fields on the public pages are at least 44 px tall. Focus is a 2 px outline in the action colour.
- **Errors** sit beside the field that caused them, in words, never by colour alone, and say what to do next.
- **Channel names and marks.** Never recolour the Airbnb icon or use it as Amihan's mark; it is Airbnb's trademark.
- **One main action per screen.** On a place page that is "Request to book".

## Pages

- **Home** opens with the tagline in the sky of the Boracay beach photograph. The words stay in the sky at every width, where Navy Blue is at least 6:1; check that again if the photograph changes. Below it, guests narrow the places by where and by how many guests. Places are grouped by island, north to south.
- **Every place card is the same size**, with a 3:2 photograph, whatever the shape of the original: one column, two from 640 px, three from 1024 px. Never make one place larger than another. The whole card opens the place; the booking button, as wide as the card, sits above it.
- **A place** opens with its name, then its photographs in one strip at one height, each in its own shape, running on to the edge of the screen. Below, what it has sits beside a panel with the price and the button. On a phone the price and button stay at the bottom of the screen.

## Layout shifts

Nothing may move after it appears, on load or after input.

- Every image has a width and height or a fixed aspect ratio (3:2 for cards; the photographs of a place have a fixed height and take their width from the picture).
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
