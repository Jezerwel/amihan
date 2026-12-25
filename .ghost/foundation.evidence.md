---
for: 'Adding or showing content a guest could take as fact: prices, places, photographs, amenities, social proof, credentials or claims about the group.'
materials:
  - locator: lib/site.ts
    note: Every place's content; stand-in values are marked there.
  - locator: public/assets/img/credits.json
    note: Credits for the Wikimedia Commons stand-in photographs.
---

## Usage

Truth over polish. The seven names and locations come from the client's brand
board and are not final. Every district, price, size, amenity list, summary and
photograph is a stand-in until the client supplies the real one (Boracay's
district, summary and photographs have arrived). Show only
proof the group can back up; an honest gap reads better than an invented
signal.

## Rules

- Stand-in content stays marked in markup (`data-assumed`, and
  `data-source="stand-in"` on photographs) and in `lib/site.ts`.
- Every stand-in photograph is credited in `public/credits.html` and
  `public/assets/img/credits.json`, and the footer links to the credits.
- Content comes from `lib/site.ts`; components do not hard-code place facts.
- Structured data carries only facts the client has given (names, cities,
  check-in times), never stand-in prices or photographs.
- Until a place's real Airbnb URL arrives, its link opens an Airbnb search for
  the city. Do not invent a listing URL.

## Never

- Never add reviews, ratings, review counts, testimonials, guest numbers,
  awards, press or Superhost and other Airbnb badges; leave the space empty
  until real ones arrive (and, for quotes, with the guest's consent).
- Never invent a price, amenity, place, district or photograph; add a clearly
  marked stand-in in `lib/site.ts` and say so.
- Never imply the site takes payment; a request is free until Staff accept and
  send payment details by email.
