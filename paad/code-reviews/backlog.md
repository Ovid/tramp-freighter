# Out-of-Scope Findings Backlog

> **These items were flagged by `/agentic-review` as out of scope for the branch
> on which they were found.** They may be stale, may already have been fixed by other
> means, may no longer apply after refactors, or may simply have been judged not worth
> addressing. Verify each entry against the current code before acting on it. Entries
> are removed only when explicitly addressed — no automatic cleanup.

---

## `826123fb` — PirateEncounterPanel hard-codes combat outcome numbers instead of reading COMBAT_CONFIG
- **File (at first sighting):** `src/features/danger/PirateEncounterPanel.jsx:211`
- **Symbol:** `PirateEncounterPanel`
- **Bug class:** Contract
- **Description:** Fight/Flee outcome text (lines ~211-216, ~242-245) shows literal -10%, +5 outlaw rep, -30%, 500 credits, -15% fuel, -5% engine, -20% and does not import COMBAT_CONFIG. Values match COMBAT_CONFIG.RETURN_FIRE/EVASIVE today but will drift on the next balance change; CombatPanel was converted to read COMBAT_CONFIG for this reason. Counter-proposal "10%" literal (~line 277) has the same pattern.
- **Suggested fix:** Interpolate COMBAT_CONFIG.RETURN_FIRE.{SUCCESS_HULL_DAMAGE,SUCCESS_OUTLAW_REP,FAILURE_HULL_DAMAGE,FAILURE_CREDITS_LOSS}, COMBAT_CONFIG.EVASIVE.{SUCCESS_FUEL_COST,SUCCESS_ENGINE_COST,FAILURE_HULL_DAMAGE}, and the NEGOTIATION_CONFIG counter-proposal percent.
- **Confidence:** Medium
- **Found by:** Contract & Integration, Spec Compliance (`claude-opus-5-5`)
- **First seen:** 2026-12-02 on branch `ovid/duplicates` at `99f86ab`
- **Last seen:** 2026-12-02 on branch `ovid/duplicates` at `99f86ab`
- **Severity:** Suggestion

## `7fb87163` — CombatPanel shows base hull damage but resolution applies hull damage modifiers
- **File (at first sighting):** `src/features/danger/CombatPanel.jsx:256`
- **Symbol:** `CombatPanel`
- **Bug class:** Spec Compliance
- **Description:** Outcome text shows base COMBAT_CONFIG hull damage (EVASIVE.FAILURE_HULL_DAMAGE, RETURN_FIRE.SUCCESS/FAILURE_HULL_DAMAGE, DISTRESS_CALL.FAILURE_HULL_DAMAGE), but combat.js passes every hull cost through applyHullDamageModifiers (reinforced_hull -25%, leaky_seals +10%). A reinforced ship told -20% takes 15%.
- **Suggested fix:** Have getCombatOdds (or a sibling getter) return modifier-adjusted hull damage per option and display that, or label the shown figures as base damage.
- **Confidence:** Medium
- **Found by:** Spec Compliance (`claude-opus-5-5`)
- **First seen:** 2026-12-02 on branch `ovid/duplicates` at `99f86ab`
- **Last seen:** 2026-12-02 on branch `ovid/duplicates` at `99f86ab`
- **Severity:** Suggestion
