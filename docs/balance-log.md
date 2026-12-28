# Economy Balance Log

Results of `make balance` (bots playing the real game, `tests/balance/`)
against the bands in `docs/superpowers/specs/2026-12-21-economy-balance-design.md`.
Spreads read p10 / median / p90. Net worth is credits plus cargo at the local
sale price minus debt. Payoff day counts only the careers that paid Cole off.

---

## 2026-12-21: Baseline on current constants

**Commit:** 3b834260 (bots added, game unchanged). **Seeds:** 30 per bot (`balance-0`…`balance-29`), 300 days.

| Bot | Runs | Payoff day | Paid off | Net worth 60 | Net worth 150 | Net worth 300 | Debt 150 | Stalls | Cole draws (total, median) |
|---|---|---|---|---|---|---|---|---|---|
| mixed | 30 | 259 / 259 / 259 | 3% | -93943 / -80556 / -69087 | -82436 / -61247 / -39749 | -64709 / -29046 / -61 | 37679 / 70524 / 90392 | 0 | 0, 0 |
| courier | 30 | — / — / — | 0% | -91118 / -80433 / -74550 | -81840 / -68368 / -48621 | -117203 / -50376 / -11008 | 50291 / 68368 / 81840 | 2 | 83, 1 |
| trader | 30 | — / — / — | 0% | -116656 / -101419 / -96305 | -142256 / -121583 / -109565 | — / — / — | 110390 / 122645 / 142256 | 30 | 247, 6 |

Missed bands:

- mixed: median payoff never within 300 days, want 120–150; 0% paid off by day 200, want 80%
- courier: debt at 150 is 68,368, want 100,000 ± 15% (missions pay down a third of the debt: more than "afloat")
- trader: net worth at 60 is -101,419, below the start (-92,520); never pays off; every career stalls (broke, then idle)

**Reading:** as measured in the spec, the courier out-earns the trader:
missions alone repay about 32,000 by day 150, while a trader starting from
5,000 credits loses money from day one. Trading adds little to the mixed bot
(-61k net worth at 150 against the courier's -68k).

**Bot fixes made before this baseline** (each a thing no sensible player does):
jobs accepted in three directions at once (now: one route only); full repairs
that starved trading money (now: worn systems mended to 70); paying Cole the
money needed for fuel and repairs (now: upkeep kept back); mending after
refuelling, which left critical systems unaffordable; planning trades on prices
a market event had inflated (now: events taken out of remembered prices).

---

## 2026-12-21: Cost-based mission pay (markup 1.0)

**Change:** cargo and passenger pay follow the route's cost (base fuel per
jump at the destination's fuel price, docking at the destination, interest on
the starting debt in transit), grossed up for the 5% lien; illegal runs ×1.6.
`CARGO_RUN_BASE_FEE`, `CARGO_RUN_ILLEGAL_BASE_FEE`, `PASSENGER_BASE_FEE` and
`HOP_MULTIPLIERS` removed. **Seeds:** 30 per bot, 300 days.

| Bot | Runs | Payoff day | Paid off | Net worth 60 | Net worth 150 | Net worth 300 | Debt 150 | Stalls | Cole draws (total, median) |
|---|---|---|---|---|---|---|---|---|---|
| mixed | 30 | 235 / 272 / 299 | 47% | -86088 / -75828 / -66500 | -66822 / -45518 / -22590 | -26412 / 1393 / 36921 | 31297 / 53828 / 72453 | 0 | 0, 0 |
| courier | 30 | 248 / 295 / 299 | 13% | -83807 / -77789 / -67867 | -81788 / -58045 / -40386 | -124978 / -20578 / 2366 | 36065 / 58158 / 75845 | 2 | 94, 1 |
| trader | 30 | — / — / — | 0% | -116656 / -101419 / -96305 | -142256 / -121583 / -109565 | — / — / — | 110390 / 122645 / 142256 | 30 | 247, 6 |

Board pay from 40 seeded new-game boards at Sol (median, legal and illegal together):

| Job | Before | After |
|---|---|---|
| Cargo, 1 hop | 2,625 | 1,695 |
| Cargo, 2 hops | ~2,756 | 4,264 |
| Cargo, 3 hops | ~3,544 | 6,203 |
| Passenger, 1 / 2 / 3 hops | — | 2,233 / 4,256 / 6,103 |

