# UAT Retirement Notes: 2026-12-30 (Honest mode)

Branch `ovid/architecture` @ 009cb4b7. Mode: **Honest** (chosen by the user; no Dev Admin use at all).

## 2026-12-30:20-34-00 · HUD 2167-06-20 (day 0)

- Title screen v7.0.5123 renders, no console errors. Backed up all 14 localStorage keys to `uatbackup__*` (verified equal).
- **A1 ✅** New Game → "will overwrite your existing save" → New Game form (mode Normal, captain "Hale", ship "Last Light",
  3D stations on) → orbit at Sol: ₡5,000, debt ₡100,000, 2167-06-20, 20/50 cargo, all bars 100%. Tutorial (1 of 7) skipped.
- **A2 ✅** Dock → "Sol Station. The heart of human civilization…" → "Time to get to work." Menu: People (Marcus Cole, COLD), Job
  Board, Trade, Refuel, Repairs, Info Broker, Upgrades, Finance, Cargo Manifest, Ship Status.
- Sold 20 grain at cost (₡3,400). Bought 45 electronics at ₡70. Jobs: Iris Singh → Alpha Centauri, Soren Osei → Groombridge 1618.

## Day 0 → 15 (Alpha Centauri, Groombridge 1618)

- Alpha Centauri: region event ("Nobody trades hungry out here"). Job Complete now opens **after** the narrative, not over it ✅
  (a finding in the 2026-12-14 run). Iris: advert ₡1,197 → ₡1,317 with on-time bonus, − Cole ₡66 = ₡1,251 ✅.
- The Job Board now states the fee and ban for a missed **or** abandoned job, on every card ✅ (balance note of the last run).
- Groombridge 1618 (Dangerous, warning 45% pirates) → Distress → Respond: +₡1,500, +2 days, −15 fuel. The toast "Your passengers
  are unhappy about the delay." covers the outcome panel's title (known: "Notifications cover the station panel's title").
