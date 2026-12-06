# UAT Retirement — 2026-12-06

Branch: `ovid/timeouts` · Mode: **Accelerated** (admin: credits, teleport, repairs only; every use logged below)

## Admin actions log

| When | Action | Amount |
|------|--------|--------|
| 2167-06-23 | Teleport Barnard's → Sol (and Sol between each tour jump, ~8×) | — |
| 2167-07-03 | Credits set ₡500 → ₡50,000 (fuel at ₡50/unit) | +₡49,500 |
| 2167-07-24 | Repair All Systems (hull 36% after failed Return Fire + failed Flee); also refilled fuel | — |
| 2167-08-05 | Teleport Procyon → Epsilon Eridani (Vasquez hint), → Barnard's (then real Dock for `tanaka_intro`) | — |
| 2167-09 | Teleports to non-sample launch points: Struve 2398, BD+68 946, L 143-23, Sol. **L 143-23 is itself ≥15 LY** (15.8), so sample 4/5 came from a real Dock after a teleport, not a jump. The plan listed it as an ordinary stop; plan fixed. | — |
| 2167-10-01 | Repair All Systems before Stage 4 travel | — |
| 2167-10-16 | Teleport Epsilon Eridani → Sol (return leg), Barnard's → Epsilon Eridani → Barnard's (Vasquez blocked-line check) | — |
| 2167-10-19 | Credits ₡79,761 → ₡130,000, then Pay All | +₡50,239 |
| 2167-10-19 | Credits ₡20,727 → ₡160,000 (Stage 5 gate) | +₡139,273 |
| — | Tried admin Hull 60 / Engine 70 to see Tanaka's hull/engine hints: blocked by the permission check (not a repair). Hints not exercised. | — |

## Entries

### 2026-12-06:10-11-47 · (title screen)
- Dev server restarted. Title screen renders; version shown as v6.0.3115 (approx; low-res screenshot).
- Backed up 11 localStorage keys to `uatbackup__*` (verified equal).

