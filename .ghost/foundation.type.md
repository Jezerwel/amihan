---
for: 'Setting any type on an Amihan surface: names, headings, prices, body, labels and numbers.'
materials:
  - locator: components/fonts.ts
    note: Gloock and Albert Sans through next/font, also set on :root for portalled dialogs and drawers.
  - components/variants/v2.css
---

## Usage

A high-contrast, slightly condensed serif (Gloock, weight 400 only) for every
name, heading and price, against a clean sans (Albert Sans) for facts and
actions. The seven place names are the largest recurring type on the page;
nothing in the register competes with them.

## Rules

- Display (booking statement on the green field): Gloock 400,
  clamp(36px, 4.4vw, 64px), line height 1.06, max 14ch.
- Name (each place in the register): Gloock 400, clamp(34px, 3.7vw, 56px), 1.05,
  balanced wrap; 26px below 640px in the plain list, 30px in the photo list.
  The short place name follows at 0.5em in `--gold-text` (15px muted on phones).
- Headline (page h1): Gloock 400, clamp(34px, 3.4vw, 48px), 1.1, max 18ch,
  balanced; 32px on phones.
- Title (island group headings): Gloock 400, clamp(26px, 2.2vw, 32px), 1.15, in
  ink.
- Price: Gloock 400, 24px (17px on phones), tabular figures, followed by
  "a night" in 14px muted Albert Sans. The ₱ sign is always in Gloock, because
  Albert Sans has no peso glyph.
- Body: Albert Sans 400, 16px, 1.6; 18px in the booking field; leads and
  captions capped at 36–42ch. Body small 15px for facts lines and captions;
  14px for legal, booking terms and the gallery counter.
- Label: Albert Sans 500, 13px, 0.01em, sentence case.
- Emphasis comes from Gloock or weight 500–600.

## Never

- Never use italics; emphasise with Gloock or weight 500–600 instead.
- Never use uppercase labels, eyebrow kickers or label lines above headings;
  let the Gloock heading stand alone.
- Never track below 0; every face is tracked at 0 or wider.
- Never set a price or ₱ in Albert Sans; switch to Gloock for the figure.
- Never let a card title, photo hero or headline outsize the place names in the
  register.
- Never use EB Garamond or Jost (the retired Alibio pair).
