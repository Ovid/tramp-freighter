# restoreState() API Design

## Problem

Game state restoration from saves bypasses encapsulation. `main.jsx` calls a standalone `loadGame()` function that returns raw, unvalidated state, then assigns it directly: `gameStateManager.state = savedGame`. This skips version migration, structure validation, defaults, and UI event emission.

Meanwhile, `SaveLoadManager.loadGame()` does all of those steps internally but also directly assigns `this.gameStateManager.state = loadedState` — the coordinator doesn't own its own state lifecycle.

## Solution

Add a `restoreState(rawState)` method on `GameStateManager` that owns the full restore pipeline. Both `main.jsx` and `SaveLoadManager.loadGame()` use it as the single canonical path for state restoration.

## restoreState() Pipeline

```
rawState → version check → migrations → structure validation → defaults
         → this.state = validatedState → event engine registration → emit UI events
```

Returns `{ success: true, state }` or `{ success: false, reason: string }`.

## Changes by File

### game-state-manager.js

- Add `restoreState(rawState)` method:
  - Import validation/migration functions from `state-validators.js`
  - Version compatibility check → return failure if incompatible
  - Apply migration chain
  - Validate structure → return failure if invalid
  - Add defaults using `addStateDefaults(state, this.starData)`
  - Assign `this.state = validatedState`
  - Register event engine (narrative events, danger events, quests)
  - Emit all UI state events
- Extract `_registerEventEngine()` private method (shared by `restoreState()` and `initNewGame()`)
- Extract `_emitAllStateEvents(state)` private method (shared by both paths)
- Remove `loadGame()` import from `state-validators.js` functions (already available via SaveLoadManager, but now GSM imports them directly)

### managers/save-load.js

- `loadGame()` simplifies to: load from localStorage → call `this.gameStateManager.restoreState(rawState)` → handle NPC recovery on failure
- Delete `applyMigrations()` (moved to GSM)
- Delete `emitLoadedStateEvents()` (moved to GSM)
- NPC recovery calls `restoreState()` with wiped NPC data

### main.jsx

- Remove import of standalone `loadGame` from `save-load.js`
- Replace the `loadGame()` + bare assignment block with `gameStateManager.loadGame()` (which delegates to SaveLoadManager → restoreState())

### state-validators.js

No changes. All existing functions reused as-is.

### save-load.js (standalone)

No changes. Still provides raw localStorage I/O.

## What Doesn't Change

- All validation/migration logic in `state-validators.js`
- Standalone `save-load.js` raw I/O functions
- Event system, Bridge Pattern, all other managers
- `initNewGame()` still assigns `this.state = completeState` internally (GSM owning its own state is fine)
- External API surface (loadGame/saveGame/etc. still work the same from callers' perspective)

## Testing Strategy

- Unit test `restoreState()` with: valid current-version state, old-version state needing migration, invalid structure, missing fields needing defaults
- Verify SaveLoadManager.loadGame() delegates to restoreState()
- Verify NPC recovery path still works
- Existing test suite must continue passing

## Any stored data loads as a valid game or is refused

Whatever text sits under the save key, `loadGame()` either refuses it and leaves the stored text as it was, or returns a state that passes `checkSave` and that the game can play from. It never throws. This holds for text that is not JSON, for JSON that is not a save, and for a valid save with any one field replaced or removed, labelled with any version the loader accepts.

## A reloaded game plays on exactly as the game that was saved

Save a game at any point and load it into a fresh page: the loaded state equals the saved one, and the same action then has the same result and leaves the same state in both. The exceptions are the open conversation, which a save leaves out; `meta.timestamp`, which says when it was saved; and the purchase record a load gives job cargo, which nothing reads. Loading also checks for a story that is due, so one that was held back can be waiting sooner than it would have been. A news broadcast starts again from its first snippet, because its later ones are not saved; they cost nothing.

## Loading a save twice changes nothing more

Whatever a load repairs or resets, it does at once. Load any accepted save, save it, and load it again: the second load is not refused, reports no repair, and gives the same state. Continue relies on this, because the save has already been loaded once by then, when the page opened.

## A second game in the same page inherits nothing from the first

Play a game to any point, then start a new game or load another save in the same page. The result equals the same new game, or the same save, opened in a fresh page: the state, what is on screen, and what the title screen reports about the load. It stays equal under the same actions, and it can be saved, even if the first captain died. The exceptions are the star map's jump animation, the subscribers, and the waits between two error notices, which belong to the page rather than the game. One more exception: once another tab has written or removed the save, this page stops saving until it is reloaded, so a second game can't be saved either.
