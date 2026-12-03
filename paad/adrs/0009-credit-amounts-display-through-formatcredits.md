# ADR 0009: Every ₡ amount is displayed through formatCredits

Date: 2026-12-03
Status: Accepted

## Context

Credit amounts were formatted at each display site. About 25 sites grouped
digits with an inline `.toLocaleString()`, and about 38 printed the raw number.
While most amounts were three digits the difference was invisible. The ×10
credit scale (`docs/plans/2026-12-03-credit-scale-x10-design.md`) makes four-
and five-digit amounts normal, so the ungrouped sites would read `₡2500` next to
a HUD showing `₡5,000`.

## Decision

- `formatCredits(amount)` in `src/game/utils/string-utils.js` returns `₡`
  followed by the amount grouped by the browser's locale.
- Every `₡` amount shown to the player, in JSX or in a message string, goes
  through it.
- A signed display writes its `+` or `-` before the call and passes the
  absolute amount.
- Amounts written as words with "credits" and no `₡` (achievement
  descriptions) are outside this rule.

## Alternatives rejected

- **Add `.toLocaleString()` at each ungrouped site**: a smaller diff that
  follows what about 25 sites already do, but nothing stops the next new site
  from forgetting it. That is how the 38 came about.
- **Leave the ungrouped sites**: ships mixed formatting on every money screen.

## Consequences

- A new money display that interpolates a raw number is a review finding.
  Nothing in lint enforces this yet.
- Grouping follows the player's locale, as the HUD already did, so the
  separator may be `,`, `.` or a space. Tests match grouping with a pattern,
  not a fixed separator. Tests that compare page text build the expected amount
  with `creditText` (`tests/credit-text.js`), which also collapses the
  no-break space some locales group with, as Testing Library does.
