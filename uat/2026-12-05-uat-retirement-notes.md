# UAT Retirement — Honest run — 2026-12-05

Mode: **Honest** (no Dev Admin use).
Branch: ovid/css-fixes @ 0d1e0549

## 2026-12-05:10-16-32 — Setup
- Dev server restarted. Title screen renders normally.
- Backed up 11 localStorage keys to `uatbackup__*` (including `trampFreighterSave` and `uatrun__trampFreighterSave`).

## 2026-12-05:10-25 — HUD 2167-06-20 — Phase A start
- ✅ 1. New game: ship naming works ("Pavonis Dream"), ORBIT at Sol, HUD ₡5,000 / debt ₡100,000 / 2167-06-20 / cargo 20/50. The Captain's Briefing opens automatically and points to Finance.
- ✅ 2. Dock at Sol: welcome narrative, "Time to get to work." Menu: People (Marcus Cole), Job Board, Finance, Trade, Refuel, Repairs, Info Broker, Upgrades, Cargo Manifest, Ship Status.
- Finance: 5% withholding of trade sales, 3% interest every 30 days, check-in in 30 days. Clear.
- Rumor (₡250): "parts prices are pretty good at Sol". Ambiguous: good to buy or to sell? (Parts were cheap, ₡240, and sold for ₡314 at L 726-8.)