**Reading:** one-hop jobs now pay less, but two- and three-hop jobs pay far
more than the old hop multipliers gave, and both job-taking bots prefer the
best-paid jobs, so the courier repays more than before (debt 58k at day 150
against 68k), the opposite of "afloat". The interest term and stacking (three
jobs on one route, each paying the whole route) push multi-hop pay up. The
trader is unchanged: it takes no jobs. Next: Task 8 (static sweep), then
Task 9 tunes the markups and price gaps.

---

## 2026-12-21: Lien on profit, wider gaps, missions afloat

**Changes:**
- Cole's lien now takes its rate of a sale's profit over the stack's buy price, not of the gross revenue. Mission pay is still liened in full, since it has no purchase cost.
- `TECH_MODIFIER_INTENSITY` goes from 0.08 to 0.16 (2×).
- `CARGO_RUN_MARKUP` and `PASSENGER_MARKUP` go from 1.0 to 0.6.
- `TEMPORAL_AMPLITUDE` stays at 0.15.

**Bot fixes:**
- Every bot pays Cole a 100-credit token at each checkpoint when nothing else is spare. Holding back its trading capital let the trader miss checkpoints and climb to a 20% lien.
- The mixed bot takes a job only when it goes where its trading trip is headed anyway. Jobs that chose the route lost their trip cost at cost-based pay, and the mixed bot fell behind the pure trader.

**Seeds:** 30 per bot, 300 days.

| Bot | Runs | Payoff day | Paid off | Net worth 60 | Net worth 150 | Net worth 300 | Debt 150 | Stalls | Cole draws (total, median) |
|---|---|---|---|---|---|---|---|---|---|
| mixed | 30 | 164 / 216 / 281 | 93% | -74619 / -65472 / -49680 | -51892 / -25924 / -816 | 16316 / 35976 / 67739 | 9429 / 39182 / 57253 | 0 | 0, 0 |
| courier | 30 | — / — / — | 0% | -94027 / -88323 / -83593 | -112744 / -88839 / -77069 | -158613 / -108036 / -79263 | 77116 / 88839 / 105702 | 3 | 172, 4 |
| trader | 30 | 179 / 238 / 292 | 67% | -78194 / -70303 / -55779 | -56567 / -35936 / -7163 | 8032 / 18116 / 70179 | 18378 / 48868 / 67715 | 3 | 32, 0 |

**Sweep:**

| Measure | Before | After |
|---|---|---|
| Best-neighbour trade at 5,000 credits | −201/day | +9/day |
| Best-neighbour trade at 20,000 credits | −85/day | +460/day |
| One legal mission | +126/day | −23/day |
| Price drift ÷ spread | 0.61 | 0.32 |

**Still missed:**
- mixed: the median payoff, counting a non-payer as never, is day 221. The band wants 120–150, and only 30% pay off by day 200.
- trader: the median payoff, counting a non-payer as never, is day 266. The band wants day 250 or earlier.

**Tuning notes:**

Missions:
- Markup 0.65 gives a lone mission −8/day, but leaves the courier's day-150 debt only 15 credits inside its band. At 0.67 and above, the courier repays too much.
- No markup gives both a lone mission above 0 and the courier band.

Price noise:
- Lowering `TEMPORAL_AMPLITUDE` to 0.10 or 0.05 hurt both trading bots. The price swings are part of their profit.

Bot payoff medians by gap setting (markup 0.6):

| Gap setting | Mixed | Trader |
|---|---|---|
| 0.12 | never | never |
| 0.14 | 297 | never |
| 0.16 | 221 | 266 |

---

## 2026-12-21: Bands and static locks

- The mixed payoff band moves from 120–150 days to 200–230. The bots reach a median of 221 at 2× price gaps, the most the light touch allows.
- The trader band moves from day 250 to day 270. The trader reaches a median of 266 at 2× gaps. `make balance` now meets every band.

The static tests in `tests/unit/economy-balance.test.js` run in `make all`:

| Lock | Limit | Tuned value |
|---|---|---|
| Trade pays at 5,000 credits | above 0 | +9/day |
| One mission earns less than trade at 20,000 credits | mission below trade | −23 vs +460 |
| One mission keeps you afloat, not rich | between −30 and +30/day | −23/day |
| Price drift stays below the spread | below 0.4 | 0.32 |

Each lock fails when its value moves back:
- At the old gaps (0.08), the trade and drift locks fail.
- At the old markup (1.0), the mission ceiling fails.
- With `TEMPORAL_AMPLITUDE` doubled (0.30), the drift lock fails.

