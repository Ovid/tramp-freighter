# UAT Retirement — 2026-11-30 (Honest mode, no admin)

Branch: ovid/job-board (Mission Board renamed to Job Board). Backup: the user's "Second Wind" save (day 32, ₡2,150) copied to `uatbackup3__*`.
Older `uatbackup__*` keys ("UAT Hopper") were there before this run and are untouched.

## 2026-11-30:11-18 → 11-35 · HUD 2167-06-20 → 2167-06-29 (Phase A start)

- A1 ✅ New Game → overwrite confirm → "Long Way To Pavonis" → ORBIT at Sol: ₡500, debt ₡10,000, 2167-06-20, 20/50 cargo.
  The Captain's Briefing × is top-right (last run's fix holds).
- A2 ✅ Dock at Sol → "Sol Station… You feel very small, and very poor." → "Time to get to work." Menu: **Job Board** (rename ✅), Finance,
  Trade, Refuel, Repairs, Info Broker, Upgrades, Cargo Manifest, Ship Status. People: Marcus Cole (COLD).
- ❌→✅ DISPLAY: **Station header drawn 21px low.** Empty band above "Sol Station", and the header covered the top of the System
  info box. Same in the Dev Admin panel ("Player Resources" cut off). Cause: `position: sticky; top: 0` on a header pulled into the
  padding with `margin: -20px`; Chrome 158 applies the sticky offset from the content edge. Fix: `top` = minus the padding.
  (css/hud.css, css/panel/dev-admin.css; tests/unit/sticky-header-offset.test.js)
- ⚠️ Admin panel: opened twice **to view the header bug only**. A click meant for Job Board may have hit admin "Hull Set" with the value
  already 100 (hull stayed 100%). No other admin use.
- Trade at Sol: grain 12, ore 20, tritium 56, parts 24 (restricted), medicine 29, electronics 21 (restricted). Bought 5 medicine (₡145)
  to hold for Tanaka's supply run later.
- Accepted "Cargo Run: Prohibited Tech to Ross 128" (₡567, 12 days, HUD says "Rumors spreading"). Sol → Alpha Centauri (3d).
  AC: medicine 37, electronics 29. Accepted "Passenger: Ava Chen to DENIS 1048-39" (₡154, 14 days).
