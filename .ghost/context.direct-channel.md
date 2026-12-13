---
for: 'The request page at /book/[slug] and anything a guest fills in to send a booking request: dates, guests, contact details, proof of identity, errors and the sent confirmation.'
materials:
  - app/(site)/book/[slug]/page.tsx
  - components/booking/RequestForm.tsx
  - components/booking/book.css
  - docs/adr/0002-direct-channel-takes-requests-not-payments.md
  - docs/adr/0004-collect-proof-of-identity-with-the-request.md
---

In this situation the page is a form, so containers are allowed where the
register forbids them: fields, the stepper and the ID drop zone sit on
`--surface` with a `--line-control` edge. Elsewhere the foundations hold.

## Usage

A guest sends a request, not a payment. Staff accept or decline within 24
hours and send payment details by email; the request holds its nights while it
waits. Proof of identity is sensitive personal information under the Data
Privacy Act of 2012: ask for it with consent, say why, and say it is kept
private and deleted on a schedule.

## Rules

- The calendar offers only free nights; blocked nights are struck through.
  Selected dates use the action green; today is in `--gold-text`.
- Show the estimated total (price a night × nights) before sending, and say
  Staff confirm the final amount when they accept.
- Errors sit beside the field that caused them, with the circled "!" and words;
  a form-level alert uses `--error-subtle`.
- The sent confirmation states what happens next (Staff reply by email within
  24 hours; nothing is paid yet) without celebration.

## Never

- Never ask for card or payment details; payment happens by email after Staff
  accept.
- Never call the request a "booking" or "reservation" before Staff accept;
  it is a booking request.
