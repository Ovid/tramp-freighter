# Job Abandon Penalty — Design

Date: 2026-12-05

## Goal

Walking out on a contract should hurt, for realism and flavor rather than to
close an exploit. Today abandoning a job costs only the failure rep hit that a
missed deadline also costs (−2 traders, −2 outlaws on illegal runs, −3
civilians on passenger jobs).

Also: jobs say "Pays" or "Payment" instead of "Reward."

## Decisions

- **A failed job bans you from the giving station for 30 days.** The station
  where you took the job offers no work for 30 days. Any failure counts:
  abandoning, a missed deadline, seized cargo, a kidnapped passenger. The
  station doesn't care why the job wasn't done. Cole's jobs are the
  exception and set no ban.
- **Abandoning also costs a 10% fee.** The fee is 10% of the job's listed
  pay (`rewards.credits`), rounded up. Only abandoning charges it; the other
  failures cost the ban and the rep hit.
  *Update 2026-12-14:* a missed deadline now charges the same fee, and the Job
  Failed notice names it. Without it, waiting out a doomed job was cheaper than
  abandoning it. Seized cargo and a kidnapped passenger still charge no fee.
- **The rep hit still applies.** Every failure still goes through
  `failMission`.

### Why 30 days, not 4

Time only passes when you jump (`navigation.js:86`). There is no wait action.
A jump takes at least 2 days and 4.6 on average. The fastest out-and-back is 4
days, possible at only 13 of 73 systems. Average round trips: 9 days for a
1-hop job, 18 for 2 hops, 28 for 3 hops. You can abandon from anywhere, so the
player is usually already away when they abandon. A 4-day ban would almost
never bite. At 30 days, nearly every player who comes back meets the ban. 30
also matches the route-saturation window and the debt-interest period.

### Fee when the player can't pay

This follows the rule for non-fine costs in `outcome.js:131-141`. The fee takes
what the player has and waives the rest. It never adds to debt and never pushes
credits below zero. A job that pays no credits charges no fee.

## Game logic

- **State:** `missions.boardBans: Record<number, number>` maps a system ID to
  the day its ban lifts.
  - Add it to `createDefaultMissionState()`. Old saves get it through the spread
    at `state-validators.js:936`, so there is no save version bump.
  - `isValidMissions` checks that it is an object whose values are numbers.
  - `MISSION_LISTS` must exclude it, because it is not an array.
  - Add the field to `MissionState` in `game-state.d.ts`.
- **Constants** in `MISSION_CONFIG`: `BOARD_BAN_DAYS: 30` and
  `ABANDON_FEE_RATE: 0.1`.
- **`calculateAbandonFee(credits)`:** one pure function,
  `ceilCredits(credits * ABANDON_FEE_RATE)` in `utils/credits.js`. The manager and the UI both call it
  as `calculateAbandonFee(mission.rewards?.credits ?? 0)`. For a passenger
  job that is the listed base pay, not `calculatePassengerPayment`, so the
  dialog shows the fee the player is charged.
- **`failMission`** (`mission.js`) sets the ban, so every failure path gets
  it (ADR 0007, ADR 0013):
  - It sets `boardBans[giverSystem] = currentDay + BOARD_BAN_DAYS` when
    `source !== 'cole'`. Cole's jobs record a `giverSystem` too
    (`debt.js:576`). They can't be abandoned, but they can miss their
    deadline, and that must not ban the board.
  - A second failure at the same station resets the date. Bans don't stack.
  - When the job fails at the station that gave it, it also empties
    `missions.board`. On desktop the HUD's Abandon button works while the
    board is open, and the panel only refreshes the board when it opens.
- **`abandonMission`** (`mission.js`), after the existing `failMission` call:
  - It charges `min(fee, player credits)`.
  - It still returns `{ success: true }`; nothing reads the fee.
- **`refreshMissionBoard`:** if `boardBans[currentSystem] > currentDay`, it
  sets `missions.board = []`, emits `MISSIONS_CHANGED` and returns the empty
  board. The panel draws `missions.board` from state and ignores the return
  value (`MissionBoardPanel.jsx:61-63`, `:107`). Returning `[]` alone would
  leave the stale board on screen, with Accept buttons.
  - The check comes **before** the early return for a board already generated
    today, so a board generated before the failure doesn't survive.
  - It prunes expired entries.
- **`getBoardBanDaysRemaining()`** on `GameCoordinator` returns the days left
  for the current system, or 0. The board panel calls it once per render.

## UI

- **Abandon confirmation** (`ActiveMissions.jsx`) states the cost up front:
  > Abandon "Cargo Run: Ore to Wolf 359"? You'll pay a ₡320 contract-breaking
  > fee, and Barnard's Star won't offer you work for 30 days.

  It leaves out the fee clause when the job pays no credits. There is no notice
  after the abandon.
- **Banned job board** (`MissionBoardPanel.jsx`) replaces "No contracts
  available":
  > The station master remembers the contract you didn't finish. No work for
  > you here for another 23 days.

  It doesn't say "walked out," because a missed deadline, seized cargo or a
  kidnapped passenger bans the board too.
- **Wording:**

  | Where | Before | After |
  |---|---|---|
  | Job board line | `Reward:` | `Pays:` |
  | Job complete window, both headings | `Rewards:` | `Payment:` |
  | Job complete button | `Claim Reward` | `Collect Payment` |

  The distress call panel keeps "reward," because a rescue is not a contract.
  The internal `rewards` fields are not renamed.

## Testing

TDD, one failing test at a time, in the existing files.

- `tests/unit/mission-abandonment.test.js`:
  - The fee rounds up (₡3,205 gives ₡321).
  - A partial fee is taken when credits are short. Credits stay at or above
    zero and debt doesn't change.
  - A job that pays no credits charges no fee.
  - A passenger job's fee comes from `rewards.credits`, not the
    satisfaction-adjusted payment.
  - The ban is set to the current day + 30, and a second abandon resets it.
  - The rep hit still applies.
  - A missed deadline sets the ban and charges the fee (since 2026-12-14).
  - Seized cargo and a kidnapped passenger set the ban.
  - A Cole job that misses its deadline sets no ban.
- `tests/unit/mission-board-refresh.test.js`:
  - A banned station's `missions.board` in state is empty, even when today's
    board was already generated. Assert on state, not the return value.
  - The board returns on the day the ban lifts, and the expired entry is
    pruned.
  - Other stations are not affected.
- `tests/unit/state-validators.test.js`:
  - A save without `boardBans` gets `{}`.
  - A malformed `boardBans` is rejected.
- UI:
  - The abandon dialog text, with and without the fee clause.
  - The banned board's message.
  - `Pays:` on the board.
  - Update the `Claim Reward` assertions in `MissionCompleteNotifier.test.jsx`
    and `mission-completion-dialog.integration.test.jsx`.

No property tests. The fee is one `Math.ceil` with a cap, and the examples
above cover its edge cases.
