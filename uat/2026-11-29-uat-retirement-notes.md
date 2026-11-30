# UAT Retirement — 2026-11-29 (Honest mode, no admin)

Backup: user's "Second Wind" save (day 32) copied to `uatbackup2__*`. Older stale `uatbackup__*` keys ("UAT Hopper") left untouched.

## 2026-11-29:23-55 → 2026-11-30:00-50 · HUD 2167-06-20 → 2167-08-16 (Phase A)

- A1 ✅ New Game → overwrite confirm → "Honest Wages" → ORBIT at Sol. ₡500, debt ₡10,000, 2167-06-20, 20/50 cargo.
  ❌ DISPLAY: the Captain's Briefing (shared `Modal`) puts the × centered on its own row under the title. Every other panel
  (station, trade, mission board, jump warning, encounter, outcome, finance) has it in the top-right on the title row.
- A2 ✅ Dock at Sol → "Sol Station. The heart of human civilization…" → "Time to get to work." Menu: Mission Board, Finance,
  Trade, Refuel, Repairs, Info Broker, Upgrades, Cargo Manifest, Ship Status. People: Marcus Cole (COLD).
- A3 ⚠️ NOT TESTED. My route reached 10 systems before Barnard's, so `dock_barnards_pre_tanaka` can't fire any more.
- A4 ✅ 10 systems on 2167-08-16 (day 57): Sol, L 726-8, Tau Ceti, Epsilon Eridani, Alpha Centauri, L 143-23, L 145-141,
  CD-40 9712, Ross 154, Wolf 1061.

