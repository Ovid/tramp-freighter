# Agentic Code Review: ovid/cultural-regions

* **Date:** 2026-12-22 11:00:16
* **Model:** claude-opus-5-6
* **PAAD version:** 2.1.0
* **Branch:** ovid/cultural-regions -> main
* **Commit:** a936b57a1ab6efe5ef58a0210e34beb097db379d
* **Files changed:** 91 | **Lines changed:** +2095 / -29
* **Diff size category:** Large

## Executive Summary

The regions code works as designed: price factor, event ceiling, dock events, dialogue and balance bands all checked out, and `npm run balance` now passes (the previous review's Important finding). The one Important finding is about what the game tells the player. The system panel and four NPCs state regional prices as facts, and at six inner stations they are wrong, worst at Alpha Centauri, one jump from the start. The other eight findings are suggestions: French wording, one event choice, and stale docs. Confidence is high in the measurements. Whether the panel wording is a defect or intended flavour is Ovid's call.

## Critical Issues

None found.

## Important Issues

### [I1] The panel and four NPCs state regional prices that are wrong at several inner stations
- **File:** `src/features/navigation/SystemPanel.jsx:351-356`. The text is at:
  - Panel: `src/i18n/locales/en/navigation.js:40`, `src/i18n/locales/fr/navigation.js:41`
  - Kowalski: `en/dialogue-station.js:252`, `fr/dialogue-station.js:253`
  - Liu: `en/dialogue-station.js:338`, `fr/dialogue-station.js:342`
  - Okonkwo: `en/dialogue-cole.js:170`, `fr/dialogue-cole.js:186`
  - Whisper: `en/dialogue-traders.js:327`, `fr/dialogue-traders.js:335`
- **Bug:** The panel says "Cheap here: X. Sells high: Y." from `REGION_TRADE` alone. The ±15% region factor is multiplied onto the tech gradient, which is much stronger near Sol. The verifier ran the real `calculatePrice`, averaged over days 0-29 with no events or saturation, and compared each station with the mean of the 47 reachable ones:

  | Station | Told cheap | Told dear | Verdict |
  |---|---|---|---|
  | Alpha Centauri (1) | grain, 1.17x the mean | electronics, 0.52x; only 1 station is cheaper | both wrong |
  | Wolf 359 (5) | electronics, 0.57x | medicine, 0.88x | dear is wrong |
  | Lalande 21185 (6) | electronics, 0.60x | medicine, 0.90x | dear is wrong |
  | Sirius (7) | electronics, 0.61x | medicine, 0.92x | dear is wrong |
  | Ross 154 (11) | grain, 0.98x | electronics, 0.90x | dear is wrong |
  | L 726-8 (9) | ore, 1.10x | tritium, 1.28x | cheap is wrong |
  | Ross 128 (15) | grain, 0.93x | electronics, 0.99x | dear is average |
  | Epsilon Eridani (13) | ore, 1.01x | tritium, 1.23x | cheap is average |
  | Lacaille 9352 (14) | ore, 1.00x | tritium, 1.23x | cheap is average |

  The claims hold at the other 38 stations, including all of the Sol Sphere and the Outer Reach.
- **Impact:** This line is the feature's main output. A player who brings electronics to Alpha Centauri from anywhere except Sol sells into the second-cheapest market on the network. The advice does work on the direct Sol to Alpha Centauri trade, because Sol is the one station with cheaper electronics (worst-case margin +92), and for Centauri grain sold at Sol (+18).
- **Does the spec settle it?** No. The spec defines the factor as "on top of today's price" (`:111-112`), and its own sample line for Centauri is "Grain is cheap; electronics fetch a premium" (`:167-168`). But its "Why" says each region has "one good it sells cheap and one it pays well for" (`:16-17`), and the plan lists "the told character drifting from real prices" as a review risk. Neither notices that the sample line is false at Alpha Centauri. The tests only check that the goods' names appear.
- **Suggested fix:** Ovid's choice:
  - (a) Make the text relative, e.g. "Regional trade: {cheap} discounted, {dear} at a premium", and soften the four NPCs' lines in both languages. No balance impact.
  - (b) Show each half only where the station's price bears it out.
  - (c) Change the goods, factors or membership. This moves the balance bands.

  With (b) or (c), add a test that compares the claim with `calculatePrice`.
- **Confidence:** High
- **Found by:** Logic & Correctness, Spec Compliance (`claude-opus-5-6`)

## Suggestions

- [S1] `docs/superpowers/specs/2026-12-21-cultural-regions-design.md:59-60`, `:140-149`, `:152-158`: three passages were overtaken by decisions on this branch. The anti-goal rules out undoing the balance bands, which were then refitted with approval. The spec says the margin test "caps" margins, but it pins all 24 exactly. It also says to expect the trader band to fail, and cites a backlog entry that no longer exists. Fix: add "As built" notes linking the 2026-12-22 balance-log entry and ADR 0020. (High; Spec Compliance; `claude-opus-5-6`)
- [S2] `paad/adrs/0020-starting-routes-cap-guaranteed-profit.md:12-13`: "29 jump-and-good pairs become guaranteed profits" counts 8 on wormhole islands cut off from Sol. Only 21 are reachable (`r === 1` at both ends). Fix: "21 reachable jump-and-good pairs (29 counting stars cut off from Sol)". (High; Spec Compliance; `claude-opus-5-6`)
- [S3] `src/i18n/locales/en/narrative.js:91`, `src/i18n/locales/fr/narrative.js:92` (`narrative.dock_region_eridani_federation.choice.cross`): the event fires on docking, so "Cross the line and dock anyway" offers a decision already made. Both choices leave the player docked. Fix: "Cross the line and get on with business." / « Franchir le piquet et passer aux affaires. » (Medium; Spec Compliance; `claude-opus-5-6`)
- [S4] `docs/new-images.md:877`: the brief says "No person is shown" for all four dock scenes, but the Outer Reach entry (`:924-928`) asks for a silhouetted figure. Fix: "No person is shown, except the Outer Reach silhouette." (Medium; Spec Compliance; `claude-opus-5-6`)
- [S5] `docs/region-images.md:203-213`: all nine checklist rows are still "☐", though the images have landed and `docs/new-images.md` marks Tier 9 done. Fix: delete the file, which repeats the Tier 9 prompts, or tick the rows. (Medium; Spec Compliance; `claude-opus-5-6`)
- [S6] `src/i18n/locales/fr/regions.js:5` (`region.sol_sphere.character`), `fr/dialogue-cole.js:138` (`dialogue.cole_sol.region_talk`), `fr/dialogue-tanaka.js:220` (`dialogue.tanaka_barnards.region_talk`), `fr/dialogue-traders.js:101` (`dialogue.rodriguez_procyon.region_talk`): the core is « noyau » here but « systèmes centraux » elsewhere (`fr/npcs.js:39`, `:119`, `fr/danger.js:84`). The glossary test rejects « systèmes du noyau » but misses bare « noyau ». Fix: use « systèmes centraux » in all four and widen the test's pattern. (Medium; Language (fr); `claude-opus-5-6`)
- [S7] `src/i18n/locales/fr/narrative.js:88`, `:92` (`narrative.dock_region_eridani_federation.1`, `.choice.cross`): the picket "line" is copied as « la ligne ». French says « piquet », as the opposite choice (`:90`) already does. Fix: « Respecte le piquet, capitaine. » and « Franchir le piquet… », with S3's ending. (Medium; Language (fr); `claude-opus-5-6`)
- [S8] `src/i18n/locales/fr/navigation.js:41` (`navigation.systemPanel.region`): « Se vend cher : » is singular, but the good is plural in three of five regions (Céréales, Médicaments, Pièces détachées). Fix: « Prix bas ici : {cheap}. Prix élevé : {dear}. », or fold it into I1's rewording. (Medium; Language (fr); `claude-opus-5-6`)

## Review Metadata

- **Agents dispatched:** each lens ran as two instances (A: economy, trading, region data, conditions, narrative events, balance harness and docs; B: SystemPanel, NPC dialogue, i18n catalogs, images, CLAUDE.md and art docs). They read the diff and brief from shared files rather than from pasted prompts.
  - Logic & Correctness: findings (1: A clean, B 1)
  - Error Handling & Edge Cases: findings (0: A clean, B clean)
  - Contract & Integration: findings (0: A clean, B clean)
  - Concurrency & State: findings (0: A clean, B clean)
  - Security: bailed: no-boundary (A and B)
  - Spec Compliance: findings (10: A 5, B 5)
  - Language (fr): findings (4)
- **Scope:** changed files (91; images checked for existence only) plus adjacent files traced one level: `src/game/game-information-broker.js`, `src/game/state/managers/{trading,initialization,event-engine}.js`, `src/game/state/save-repairs.js`, `src/game/game-events.js` (callers of the price and condition code); `src/game/data/{star-data,npc-data,wormhole-data}.js`, `src/game/constants/danger.js` (data the regions rely on); `src/features/narrative/`, `src/features/dialogue/` (draw the new events and topics); `tests/balance/{planning,sweep,harness,report}.js`, `tests/balance/bots/mixed.js` (callers of the changed bot and sweep code); `docs/plans/2026-12-15-i18n-design.md`, `DEVELOPMENT.md`
- **Raw findings:** 15 (before verification)
- **Verified findings:** 9 (after verification)
- **Filtered out:** 6. Three were rejected:
  - a LOW-priority endgame rumor can lose a dock to a region event (specified priority; it fires on a later dock)
  - CLAUDE.md no longer says "Functional components with hooks only" (a deliberate trim, and the code shows the rule)
  - « J'ai un truc à déplacer » in the Outer Reach event (the current translation is also correct)

  Three were merged, one into I1 and two into S1. Details are in `paad/logs/agentic-review.md`.
- **Out-of-scope findings:** 0 (Critical: 0, Important: 0, Suggestion: 0)
- **Out-of-scope additions:** 0
- **Backlog:** 0 new entries added, 0 re-confirmed (see `paad/code-reviews/backlog.md`)
- **Steering files consulted:** CLAUDE.md, DEVELOPMENT.md, paad/config/paad.md, paad/config/agentic-review.md
- **Intent sources consulted:** docs/superpowers/specs/2026-12-21-cultural-regions-design.md, docs/superpowers/plans/2026-12-21-cultural-regions.md, docs/superpowers/specs/2026-12-21-economy-balance-design.md, paad/adrs/0020-starting-routes-cap-guaranteed-profit.md, docs/balance-log.md, recent commit messages, branch name
- **Verifier warnings:** none