- Jump Warning for Ross 128 (Contested): pirates 26%, customs 18%. ✅ Clear. It doesn't mention that I'm carrying goods restricted there.
- **Customs inspection on arrival at Ross 128** (the job's own destination). Cooperate preview: "₡1,000 fine, −10 authority". Bribery is
  greyed out ("Not enough credits"), but Cooperate gives **no** warning that the fine is more than my ₡355.
  Result: credits ₡355 → ₡0, **debt ₡10,000 → ₡10,645**, prohibited tech **and my 5 medicine** confiscated, job failed,
  traders −2, outlaws −2.
  ❌→✅ The Outcome panel said "Credits: −₡1000" (only ₡355 was paid) and never mentioned the ₡645 added to Cole's debt.
  Now: "Credits −₡355 · Added to Debt +₡645 (red)". (outcome.js returns `fineAddedToDebt`, transformOutcome, OutcomePanel)
  ❌→✅ The failed job was never mentioned: no line in the outcome and no "Job Failed" notice at the station (the cargo-loss path
  doesn't queue one). It just disappeared from the HUD. Now the outcome lists "Job failed: <title> (its cargo is gone)".
  Economic: Net Δ for this leg = −₡355 cash, +₡645 debt, −₡145 medicine, ₡0 job pay = **−₡1,145**. A Discreet Delivery whose destination
  inspects you is a trap. The job card's risk isn't stated in numbers ("Rumors spreading" isn't explained anywhere).
- Ross 128 dock: rumor narrative "routes that don't show on any starmap" → "Interesting. Where would I hear more?"

## 2026-11-30:11-35 → 12-20 · HUD 2167-06-29 → 2167-07-20 (Phase A, money)

- ❌→✅ DISPLAY: **HUD covered the camera-settings ⚙** once Active Jobs filled up (max-height 100vh−40px reached the gear). Now
  100vh−100px; the HUD scrolls inside. ❌→✅ "Distance from Sol:**10.9 LY**" ran together (1px apart). The row has a gap now and the
  desktop HUD is 320px. (css/hud.css; tests/unit/hud-layout.test.js)
- Ross 128 → DENIS 1048-39 with Unmarked Crates (₡441). **Pirates** at DENIS (MODERATE, 20% tribute): Flee 70% → **failed**
  (hull −20%) → Combat → Evasive → escaped (−15% fuel, −5% engine). Docked with 8% fuel.
  The outcome only lists the final step (engine −5, fuel −15). The failed-flee hull loss was shown on the combat screen before it.
- ❌→✅ Low-fuel condition narrative fired **on docking**: "Better find a station soon." while at a station. Condition events are also
  checked on dock. The choice now reads "Time to top off the tanks."
- ❌→✅ DISPLAY: **"DENIS 1048-39 Station" ran under the station ×.** StationMenu rendered the × *after* its h2, so the shared
  `.close-btn + h2` clearance rule never matched. Swapped the order; the long name now wraps clear of the ×.
  (StationMenu.jsx; tests/unit/station-menu-title-close.test.jsx)
- ❌→✅ DISPLAY: **Modal buttons flush against the text** (Job Complete "You receive: ₡160" touching Later/Claim; the New Game confirm
  too). `.modal-actions` has a margin-top now. (css/modals.css)
- Job Complete stacks on top of the dock narrative (known, cosmetic).
- Passenger payouts beat the advertised reward at 50% satisfaction (Ava ₡154 → ₡169, Petra ₡161 → ₡177, Maya/Dmitri ₡125 → ₡138) ✅ cash_after > cash_before.
- Refuel ₡5/% everywhere so far. DENIS: 93% for ₡465.
- Wolf 424: **pirates** again → Surrender (20% tribute) took **4 grain only** (20 → 16). Passengers unaffected ✅. A cheap choice when the hold holds only cheap goods.
- Tanaka rumor at Wolf 424: "Heard the designer's daughter works out of Barnard's Star…" ✅ (a hint before 10 systems).
- Lalande 25372 (Dangerous, 34% pirates): Jump Warning button reads "Accept Risk & Proceed" ✅ clear. Two ₡342 jobs there and two back
  (₡441 + ₡276) ✅. All jobs paid in full minus Cole's 5% ("does not reduce your debt" ✅ clear).
- ❌→✅ DISPLAY: Finance **"Pay All (₡1,374)" spilled out of its 40px button.** Finance buttons now grow to fit (height auto, min 40px).
- Paid Cole ₡500 on day 26 → "Next check-in: 4 days · payment made" ✅. Day 30: interest +3% (10,145 → 10,450).
  Cole message: "Grace period's over… **the lien on your trades just got heavier**", but Finance still says **5%** withholding.
  (Known F3, in the backlog.)
- ❌→✅ On the next dock, Cole's first-payment hint said "Good. You're learning… **clearing your slate** is just the first step". That's after
  ₡500 of ₡10,450. It fires on any first payment, so it now says "paying me back is just the first step".

Systems: Sol, Alpha Centauri, Ross 128, DENIS 1048-39, Wolf 424, Lalande 25372 (6). ₡1,554, debt ₡10,450, day 30.

## 2026-11-30:12-20 → 13-05 · HUD 2167-07-20 → 2167-09-14 (A3–A4, money)

- ❌→✅ DISPLAY: **Repair panel colours didn't match the HUD**: engine red and life support green in Repairs, orange and pink in the HUD.
  Each repair gradient now starts from its HUD colour. (css/hud.css; tests/unit/condition-bar-colors.test.js)
- Repairs: options larger than the damage are disabled ✅. Prices are ₡5/%.
- Wolf 424 → Ross 128 (Pouches ₡276) → Alpha Centauri (Crates ₡420) → L 143-23 (Samples ₡460, Hassan ₡151, Freight ₡276): **pirates** → Flee ✅.
  Info Broker → Market Data: AC tritium 53 → bought 34 at 41 → **sold at 46** on arrival (drift during the 6-day jump). Net about +₡91 after the 5% cut.
- Sol (day 54): electronics 81 a few days earlier, back to 18 by arrival (as the notes predicted).
- **A3 ✅** Barnard's, 8 systems. First dock fired `dock_barnards_first` (Chen, "Bay 3") instead. Pirates on the way in → Negotiate →
  Counter-Proposal 60% → **failed**, "more aggressive" → back to the first screen with Flee at 60% and Negotiate still on offer → Flee failed (hull −20) →
  Evasive ✅. Redocked → `dock_barnards_pre_tanaka`: "she doesn't talk to green pilots" → "How many ports are we talking?" → "More than you've got…
  Visit more systems." ✅. People: Wei Chen only ✅.
  Clarity: the hint never says **how many** (10), and I can't find a visited-systems count anywhere on screen.
- **A4 ✅ 10 systems on 2167-08-28 (day 69)**: Sol, Alpha Centauri, Ross 128, DENIS 1048-39, Wolf 424, Lalande 25372, L 143-23, Barnard's Star,
  L 726-8, Lacaille 9352.
- Missed Cole's day-60 check-in (no payment between day 30 and day 60). Attention went 0 → **10/100** with **no message** to the player. The next
  Finance visit shows it. Paid ₡1,000 (attention 6), then ₡4,000 on day 86 → **debt ₡5,764, attention 0**. Total repaid: ₡5,500.
- **Wealthy passenger tips: ₡500, three times in four docks** (Tara at Sol *and* again at L 726-8 on the same ride; Leo at Sol).
  `passenger_wealthy_tip`: 50% per dock with a 5-day cooldown, so a multi-hop wealthy fare (₡171) can earn ₡1,000+ in tips. ⚠️ Balance → backlog.
- **L 726-8 mining strike**: tritium 98 / ore 35 from day 65 to at least day 81 (a mining strike lasts 10–18 days by design; a dockworker rumor announced it).
  Two Lacaille (45–52) → L 726-8 (98) tritium loops: **+₡1,924** and **+₡1,726**. A strong, intended trade.
- ❌→✅ **Newsfeed narrative drawn over a pirate encounter** at L 726-8 (both rolled on the same arrival). Condition warnings were already held
  back next to an encounter; time narratives weren't. A jump event now holds back that day's time narrative (it fires on a later check;
  both time events use `days_past >=`). (encounter-trigger.js; encounter-trigger-manager.test.js, two old-behaviour tests updated)
- ⚠️ **Reloading the page drops an open encounter** (encounters aren't saved). Pirates at L 726-8 on day 73 vanished when my code change
  reloaded the page. **Not a choice I made**, but players can refresh to dodge any encounter → backlog.
- Cole first-payment hint and time-event fixes verified in the browser after reload.
- Pirates at Sol (from L 726-8) → Surrender → 1 medicine (₡28). Rebought 1.

₡3,358, debt ₡5,764, day 86. Engine 99%. 5 medicine aboard for Tanaka.

## 2026-11-30:13-05 → 14-15 · HUD 2167-09-14 → 2167-11-12 (B, C, D12, first mobile check)

- Sirius → Luyten's → Sirius → Sol. Passenger complaint → "Apologize…" (₡20, satisfaction 55%). Fourth ₡500 wealthy tip.
  Salvage narrative gave 2 **parts**, which are restricted at Sol. Sold at Sirius first.
- ❌→✅ CombatPanel: failed Evasive said "combat continues" and failed Distress Call said "-10% morale". Both actually **end** the encounter
  with −20% / −25% hull. Text fixed (CombatPanel.jsx; combat-panel.test.jsx).
- **A5 ✅** Barnard's, day 104, 12 systems → `tanaka_intro` → Yuki Tanaka in People.
- **B6 ✅** "Keep visiting. Bring supplies." + "Trust: 0 / 100 (Next: Field Test at 10)". Doesn't name the supplies → backlog.
- **B7 ✅** +1/+2/+3 → 6. 5 medicine → 9: goods taken, ₡0 paid. The rep lands one click late (known).
- **B8 ✅** The second conversation run gives 0 rep.
- Pirates at Struve → **Medicine Claim** (40%) failed → 20% tribute; the pouch job **paid in full** with 4/5 pouches (F-A).
- BD+68 946 mining strike: Struve 54 → BD+68 98, **+₡1,798**.
- ❌ **MY SCRIPT ERROR**: my `flee()` helper fled a **customs inspection** at Struve (hull −5, fuel −5, authorities −15). Not a chosen action.
  It now refuses non-pirate encounters.
  ❌→✅ The customs Flee preview promised a patrol fight, but fleeing is an emergency burn with no combat (since 87428f28). It now shows
  "Emergency Burn: -5% fuel, -5% hull" (InspectionPanel.jsx; inspection-flee-preview.test.jsx).
- **Missed the day-120 Cole check-in** (attention 0 → 10, no message → backlog). Paid ₡4,000 → **debt ₡2,116**. Total repaid: ₡9,500.
- **C9 ✅** Second supply run → trust 12 WARM "(Ready!)" → Field Test (₡1,000 + engine restoration stated) → 17.
- **C10 ✅** "0/3 jumps" → 1/3 → 2/3 → "Return to Tanaka at Barnard's Star".
- ❌ **MY SCRIPT ERROR #2**: the strike had ended (37), and my script sold 48 tritium without checking the price: **−₡809**.
- Distress → Respond: +₡150, +1 karma. The held-back newsfeed fired once the encounter closed ✅ (time-event fix verified).
- Market Data is recalculated daily, but labelled "N days old"; Sol electronics shows 81 vs 18–23 in Trade → backlog.
- **C11 ✅** ₡1,939 → **₡2,939 (+₡1,000)**, engine **74 → 100%**, trust 17 → **35** (FRIENDLY).
- **D12 ✅** trust 40, HUD "Tanaka: Rare Materials · 0/5 samples". ❌→✅ The offer said samples "appear randomly in station markets". It now says the
  scanner tells you when you dock (tanaka-dialogue.js).
- **Mobile (570px)**: collapsed HUD bar ✅. ❌→✅ The expanded HUD was 50% transparent; star labels showed through. Now opaque (hud.css).

STATE AT HANDOFF: Barnard's Star orbit, 2167-11-12 (day 145). ₡2,939, debt ₡2,116 (check-in about day 150: pay before it). Hull 73, engine 100,
fuel 56, life support 77, cargo 0/50. Tanaka trust 40, Stage 2 at 0/5. Browser at 570×675 (mobile), HUD expanded.

## 2026-11-30:12-40 → 12-59 · HUD 2167-11-12 → 2168-01-06 (mobile check, D13 3/5, D14 part 1, overflow sweep)

Session 2 (resumed from handoff). The old Chrome tab group was gone, so a new tab was opened; save and helpers were intact.

- **Mobile (570px) station screens:** menu, Trade, Job Board, Tanaka and Finance checked.
  - ❌→✅ **People list badges:** Friendly, Hostile and Family had no `.npc-tier` style, so they showed as bare text beside the pill badges
    (css/hud.css; npc-tier-badge-css.test.js). The post-credits station uses the same classes.
  - ❌→✅ **Finance "Pay All (₡2,116)"** spilled past its button. A fixed `min-width: 80px` let flex shrink it below its longest word;
    `min-width: min-content` wraps the row instead (css/panel/finance.css; finance-button-min-width.test.js).
- Cole: the handoff's "pay before day 150" was stale. The ₡4,000 payment had already counted. ❌ **MY MISTAKE**: I then missed the
  day-182 check-in (attention 0 → 10, again **no message**; backlog entry already exists). Paid ₡100 on day 190.
- Barnard's → **70 Ophiuchi: sample 1/5** ✅ ("Exotic matter detected… [1/5]") → **Altair: 2/5** ✅ → 70 Oph: **"Already scanned this station."** ✅
- Jobs: pouches + 3 passengers. ⚠️ Passengers paid ~10% more than the Job Board listed (₡135 → ₡149): the on-time bonus
  (mission.js ON_TIME_BONUS) isn't shown on the board or itemised in the completion modal → backlog.
- ❌→✅ **Low-fuel narrative drawn over Encounter Outcome.** Distress → Respond (+₡150, karma 5) took fuel to 3%, and the rescue's
  "+2 days" ticked the clock while the outcome panel was open. The time check fell back to `cond_low_fuel` on top of it. An outcome's
  day cost now holds the time check back like a jump does; the warning showed on the next dock ✅
  (game-coordinator.js; outcome-time-no-narrative.test.js).
- ⚠️ Two fuel narratives back to back on one dock (`cond_low_fuel`, then `dock_cheap_fuel`). The second opened when the first closed.
  ❌ **MY SCRIPT ERROR**: my scripted clicks carried on under the second one (refuelled to 100%), so it looked stale. Not a game bug.
  Helpers now check `narr()` before acting.
- Struve → **Sigma Draconis: miss** ("No exotic matter here. Odds improve at the next distant station.") → undock/redock:
  **"Already scanned"**, still 2/5 ✅ **(D14 part 1)**. The "two misses → guaranteed" half is still untested.
- Medicine is **restricted at Struve** (contested). I carried 50 in without knowing. Nothing on the Barnard's Trade screen
  warns that the cargo is restricted at the destination.
- ⚠️ **Price volatility beats the spreads.** Paid intel: Struve tritium 60 → 49 within 4 days; Sigma 48 → 63; Barnard's ore 19 (intel) → 16
  on arrival. A Groombridge dockworker rumour ("medicine through the roof at Sol"): bought 50 at ₡38, 10 days later Sol was ₡25.
  Sold at Alpha Centauri for ₡28 (−₡570). Intel and rumours go stale within a single jump → backlog (balance).
- Pirates (Struve → BD+68): Flee 70% **failed** (hull −20), then Evasive succeeded. ❌ **MY SCRIPT**: the helper clicked through the
  "flee failed" Combat screen. The final Outcome panel lists only the last roll (engine −5, fuel −15), not the earlier −20 hull.
  Debatable; noted, not changed.
- Repaired to full at BD+68 (₡604; tiers larger than the damage disabled ✅).
- BD+68 → **Groombridge 1618: 3/5** ✅. Customs at Alpha Centauri → Cooperate (+5 authorities) ✅.
- **Overflow sweep** (user request). New `ovf()` helper: flags visible elements whose content is wider than their box (skips scroll
  containers; checked against a planted 40px button). Every station panel is clean at 1456px and 570px.
  - ❌→✅ **Jump Warning icons** (📦🛡️🏴‍☠️) were fixed at 20px wide but 25px tall on phones: now 1.25em, no shrink
    (danger-warning.css; danger-warning-icon-width.test.js).
  - ❌→✅ **Jump Warning + every encounter panel sat flush left on phones**, with the starmap or System Info in a strip beside them (user spotted
    this too). Their tablet `90vw` (by id) beat the shared phone full-screen rule. Dialogue already undid it; the other 8 now do the
    same (panel-mobile-width.test.js covers every panel sized 90vw).
  - The green box round the Jump Warning × is the `:focus-visible` ring on its auto-focused Close button: correct a11y, left alone.

STATE: Alpha Centauri, docked, day 200 (2168-01-06). ₡1,725, debt ₡2,146 (attention 10, paid this period), hull 96, engine 98,
LS 92, fuel 53, cargo 0/50. Tanaka 3/5. Next: L 143-23 → L 145-141 (4/5) → CD-40 9712 (5/5); Ross 780 as fallback.
