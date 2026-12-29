---
name: project-goals
description: What success is for Amihan, in priority order, and how to check each part. Read before choosing what to work on, weighing two tasks, or calling a feature done.
---

# Project goals

**Success** (PRODUCT.md): a guest finds the right place and sends a request Staff can accept, or opens its listing on another channel.

The order below is Claude's guess. The owner has not ranked these. When two compete, the higher one wins.

| | Goal | It holds when |
|---|---|---|
| 1 | Guests' details and IDs stay private | A signed-out visitor gets no guest data from any Dashboard page, action or ID link, and IDs are deleted on schedule |
| 2 | No night is sold twice, and no request is lost | `npm run e2e` passes, and `node scripts/planted-bugs.mjs` misses nothing |
| 3 | A guest can choose and act | From the home page on a 390 px phone, a new visitor reaches the right place's booking step without help |
| 4 | What the site says is true | Every stand-in is marked, and nothing on the page is invented |
| 5 | It looks like Amihan and not a template | The owner says so. No test decides this |
| 6 | Staff can answer quickly | A request can be accepted or declined from a phone |

**What holds success back** (29 December 2026; check before relying on it). All four need the owner, so prepare everything around them and ask once:
- Booking buttons open an Airbnb search for the city, because the real listing links have not arrived.
- Direct booking is off on the live site until the accounts in README "Production setup" exist.
- Most prices, sizes and photographs are stand-ins.
- No number for success exists yet: Vercel Analytics counts visits, but nothing counts requests or clicks to a listing.

Work that moves one of these beats another round of polish. Say so once if asked for polish, then do what was asked.