### 2026-12-06:10-17-44 · HUD 2167-06-20 → 2167-08-05
- ✅ **1. New game:** naming screen → Captain's Briefing over the star map at Sol. ₡5,000, debt ₡100,000, 20/50 cargo, 2167-06-20.
- ✅ **2. First dock:** "Time to get to work." dismisses; station menu has People (Marcus Cole), Job Board, Finance, Trade, Refuel, Repairs, Info Broker, Upgrades, Cargo Manifest, Ship Status.
- ✅ **3. Early Barnard's:** first dock fires `dock_barnards_first` (Wei Chen) instead, since both are priority 20 and one dock narrative fires per dock. The **second** dock fires `dock_barnards_pre_tanaka`; "How many ports are we talking?" → "More than you've got… Visit more systems." Tanaka not in People. Note: the hint never says *how many* (10). A player on the first dock gets no Tanaka hint at all.
- ✅ **4. 10 systems:** Sol, Barnard's, Alpha Cen, Epsilon Eridani, Sirius, L 726-8, Ross 154, Ross 248, L 789-6, Procyon (`visitedSystems` confirms).
  - Encounters: pirate on **6 of 8** real-jump arrivals (Barnard's [Safe], Sirius, L 726-8, Ross 154, Ross 248, Procyon). All WEAK.
    - Barnard's: Surrender → -20% cargo. Admin flags then said `piratesNegotiated: 1` (surrender counted as negotiated?).
    - Sirius: Negotiate → Counter-Proposal (60%) success → -10% cargo.
    - L 726-8: Flee success → -5% engine, -15 fuel.
    - Ross 154: Fight → Return Fire (55%) FAILED → hull -30%, all cargo lost, -₡5,000 (all disclosed beforehand).
    - Ross 248 (no cargo → credit demand): Flee FAILED → hull -20%, still engaged → Evasive success. (My script teleported behind the open encounter here; my error, not a game bug.)
    - Procyon: Surrender → paid ₡1,543 (range shown ₡1,500–₡2,500).
  - Narratives: Alpha Cen "routes beyond the network" rumour; Sirius engineer rumour (Tanaka's daughter at Barnard's); L 789-6 Cole "Grace period's over" — arrived after debt had already gone ₡100,000 → ₡103,000.

### 2026-12-06:10-30-54 · HUD 2167-08-05 → 2167-10-19 (day 121)
- ✅ **4 (optional). Vasquez hint:** "Know anyone interesting at Barnard's?" → points to Tanaka at Barnard's.
- ✅ **5. Meet Tanaka:** `tanaka_intro` fires on a real Dock; Yuki Tanaka appears in People.
- ✅ **6. Rep hint:** trust bar "Trust: 0 / 100 (Next: Field Test at 10)" plus "Keep visiting. Bring supplies." Clear. Tone nit: "I like you, captain" at rep 0, right after meeting.
- ✅ **7. Rep:** conversation +1/+2/+3 (=6). Supply: 5 electronics leave the hold, no payment, +3, and the option disappears until 7 days pass (2nd run on day+10 gave 9 → 12). Goods and rep apply only on "Glad to help." The choice text doesn't say which goods or how many it takes, or that nothing is paid. Thanks line named the wrong goods ("Medical-grade sealant" for electronics), already in the backlog.
- ✅ **8. Rep farming:** second conversation run → no rep (9 → 9).
- ✅ **9–11. Stage 1:** offer at rep 12, accept +5 (17). HUD "0/3 jumps" → 1/3 → 2/3 → "Return to Tanaka". Claim: +₡10,000, engine 92 → 100%, rep 17 → 35 (+18). Rewards land on the follow-up choice, not on the line that says "transfers your payment".
- ✅ **12–15. Stage 2:** accept +5 (40). Reward (₡30,000 + sensors) is only stated *after* accepting. Samples: 70 Oph ✓, Altair ✓, Sigma Draconis ✗, Groombridge 1618 ✓, L 143-23 ✓ (see admin log), L 145-141 ✗, CD-40 9712 ✓. "Already scanned this station." on re-dock after a hit (Altair) and after a miss (Sigma ×2): no re-roll. ⚠ Pity rule (after 2 misses) not exercised: never two misses in a row. Claim: +₡30,000, Advanced Sensor Array in Ship Status, rep 40 → 58.
- ✅ **16–17. Stage 3:** offer restates hull 70/engine 80; accept +5 (63). Immediate re-talk: "The diagnostics came back clean", no test flight mentioned. Claim: +₡20,000, rep 65 → 87. ⚠ Hull/engine hints not exercised (see admin log).
- ✅ **18–21. Stage 4:** four choices; "Tell me more about Yumi first." → backstory → accept/defer. Accept: trust 92, **FAMILY already**. HUD "Deliver to Epsilon Eridani". Vasquez "I have a message…" → reads it; HUD → "Return to Tanaka". No "Message delivered." toast (backlog: "Plain dialogue choices drop their success message"). Return: "Vasquez understood…" → "She would want to hear from you." → trust 100.
  - Story nits: Tanaka says Vasquez and Yumi "served together", but Yumi is a colony biologist. And why route a letter for Yumi through Vasquez when we're flying to Delta Pavonis ourselves? Vasquez also *reads* the private letter.
- ✅ **22. Hints:** debt hint ("still in Cole's pocket"), then credits hint ("at least 150,000"). HUD job steps: "Pay off Cole's debt" → "Earn ₡150,000" → "Return to Tanaka". The HUD keeps the "Personal Request" title after that stage is done. Vasquez's "Tanaka says she's ready when I am." shows while blocked, and gives 150,000 on request; hull/engine stay vague.
- ✅ **23. Pay off Cole:** Pay All ₡109,273 (₡100,000 + 9.3% interest over 121 days). "Debt free" narrative on the star map, then Cole: "Good. You're learning."
- ✅ **24–25. Stage 5:** "Tell me about the final preparations." lists zero debt, 150,000, hull 80, engine 90, trust. "I'm ready" → "Together." → `range_extender` installed, stage 5. HUD "Tanaka: Pavonis Run".
- Encounters after the tour (auto-resolved): customs ×4 (cooperate, +5 authorities each), pirates ×2 (credit demand ₡1,701, ₡1,750), distress ×1 (respond: +₡1,500, karma +1, -15 fuel, +2 days). Cheap-fuel mechanic deal ₡405: fills to 30 only, and the choice doesn't say so.
- Pre-run state: ₡160,000, debt 0, day 121, 19 systems, karma 6, jumps 44, creditsEarned 60,000 (quest rewards only), cargoHauled 0. Saved to `uatrun__trampFreighterSave`.

### 2026-12-06:10-34-13 · HUD 2167-10-19 (Pavonis Run and ending)
- ✅ **26. Economic sanity:** credits ₡160,000 before the run and after; nothing deducted. The ₡150,000 "for fuel and supplies" is a threshold only (already in the backlog: "The ₡15,000 for 'fuel and supplies' is never spent").
- ✅ **27. Point of No Return** appears after "I'm ready for the Pavonis Run." → "Let's fly."
- ✅ **28. NOT YET:** back to Barnard's station, stage 5 intact, HUD "Tanaka: Pavonis Run"; run restarts normally.
- ✅ **29. Jump sequence:** 6 texts with Continue, last "You made it." → "Arrive at Delta Pavonis".
- ✅ **30. Epilogue:** reflects karma ("Neither saint nor villain", karma 6) and few NPC bonds. Story nit: never closes the Yumi/letter thread from Stage 4.
- ✅ **31. Voyage Statistics:** 2167-10-19 · 20 systems · ₡60,000 earned · 0 jobs · 1 Trusted+ · 0 cargo hauled · 45 jumps. All match my notes (₡60,000 = the three stage rewards; the ₡1,500 distress payment isn't counted). The 19.9 LY run took **0 days** (backlog: "The Pavonis Run takes no time").
- ✅ **32. End credits:** Space pauses (animation paused, button → "Play") and resumes; roll is 174.6 s; Escape skips. Dev-only: the red admin gear covers half of "Skip".
- ✅ **33. Post-credits:** "Delta Pavonis Colony", Yumi Tanaka (Colony Director). Choices rotate per visit; fourth-wall jokes land. Yuki's absence is covered by a deliberate joke ("She's on your ship, genius…").
- ✅ **34. Reload after victory:** Continue → orbit at Delta Pavonis (star map, Dock, System Info). System Info: 0 wormholes, "Off the wormhole network", Security **Dangerous**. Dock → colony with Yumi and Return to Title. Harmless dead end; already in the backlog ("Continuing after victory opens in orbit…"), updated.
- Distance: HUD 20.0 LY vs dialogue/jump text 19.89 (already in the backlog).
- ✅ **35. Restore:** reloaded to the title, copied 11 `uatbackup__*` keys back, verified, deleted backups.

## Summary
- Real time ≈ 23 min (10:11 → 10:34). HUD days elapsed: 121 (2167-06-20 → 2167-10-19).
- Admin use: Credits ×3 (+₡239,012 total), Repair All ×2, Teleport (many; listed above). No NPC rep, quest-stage or epilogue admin.
- Not exercised: Stage 2 pity rule (never two misses in a row); Tanaka's engine/hull hints (conditions never failed naturally; admin degrade not allowed).
