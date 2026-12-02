# Out-of-Scope Findings Backlog

> **These items were flagged by `/agentic-review` as out of scope for the branch
> on which they were found.** They may be stale, may already have been fixed by other
> means, may no longer apply after refactors, or may simply have been judged not worth
> addressing. Verify each entry against the current code before acting on it. Entries
> are removed only when explicitly addressed — no automatic cleanup.

---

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
