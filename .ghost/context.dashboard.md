---
for: 'Staff-only screens behind sign-in: the Dashboard''s requests, calendar and settings, and the sign-in page.'
materials:
  - app/(staff)/dashboard/layout.tsx
  - components/dashboard/dashboard.css
  - components/dashboard/StayCard.tsx
  - components/dashboard/CalendarBoard.tsx
---

In this situation Staff work on a laptop and, often, on a phone between
check-ins. Crisp and quiet, in the register's colours and faces. Elsewhere the
foundations hold. DESIGN.md names only the Dashboard's cards; the rest of this
node comes from the Dashboard's own stylesheet and is provisional until the
client confirms it.

## Usage

What bends here: each booking request or reservation is a card on `--surface`
(12px radius, a hairline edge), because Staff act on many at once; and each
card may carry its own filled action. What does not bend: the colour roles,
Gloock for headings, the error rules and the 44px targets.

## Rules

- Cards are one surface level; nothing nests inside a card as another card.
- One filled action per card (accept); the other actions step down to outline
  buttons with a `--line-control` edge.
- Time pressure shows in `--gold-text` (the expiry clock) and turns
  `--error` with words when urgent, never by colour alone.

## Never

- Never use the words "admin", "user" or "customer"; write "Staff" and
  "guest".
- Never show a guest's proof of identity outside the signed-in Dashboard.
