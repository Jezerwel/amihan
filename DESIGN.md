---
name: Amihan Stays and Resorts
description: Seven places to stay in the Philippines. A search bar for where, when and how many guests, then the places as cards of one size, each with its photographs, the facts, the price and a booking button, and a request-to-book form.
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
spacing: [4, 8, 12, 16, 24, 32, 48, 64, 96]
rounded:
  controls: "8px"
  photographs and panels: "16px"
  photographs on a card: "20px"
  search bar and its panels: "fully round, 32px"
---

# Design System: Amihan Stays and Resorts

The live values are in `app/(site)/site.css` (public pages) and `components/dashboard/tailwind.css` (dashboard). The dashboard keeps its own ground and single 8 px corner. If a screen needs a value that is not here, change the layout, not the scale.

## Rules

- **The brand kit's five colours** (December 2026): Warm Ivory `ivory`, Charcoal `ink`, Blue Green `action`, Navy Blue `navy`, and Avocado, which the public pages do not use now. The page is white, as in the kit's logos. Muted text, lines and tints are mixes of two of them; `error` is the one addition. Do not add colours. Ask the client before changing a brand value.
- **The photographs carry the colour.** The page is white and quiet around them. Solid colour is kept for two blocks at the end of the home page: the booking band (Blue Green) and the footer (Navy Blue). Warm Ivory is for the panel a guest books from.
- **One colour, one meaning.** Blue Green means booking: buttons, links, the chosen nights, the booking band. Navy Blue is Amihan itself: the logo, headings, the place chosen in the search, the footer.
- **Type.** The kit names TT Ramillas and Proxima Nova, which need a paid web licence. Noto Serif Display and Figtree stand in for them until there is one (`components/fonts.ts`).
- **No gradients, no shadows, no decorative motion.** Motion answers a press or shows where something came from, and nothing else moves. A control gives to 96% under the finger (160 ms); a row or a day changes colour instead. On a phone the search slides up over the page (400 ms) and back down (250 ms). On a wide screen its first panel grows from the question clicked (180 ms); the next panel, and any opened by keyboard, is just there. The short search rises into the header, all the photographs come forward as one page, and the answer to a sent request rises in once. What leaves is faster than what arrives. With reduced motion these only fade. The two curves are `--ease-out` and `--ease-drawer`. A panel over the page has a 1 px `line-strong` edge instead of a shadow. A photograph shows as a tiny blurred copy until it has loaded, then fades in over 200 ms. Photographs glide when a button steps through them, and jump with reduced motion.
- **Spacing scale:** 4 8 12 16 24 32 48 64 96 px. Page gutter 16 / 24 / 64 px at 0 / 640 / 1024 px; the page is 1312 px wide at most.
- **Type scale:** 14 16 20 28 40 56 px. The home heading is 28 to 40 px, so the places start on the first screen. Noto Serif Display (500) at 20 px and up, Figtree below, and for a card's title at any size. Sentence case. No italics.
- **Numbers that change are tabular** (`font-variant-numeric: tabular-nums`): prices, totals, counts, dates, timers.
- **The tagline** ("Places that feel like home") is the home heading and sits under the footer logo, nowhere else.
- **No helper text or secondary labels.** A label names the field. In the search, a second line may only name the place or count places and guests. If a screen needs an explanation to make sense, fix the layout.
- **The guest calendar** shows unavailable nights in the error red, on a red tint and with a line through them, so colour is never the only sign; nights in the past are only pale. The chosen stay is one Blue Green band. A key beside the months names the two. The search and the request form use the same calendar (`components/booking/StayCalendar.tsx`); in the search a night is unavailable when no place that fits has it free.
- **Contrast.** Text is at least 4.5:1 on its ground, the edge of a field at least 3:1 (`line-field`).
- **Controls.** Buttons, fields and a card's title link on the public pages are at least 44 px tall. A button at the end of its range stays in the Tab order (`aria-disabled`), so focus is never dropped. Focus is a 2 px outline in the action colour.
- **Errors** sit beside the field that caused them, in words, never by colour alone, and say what to do next.
- **Channel names and marks.** Never recolour the Airbnb icon or use it as Amihan's mark; it is Airbnb's trademark.
- **One main action per screen.** On a place page that is "Request to book".

## Pages

- **Home** opens with the search, then the tagline as its heading, one line about the seven places, and the places from north to south.
- **The search** asks Where, When and Guests, in that order. From 950 px it is one bar with a panel under the open question, and once it scrolls away the header shows a short copy of it. Below 950 px it is one button that opens a full-screen sheet, one question at a time.
- **When** shows only while this site knows which nights are free. With the Direct channel off, or the database out of reach, the search asks Where and Guests, and no words there mention dates.
- **The search travels in the address** (`?in=&out=&guests=&where=`), from the places to a place, to its request form and back. A page ignores any part it cannot use.
- **Every place card is the same size**, with near-square (20:19) photographs, whatever the shape of the original: one column, two from 550 px, three from 950 px, four from 1128 px (three at the end of a place's page). Never make one place larger than another. The photographs, to swipe or step through, and the title open the place. The booking button is as wide as the card. With dates chosen, the price is the total for the stay.
- **A place** opens with its name, then its photographs: from 744 px one large and four small, or two side by side, with a button that shows them all; on a smaller screen one strip at one height, each in its own shape, running on to the edge of the screen. Below, what it has sits beside a panel with the price and the button. On a phone the price and button stay at the bottom of the screen.

## Layout shifts

Nothing may move after it appears, on load or after input.

- Every image has a width and height or a fixed aspect ratio (20:19 for cards; the grid on a place's page has a fixed height; the photographs of a place have a fixed height and take their width from the picture).
- Widths never depend on the web font: use px measures, not `ch`.
- Server and client render the same thing. The request form's calendar renders two months on the server and hides the second below 760 px with CSS.
- Calendars use `fixedWeeks`, so a month is always six rows.
- Button labels that change ("Send request" / "Sending…") are stacked in one grid cell, so the button keeps the width of the longest label.
- Error lines and status messages are always rendered with a reserved height, so text appears without pushing content down.
- A form that becomes active (block nights) is always rendered and disabled until it can be used.

## Content

- Say what it is, plainly. Facts over adjectives: name, place, layout, size, guests, price a night.
- Pesos with the sign and thousands comma: ₱2,400. Times in 24-hour form: 14:00.
- Never invent proof: no ratings, review counts or guest quotes.