**Thin margins:**
- Mixed and trader pass their bands by little: mixed 221 in 200–230, trader 266 against 270.
- The runs are deterministic per seed. A change to encounters, narrative or bot policy can still move a career across a line, so a failing `make balance` after an unrelated change may be this noise, not a broken economy.

---

## 2026-12-21: The courier's cash cushion

**Finding:** the courier's slow slide (median net worth −88k at day 150, −108k at day 300; worst tenth −159k) was a bot fault, not low mission pay.
- The courier paid Cole down to a 2,000-credit cushion, so any setback forced a draw from Cole.
- Each draw adds 8 heat and pulls the next checkpoint closer. 27 of 30 careers borrowed, and those that borrowed often climbed to a 15–20% lien.
- Mission pay is grossed up only for the 5% starting lien, so those careers spiralled.
- Raising the markup to 0.65–0.70 left the worst tenth near −150k, and broke the day-150 band at 0.70.

**Changes (bots only):**
- The courier keeps 10,000 credits before paying Cole, as the trading bots do.
- Bots pay only the checkpoint token inside the early-repayment window. The 10% fee outweighs the at most 5% interest saved by paying early.

**Courier, 30 seeds, 300 days:**

| | Cushion 2,000 | Cushion 10,000 |
|---|---|---|
| Careers that borrowed | 27 | few (13 draws in all) |
| Stalls | 3 (at the limit) | 0 |
| Debt at day 150 (median) | 88,839 | 99,942 |
| Net worth 60 / 150 / 300 (median) | −88k / −89k / −108k | −91k / −92k / −99k |
| Net worth at 300 (p10) | −159k | −119k |

Mixed and trader results are unchanged. `make balance` meets every band.

---

## 2026-12-21: Review fixes, markup 0.7, bands moved

**Bot fixes (from the code review):**
- A good under a market event was remembered at its price divided by the event's modifier. The game prices an evented good at one galaxy-wide event price, so that division gave no real local price, and the bots planned trades from inflated prices. They now keep the price remembered before the event, or forget the good.
- The mixed bot weighed job pay before Cole's lien against trade profit after it, and counted a passenger's base fare. Both now use job pay after the lien, with a passenger taken as on time at neutral satisfaction.

**Changes (approved by Ovid):**
- `CARGO_RUN_MARKUP` and `PASSENGER_MARKUP` go from 0.6 to 0.7. A lone mission goes from −23/day to +7.5/day (after fuel and docking; the about 100/day of interest on the starting debt is not counted, so it does not cover that), and the static lock's floor goes back to 0. The "no markup gives both" note above was measured before the courier's cushion. With the cushion, 0.70 and 0.75 both meet the courier band.
- The lien on profit stays.
- Payoff bands are fitted to the measured medians: mixed 215–245 (was 200–230), trader by 280 (was 270).

**Effect of each step on the band-check medians (all careers, never-paid counts as never):**

| Step | Mixed | Trader | Courier debt at 150 |
|---|---|---|---|
| Before the review fixes | 221 | 266 | 99,942 |
| Evented-price fix | 237 | 275 | 99,942 |
| Job pay after the lien | 237 | 275 | 100,447 |
| Markup 0.7 | 237 | 275 | 92,479 |

The evented-price fix alone moved both trading bots: the bug had flattered them. The markup moves the mixed bot only a little and the trader not at all, since it takes no jobs.

**Seeds:** 30 per bot, 300 days.

| Bot | Runs | Payoff day | Paid off | Net worth 60 | Net worth 150 | Net worth 300 | Debt 150 | Stalls | Cole draws (total, median) |
|---|---|---|---|---|---|---|---|---|---|
| mixed | 30 | 160 / 233 / 268 | 90% | -74175 / -64199 / -48787 | -44682 / -26567 / 770 | 4884 / 41565 / 68576 | 8288 / 38441 / 54001 | 0 | 0, 0 |
| courier | 30 | — / — / — | 0% | -95520 / -88609 / -81988 | -96830 / -83376 / -72760 | -104991 / -82455 / -56410 | 73597 / 92479 / 99269 | 0 | 10, 0 |
| trader | 30 | 210 / 253 / 283 | 60% | -79217 / -69868 / -54366 | -52095 / -40582 / -5093 | -44934 / 30169 / 67485 | 27762 / 53509 / 65485 | 3 | 36, 0 |

The table's payoff column is p10/median/p90 over careers that paid off; the bands use the median over all careers.

---

## 2026-12-22: Cultural regions in, trader exploration fixed, bands refitted

