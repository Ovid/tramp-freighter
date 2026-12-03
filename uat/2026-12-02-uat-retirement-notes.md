# UAT Retirement Notes: 2026-12-02 (Honest mode)

Branch `ovid/improved-typing` @ 2b49915c. Mode: **Honest** (no Dev Admin). The user asked to probe likely-buggy areas.
User save backed up to `uatbackup__*` (11 keys, save was at day 32).

## 2026-12-02:22-54-10 · HUD 2167-06-20

- **A1 ✅** New Game → confirm → naming. A whitespace-only name falls back to "Serendipity" (no error, a sensible default).
  ORBIT at Sol: ₡500, debt ₡10,000, cargo 20/50, date 2167-06-20, all bars 100%.
- **A2 ✅** Sol dock → "Sol Station. The heart of human civilization…" → "Time to get to work." Menu: Job Board, Finance, Trade,
  Refuel, Repairs, Info Broker, Upgrades, Cargo Manifest, Ship Status. People: Marcus Cole (COLD).

## 2026-12-02:23-12-18 · HUD 2167-06-20 → 2167-08-31 (day 0 → 72), Phase A

- **A3 ✅ (with a caveat)** First Barnard's dock (day 13, 3 systems) fired `dock_barnards_first` (Chen), not the pre-Tanaka
  event. Both are HIGH priority, so the first-visit one wins and the pre-Tanaka hint waits for the **next** dock. A re-dock
  (no second fee ✅) fired it: "How many ports are we talking?" → "More than you've got… Visit more systems." Tanaka not in
  People (only Wei Chen) ✅. Clarity: the hint never gives the number (10); a player with 3 systems has no target.
- Jobs (all cash_after > cash_before, client cargo at buyPrice 0 ✅): L 726-8 freight ₡262, Sol pouches ₡249, 70 Oph freight
  ₡417, Barnard's pouches ₡249, Alpha Cen pouches ₡416, Ross 154 pouches ₡262 + passenger ₡129, Lacaille 8760 ₡157 + ₡262,
  Ross 154 ₡131, L 726-8 ₡155 (+₡500 wealthy tip), Eps Eri ₡168, Tau Ceti ₡262 + ₡124, Sol ₡141 + ₡249, Barnard's ₡202 + ₡138.
  - ✅ "Later" on Job Complete re-prompts on re-dock and when the Job Board opens.
  - ✅ Two pouch stacks for different jobs: delivering one removed exactly its `missionId` stack.
  - ✅ Two completions at one dock show one after another.
- Trades: medicine Sol→L 726-8 +₡120; ore 70 Oph→Sol +₡145; medicine Sol→Alpha Cen +₡178; ore Ross 154→Sol +₡48;
  electronics Sol→L 726-8 +₡586; tritium Tau Ceti→L 726-8 +₡568.
- Cole: paid ₡100 (day 25), checkpoint day 30 passed with heat 0 ✅ (interest +₡297). Paid ₡1,000 (day 59). Debt ₡9,473 day 72.
- Encounters: customs at Sol ×3 (Cooperate), distress call (Respond, +₡150), pirates at Barnard's (Surrender, −2 medicine;
  passengers' satisfaction unaffected ✅).

### Findings (Phase A)
- ❌ **Customs Cooperate preview hides confiscation and job failure** (Sol, day 51, 7 Black Market Goods for a ₡735 job).
  Preview: "RESTRICTED GOODS: ₡1,000 fine, −10 authority reputation". Outcome: fine **plus** "Restricted goods confiscated"
  **plus** "Job failed … (its cargo is gone)". The outcome badge also said **SUCCESS** in green. Pre-existing → backlog.
  (Screenshot: Encounter Outcome, Customs, SUCCESS with −₡1000.)
- ❌ **Distress-call delay silently cuts a passenger's fare.** Respond (+2 days) with Niko Reyes aboard: satisfaction 50 → 38
  (Dissatisfied ×0.7), fare ₡119 + on-time 10% → paid ₡95 instead of ~₡131. The distress panel lists "+2 days" but never
  mentions the passenger. Pre-existing → backlog.
- ❌ Contraband job cards say only "Discreet delivery. No questions asked."; the Cargo Manifest doesn't flag the goods. The HUD's
  red "Rumors spreading" is the only hint. (Known: backlog "No warning that cargo is restricted at the destination".)
- Minor: Refuel shows "Current 45%" + "Max (56%)" = 101% (ceil of 55.002). Charged ₡112 for 55%. Same at 70 Oph (47 + 54).
- Minor: Abandon confirm says "apply any penalties" without naming them (it was civilians −3).
- Minor: Cole's "Grace period's over. Interest starts accruing…" arrived on **day 46**, after interest was charged on day 30
  (known: backlog "Cole's day-30 message contradicts Finance").
