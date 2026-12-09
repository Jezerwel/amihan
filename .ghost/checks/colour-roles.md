---
name: Colour roles hold
description: Green marks only what can be pressed, one deep green field per page, gold is drawn never filled, errors never by colour alone.
severity: high
references:
  - foundation.color
  - pattern.register
---

Flag a `--green`, `--green-900` or `#1e3a2b` background on anything other
than the booking field, and any second full-width deep green band on a page.

Flag `--action`, `--action-*` or green-scale colours on elements that cannot
be pressed: headings, rules, icons beside facts, the active register row,
status text. Green on a link, button, selected date or focus ring is correct.

Flag gold (`--gold*`, `#8a6a32`, `#765823`, `#d8b878`) used as a `background`
or `fill` of a shape larger than a line icon, a badge or a button.
`--gold-light` as the text selection is allowed. Flag `--gold` (gold-600) on
text smaller than 24px; text-size gold is `--gold-text`.

Flag a raw hex or `rgb()` colour in component CSS where a role or scale step
exists in `components/variants/v2.css`.

Flag an error state that changes only colour: an invalid field or message
without the circled "!" and words.

Flag `box-shadow` or overlays in black (`rgba(0,0,0,…)`, `oklch(0 0 0 / …)`)
instead of the ink hue.