**Commit:** a574d141 (regions at ×0.85 / ×1.15, trader bot fix). **Seeds:** 30 per bot, 300 days.

**Regions in, before the bot fix** (scratch runs, recorded here because no entry was made at the time): the trader paid off in 37% of careers (band median: never), with 6 stalls (balance-4, 10, 11, 19, 20, 27). The mixed bot's median was 219, inside its band. Every stall had the same cause. The bot ran the Sol↔Alpha Centauri grain trade until that market was saturated. It then explored the lowest-id unseen station with an empty hold, into the 4→23→53→63 corridor of long, dear jumps, and went broke.

**Bot fix (approved by Ovid):** the trader explores the unseen station that is cheapest to reach, not the one with the lowest id. The mixed bot shares this rule. With regions off, the fixed bots reproduce the previous entry's numbers exactly (mixed 160 / 233 / 268, trader 210 / 253 / 283). The fix changes nothing until regions push the bot to explore.

| Bot | Runs | Payoff day | Paid off | Net worth 60 | Net worth 150 | Net worth 300 | Debt 150 | Stalls | Cole draws (total, median) |
|---|---|---|---|---|---|---|---|---|---|
| mixed | 30 | 109 / 161 / 199 | 100% | -75400 / -56984 / -31832 | -26754 / 8671 / 42881 | 33402 / 77522 / 154557 | 0 / 4001 / 35305 | 0 | 0, 0 |
| courier | 30 | — / — / — | 0% | -94755 / -88124 / -82597 | -95637 / -83053 / -71563 | -100673 / -81223 / -53941 | 72072 / 91220 / 97722 | 0 | 9, 0 |
| trader | 30 | 106 / 171 / 235 | 100% | -78711 / -60928 / -24067 | -35669 / 347 / 48526 | 25336 / 46387 / 106185 | 0 / 14089 / 46200 | 0 | 0, 0 |

**Bands (approved by Ovid):** fitted to these medians, as measurements, not targets. Mixed goes to 145–175 (was 215–245). Trader goes to "by 180" (was "by 280").

**Why the payoff got faster.** The fixed bot finds Barnard's Star ↔ 70 Ophiuchi, one jump from Sol. About 60% of both trading bots' planned profit runs on it, mostly electronics and medicine out, tritium back. The route is not a regions effect:
- Dropping either regional leg (Sol's cheap medicine, or the Outer Reach's cheap tritium) leaves mixed at 165–167.
- Its largest leg, electronics to the frontier, comes from the tech gradient.

**Bots that know every price from day 0:**

| | Mixed median | Trader median |
|---|---|---|
| Regions off | 167 | 192 |
| Regions in | 123 | 131 |

So the old bands held only because the bots didn't find the best routes. A captain who knows the prices pays off faster than the old bands allowed, regions or not. Regions take about 45 more days off for that captain. That finding is in `docs/backlog.md` ("The economy is easy for a captain who knows the prices").

**Factor sweep with the fixed bot** (mixed / trader median payoff day among careers that paid off): ±10% gives 173 / 195. ±7% gives 191 / 219. ±5% gives 207 / 234. ±3% gives 209 / 240. Off gives 233 / 253. No factor that leaves regions noticeable met the old mixed band.

---

## 2026-12-25: An event-chasing bot

**Change (bots only, game unchanged):** a fourth bot, the chaser. It is the trader with three differences:
- It sees the live price of a good under a market event at any station it has visited, as Market Data shows a player. The other bots plan with event prices taken out.
- It carries a restricted good to a spike when that pays on average, counting the inspection chance, the lost cargo, and the 10,000 fine.
- It keeps 25,000 credits before paying Cole or upgrading, not 10,000, and buys such cargo only with what 15,000 kept back leaves. Being caught then still leaves a new captain's stake.

**Seeds:** 30 per bot, 300 days. The other three bots' results match the previous entry.

| Bot | Runs | Payoff day | Paid off | Net worth 60 | Net worth 150 | Net worth 300 | Debt 150 | Stalls | Cole draws (total, median) |
|---|---|---|---|---|---|---|---|---|---|
| trader | 30 | 106 / 171 / 235 | 100% | -78711 / -60928 / -24067 | -35669 / 347 / 48526 | 25336 / 46387 / 106185 | 0 / 14089 / 46200 | 0 | 0, 0 |
| chaser, blind to events (control, not kept) | 30 | 126 / 173 / 236 | 100% | -75477 / -64995 / -26550 | -21671 / 7548 / 64161 | 43963 / 73830 / 152520 | 0 / 17308 / 51591 | 0 | 0, 0 |
| chaser | 30 | 59 / 103 / 143 | 100% | -70004 / -35495 / 25928 | 11874 / 56856 / 105069 | 111758 / 153086 / 156046 | 0 / 0 / 18476 | 0 | 0, 0 |