- Soren ₡3,333 net (38% satisfaction, "Fare reduced"), Unmarked Crates ₡4,977 net.
- ⚠ Balance: electronics Sol ₡70 → Groombridge ₡426 (+509%). ₡5,000 → ₡33,034 by day 15 (known: "The economy is easy for a
  captain who knows the prices").

## 2026-12-30:20-55 · HUD day 15 → 107, Phase A

- Systems, in order: Sol, Alpha Centauri, Groombridge 1618, L 143-23, L 726-8, Lacaille 9352, Barnard's Star, Struve 2398, Sigma
  Draconis, 70 Ophiuchi (10th, day 103), Altair.
- **A3 ✅** Barnard's, day 71 (7 systems). First dock: Chen's "Bay 3" event (known: "The pre-Tanaka hint loses to Barnard's
  first-visit event"). Re-dock (no second fee ✅): "she doesn't talk to green pilots" → "How many ports are we talking?" → "More
  than you've got… Visit more systems." People: Wei Chen only ✅. The number (10) is still never given.
- **A4 ✅** Story rumours on the way: routes "beyond the wormhole network" (L 143-23), "the designer's daughter works out of
  Barnard's Star… Picky about who she works with" (L 726-8).
- Region events: Centauri (meal), Outer Reach (stolen clinic crate), Sol Sphere (customs queue), Eridani (picket line: "wait it
  out" costs no days ✅).
- Abandon dialog states fee, 30-day ban and standing loss, before confirming ✅ (Lacaille ×2: ₡212 + ₡345; Struve: ₡399). All were
  my choice, to chase medical emergencies.
- Encounters: distress ×3 (Respond), customs ×1 (clean, Cooperate +5), pirates ×1 (70 Ophiuchi, MODERATE, Flee 70% ✅). Outcomes
  matched their previews. Distress always shows "General Distress / 2.3 hours" (known).
- Cole: "You still owe me, sir. Interest builds every month…" on day 41: the wrong "heavier lien" text of earlier runs is gone ✅.
- Medical emergencies (medicine 843): Sol 159 → Alpha Centauri (+₡40,440 gross to credits), Barnard's 261 → Sol (+₡40,695).
- MY SCRIPT ERRORS: (1) at Sigma Draconis my Trade check matched "Black Market Goods" and bought nothing (about ₡11,000 lost
  profit). (2) One chain outlasted the tool's 45 s limit; it finished on its own.

## HUD day 107 → 172, Phases A5–D

- **A5 ✅** Day 117, 11 systems: `tanaka_intro` ("Tanaka drive. Mark III, if I'm not mistaken, sir.") → "It's a good drive." → Yuki
  Tanaka in People. It opened first, ahead of Job Complete ✅. "sir" follows the New Game form choice ✅.
- **B6 ✅** "Trust: 0 / 100 (Next: Field Test at 10)" and "I go through electronics faster than I can requisition them. Medicine
  too. 5 units of either lasts me 7 days." The hint now names goods, amount and wait ✅ (part of the backlog entry "Tanaka hints
  don't say what they need" is fixed). Still not said: that nothing is paid.
- **B7 ✅** +1/+2/+3 → 6. 5 medicine (₡1,310): goods leave on "Glad to help.", ₡0 paid, trust 9. Thanks lines differ by good.
- **B8 ✅** Second run of the chain: 6 at every step.
- **C9 ✅** Day 127, trust 12 "(Ready!)", engine 87% → offer states ₡10,000 + engine restoration → accept, trust 17.
- **C10 ✅** 0/3 → 1/3 → 2/3 → "Return to Tanaka at Barnard's Star". Greeting at 2/3: "1 more jump needed".
- **C11 ✅** Day 139: "Glad the data worked out…" → ₡89,192 → ₡99,192, engine 97 → 100%, trust 17 → 32 → 35. The payment now lands
  on the line that announces it (it used to lag one click) ✅, and the greeting changes after the claim ✅.
- **D12 ✅** Trust 40, HUD "0/5 samples". The reward (₡30,000 + sensors) is still named only after accepting (known).
- **D13 so far** 70 Ophiuchi [1/5], Altair [2/5], Sigma Draconis [3/5]: three hits in a row, no misses.
- **D14 (part)** "Scanner: Already scanned this station." on re-dock after a hit (Altair) and on a later visit (70 Ophiuchi) ✅.
- **Mission slot (section 4) ✅** At the cap, each card says "You have the maximum number of active jobs (Yuki Tanaka's research
  counts as one)."
- Pirates: Sol (DANGEROUS, 49 tritium aboard): Flee 50% failed, hull −20 → Combat → Evasive ✅. The outcome now lists the −20% hull
  from the failed flee as well ✅. Altair (WEAK, wanted credits): Flee 80% ✅. "Hull took -20% damage" wording is known.
- Debris field with a full hold: "Your hold is full — nothing salvaged." ✅
- I keep a small debt (₡1,256) on purpose, to see Tanaka's debt hint and Pay All at Stage 5.

## HUD day 172 → 215, Phases D–F

- **D13 ✅** Groombridge 1618 [4/5], L 143-23 [5/5] (day 199). Five hits, no misses, at 60% each (about 1 run in 13).
- **D14 ⚠️ pity rule not reached** (no miss came up). Covered by `quest-manager.test.js` ("After two misses the scan is certain").
- **D15 ✅** Day 212: +₡30,000 (₡199,272 → ₡229,272) and `advanced_sensors`, on the line that says so; trust 43 → 58 → 61.
- **E16 ✅ (hints not seen in the last run)** I skipped repairs on purpose. Hull 66%, engine 71%: "Your drive's running rough…" (HUD
  "Repair engine to 80%") → engine 81% → "Your hull's taken a beating…" (HUD "Repair hull to 70%") → hull 76% → "I'm ready for the
  prototype installation." → accept, trust 70.
- **E17 ✅** Reopened at once: "The diagnostics came back clean." No test flight. +₡20,000, trust 72 → 92.
- **F18 ✅** Four choices; "Tell me more about Yumi first." → backstory → accept or decline. Trust 99, Family before delivery (known).
  At Family she calls the captain "Hale" ✅.
- **F19 ✅** HUD "Tanaka: Personal Request · Deliver to Epsilon Eridani".
- Mining strikes: Struve tritium 902 (Sigma 308 → +₡43,615), Barnard's 892 (L 143-23 342 → +₡41,496).
- Cole: missed the day-182 check-in on purpose → attention 0 → 10, no message (known). Pay buttons no longer duplicate Pay All ✅
  (the 2026-12-14 finding): with ₡1,256 owed, "Pay ₡1,000" and "Pay All (₡1,256)" only.

## HUD day 215 → 240 (2168-02-15), Phases F20–G26

- **F20 ✅** Epsilon Eridani, day 227: Vasquez reads the message; "Message delivered." toast; HUD "Return to Tanaka at Barnard's
  Star". Talking to them again: "Yuki's letter is safe with me." ✅
- **F21 ✅** Day 240: "Vasquez understood." → trust 100, Family.
- **G22 ✅ (engine, hull, debt)** One hint at a time, HUD in step: "Repair engine to 90%" → "Repair hull to 80%" → "Pay off Cole's
  debt". The credits and reputation hints couldn't come up (₡252,961, trust 100).
- **G23 ✅** Pay All ₡303 → debt ₡0, "I'm free." Total paid to Cole: **₡105,303**.
- **G24 ✅** ₡252,658, debt 0, hull 84%, engine 95%, trust 100.
- **G25 ✅** "I'm ready. Let's do this." → "Together." → `range_extender`; HUD "Tanaka: Pavonis Run · Talk to Tanaka".
- **G26** Credits unchanged by the final stage (known: "The ₡15,000 for 'fuel and supplies' is never spent").
- Distress on the way: +₡1,500, Civilians +6 at the cap, matching the preview.

## HUD day 240 (2168-02-15), Phase H

- **H27 ✅** "I'm ready for the Pavonis Run." → "Let's fly." → POINT OF NO RETURN → "NOT YET" → station, nothing changed → again,
  "YES, I'M READY".
- **H28 ✅** Six texts in order, then "Arrive at Delta Pavonis".
- **H29 ✅** Epilogue, "Neither saint nor villain — just a man who captained a freighter" (follows the New Game form choice).
- **H30 ✅** Voyage Statistics: 14 systems (my 13 + Delta Pavonis), 50 jumps (49 + the last), 1 NPC at Trusted, ₡666,688 earned,
  29 jobs, 1,018 units. Final date 2168-02-15: the run takes no time (known).
- **H31 ✅** Credits: Space pauses and resumes, Escape skips.
- **H32–33 ✅** Colony; four talks with Yumi, whose greeting and choices change each time.
- **H34 ✅** Return to Title → reload → Continue → back at the colony. No console errors.

### Found and fixed

1. **The hidden HUD could be used by keyboard during the ending.** Shift+Tab three times from the Pavonis Run panel landed on the
   HUD's Dock button, live behind the black screen. Behind the epilogue it was live too. Also on `main`. Fixed with
   `EndingScreen.jsx`, which uses the existing `useFocusTrap`. Retested: focus stays inside the confirmation, epilogue, and credits.
2. **The achievement earned by the last jump was hidden.** "Seasoned Captain" (50 jumps) was drawn under the epilogue, because both
   were at `--z-modal`. The toast is now at `--z-notification`. Retested: it shows over the epilogue.

### Summary

- 240 HUD days, 50 jumps, ₡252,658 left, ₡105,303 paid to Cole. **Admin actions: none.**
- Not reached: the sample re-roll after a miss (no miss in five scans), and the credits and reputation hints at the final stage.
