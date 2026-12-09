---
for: Any transition, animation, hover, press or scroll-linked effect on an Amihan surface.
materials:
  - components/variants/v2.css
  - components/variants/Register.tsx
  - components/CondoDetails.tsx
---

## Usage

Motion only follows something the guest is doing. The page has one
scroll-linked emphasis (the reading line, which the photo frame follows) and
one morph (the photograph growing into the details dialog). Everything else is
a short hover or press answer.

## Rules

- The one ease is `--ease-out`, `cubic-bezier(0.16, 1, 0.3, 1)`.
- Hover and press: 120–200ms colour or underline change; presses scale to
  0.94–0.97 and answer at once (140ms).
- The frame's photograph wipes up over the last (clip-path, 700ms) while
  settling from 1.06 to 1 scale (1200ms).
- The details dialog grows out of the frame's photograph through a 520ms view
  transition; without it, it rises from 0.96 (250ms in, 150ms out).
- The arrow on the filled button moves 3px right on hover, on fine pointers
  only.
- Under `prefers-reduced-motion: reduce` every motion settles to a still,
  complete state: no morph, no wipe, instant colour changes.

## Never

- Never add ambient, looping or decorative motion (pulses, pings, floats,
  shimmer, fade-and-rise on scroll); motion answers an action instead.
- Never use hover-lift (translateY plus a growing shadow); confirm hover with a
  colour or underline change.
- Never use an overshooting or bouncy easing; use `--ease-out`.
