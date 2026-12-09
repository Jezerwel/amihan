---
for: Choosing or applying colour on any Amihan surface, including states, errors, selection and focus.
materials:
  - locator: components/variants/v2.css
    note: The scales and colour roles, in the custom properties at the top of `.v2`.
---

## Usage

A warm, low-chroma palette from the client's brand board: cream paper,
green-black ink, a deep forest green and brushed gold. The cream ground is a
brand-board decision, not a default; keep it.

Code names colours by role, and the roles point at steps of two ten-step OKLCH
scales (green and gold, 50 to 900, on the brand's own hue; green-900 and
gold-600 are the board's values). Pick a role first; if no role fits, pick a
scale step. Never mix a new shade in place.

## Rules

- Forest green (`--green`, green-900) fills one band per page: the booking
  field. Nothing else.
- Action green (`--action`, green-700) marks everything that can be pressed and
  nothing that cannot: filled buttons, "See details", selected dates, the focus
  ring. Hover `--action-hover` (green-800), press `--action-pressed`
  (green-900); the focus ring adds a `--focus-halo` (green-200) halo.
- Headings, rules, the active register row and the dialog's fact icons are ink
  or muted, never green.
- Gold is line work on cream: `--gold` (gold-600, 4.3:1) for the 28px
  destination marks and large text only; `--gold-text` (gold-700, 5.7:1) for
  gold at text size (the short place name, the expiry clock, today in the
  calendar); `--gold-light` for the text selection.
- Neutrals by role: `--cream` the ground, top bar, dialog and drawer, and text
  on green; `--paper` behind photographs and the close button's hover;
  `--surface` for fields, the ID drop zone and Dashboard cards; `--ink` for body
  text, names at rest and prices; `--muted` for leads, facts lines, "a night",
  captions and the legal line; `--line` for 1px rules; `--line-control` for the
  edges of fields, steppers and outline buttons.
- Errors use `--error`, `--error-line` and `--error-subtle`, and always carry a
  circled "!" and words.
- Text meets 4.5:1 against its ground; control edges and large text meet 3:1.
- Shadows and overlays take the ink's hue (`oklch(0.22 0.03 160 / a)`), never
  black.

## Never

- Never fill anything with gold (buttons, backgrounds, badges); draw it as a
  mark or set it as text instead.
- Never add a second deep green band; carry other emphasis with type size and
  rules on cream.
- Never colour a heading, rule or active state green to make it stand out; use
  ink against the resting 58% ink instead.
- Never show an error by colour alone; pair the error colour with the circled
  "!" and a sentence.
- Never reach for the retired Alibio blue or any indigo or blue accent; the
  action colour is green-700.