- Minor: Cole's check-in drifts: day 60 → next day 92 (processed on arrival at day 62).
- Code read: `src/main.jsx:111` load-failure button calls `localStorage.clear()`: wipes every key on the origin (other localhost
  apps, UAT backups), not just the save. Backlog.
- Jump Warning: Contested says "Proceed", Dangerous says "Accept Risk & Proceed"; the dialog opens 2–3 s after "Jump to System".
- MY SCRIPT ERRORS: a bare `×` click closed the station twice; a missed narrative click at Ross 154 let the engineer rumor ride
  along to Lacaille 8760 (scripted clicks bypass the overlay). Not game bugs.
- MY ROUTING ERROR: Eps Eri → Alpha Cen is 7 days, so Petra Reyes (Groombridge) could not make it; abandoned.

## 2026-12-02:23-34-55 · HUD 2167-08-31 → 2167-12-28 (day 72 → 191), Phases A–D

- **A4 ✅** 10 systems on day 82 (Altair): Sol, L 726-8, Barnard's, 70 Oph, Alpha Cen, Ross 154, Lacaille 8760, Eps Eri,
  Tau Ceti, Altair. Vasquez's Barnard's hint not offered below 10 (as designed); I didn't return before meeting Tanaka.
- **A5 ✅** Barnard's dock day 92: the newsfeed fired first, then `tanaka_intro` queued behind it ("Tanaka drive. Mark III…").
  Yuki Tanaka (Engineer, NEUTRAL) in People. Minor: a flavor broadcast went ahead of the story beat.
- **B6 ✅ (engine first)** Engine 79% → greeting was the engine hint "Get it tuned up and we'll talk", per the hint priority.
  After repair: "I don't know you well enough yet… Keep visiting. Bring supplies." Header "Trust: 0 / 100 (Next: Field Test at 10)".
- **B7 ✅** +1/+2/+3 → 6. Supply: 5 electronics removed, ₡0 paid, +3 → 9 (shown after "Glad to help."). A mixed hold
  (4 medicine + 1 electronics) correctly gets no supply option.
  ❌ Clarity: with the 7-day cooldown active and 5 electronics in the hold, she still says "Bring supplies" and the option
  is simply missing. Nothing says "come back in N days". (Extends backlog "Tanaka hints don't say what they need".)
- **B8 ✅** Second run of the chain: no rep. Negative repGain ("She might not—", −1) repeats every time, by design
  (`game-dialogue.js:351`). MY SCRIPT clicked it once and dropped trust to 9; "I'm sorry…" (+1) restored 10.
- **C9 ✅** "You mentioned needing a field test?" at 10 trust, engine 100%. "Not right now" keeps the offer.
- **C10 ✅** Accept +5 (15, WARM). HUD "QUEST · Tanaka: Field Test · 0/3 jumps" → 1/3… → "Return to Tanaka at Barnard's Star".
- **C11 ✅** "Glad the data worked out…" → text says payment transferred but nothing lands until the next choice
  ("What's next?"): +₡1,000, engine 100%, trust 15 → 33. The greeting still repeats "The field test data looks excellent" after
  the claim (known backlog "Repeated greetings after a quest beat").
- **D12 ✅** "What do you need?" → accept +5 (38). HUD "0/5 samples". The offer never names the reward; it's given only after
  accepting ("three thousand credits and an advanced sensor upgrade").
- **D13 ✅** Hits: 70 Oph [1/5], Lalande 25372 [2/5]. Misses: Sigma Draconis, Groombridge 1618, G9-38. Toasts as specified.
- **D14 ✅** Re-dock after a hit (70 Oph) and after a miss (Sigma) → "Scanner: Already scanned this station.", no re-roll.
  After two misses (Sigma, Groombridge) the next scan (Lalande 25372) hit, and misses reset to 0.
- Mission slot: the Tanaka quest **does** use one of the 3 slots: the board said "You have the maximum number of active
  jobs" with 2 jobs listed. Not explained anywhere (the HUD lists the quest under Active Jobs, so a careful player can infer it).
- Supply donation took 5 medicine (day 112), +3 → 41.

### Economy / encounters (day 72 → 191)
- Contraband paid well: Altair ₡518, Sigma ₡864, Struve ₡503, G9-38 2×₡518. One expired (my routing: Prohibited Tech to
  BD+68, deadline 135, arrived Struve day 137): Job Failed modal on next dock ✅ "The contact won't be working with you again."
