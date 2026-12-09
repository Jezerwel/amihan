---
for: 'Placing, spacing, framing or layering anything on an Amihan page: grids, gutters, rules, radii, shadows and photographs.'
materials:
  - components/variants/v2.css
---

## Usage

The density of a printed guest register: generous type, thin rules, few
colours, no boxes. The page is flat and light only. Depth comes from tone
(cream ground, paper behind photographs, the one green field) and from the one
dialog that floats over the page. Separate with space first, then a rule;
reach for a container only off the public page (fields, Dashboard cards).

## Rules

- Content sits in a centred wrap of `min(1200px, 100vw − 2 × gutter)`; the
  gutter is 24px on phones, 40px from 640px and 120px from 1280px.
- The top bar is sticky, 72px tall (60px on phones), lockup at 40px (32px on
  phones), closed by a 1px `--line`; `scroll-padding-top` matches the bar.
- Rules carry the structure: 1px `--line` between rows, 2px ink above each
  island group.
- Spacing steps: 4, 8, 16, 24, 48px; sections 112px apart (72px on phones).
- Photographs are framed, never full bleed: 4px radius and a 1px inset outline
  in black at 10% so a light photograph keeps its edge on cream.
- Radii: 2px the details dialog, 4px photographs, 8px the filled button and
  fields, 12px the phone drawer's top corners and Dashboard cards, pills only
  for controls over photographs.
- Shadows appear only on what floats: the details dialog ("dialog lift") over a
  50% ink overlay, and the round gallery buttons over photographs ("control
  lift"). Both use the ink's hue.
- Touch targets are at least 44px on coarse pointers; text actions are at least
  40px tall.

## Never

- Never put a shadow on anything in the page flow; keep it flat and separate
  with a rule.
- Never wrap register content in cards or boxes; use the 1px rule and spacing.
- Never run a photograph full bleed or as a page hero; frame it at 4px with the
  inset edge.
- Never use black shadows or overlays; use the ink hue at the documented alpha.