Income (net of Cole's 5% cut): missions ₡262, 2×₡418, ₡116, ₡437, ~₡134, ~₡419, ₡131 (+₡500 tip), ₡518, ₡152, ~₡520,
₡538, ₡262, ₡698 plus two Wolf 1061 jobs. Every mission: cash_after > cash_before ✅, client-provided cargo ✅.
Trades: medicine Sol→L 726-8 +₡120; Tau Ceti→Epsilon Eridani (health-crisis rumor) +₡1,552 net on 19; tritium Alpha Cen→L 143-23 (98 spike) +₡1,323;
medicine L 145-141→CD-40 9712 (86 spike) +₡1,450. Spikes held this time.
Payments to Cole: ₡1,000 (day 23), ₡3,000 (day 32). Debt ₡6,270 on day 57.

Encounters:
- Ancient distress beacon narrative (Epsilon Eridani arrival): "Log the coordinates" ✅ flavor only.
- Pirates at L 143-23 (MODERATE): Fled ✅ −15% fuel, −5% engine.
- Pirates at Ross 154: Negotiate → Medicine Claim (40%) → FAILURE, −20% cargo.
- Pirates at Wolf 1061: Fled ✅.

Findings:
- F-A (economic/consistency): the pirates' 20% tribute takes **mission cargo** too (prohibited tech 7→6 and 9→8, pouches 11→9).
  Those jobs still paid **in full**. That's player-friendly, but the client never notices missing goods. Either tribute should spare
  client cargo, or a short delivery should cost something.
- F-B (narrative): the Epsilon Eridani rumor said "grain prices are pretty good at L 674-15". L 674-15 isn't on the wormhole network,
  so the tip can't be used.
- F-C (narrative, minor): docking at CD-40 9712, the dockworker says "medicine prices are through the roof at CD-40 9712". That's the station you're at.
- F3 (still present): Cole's day-30 message "the lien on your trades just got heavier", but Finance still shows 5% withholding.
- Mission rewards now show ▼ after repeat runs on the same lane (reward decay). It's visible, but nothing explains it.
- Passenger tip ₡500 on a ₡138 fare again (a known generous tip).

## 2026-11-30:00-55 · HUD 2167-09-01 (Barnard's, Phase A5/B)

- A5 ✅ First Barnard's dock with 11 systems → `tanaka_intro` ("Tanaka drive. Mark III…"). Yuki Tanaka (Engineer, NEUTRAL) appears in People.
  The Mission Complete modal stacks on top of the narrative (known, cosmetic).
- B6 ✅ Greeting: "I don't know you well enough yet… Bring supplies." Header "Trust: 0 / 100 (Next: Field Test at 10)".
- B7 ✅ Conversation +1/+2/+3 → 6. "I brought supplies for your research." → trust 9 (+3), **5 electronics** removed, ₡0 paid ✅.
  Clarity: I carried 5 medicine **and** 10 electronics. It took electronics without saying which goods it would take.
- B8 ✅ A second run of the conversation chain: trust 9 → 9 (no farming). "Sounds ambitious." gives nothing either.

### Display fixes (UAT request: "panel close buttons being wrong", mobile and desktop)
1. ❌→✅ **Shared Modal × on its own row.** The Captain's Briefing, Achievements, and every other `<Modal>` showed the × centered
   under the title. Now it's pinned top-right with the same `--close-button-*` variables as `.close-btn`, the title is centered,
   and the header reserves room so "Achievements & Stats" doesn't run under the ×. (css/modals.css)
2. ❌→✅ **Dialogue panel not full-screen on mobile.** dialogue.css's 900px rule (90vw / max 500px) overrode the consolidated
   mobile override, so the station panel and **its ×** showed beside Tanaka's dialogue (two × buttons). (css/panel/dialogue.css)
3. ❌→✅ **Station menu bleeds through every sub-panel on desktop.** `--bg-panel` was 95% opaque. The station heading, People, menu,
   and **the station's ×** showed as a ghost layer behind Trade, the dialogue, and others. Now opaque. The mobile rules use the variable
   instead of hard-coded black. (css/variables.css, css/hud.css)
Tests: tests/unit/modal-close-position.test.js, dialogue-panel-mobile-width.test.js, panel-background-opaque.test.js.
Full suite green (565 files / 5,128 tests). Verified on desktop and at about 570px.

- Minor: Achievements shows "Pirates Fought: 2", but I fled twice and never fought. The label may count encounters.

## 2026-11-30:01-00 → 01-35 · HUD 2167-09-01 → 2167-10-17 (Phase C, money)

- C9 ✅ Second supply run (5 medicine, day 85) → trust 12, WARM, header "(Ready!)". "You mentioned needing a field test?" → offer states
  ₡1,000 and a full engine restoration → accept → trust 17 (+5). Engine 89%.
- C10 ✅ HUD "QUEST Tanaka: Field Test 0/3 jumps", counting 1/3, 2/3, 3/3 (Barnard's → Sol → L 789-6 → Ross 780).
  ❌→✅ F12 (repeat from the last run): at 3/3 it said "Ongoing" and kept counting (**4/3 jumps**), with no return prompt. **Fixed**:
  once a stage's objectives are met (and until the next stage is accepted), the HUD says "Return to Tanaka at Barnard's Star".
  Stage 4's hand-written copy of that line is folded into the same check. Test: tests/unit/tanaka-mission-display.test.js.
  Verified in the browser after reload.
- G23 ✅ (early) Pay All at Sol on 2167-10-10 (day 112): ₡3,563 → Outstanding ₡0, withholding 0%, interest 0%, and the "Zero. You owe nothing…"
  narrative → "I'm free." **Total repaid to Cole: ₡10,563** (₡1,000 + ₡3,000 + ₡3,000 + ₡3,563). Later mission claims show no Cole's cut ✅.
- Newsfeed narrative repeating 4 jumps in a row: **my script's fault**. My helper clicked narrative text instead of a choice, then clicked Dock
  behind the panel, so the event never resolved and its cooldown never started. A real mouse click on Dock is blocked while a narrative is open ✅.
- ⚠️ TO VERIFY: a Distress Call on arrival at Tau Ceti disappeared when my script clicked the HUD Dock button. If a real click can do that,
  encounters can be skipped by docking.
- Ross 780 tritium went 41 → 98 three days after I left. I didn't chase it.

## 2026-11-30:01-35 → 02-50 · HUD 2167-10-17 → 2168-03-14 (Phases C11–F19)

- C11 ✅ "Glad the data worked out…" → ₡2,613 → **₡3,613 (+₡1,000)**, engine 99% → **100%**, trust 17 → **35** (+18). The money lands on the
  next choice (known). The greeting repeats "field test data looks excellent" before the Stage 2 offer (known).
- D12 ✅ "What do you need?" → accept → trust 38 → 43 (+5). HUD "Tanaka: Rare Materials 0/5 samples".
  Wording: "The materials appear randomly in station markets", but it's a scan on docking, not something in the market.
- D13 ✅ Samples:
  | # | Station (LY) | Result |
  |---|---|---|
  | 1 | Sigma Draconis (18.9) | collected |
  | – | Sigma Draconis redock | "Scanner: Already scanned this station." ✅ |
  | – | 70 Ophiuchi (16.6) | "No exotic matter here. Odds improve at the next distant station." |
  | – | Altair (16.8) | miss (2nd in a row) |
  | 2 | BD+20 2465 (16.0) | collected: the scan after two misses succeeded ✅ |
  | 3 | L 145-141 (15.1) | collected |
  | 4 | CD-40 9712 (19.4) | collected |
  | 5 | Groombridge 1618 (15.9) | collected (2168-02-28) |
- D14 ✅ Redock at 70 Ophiuchi after a miss → "Already scanned this station.", no re-roll (exoticFailedStations [73]). Third scan after two misses → success.
- D15 ✅ "Took some searching…" → **+₡3,000** (₡16,095 → ₡19,095, a choice late), trust 49 → 67, Advanced Sensor Array in Ship Status ✅.
- E16 ✅ (hints not testable: hull 78%, engine 89%) "I'm ready for the prototype installation." states hull 70 / engine 80 → accept (+5 → 75).
  Leftover wording: the offer still ends "I will install it myself. **Then we test.**"
- E17 ✅ "Give me a moment to run the diagnostics, then we talk." Reopening → "The diagnostics came back clean." with the claim offered at once ✅.
  Claim → **+₡2,000** (₡21,095), trust 77 → **97 (FAMILY)**. As in the last run, Family arrives after Stage 3, so later rep gates are automatic.
- F18 ✅ "About that personal request…" → 4 choices; "Tell me more about Yumi first." → backstory → "I'll get it there." / "I need some time…".
- F19 ✅ HUD "Tanaka: Personal Request · Deliver to Epsilon Eridani". Trust 100/100 (Family).
- Supply runs: four in total (days 73, 85, 151, 171, 267), +3 each, goods removed, nothing paid ✅.

Money: ₡21,095 on day 267 (2168-03-14), with debt paid off on day 112. Missions (prohibited tech and unmarked crates at ₡700–1,092) were most of the income.
Losses: tritium 70 Oph→Barnard's (55 → 45 on arrival), about −₡400. The Dmitri Nguyen passenger failed because I detoured (my mistake).
The "Mission Failed" notice is clear, and it stays up until dismissed with its ×.

### More display fixes (mobile and desktop)
4. ❌→✅ **Panel titles run into the ×.** "SHIP STATUS — HONEST WAGES" was 12px from the × on desktop; on mobile the × sat on the wrapped
   title. Trade and Repair had each patched this with their own `padding-right: 30px` (mobile only). Now one shared rule,
   `.close-btn + h2 { padding-inline: … }`, sized to the ×, plus a 44px version on mobile for the touch-target ×. The per-panel patches
   are removed. Verified on mobile: Trade, Repairs, Info Broker, Finance, Upgrades, and Ship Status titles all clear the ×.
5. ❌→✅ **Upgrades panel off-screen on mobile.** `#upgrades-panel { width: 800px }` outranked the class-only `.panel-base` mobile rule:
   800px panel in a 570px viewport, title cut off, **× unreachable**. Cargo Manifest (700px) had the same bug. Both IDs are now named in
   the `.panel-base` mobile rule → 570px.
Tests: tests/unit/panel-title-close-clearance.test.js, panel-base-mobile-width.test.js. Two existing tests had regexes tied to the
`.panel-base {` selector shape; I loosened them to allow a selector list. Full suite green (5,137).
- Scanner toasts appear over the station panel's title and next to its ×. They're brief and dismissible, so I left them.

## 2026-11-30:02-50 → 03-40 · HUD 2168-03-14 → 2168-04-05 (Phases F20–I)

- F20 ✅ Vasquez: "I have a message from Yuki Tanaka." → he reads it → HUD "Return to Tanaka at Barnard's Star". No "Message delivered." toast (known, minor).
- F21 ✅ "Vasquez understood…" → "She would want to hear from you." → stage 4 claimed (trust already 100, FAMILY).
- G22 ✅ Hints in priority order: engine 83% → "Your drive's running rough… Get it tuned up" (no number). Engine fixed, hull 66% → "Your hull's
  taken a beating…" (no number). The debt and credits hints couldn't be seen honestly (debt paid on day 112, ₡20k+). Vasquez's
  "ready when I am" line wasn't checked (it would need another trip).
  Tanaka's free repair (Family, 25% hull, once per visit) took hull 66 → 91 for ₡0 ✅.
  ❌→✅ The free-repair line said "Will repair: **25.0%**", the only one-decimal percentage in the game. It's now rounded in the calculation
  ("25%"), per CLAUDE.md. Test: repair-panel-free-repair.integration.test.jsx (the existing expectation was updated first).
- G23 ✅ (earlier, day 112). G24 ✅ ₡20,968, debt 0, hull 91, engine 100.
- G25 ✅ "Tell me about the final preparations." lists zero debt, 15,000 credits, hull 80, engine 90, full trust → "I'm ready." → "Together." →
  **Range Extender** in Ship Status ✅ (last run's fix holds).
- G26 ⚠️ No credits deducted at any point (₡20,968 before and after the run). The 15,000 "for fuel and supplies" is only a threshold (known).
- H27 ✅ "I'm ready for the Pavonis Run." → "Let's fly." → POINT OF NO RETURN.
- H28 ✅ NOT YET → back at the station with stage, upgrades, and credits intact; "Let's fly." reopens the run (last run's fix holds).
- H29 ✅ YES → 6 steps ("You made it.") → "ARRIVE AT DELTA PAVONIS" → EPILOGUE, with no encounter hijack (last run's fix holds).
- H30 ✅ 4 sections: "Some will remember your name" (1 Trusted+ NPC), "Neither saint nor villain" (karma neutral). Debt isn't mentioned (it must be 0).
- H31 ✅ Final date 2168-04-05, systems 28, credits earned ₡61,555 (gross, not profit, as noted last run), missions 61, Trusted+ NPCs 1, cargo 604, jumps 68.
  Cross-checked against the save: visitedSystems 28, missions.completed 61 (+1 failed), Tanaka the only NPC ≥ Trusted.
- H32 ✅ Space toggles Pause ↔ Play, Escape skips. The Skip button sits under the Dev Admin gear (dev only, known).
- H33 ❌→✅ **Stale Tanaka dialogue at the post-credits station.** After Skip, "Delta Pavonis Colony" opened with **Yuki Tanaka's
  Bore Station 7 dialogue** on top, offering "I'm ready for the Pavonis Run." again. Cause: `handleStartPavonisRun` (App.jsx) changed the
  view but kept `activePanel`/`activePanelNpcId`, so the dialogue that launched the run came back at the next STATION view.
  `handleReturnToTitle` had the same hole (a post-credits panel survived Return to Title → New Game → Dock). **Fixed** in both places.
  Tests: app-endgame-flow.integration.test.jsx (2 new). Re-verified in the browser by restoring the pre-run save and replaying: clean colony ✅.
  Yumi Tanaka's rounds: "The story's over. What exactly are you expecting?" → "Do you just... live in menus?" → Return to Title ✅.
  Mobile: Yumi's dialogue is full-width ✅.
- H34 ⚠️ Reload → Continue → ORBIT at Delta Pavonis. System Info: 0 wormholes, "Off the wormhole network". Dock → colony (Yumi + Return to Title).
  Not stuck, but nothing says the voyage is over (known from last run).
- I35 ✅ The user's save ("Second Wind", day 32, ₡2,150) was restored from `uatbackup2__*` after a reload to the title, verified, and the
  backup and test keys were deleted. The older `uatbackup__*` keys ("UAT Hopper", ₡100,434) were there before this run and are untouched.

## Fixes applied (TDD RED → GREEN → REFACTOR). `npm run all` green: 568 files / 5,139 tests, lint, typecheck, knip, dup
1. Shared Modal ×: pinned top-right, title centered, header reserves room (css/modals.css).
2. Dialogue panel full-width on mobile (css/panel/dialogue.css).
3. `--bg-panel` opaque: no station menu or ghost × behind sub-panels (css/variables.css, css/hud.css).
4. Panel titles keep clear of the ×: shared `.close-btn + h2` rule with a 44px mobile version; Trade and Repair's own patches removed (variables.css, trade.css, repair.css).
5. Upgrades and Cargo Manifest full-width on mobile (variables.css).
6. HUD quest line says "Return to Tanaka at Barnard's Star" once a stage's objectives are met, instead of "4/3 jumps" (game-coordinator.js).
7. Stale panel cleared when the Pavonis Run starts and on Return to Title (App.jsx).
8. Free-repair percentage rounded (RepairPanel.jsx).
Out-of-scope items went to docs/backlog.md (encounter panels at 90vw on mobile, pirate tribute taking mission cargo, rumors about unreachable or current stations, Cole's day-30 text).

## Honest-mode accounting
- **Dev Admin: never used.** No save edits for resources. The only save writes were the backup, the pre-run copy, and restoring that copy once
  to re-verify fix 7 (replaying an ending already reached honestly).
- Real time: about 3h45m (2026-11-29 23:51 → 2026-11-30 03:40). HUD time: 2167-06-20 → 2168-04-05 (**289 days**). The last run took 348 days.
