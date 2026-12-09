---
name: Truth and words
description: No fabricated proof, stand-ins stay marked, and copy uses Amihan's words.
severity: high
references:
  - foundation.evidence
  - foundation.voice
  - brand
---

Flag any rating, star, review count, testimonial, guest count, award, press
mention or Airbnb badge (Superhost, Guest favourite). None exist.

Flag new place facts (price, size, amenity, district, summary, photograph)
outside `lib/site.ts`, and stand-in values shown without `data-assumed` or
`data-source="stand-in"`.

Flag copy that calls one of the seven a "property", "listing", "unit" or
"condo"; a Direct channel request a "booking" or "reservation" before Staff
accept; a guest a "customer" or "user"; Staff "admin".

Flag exclamation marks, title-case buttons, buttons that are not a verb and an
object, prices not written as ₱2,400, and 12-hour times.

Flag guest-facing copy that reads as a bare notice: a guest email without
"Hello {name}," or the "Warm regards," sign-off, a sent-request or decline
without thanks, required-field errors without "Please". Flag gushing or
promises the booking rules do not back ("We can't wait", "right away").
Staff-only Dashboard copy is exempt.

Flag copy or UI that implies the site takes payment or asks for card details.
