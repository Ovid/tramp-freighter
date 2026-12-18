# fix-architecture session log

## 2026-12-18 — 2026-12-18-tramp-freighter-architecture-report.md, branch ovid/architecture, from 234249fd

Batch: F-23, S:F-1, F-14, F-6, F-18 (the user asked for all open flaws). Safety net committed in 7cbf579d before any fix. The coverage run found 126 of 127 `reason: t(...)` sites executed; npc.js:403 (`noTips`) can't be reached with the shipped data.

### F-23 A crash in an overlay panel takes down the whole game UI

- **Options:** 1. `ErrorBoundary` gets an optional `onClose`, so the fallback shows the error with a Close button; closable boundaries go around PanelContainer, SystemPanel and DevAdminPanel, and Reload-only ones around NarrativeEventPanel and InstructionsModal. 2. Plain Reload-only boundaries around the same five. The user ran /paad:rethink, then chose 1 with three corrections the rethink found: key each boundary, mount the instructions boundary only while open, and call `onClose()` with no arguments.
- **Claims that failed:** "each overlay sits in its own conditional, so its boundary resets on close" was false for three of the five. InstructionsModal is always mounted with `isOpen` (`src/App.jsx:650`). `activePanel` switches straight from one panel to another while StationMenu stays up (`src/App.jsx:344-347`, `StationMenu.jsx:110-146`). `viewingSystemId` changes when the player clicks another star (`src/App.jsx:373-375`). The narrative claim was understated: Reload doesn't get out either, because the pending event is saved. A `onClick={onClose}` would have passed the click event as `handleCloseSystemPanel`'s `keepSelection` (`src/App.jsx:384`).
- **Surprises during the fix:** I gave InstructionsModal a Close, which the approved plan didn't include, and reverted it to Reload-only. With Reload only, mounting it only while open buys nothing, because the player can't close a crashed modal. The safety-net test I wrote (the error text must be visible) ruled out reusing `EncounterErrorBoundary`'s generic toast. That constraint came from the test I wrote, not from the flaw. Amending the fix commit to record its SHA changed the SHA, so the status commit is separate, as in earlier sessions.
- **Outcome:** fixed in 9b87582a, status recorded in 166142b5. Narrative crash loop logged in `docs/backlog.md`. HUD, RumorAlert, StationMenu, PavonisRun and Epilogue still fall through to the root.