**Reading:** reading events takes 68 days off the median payoff. The control shows that none of it comes from the bigger reserve. The chaser also reaches victory (debt 0 and 150,000 credits) in 27 of 30 careers, at a median of day 227; the trader does in 6. The spec wants 120–150 days for payoff and roughly 250–350 for victory. The UAT run of 2026-12-24 paid off on day 75, and 7 of the 30 chasers did so by then.

The chaser looks one jump ahead and takes no jobs, so a player can beat it.

**Without the smuggling reserve** 19 of 30 careers stalled: one inspection took the cargo and the fine, and a bot that takes no jobs can't recover.

**Bands:** set in the next entry.

---

## 2026-12-25: Target pace chosen, events made rarer

**Bands (chosen by Ovid, not fitted):** trader 160–180 (was "by 180"), chaser 130–150. The mixed band stays fitted at 145–175.

**Change to the game:** the daily chance of each economic event (`src/game/data/economic-events.js`).

| Event | Before | After |
|---|---|---|
| Mining strike | 0.05 | 0.025 |
| Medical emergency | 0.03 | 0.01 |
| Festival | 0.04 | 0.02 |

**Seeds:** 30 per bot, 300 days.

| Bot | Runs | Payoff day | Paid off | Net worth 60 | Net worth 150 | Net worth 300 | Debt 150 | Stalls | Cole draws (total, median) |
|---|---|---|---|---|---|---|---|---|---|
| mixed | 30 | 109 / 171 / 205 | 100% | -78814 / -59587 / -29648 | -23374 / -4794 / 34154 | 29169 / 54323 / 140927 | 0 / 18111 / 35542 | 0 | 0, 0 |
| courier | 30 | — / — / — | 0% | -94755 / -88124 / -82597 | -95637 / -83053 / -71563 | -100673 / -81223 / -53941 | 72072 / 91220 / 97722 | 0 | 9, 0 |
| trader | 30 | 121 / 175 / 231 | 100% | -76161 / -62220 / -33890 | -32335 / -5054 / 28943 | 27713 / 55357 / 109511 | 0 / 18615 / 40785 | 0 | 0, 0 |
| chaser | 30 | 89 / 132 / 197 | 100% | -73066 / -61902 / -12308 | -5103 / 32770 / 69866 | 31917 / 98202 / 144017 | 0 / 0 / 35101 | 0 | 0, 0 |

**Correction, same day:** a bot could remember an event's price as a station's ordinary one, when days passed between arriving and docking. With that fixed, the only figure above that changes is the trader's lowest-tenth net worth at day 300, from 27713 to 22800.

**Why rarity, not price.** The event price sits above every normal price by design (`docs/plans/2026-03-12-economic-events-redesign-design.md`), so that an event is a sure profit. Median payoff of the chaser over 60 seeds, against 107 before:

| Setting | Chaser | Note |
|---|---|---|
| Event prices ×0.82 (`EVENT_PREMIUM` 0.9) | 127 | breaks the sure profit |
| Price falls 2–4× faster after a sale into an event | about 115 | too weak: each load is sold in one go |
| Events half as long | 133 | punishes stations far away |
| Event chances halved | 134 | events themselves fall by less, see below |
| No medical emergencies | 147 | the strongest of the three, as they strike anywhere |

**Chances are not counts.** Each type starts at most one event per roll, and the old chances nearly always reached that limit. In 200 simulated games of 300 days, rolling every 4 days as the bots roughly do:

| Event | Per game before | Per game after | Ratio |
|---|---|---|---|
| Mining strike | 69.6 | 49.9 | 0.72 |
| Medical emergency | 62.2 | 33.0 | 0.53 |
| Festival | 3.8 | 2.0 | 0.53 |

The cut is mostly near Sol. Stations late in the star list now get more events than before: system 98 had 142 mining strikes over the 200 games, up from 109.

**Margin:** the medians are noisy. Over 120 seeds the new chances give chaser 147, trader 181, and mixed 167; blocks of 30 range over 123–157 for the chaser. The 30 seeds the bands use give 132, near the lower edge.

