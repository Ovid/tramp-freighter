# Out-of-Scope Findings Backlog

> **These items were flagged by `/agentic-review` as out of scope for the branch
> on which they were found.** They may be stale, may already have been fixed by other
> means, may no longer apply after refactors, or may simply have been judged not worth
> addressing. Verify each entry against the current code before acting on it. Entries
> are removed only when explicitly addressed — no automatic cleanup.

---

## `88bbb1ce` — Dev Admin control button rules also style the CustomSelect trigger
- **File (at first sighting):** `src/features/dev-admin/DevAdminPanel.module.css:80`
- **Symbol:** `<file-scope>`
- **Bug class:** Spec Compliance
- **Description:** `.dev-admin-control button` (lines 80-98) matches the CustomSelect trigger button rendered inside dev-admin-control divs. `.dev-admin .custom-select-trigger` overrides background, border, font-size and color, but the trigger still gets padding 4px 12px, border-radius, cursor and transition, and the `:hover:not(:disabled)` rule (0,3,1) turns it red on hover. Same behaviour on main.
- **Suggested fix:** Scope the rule to Dev Admin's own buttons (a class on those buttons), so the module no longer styles CustomSelect markup, per ADR 0011.
- **Confidence:** Medium
- **Found by:** Spec Compliance (`claude-opus-5-5`)
- **First seen:** 2026-12-04 on branch `ovid/css-fixes` at `7a7cbf9`
- **Last seen:** 2026-12-04 on branch `ovid/css-fixes` at `7a7cbf9`
- **Severity:** Suggestion
