# Economy balance: missions keep you afloat, trading makes you rich

Date: 2026-12-21
Status: awaiting approval

## Why

A playthrough reached retirement on cargo missions alone, and found it easier
than trading. A review (`scratch/Tramp Freighter balance review.md`) said
missions dominate. We re-measured on current code (commit `329e865a`):

- A one-jump legal cargo run pays a flat 2,625. The median best one-jump
  trade at 5,000 starting credits is 640; on 24% of jumps nothing profits.
- After fuel and docking (median trip cost ~1,200, median jump ~4 days), a
  captain picking the best neighbour each time earns, in credits per day:

  | Strategy | p10 | Median | p90 |
  |---|---|---|---|
  | Skilled trader, 5,000 credits | −345 | −41 | 285 |
  | Skilled trader, 20,000 credits | −332 | 262 | 1,505 |
  | Skilled trader, unlimited cash, 50-unit hold | −332 | 343 | 1,593 |
  | One legal cargo mission | 193 | 479 | 777 |
  | Debt interest | | ~100 | |

  These figures exclude the price drop when selling into one market and
  Cole's lien (5% of gross sale revenue while in debt, which takes a median
  37% of the best per-unit spread), so real trading is worse still. (The
  lien now takes 5% of a sale's profit instead; see Non-goals.)

Cause: cargo-run pay is a flat fee (`CARGO_RUN_BASE_FEE`), unconnected to
prices or costs. On 2 March the stated target was "a mission-only player
treads water; mission+trade pulls ahead". On 5 March (`90009c54`) mission pay
roughly doubled, aiming at 120–150 game days to pay off the debt, and
overshot the first target. Passenger fares are also mostly flat: the 1,000
base fee outweighs the margin term, since passengers take 1–3 cargo units.

## Intent (decided by Ovid)

- **Missions keep you afloat.** A captain who only takes missions roughly
  covers trip costs and interest, and does not get rich.
- **Trading is how you get rich, at every stage, from day one.** Learning the
  market pays at 5,000 credits, not only once a stake exists.
- **Approach B, with a light touch:** modestly wider price differences, not a
  reworked economy.
- **A skilled captain pays off the debt in roughly 120–150 game days** (about
  26–37 jumps). **The light touch wins over this number:** if modestly wider
  prices can't reach it, push the payoff target later (e.g. 150–200 days)
  rather than widening further, and report the result. Victory (debt 0 and 150,000 credits) comes later, roughly day
  250–350; that is not a hard target.
- **Tune by bots playing the real game** (approach 2 below), not by hand.

## Goals

1. Headless bots that play the real `GameCoordinator` over seeds and report
   career outcomes.
2. Retune prices and mission pay until the bots meet the targets below.
3. Static tests that fail when a later constant change breaks the intent.

## Non-goals

- Karma's effect and faction reputation (next project).
- Bots for flee/bribe/relationship strategies, roll logging, player event
  logs (later; the harness built here should make them easy to add).
- An upgrade-gated endgame (upgrades earned through missions and required by
  later ones). Separate project; it would change what missions are for.
- UI changes, new mechanics, new goods, changes to base prices or debt terms.
  **One exception, approved by Ovid:** Cole's lien takes its rate of a
  sale's profit over the stack's buy price, not of the gross revenue. At 5%
  of gross revenue it halved trade profit even with unlimited capital, and
  taxed losing sales. Mission pay is still liened in full, since it has no
  purchase cost. The finance panel's withholding text changed to match.

## Anti-goals (failure even if it "works")

- A new captain who plays sensibly gets stuck: can't build capital and slides
  into Cole's debt spiral. The March work fixed a death spiral; don't bring it
  back.
- Missions become worthless. They must still rescue a broke captain.
- A second copy of the game rules (a simplified model) that the tuning relies
  on. Bots drive the real coordinator.
- Bots that see future prices or random rolls.

## Approaches considered

1. **Tune on paper, lock with static tests.** Cheapest, but misses market
   saturation, board supply, route saturation, inspections, repairs and
   capital growth. Repeats the hand-tuning that overshot in March. Rejected.
2. **Bots first, then tune (chosen).** Headless bots on `createRealGame({ seed
   })` measure exactly the targets. More work, and pulls part of the later bot
   project forward, but the harness is reused for karma and the rest.
3. **Simplified career model on the pricing and mission functions.** Cheaper
   than bots, but a second copy of the rules that drifts from the game.
   Rejected.

## Design

### 1. Bot harness

- Lives in `tests/balance/`, files named `*.balance.js` so the normal
  `tests/**/*.test.{js,jsx}` include never picks them up. A separate vitest
  config (or `--config` override) runs them. New target `make balance`; it is
  **not** part of `make all` (too slow, and noisy results should be reviewed
  before they block anything). *(Builder's call on exact config mechanics.)*
- Each run: `createRealGame({ seed })`, then a loop of station business →
  jump → resolve whatever the jump opened → dock, until a stop condition.
- Bots act only through `GameCoordinator` methods (`buyGood`, `sellGood`,
  `acceptMission`, `completeMission`, `refuel`, `repairAll`,
  `makeDebtPayment`, `executeJump`, `chooseEncounterOption`, dialogue/event
  choices). No writes to `game.state`. A refused action is logged, not forced.
- **Shared survival policy, identical for every bot:** keep a fuel reserve for
  the next jump plus one; repair when any system drops below a threshold and
  can be afforded; cooperate with customs; against pirates take the same fixed
  option every time; take the first available choice on narrative events,
  distress calls and mechanical failures; ignore the Tanaka quest except
  where it blocks play. Exceptions are logged. *(Exact thresholds: builder's
  call; keep them in one place.)*
- **Price knowledge:** a bot knows the current station's prices and its own
  record of the prices it saw at each station when it last docked there. It
  does not plan from the game's `priceKnowledge`, which re-prices every
  visited system daily (`recalculatePricesForKnownSystems`), in effect a free
  live feed that the backlog treats as a bug. So the bands stay valid whether
  or not that is fixed. It never reads prices for unvisited systems or future
  days. No buying intel in this version.
  **Exception (2026-12-25):** the chaser reads the live price of a good under a
  market event at stations it has visited, because it stands for a player who
  reads Market Data. So its band, and the event chances tuned to it, do depend
  on that live feed. With the feed frozen at the last visit, the chaser's
  median payoff was day 178 instead of 132.
- **Debt policy (all bots):** pay Cole down whenever credits exceed a working
  reserve (trading capital for trading bots, fuel+repair money for the
  courier).
  *As built:* while an early-repayment fee applies, the bots pay only the
  checkpoint token. The 10% fee outweighs the at most 5% interest saved by
  paying early (`docs/balance-log.md`, "The courier's cash cushion").
- **Upgrades (decided by Ovid):** the skilled mixed bot and the trader buy
  Expanded Hold and Efficient Drive once the purchase still leaves their
  trading reserve. No other upgrades. The courier buys none.
- **Borrowing (Claude's call):** a bot draws from Cole only when it would
  otherwise stall (can't afford fuel to leave). Every draw is logged and
  counted in the report, since frequent draws are the debt-spiral warning.
- Jump animation: install an animator that resolves immediately
  (`setJumpAnimator`).

### 2. Bots

| Bot | Rule |
|---|---|
| **Courier** | Accept feasible missions (legal only), up to the active cap, preferring stackable ones to the same or an on-route destination. Leave spare hold empty. |
| **Skilled mixed operator** | Board jobs going to the system its trading trip is headed for anyway, not the courier's wider same-or-on-route filter (changed in the build: at route-cost pay a job that picks the route loses its trip cost, and the bot fell behind the pure trader; see `docs/balance-log.md`). Plus fill spare hold with the best known-price trade toward the planned destination when it clears a cash reserve. A mission is accepted only if its pay beats the known trade profit of the hold space it takes (Claude's call: that is what a skilled player weighs). Choose destination by mission pay + expected trade profit − trip cost, per day. |
| **Trader** | No missions. Pick the neighbour with best known-price profit − trip cost per day; buy within capital; sell on arrival. Explores (jumps to an unvisited neighbour) when no known trade is profitable. |
| **Chaser** (added 2026-12-25) | The trader, but it sees live event prices at stations it has visited, carries a restricted good to a spike when that pays on average, and keeps a bigger reserve in case customs catch it. See `docs/balance-log.md`, "An event-chasing bot". |

### 3. Report

Per bot over N seeds (start with 30; builder may raise it if the spread is
wide): median and p10/p90 of days to debt payoff (among those who paid it
off), payoff rate within 300 days, net worth (credits + cargo at local sell
price − debt) at days 60, 150 and 300, bankruptcies/stalls (cannot afford fuel
to leave, or no progress for N days) and their seeds. Printed as a table;
every outlier's seed is printed so it can be replayed.

### 4. Targets (the bands `make balance` checks)

| Bot | Target |
|---|---|
| Skilled mixed | Median debt payoff in 120–150 days (or the later band set under "Intent" if the light touch can't reach it); ≥80% pay off within 50 days after the band's upper end. **As built (approved by Ovid):** 145–175, fitted to the measured median of 161 with cultural regions in (was 215–245, fitted to 237 before regions). |
| Courier | "Afloat": debt at day 150 within ±15% of starting debt *and* no stall in ≥90% of seeds. Does not pay off the debt by day 150. |
| Trader | Net worth rising by day 60 in the median seed (trading pays from day one); median debt payoff by day 250 (**as built, approved by Ovid:** in 160–180 days, the pace Ovid chose on 2026-12-25; was by day 180, fitted to the measured 171 with cultural regions in, and by day 280, fitted to 275, before regions). No ordering against skilled mixed is required (Claude's call: missions covering trip costs is a real edge, and a well-capitalised trader overtaking later fits "trading makes you rich"). |
| Chaser | Median debt payoff in 130–150 days, the pace Ovid chose on 2026-12-25. |
| All | Stall rate ≤ 10%. |

`make balance` exits non-zero when a band is missed. Bands are constants in
the balance harness, not game constants. The trader's and the chaser's payoff
bands are design targets, so don't refit them to a new measurement. The mixed
bot's is a measurement, not a target: it catches a later change that makes the
game harder or easier, and says nothing about whether its median is right.
Medians count a career that never pays off as never paying off.

### 5. Retuning (the knobs)

- **Price gaps:** raise `ECONOMY_CONFIG.TECH_MODIFIER_INTENSITY` only.
  `TEMPORAL_AMPLITUDE` is not a widening knob: on current code, raising it
  from 0.15 to 0.25 moves the median best neighbour spread from ₡31 to ₡32
  but the median per-jump price move from 8% to 13% (p90 16% → 28%), and
  planned trades that lose on arrival from 13% to 17%. It adds noise, not
  signal. It may be *lowered* if the bots show drift hurts planned trades.
  Base prices, tech biases and `MARKET_CAPACITY` stay unless the bots show
  they must move. Expect roughly 1.5–2× wider gaps; the bots decide.
- **Event chances (added 2026-12-25):** `chance` in
  `src/game/data/economic-events.js` sets how often events strike, and so how
  fast the chaser pays off. Halving a chance does not halve the events; see
  `docs/balance-log.md`, entry of that date.
- **Cargo-run pay becomes cost-based**, replacing the flat base fee:
  `reward = ceil((routeFuelCost + routeDockingFees + transitDays ×
  dailyInterestShare) × markup × dangerMultiplier × saturation)`, with an
  illegal multiplier on top for illegal runs.
  - Route fuel cost uses base fuel per jump (no ship condition, quirks or
    upgrades) at the destination's fuel price, so the fee doesn't depend on
    the player's ship.
  - `dailyInterestShare` is fixed from `STARTING_DEBT` × base interest rate ÷
    period, not the player's live debt (pay shouldn't drop as you repay, and
    shouldn't reward staying in debt).
  - `markup` is set so one mission alone roughly breaks even and three
    stacked on one route leave a modest surplus. That surplus is the
    "afloat" margin and rewards planning. "Breaks even" is measured after
    Cole's lien at `STARTING_LIEN_RATE`, which is withheld from mission
    pay as well as trade profit.
    *As built:* "breaks even" leaves out interest. At markup 0.7 one job
    alone covers its fuel and docking with about 7.5 credits a day to spare,
    but not the about 100 a day of interest on the starting debt. Stacked
    jobs cover the interest, so a mission-only courier stays afloat over a
    career (day-150 debt band).
  - `HOP_MULTIPLIERS` likely become unnecessary since costs already scale
    with route length; builder's call whether to keep a small bonus.
- **Passenger fares:** same cost-based floor in place of
  `PASSENGER_BASE_FEE`, keeping the margin term so fares still follow the
  economy. Claude's call: one passenger, like one cargo run, roughly breaks
  even before satisfaction bonuses and tips, which are the passenger's
  premium. The courier bot takes passengers too, so its "afloat" band
  catches passenger pay drifting high.
- **Priority-mission multiplier (1.2) and Cole's favor jobs:** unchanged
  unless the bots show a problem.
- New constants go in `src/game/constants/missions.js` / `economy.js` per the
  constants rules. Mission pay stays rounded with `Math.ceil`.

### 6. Static balance tests (in `make all`)

Property/unit tests computed from the pricing and mission-pay functions,
sweeping every station-to-station wormhole jump over the 30-day price cycle
(the measurement in "Why"). Trade profit and mission pay are both net of
Cole's lien at `STARTING_LIEN_RATE`, so the tests measure the game the bots
play:

- Median best-neighbour trade profit after fuel, docking and lien, at 5,000
  credits, is positive.
- Median one-mission net pay per day is below median best-neighbour trade at
  20,000 credits.
- Median one-mission net pay per day is between 0 and a small ceiling
  (afloat, not rich).
- Median per-jump price move at the destination (departure day to arrival
  day) stays below a set share of the median best-neighbour spread, so a
  later change can't trade signal for noise.

Thresholds are set from the final tuned values with a margin, so they catch
drift without breaking on noise.

### 7. Order of work

1. Harness + three bots + report on **current** constants. This is the
   baseline and checks the bots aren't the problem: the courier should
   currently out-earn the trader, as measured. If a bot does something no
   sensible player would, fix the bot first.
2. Cost-based mission pay.
3. Widen price gaps; iterate with the bots until the bands hold.
4. Static tests; `make balance` bands.
5. Note the before/after in `scratch/balancing-attempts.md`'s style as a
   dated entry (in `docs/`).

## Constraints

- All randomness through `SeededRandom`; bots are deterministic per seed.
- No `vi.mock` of our own modules; real game only.
- Existing tests that pin old mission fees or prices will need updating;
  that's expected, not a regression.
- Saves: no save-format change expected. Missions already on a board keep
  their stored reward.

## Left to the builder

- Vitest config mechanics for `make balance`; seed count beyond 30.
- Survival thresholds, cash reserves, the fixed pirate choice.
- Whether to keep a small hop bonus.
- Exact markup, illegal multiplier and price-knob values (set by the bots).