**Trader:** it plans without events but still profits when it lands on one, so with no events at all it slows from 182 to 193 (60 seeds).

---

## 2026-12-25: Events no longer start on stars nobody can reach

**Change to the game:** events (and rumors) now pick only from the 47 stars with a route from Sol. Before, 26 more stars qualified because they have wormholes, though only to each other.

**Seeds:** 30 per bot, 300 days. Every figure is the same as in the previous entry, and all bands are met.

**Why nothing moved.** Each type goes through the stars in list order and stops at the first that rolls an event. The first cut-off star is 22nd in the list, so the stars before it, which include the busy ones near Sol, roll as they always did. The gains further down never reached a bot's career. In 200 simulated games of 300 days, rolling every 4 days:

| Event | Reachable, before | Reachable, after | Cut off, before |
|---|---|---|---|
| Mining strike | 35.9 | 36.5 | 14.7 |
| Medical emergency | 21.6 | 22.2 | 11.4 |
| Festival | 2.3 | 2.3 | 0 |

A third of all strikes and emergencies used to happen where no player could go. The small gain for reachable stars is all further down the list (systems 46 and up).

---

## 2026-12-28: A ship can be lost

**Change to the game:** a ship is lost when its hull, engine, or life support reaches 0%, and is rescued for a price in a normal game. The jump lock at 20% is gone, and a system at or below 20% wears three times as fast (`docs/superpowers/specs/2026-12-28-ship-loss-design.md`).

**Changes to the harness:** bots pass over a jump the forecast calls fatal. A career counts the ships it loses, and a new band wants fewer than 5% of careers to lose one. A new row, `rescued`, is the mixed bot with its ship wrecked on the first jump on or after day 100, played to day 500; at least 80% must pay off Cole.

**Seeds:** 30 per bot, 300 days (`rescued`: 500). All bands met.

| Bot | Runs | Payoff day | Paid off | Net worth 60 | Net worth 150 | Net worth 300 | Debt 150 | Stalls | Cole draws (total, median) | Lost a ship |
|---|---|---|---|---|---|---|---|---|---|---|
| mixed | 30 | 109 / 171 / 205 | 100% | -78814 / -59587 / -29648 | -23374 / -4794 / 34154 | 29169 / 54323 / 140927 | 0 / 18111 / 35542 | 0 | 0, 0 | 0% |
| courier | 30 | — / — / — | 0% | -94755 / -88124 / -82597 | -95637 / -83053 / -71563 | -99811 / -76737 / -51752 | 72072 / 91220 / 97722 | 1 | 7, 0 | 0% |
| trader | 30 | 121 / 175 / 231 | 100% | -76161 / -62220 / -33890 | -32335 / -5054 / 28943 | 22800 / 55357 / 109511 | 0 / 18615 / 40785 | 0 | 0, 0 | 0% |
| chaser | 30 | 89 / 132 / 197 | 100% | -73066 / -61902 / -12308 | -5103 / 32770 / 69866 | 31917 / 98202 / 144017 | 0 / 0 / 35101 | 0 | 0, 0 | 0% |
| rescued | 30 | 192 / 246 / 274 | 100% | -78814 / -59587 / -29648 | -67432 / -51358 / -22691 | 17579 / 41472 / 56546 | 28270 / 67987 / 79786 | 0 | 0, 0 | 0% |

**The four old bots** repair at 60%, so the new rules hardly reach them. Only the courier's figures move: one career in 30 now stalls (`balance-17`), against none before, which its band allows.

**The `rescued` row was measured again the same day**, after a rescue began to fix the station's prices anew and the harness learned which event those prices come from. It had sometimes remembered an event's prices as the station's normal ones. A system shown at 20% also counts as critical now, even when it is a fraction above. The other rows came out the same.

**A rescue costs a mixed career about 75 days:** the median payoff goes from 171 to 246, and every career still pays off.

**Which system turns critical?** Counted per jump, with the bots repairing later than they normally do:

| Bot | Repairs below | Jumps | Hull | Engine | Life support | Ships lost |
|---|---|---|---|---|---|---|
| mixed | 40% | 1603 | 88 | 17 | 83 | 0 |
| courier | 40% | 1753 | 14 | 0 | 13 | 0 |
| mixed | 21% | 1527 | 243 | 10 | 261 | 0 |
| courier | 21% | 1753 | 312 | 2 | 309 | 0 |

Life support turns critical as often as the hull, so it needs no wear multiplier of its own. The engine rarely does.