## Route log (honest trading)
| Day | System | Action | Credits after |
|---|---|---|---|
| 06-20 | Sol | Freight job to L 726-8; bought 15 parts @240 | 1,150 |
| 06-25 | L 726-8 | Job ₡2,757 (−₡138 Cole's cut); sold parts @314 | 8,093 |
| 06-27 | L 725-32 | **Pirates** (moderate): Flee ✅ (−15% fuel, −5% engine). Freight job ₡2,619 net. Docking fee ₡150 | 10,562 |
| 06-29 | L 726-8 | Passenger complaint (Cramped Quarters): apologised ₡200; Hassan fare ₡1,372 (advertised ₡1,247, satisfaction 55%). Refuelled @₡30/%. Bought 20 ore @160 | 5,805 |
| 07-01 | Tau Ceti | Pouches ₡3,366 net. Sold grain @109 (loss). Accepted pouches to Ross 128 | 11,092 |
| 07-04 | Epsilon Eridani | **Customs**: Cooperate ✅ +5 authorities. Tanaka rumour at dock (good organic hint). Medicine ₡846 here (spike). | 10,942 |
| 07-11 | Alpha Centauri | Passenger complaint → "It's a freighter" → immediately "Your wealthy passenger is impressed with your service" + **₡5,000 tip**. Fare ₡1,637 at 40% satisfaction | 17,247 |

### Observations
- O1 (minor, known): Cole's 5% cut also applies to job rewards. Neither the Job Board nor Finance ("5% of trade sales") says so before you accept; it first appears on Job Complete.
- O2 (balance): `passenger_wealthy_tip` pays a flat ₡5,000 (3.4× the ₡1,488 fare), fires right after the player is rude to the same passenger, and ignores satisfaction (40%). Updates the existing backlog entry.
- O3 (minor): the first scripted Dock after arriving at Tau Ceti did nothing (no station). A second click worked. Probably the click landed while the camera was still moving after the jump.

## 2026-12-05:10-35 — HUD 2167-07-27 — FIX: wealthy tip (user request)
- At the user's request, `passenger_wealthy_tip` now follows satisfaction: no tip below the starting 50%; chance per dock = 0.5 × satisfaction; amount = fare × 0.5 × satisfaction (₡372 on a ₡1,488 fare at 50%, ₡744 at 100%).
- Before: flat ₡5,000 at 50% per dock, satisfaction ignored, so worth about ₡2,500 per wealthy dock, more than the fare.
- Tests: tests/unit/passenger-conditions.test.js (gate), tests/unit/passenger-events.test.js (amount, chance). `make all` green.
- Route so far, continued: 07-17 Ross 128 (**pirates**: Flee failed −22% hull → Evasive ✅; two pouch jobs ₡6,983 net; sold ore +₡16). 07-22 DENIS 1048-39 (interest +₡3,000 on day 30 → debt ₡103,000; Cole attention 10/100; paid ₡10,000 → ₡93,000, attention 6). 07-27 Ross 128 (**pirates** credit demand: Negotiate → paid ₡750 ✅; Cole "Good. You're learning." message).

## 2026-12-05:10-55 — HUD 2167-08-08 → 09-07 — Phase A/B/C
- 07-27 Cole "Grace period's over… lien on your trades just got heavier" arrived on day 37, after interest was charged on day 30, while Finance still shows 5%. Known backlog entry ("Cole's day-30 message contradicts Finance").
- 08-02 AC: fuel 3% with a "Max (98%)" refuel option (3 + 98 > 100). Cosmetic; it filled to 100%. Repaired all for ₡4,568 (₡50/% everywhere).
- ✅ 3. Early Barnard's (9 systems visited, 08-08): the first dock fired `dock_barnards_first` (Wei Chen intro, same high priority), not the pre-Tanaka event. The **re-dock** fired `dock_barnards_pre_tanaka`. "How many ports are we talking?" → "More than you've got… Visit more systems." Tanaka not in People (Wei Chen only).
  - Clarity: the follow-up gives no number, and the player has no visited-systems count on screen.
  - A player who only docks once would miss this hint on the first visit. Acceptable: it fires on the next dock.
- ✅ 4. 10 systems: Sol, L 726-8, L 725-32, Tau Ceti, EP Eridani, Alpha Centauri, Ross 128, DENIS 1048-39, Barnard's, Struve 2398 (+ Sigma Draconis = 11). Encounters: pirates ×3 (Flee ✅, Flee ✗ → Evasive ✅, Negotiate ✅ ₡750), customs ×4 (Cooperate ✅).
- 08-21 Struve: wealthy tip with the fix: **₡401** on a ₡1,604 fare at 50% satisfaction (expected ₡401 ✅). The Accept choice shows no amount, so the player learns the tip only after taking it.
- ✅ 5. 08-26 Barnard's at 11 systems: `tanaka_intro` fired ("Tanaka drive. Mark III…"). Yuki Tanaka (Engineer, NEUTRAL) now in People.
  - ❗ **Job Complete modal opened on top of the `tanaka_intro` narrative** (two overlays stacked; screenshot ss_71445bie4). The quest's key intro scene is half hidden behind a payout modal. Out of scope → backlog.
- ✅ 6. Greeting below 10: "I like you, captain. But I don't know you well enough yet… Keep visiting. Bring supplies." Trust bar "Trust: 0 / 100 (Next: Field Test at 10)". Very clear.
- ✅ 7. Conversation +1/+2/+3 → 6. Supplies (5 medicine): +3 → 9, 5 medicine removed (12 → 7 cargo), no credits.
  - Clarity: the choice "I brought supplies for your research." doesn't say it takes 5 units (worth ₡1,400–4,200 depending on market) for +3 trust. Afterwards the option just vanishes, with no hint of the 7-day cooldown.
- ✅ 8. Second conversation run: Trust stays at 9 (no farming).
- Abandon job confirm says "apply any penalties" without naming them. No credit penalty visible.
- 08-26 → 09-01: medicine 391 (Barnard's) → 846 (AC, "Medical Emergency… Final day" event). +₡28,130 for 35 units.
- ✅ 9. 09-07 supplies again → 12 (WARM, "(Ready!)"). "You mentioned needing a field test?" offer: ₡10,000 + full engine restoration. Accepted → 17 (+5). Bar now "Next: Rare Materials at 30".
- ✅ 10 (part). HUD Active Jobs: "QUEST Tanaka: Field Test 0/3 jumps Ongoing".

## 2026-12-05 (before 11-17) — HUD 2167-09-07 → 12-08 — Phase C/D
- Field Test loop: Barnard's → Struve (1/3 ✅) → BD+68 946 (2/3 ✅) → Struve ("Return to Tanaka at Barnard's Star" ✅) → Barnard's. Trade: electronics Barnard's 240 → Struve 392.
- ✅ 11. 09-23 claim: "Glad the data worked out…" → reward text, then the reward lands when the next choice is clicked ("What's next?"). **+₡10,000** (no Cole cut), **engine 86% → 100%**, trust **17 → 35** (+18).
  - Minor clarity: after the claim the HUD keeps "QUEST Tanaka: Field Test — Return to Tanaka at Barnard's Star" until Stage 2 is accepted. It's deliberate (it means "hear what she needs next", per the comment in `getTanakaMissionDisplay`), but the title "Field Test" is stale and "Return to…" reads oddly while you're docked there.
  - The greeting after the claim repeats "The field test data looks excellent… I have another task for you."
- Helper slip (mine, not a game bug): my script opened Tanaka's dialogue while the fuel narrative was still up. Fixed the helper to refuse.
- Known backlog: dockworker rumour "medicine prices are through the roof at Barnard's Star" while docking at Barnard's (the docked-station half of the rumour entry).
- ✅ 12. "What do you need?" → explains ≥15 LY, 5 samples, scanner on dock, reward ₡30,000 + advanced sensors. Accept → trust 40 (+5). HUD "Rare Materials 0/5 samples".
- 09-23 → 09-29: Barnard's "Medical Emergency" (846): Sol 341 → Barnard's 846, +₡25k on the event's final day.
- Distress call ignored (−1 karma) once; responded once (+₡1,500, +1 karma, +10 civilians, +2 days, −15% fuel).
- Paid Cole ₡5,000 (09-23) and ₡30,000 (11-13). Debt ₡61,170 → ₡63,006 after interest.
- ✅ 13. Samples: 70 Ophiuchi **miss** (toast fired under the arrival; seen on re-dock as "Already scanned"), Altair **hit 1/5**, Sigma Draconis **hit 2/5** (a station visited *before* Stage 2 still scans ✅), Groombridge 1618 **hit 3/5**, L 145-141 **hit 4/5**, CD-40 9712 **hit 5/5**. L 143-23 (14.6 LY) and BD+68 946 (14.8 LY) correctly gave no scan. HUD → "Return to Tanaka at Barnard's Star".
  - Clarity: the scanner result is a 3 s toast that often fires under a Job Complete modal or a dock narrative. The HUD count makes up for it.
- ✅ 14 (part). Re-dock at 70 Ophiuchi after the miss: "Scanner: Already scanned this station." No re-roll. ⚠️ The "always hits after two misses" guarantee was **not observable**: only one miss all run.

## 2026-12-05:11-17 — HUD 2167-12-08 → 2168-04-11 — Phases D–G
- Trade log: ore CD-40 → AC (+₡63/u); medicine Sol → Barnard's (spike had ended, +₡18/u); electronics Barnard's → 70 Oph (+₡176/u); mining strikes with tritium: Sol → Ross 248 (+₡423/u), AC → Ross 128 (+₡424/u), Sol → L 789-6 (+₡429/u), Struve → Barnard's (+₡527/u); Sol medical emergency AC → Sol (+₡547/u). The Advanced Sensor Array's neighbour events (System Info → Wormhole Connections) drove most of this. Strong, readable loop.
- Missed Cole's day-186 check-in (my lapse): attention 0 → 10/100 "Low". Paid ₡10k on 12-23.
- ✅ 15. 12-29, 5/5 samples, "Took some searching…" → "What comes next?" → **+₡30,000**, trust **40 → 58**, **Advanced Sensor Array** in Ship Status.
- ✅ 16. Hull 94 / engine 98, so no hint needed. Stage 3 states hull ≥70 and engine ≥80. Accept: trust 58 → 63.
- ✅ 17. "Give me a moment to run the diagnostics, then we talk." Talking again straight away: "The diagnostics came back clean." No test-flight mention. Claim: **+₡20,000**, trust **65 → 85** (+20). ("Thank you, Tanaka." gave +2 first.)
- ✅ 18. Four choices. "Tell me more about Yumi first." → backstory → "I'll get it there." / "I need some time to think about it." Accept → trust 90, **FAMILY**.
- ✅ 19. HUD "Personal Request — Deliver to Epsilon Eridani". Route via Sol → L 726-8 → EE.
- ✅ 20 (part). Vasquez "I have a message from Yuki Tanaka." → reads it, "Nod and take your leave."; HUD → "Return to Tanaka at Barnard's Star" ✅. ⚠️ Did not see a "Message delivered." toast. My toast capture was reset one step too late to tell whether it fired. Unverified.
- ✅ 21. "Vasquez understood…" → "Glad I could help." Trust 90 → **100** (+10, capped at 100; the plan's "+20" would overshoot). Tier Family.
- ✅ 22. Only credits unmet. Greeting: "You'll need at least 150,000 credits… Keep trading." HUD: "Personal Request — Earn ₡150,000". Stage name is stale again (it's Stage 5 work), same as the Field Test note. Vasquez's "ready when I am" line not checked (wasn't at EE while blocked).
- ✅ 23. Paid Cole in full on 2168-01-15: Pay All ₡54,897. Total paid over the run: ₡10k + ₡5k + ₡5k + ₡30k + ₡10k + ₡54,897 = **₡114,897** against ₡100,000 borrowed (plus 5% withholding on sales/jobs). "Zero. You owe nothing." narrative → "I'm free." Finance then shows interest "0% (−5%, Cole's goodwill)" and emergency credit up to ₡3,016.
  - Minor: "0% every 30 days (−5%, Cole's goodwill)" reads oddly with no debt.
- ✅ 24. 2168-04-05: ₡154,916, hull 88, engine 96. On arrival at Barnard's: ₡153,116 / 85 / 95.
- ✅ 25. "Tell me about the final preparations." lists zero debt, ₡150k "for fuel and supplies", hull 80, engine 90, full trust. "I'm ready. Let's do this." → "Together." → **Range Extender** in Ship Status ("One-way jump to Delta Pavonis… Single use. There is no coming back.").
  - ❗ After "Together." the HUD's Active Jobs/QUEST block vanished completely. No hint that the Pavonis Run is next. A player who closes the dialogue has no on-screen pointer to "talk to Tanaka again".
- 26 (part). No credits deducted at Stage 5 completion (₡153,116 before and after). Check again at the run.
- Side job failure: Diplomatic Pouches to EE expired in transit (my routing). The Job Failed modal shows on docking, with "The contact won't be working with you again." No credit penalty seen; the pouches were removed. Clear enough.
- Restricted goods: I carried medicine into Struve (restricted there) and sold it with no customs check on arrival. Market lists it as RESTRICTED but still buys it. (Likely by design: risk only at customs.)

## 2026-12-05:11-17 — HUD 2168-04-11 — Phase H/I
- ✅ 27. "I'm ready for the Pavonis Run." → "Let's fly." → POINT OF NO RETURN (portrait, YES / NOT YET). Screenshot ss_8982b6k83.
- ✅ 28. NOT YET → back at Barnard's station, no overlay, state intact. Greeting → run → "Let's fly." reopens the screen.
- Saved the pre-run state to `uatrun__trampFreighterSave` (the old one is kept under `uatbackup__`).
- ✅ 29. YES → 6 texts ("The Range Extender hums…" → "You made it.") → ARRIVE AT DELTA PAVONIS.
- ✅ 30. Epilogue: arrival, Tanaka's thanks (the Trusted+ variant), the neutral network line, and the neutral karma line ("Neither saint nor villain…"); karma was about +5. No debt variant exists, and since zero debt is required there's nothing to vary.
- ✅ 31. Voyage Statistics: 2168-04-11 ✅, 21 systems ✅ (my count is 21 including Delta Pavonis), ₡664,101 earned, 35 jobs, 1 Trusted+ ✅ (Tanaka; Cole Warm, Vasquez Neutral), 969 units, 65 jumps. I didn't tally the last four exactly; they're plausible.
- ✅ 26. No credits deducted at any point: ₡153,116 before Stage 5, after "Together.", and at the colony. ₡150k is only a threshold. That contradicts "for fuel and supplies"; the existing backlog entry is updated.
- ✅ 32. Credits fade in. Space pauses (button → "Play", no scroll) and resumes. Escape skips to the colony. ⚠️ The red ⚙ covers the right half of the Skip button (existing backlog entry, updated).
- ✅ 33. Delta Pavonis Colony, Yumi Tanaka (Colony Director, WARM). The fourth-wall greetings rotate across visits ("You're still here? The credits rolled…", "Do you just... live in menus?", Doug's card tricks), ending on "You again… The game is over." with only Goodbye. Return to Title works.
- ✅ 34. Reload → Continue Game: orbit at Delta Pavonis, normal HUD. Dock → the same colony. System Info: 0 wormholes, "Off the wormhole network", Security "Dangerous". Safe, nothing else possible. Matches the existing backlog entry (updated).
- ✅ 35. Restored all 11 `uatbackup__*` keys from the title screen and verified them byte for byte; then deleted the backups. Reload: Continue Game present; save is day 0, ₡5,000 (the user's save was a fresh game).
