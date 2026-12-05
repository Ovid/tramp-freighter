# Agentic Code Review: ovid/moderate-not-moderate

* **Date:** 2026-12-05 15:03:40
* **Model:** claude-opus-5-5
* **PAAD version:** 2.1.0
* **Branch:** ovid/moderate-not-moderate -> main
* **Commit:** 4c49715c4c6e0b48ec6e20962423c6e9de37dd31
* **Files changed:** 40 | **Lines changed:** +1996 / -364
* **Diff size category:** Large

## Executive Summary

The pirate threat-tier work is sound: tier derivation, `pirateCargoValue`, the hull cause, the `THREAT_STRENGTH` odds and the UI changes all match the design doc, and the specialists' targeted test runs plus `npm run typecheck` passed. No Critical or Important issues. Two Suggestions: `finishOdds` lost the fail-safe default the old `strengthModifier || 0` had (latent NaN on an unknown tier), and a `docs/backlog.md` entry still describes the removed `FAILURE_STRENGTH_INCREASE` mechanism. Confidence is medium-high.

## Critical Issues

None found.

## Important Issues

None found.

## Suggestions

- **[S1]** `src/game/state/managers/combat.js:495-496` — `finishOdds` does `STRENGTH[tier]` with no fallback; a truthy tier outside the four makes every combat chance NaN, so every roll silently fails (`rng < NaN`). Latent (no producer emits one; encounters aren't saved), but the replaced `strengthModifier || 0` failed safe and sibling `escalateEncounter` falls back. Fix: `STRENGTH[tier] ?? STRENGTH[THREAT_ESCALATION_DEFAULT]`, or narrow `PirateEncounter.threatLevel` to `keyof typeof THREAT_STRENGTH`, which also covers `counterProposalFailureText`'s "−NaN%". (Error Handling, Contract & Integration — `claude-opus-5-5`; Medium)
- **[S2]** `docs/backlog.md:472-480` ("Intel-offer failure promises a threat increase that never happens") — still says `escalateEncounter` "always applies `COUNTER_PROPOSAL.FAILURE_STRENGTH_INCREASE` (10%)"; this branch deleted that constant and `strengthModifier`. Reword: a failed counter-proposal raises the crew one tier (−10% odds via `THREAT_STRENGTH`, none against Dangerous). Promoted to in-scope: the branch's change made the entry wrong, and design §3 asks for threat-tier docs to be updated. (Spec Compliance, Contract & Integration — `claude-opus-5-5`; Medium)

## Out of Scope

> **Handoff instructions for any agent processing this report:** The findings below are
> pre-existing bugs that this branch did not cause or worsen. Do **not** assume they
> should be fixed on this branch, and do **not** assume they should be skipped.
> Instead, present them to the user **batched by tier**: one ask for all out-of-scope
> Critical findings, one ask for all Important, one for Suggestions. For each tier, the
> user decides which (if any) to address. When you fix an out-of-scope finding, remove
> its entry from the backlog that holds it by ID — `paad/code-reviews/backlog.md`, or
> `paad/security/backlog.md` when this is the security report.

### Out-of-Scope Critical
None found.

### Out-of-Scope Important
None found.

### Out-of-Scope Suggestions
- **[OOSS1]** `src/features/danger/NegotiationPanel.jsx:155` (helpers L443-462) — "Est. market value" uses a local `calculateCargoValue` (BASE_PRICES) rather than `pirateCargoValue`, so the shown value can contradict the crew's tier. Fix: display `pirateCargoValue(cargo, missions?.active ?? [])` and delete the local helpers. Already in `docs/backlog.md` as "Negotiation panel values cargo its own way". — backlog id: `8608906f` (new) (Contract & Integration — `claude-opus-5-5`; Medium)

## Review Metadata

- **Agents dispatched:** 12 (6 lenses × 2 partitions: A = `src/game/**` + tests, B = `src/features/**` + tests)
  - Logic & Correctness: A findings (0), B findings (0)
  - Error Handling & Edge Cases: A findings (2), B findings (0)
  - Contract & Integration: A findings (2), B findings (2)
  - Concurrency & State: A bailed: concurrency-state no-surface; B findings (0)
  - Security: A bailed: security no-boundary; B bailed: security no-boundary
  - Spec Compliance: A findings (1), B findings (0)
- **Scope:** 40 changed files plus adjacent (traced by caller/callee grep): `src/game/state/game-coordinator.js`, `src/game/state/capabilities.js`, `src/hooks/useEncounterOrchestration.js`, `src/hooks/useEncounterProbabilities.js`, `src/features/dev-admin/DevAdminPanel.jsx`, `src/features/portraits/portrait-url.js`, `src/game/state/managers/negotiation.js`, `src/game/utils/string-utils.js`, `src/game/utils/cargo-space.js` — callers/callees of changed symbols (`calculatePirateEncounterChance`, `escalateEncounter`, `THREAT_ESCALATION_DEFAULT`, `capitalizeFirst`/`toPercent`, `cargoValue`)
- **Raw findings:** 7 (before verification)
- **Verified findings:** 3 (after verification)
- **Filtered out:** 4 — 2 merged duplicates (finishOdds NaN ×2 → 1; stale backlog entry ×2 → 1); 2 rejected (`threatCause: 'hull'` surviving `escalateEncounter`, reported by Contract B and Error Handling A — intended per design doc lines 85-86: "Escalation copies the encounter, so the cause stays with an escalated crew")
- **Out-of-scope findings:** 1 (Critical: 0, Important: 0, Suggestion: 1)
- **Out-of-scope additions:** 0
- **Backlog:** 1 new entry added, 0 re-confirmed (see `paad/code-reviews/backlog.md`)
- **Steering files consulted:** CLAUDE.md, DEVELOPMENT.md, paad/config/paad.md
- **Intent sources consulted:** docs/plans/2026-12-05-pirate-threat-tiers-design.md, docs/plans/2026-12-05-pirate-threat-tiers.md, paad/adrs/0012-pirate-crew-strength-from-hold-and-hull.md, recent commit messages, branch name
- **Verifier warnings:** none
