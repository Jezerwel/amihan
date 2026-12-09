---
for: Building, changing or reviewing the home page's list of the seven places, its rows, the photo frame beside it, the island groups or the booking field.
materials:
  - components/variants/RegisterPage.tsx
  - components/variants/Register.tsx
  - components/variants/shared.tsx
  - components/variants/v2.css
---

## Usage

The signature arrangement, "The Guest Register": the seven place names are
the page, read north to south by island group (Luzon, Visayas, Mindanao). A
guest first asks "which place, where, how much"; the row answers before any
photograph or story.

Bound: one place per row; the name leads; facts and price sit with the name;
actions come last. Open: the summary's wording and which channel links a place
shows.

## Rules

- A row holds, in order: the gold destination mark (28px Tabler line icon,
  stroke 1.25), the name in Gloock with its short place name in gold, the facts
  line in muted Albert Sans (location in ink, 500), the price in Gloock with
  "a night", then the actions ("See details", then the channel links).
- Island groups open with a Gloock title in ink under a 2px ink rule; rows are
  divided by 1px rules; groups stand 32px apart.
- From 1024px: an 8:4 grid with 48px between; a sticky 4:5 photo frame at
  104px from the top shows the active row's photograph with its name, location,
  price and summary under it. The row at the reading line (42% down the
  viewport) is the one active row: full ink, mark at full opacity and 1.15
  scale. Other names rest at ink 58% into cream, other marks at 45% opacity.
  Hover and focus also make a row active.
- Below 1024px there is no shared frame: each row leads with its own
  photograph (tablet: 5:6 split with a 4:3 photo; below 640px: stacked, a
  full-width 3:2 photo first). The marks are hidden.
- The booking field after the register is the page's one deep green band: the
  display statement on the left, an 18px paragraph and the check-in and
  check-out times on the right; 7:5 grid, 112px vertical padding (72px on
  phones).

## Never

- Never open the page with a photo hero, carousel or card grid; open with the
  h1 and the register.
- Never colour the active row green; it stands out by lightness, because it is
  not a button.
- Never put the shared frame below 1024px; give each row its own photograph.