- Tritium Sigma (42) → Struve strike (98): +₡1,737. Tritium G9-38 (46) → LP 731-58: strike ended on arrival, −₡370.
- Cole: ₡1,000 (d78), ₡1,000 (d112), ₡2,000 (d140), ₡1,000 (d179). Every check-in passed at heat 0. Debt ₡5,294 on day 191.
- Pirates: frequent, but most of my route is Contested (20%) or Dangerous (35%), not Safe. I checked with a throwaway
  test through the real engine: over 3,600 jump checks the pirate rate was 5.2% / 19.7% / 34.3% vs 5 / 20 / 35% expected,
  and replaying my arrival (day, system) pairs reproduced most of the pirates I met. No bug.
- Every pirate was MODERATE: `determineThreatLevel` can't reach the cargo tiers with a 50-unit hold, and mission cargo
  counts as ₡0. Added to the backlog ("Pirates are almost always Moderate on the starting ship").
- FIX (user request): the scanner miss toast no longer hints at the odds. It reads just "Scanner: No exotic matter here."
  (`src/App.jsx`, test in `tests/integration/app-notifications.integration.test.jsx`).
- Pirate tribute on mission cargo: 7 → 6 Prohibited Tech still paid in full (known backlog "Delivery missions pay in full after
  partial cargo loss"). Dump Cargo: 15 → 8 freight, also paid in full.
- Flee failed 3 of 3 (70%). I checked the seeded rolls: `resolveCombatChoice` draws two numbers (rng + luck), so Flee drew
  0.967/0.310 and Evasive 0.858. Honest failures, not correlated.
- Failed Flee → "You are still engaged". The Flee preview says only "Failure: Hull damage (−20%)"; it doesn't say the fight
  continues. The final outcome after Dump Cargo omits the −20% hull from the failed flee.
- ❌ (backlog) Job Failed modal stacks on Job Complete (Struve, day 137). One Escape closes only the top one ✅, but backlog
  "Stacked Modals would all close on one Escape" says no flow stacks Modals: out of date.
- Repairs: over-cap buttons (+50% at 66% hull) disabled ✅. Rounding ceil ✅ (life support 51.5% → ₡258).

## 2026-12-02:23-54-47 · HUD 2167-12-28 → 2168-03-31 (day 191 → 285), Phases D–F

- **D13/D14 ✅ (complete)** Hits: 70 Oph, Lalande 25372, L 145-141, CD-40 9712, Altair [5/5]. Misses: Sigma, Groombridge,
  G9-38, Ross 780, L 722-22. The pity rule held twice: after Sigma+Groombridge → Lalande hit; after Ross 780+L 722-22 → Altair hit.
  HUD "Return to Tanaka at Barnard's Star" at 5/5. At 4/5 she says "You have 4 of 5 samples so far" (no early claim ✅).
- **D15 ✅** "Took some searching…" → text says she installs the sensors, but nothing lands until "What comes next?":
  +₡3,000 (5,808 → 8,808), `advanced_sensors` installed, trust 44 → 62 (Trusted). The ₡3,000 is never mentioned in dialogue.
- **E16 ✅** Hull 68% → "Your hull's taken a beating. Get that patched up…" and no prototype option. After repair: "I'm ready
  for the prototype installation." (header "Ready!"). The offer states the 70/80 thresholds; it never names the reward.
  Accept: +5 (67), stage 3. After the Stage 2 claim the greeting still says "You found all 5 samples" (known backlog item).
- **E17 ✅** Reopen straight away: "The diagnostics came back clean." No test flight mentioned. "Your work is impressive" →
  "transfers your payment" (again nothing until the next choice) → "I'll hear you out": +₡2,000, trust 69 → 89.
- **F18 ✅** Four choices. "Tell me more about Yumi first." → backstory with accept/decline. Decline ("I need some time") keeps the
  offer ✅. Accept: +5 → **94, Family already**, before the delivery (the plan expects Family after F21).
- **F19 ✅** HUD "QUEST · Tanaka: Personal Request · Deliver to Epsilon Eridani".
- Supply at trust 41 with **electronics**: she thanks me for "Medical-grade sealant compounds". The line is picked by trust
  tier, not by the goods given (`tanaka-dialogue.js:601`). Pre-existing (same on main) → backlog.
- Restricted goods: selling medicine at L 789-6 (restricted there) works at full price with no warning. Buying electronics at
  Sol (restricted there) also works. Relevant to backlog "Restricted-goods sale price … never used".
- Distress call **Ignore**: −1 karma as previewed ✅, but the outcome badge says FAILURE (the reverse of customs' SUCCESS-after-fine).
- Pirates with an empty hold demand credits: preview "₡150–₡250", took ₡230 ✅. Fight → Return Fire success: −10% hull, +5 outlaws ✅.
- Repairs at full: all buttons disabled ✅ but labelled "+10% (₡0)".
- The dockworker tip "ore … through the roof at L 789-6" was true (14 → 35, +₡1,197).
- Job expired on my routing again (pouches to L 789-6, 6-day deadline, detour): cargo removed in flight, failure modal on dock ✅.
- **A11y:** the NPC dialogue panel (`div.dialogue-panel`) has no `role="dialog"`/`aria-modal`, unlike the other overlays.
- **PROCESS (user feedback):** I left overlays open and clicked underneath them. The worst case: a dock rumor queued at Barnard's
  stayed open through a jump and showed over a pirate outcome at 70 Oph. Not a game bug (a player can't click through it).
  Added a rule to the ovid-uat skill and `notes/uat.md`, and my click helper now refuses any click outside the topmost overlay.

## 2026-12-03:00-14-47 · HUD 2168-03-31 → 2168-06-14 (day 285 → 360), Phases F–I

- **F20 ❌ (partial)** Vasquez: "I have a message from Yuki Tanaka." → their reply plays, HUD → "Return to Tanaka at Barnard's
  Star" ✅, but **"Message delivered." never shows**: plain dialogue choices drop the action message (DialoguePanel.jsx).
  Pre-existing → backlog.
- **F21 ✅** "Vasquez understood…" → "She would want to hear from you." → trust 94 → 100 (capped; Family was reached at F18).
- **G22 ✅** Hint order seen: engine (87%) "Your drive's running rough…" → after engine repair, debt "You're still in Cole's
  pocket…" (hull 84% ≥ 80, no hull hint ✅) → after Pay All, credits "You'll need at least 15,000 credits…". Not seen: rep
  hint (trust was 100) and Vasquez's "ready when I am" line (I didn't revisit Eps Eri during Stage 5).
- **G23 ✅** Pay All (₡2,471) → debt 0, Cole's debt-free narrative, HUD "Earn ₡15,000". Total paid to Cole ₡12,771 against the
  ₡10,000 loan (12 payments). Finance at 0 debt shows "0% (−5%, Cole's goodwill)" (backlog).
- **G24 ✅** ₡15,408, hull 96%, engine 98% on day 360. Earned honestly: Alpha Cen electronics spike (+₡3,100), L 726-8 tritium
  (+₡1,455), Sol electronics (+₡2,400), plus jobs.
- **G25 ✅** "Tell me about the final preparations." lists zero debt, ₡15,000, hull 80, engine 90, trust → "I'm ready." →
  "Together." → stage 5; Range Extender in Ship Status ("Single use. There is no coming back.").
- **G26** No credits deducted at any point (₡15,408 before and after the run). The ₡15,000 is only a threshold; existing
  backlog entry. It feels wrong given "for fuel and supplies".
- **H27 ✅** "I'm ready for the Pavonis Run." → "Let's fly." → POINT OF NO RETURN (screenshot).
- **H28 ✅** NOT YET → back at Barnard's station, quest still stage 5, credits unchanged; starting again works.
- **H29 ✅** YES → 5 Continue screens + "Arrive at Delta Pavonis" ("You made it."). `meta.victory` true, system 115.
- **H30 ✅** Epilogue: arrival, Tanaka (Family), reputation, reflection "Neither saint nor villain" (karma 0). No debt section,
  by design (debt must be 0).
- **H31 ✅** Stats all match the save: 2168-06-14, 27 systems, ₡74,710 earned, 66 jobs, 1 Trusted+ NPC, 1,090 units, 82 jumps.
- **H32 ✅** Credits: Space pauses (held 3 s, button "Play"), Space resumes, Escape skips to the colony. Dev gear covers Skip
  (known, dev only).
- **H33 ✅** "Delta Pavonis Colony", Yumi Tanaka (WARM): fourth-wall greetings change per visit. System Info: "No wormhole
  connections" (security "Dangerous", harmless). Return to Title works.
- **H34 ✅** Reload + Continue: orbit at Delta Pavonis; Dock → colony again; no time passes, no fees, no way out. Sensible.
- **I35 ✅** Restored all 11 `uatbackup__` keys (verified equal, then deleted). Save back at day 32, ship "Second Wind".
- More encounters tested: customs Bribe (failed: −₡2,000 but no inspection, backlog), customs Flee (as previewed, FAILURE
  badge), distress Salvage with a full hold (says parts salvaged, nothing added, backlog), passenger complaint "Apologize"
  (−₡20 exactly ✅), wealthy tip "Decline politely" (no tip, satisfaction 60%).
