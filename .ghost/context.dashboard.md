---
for: 'Staff-only screens behind sign-in: the Dashboard''s requests, calendar and settings, and the sign-in page.'
materials:
  - app/(staff)/dashboard/layout.tsx
  - components/dashboard/tailwind.css
  - components/dashboard/StayCard.tsx
  - components/dashboard/CalendarBoard.tsx
---

In this situation Staff work on a laptop and, often, on a phone between
check-ins. Crisp and quiet, in the site's five colours, with Albert Sans for
everything, headings too. DESIGN.md names only the Dashboard's cards; the rest
comes from its stylesheet and is provisional until the client confirms it.

## Usage

What bends here: each booking request or reservation is a card (12px radius, a
hairline edge), because Staff act on many at once; and each card may carry its
own filled action. What does not bend: the colour and error
rules in `DESIGN.md`.

## Rules

- Cards are one surface level; nothing nests inside a card as another card.
- One filled action per card (accept); the other actions step down to outline
  or ghost buttons.
- The expiry clock is muted and turns to the error colour when urgent; its
  words say the time left, never colour alone.

## Never

- Never use the words "admin", "user" or "customer"; write "Staff" and
  "guest".
- Never show a guest's proof of identity outside the signed-in Dashboard.
