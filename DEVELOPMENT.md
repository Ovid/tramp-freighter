# Development Guide

## Overview

Tramp Freighter Blues is a single-player space trading survival game built with React 18, Three.js, and Vite. Players navigate a 3D starmap of 135 real stars in 99 systems within 20 light-years of Sol, connected by a wormhole network. The gameplay loop is: trade commodities between systems, manage ship resources (fuel, hull, life support), build NPC relationships, and survive encounters with pirates, customs inspectors, and distressed ships.

This document is the entry point for developers working on the codebase. Read it alongside `CLAUDE.md`, which contains the canonical coding standards (constants, rounding, commits, TDD).

## Quick Start

```bash
npm install
npm run dev    # http://localhost:5173/
```

## Where to Start Reading

When orienting yourself in the codebase, follow this trail:

1. **`src/App.jsx`** — view mode state machine and top-level orchestration
2. **`src/context/GameContext.jsx`** — how React reaches into game logic
3. **`src/hooks/useGameEvent.js`** — Bridge Pattern read hooks. Writes call the coordinator's methods on `useGame()` directly.
4. **`src/game/state/game-coordinator.js`** — the singleton facade, mostly delegation
5. **One manager** in `src/game/state/managers/` (e.g. `refuel.js`) to see the pattern in practice. Its `*Capabilities` typedef, at the top of the file, says what it can read and write
6. **`src/game/constants/`** — the game's rules and tuning numbers, one file per domain (`economy`, `ship`, `navigation`, `missions`, `npcs`, `danger`, `narrative`); `game.js` holds ids, start and defaults that belong to no one domain. Rendering, save-format and UI-only settings live in `render-config.js`, `save-format.js` and `src/components/ui-config.js`; sound numbers in `src/sound/recipes.js`; language settings in `src/i18n/i18n-config.js`; event names in `event-names.js`

## Commands

```bash
npm run dev              # Vite dev server (port 5173, HMR)
npm run build            # Production build to dist/
npm run preview          # Preview production build locally

npm test                 # Run all tests once (vitest --run)
npm run test:watch       # Watch mode
npm run test:coverage    # Coverage report (Istanbul, HTML); fails below the floors in vitest.config.js

npm run lint             # ESLint (zero warnings)
npm run lint:fix         # ESLint autofix
npm run format:check     # Prettier check
npm run format:write     # Prettier format
npm run clean            # lint:fix + format:write across the repo
npm run knip             # Find unused exports; a second pass ignores tests, so an export only tests use needs `@internal`
npm run typecheck        # tsc type check over jsconfig.json
npm run dup              # jscpd: fail if duplication in src rises above today's level
npm run all              # clean + typecheck + test + knip + dup (no CSS lints, no build, no coverage floors, no browser suite)
make all                 # everything above plus the CSS lints, the build, the coverage floors and the browser suite: run once the work is finished, and it must pass before the work is done
make audit               # List known advisories for the installed packages. Needs the network, so not in make all; fails while any are open
make deploy              # Check that the commit is on GitHub, run the tests with coverage and the browser suite, build, and copy to DEPLOY_DIR (see Code viewer)
make e2e                 # Browser suite (tests/e2e/): builds the game and plays it in Chromium (npm run test:e2e). In make all; the first run needs `npx playwright install chromium`
npm run balance          # Balance bots play 30 careers each (tests/balance/); fails on a missed band. Slow, so not in make all (also: make balance)

# Run a single test file
npm test -- tests/unit/game-trading.test.js

# Run tests matching a pattern (vitest uses --testNamePattern, not --grep)
npm test -- --testNamePattern "Bridge Pattern"
```

**Gotcha:** The `test` script already includes `--run` (`vitest --run`), so you don't need to pass it again. If you write `npm test --run` without a `--` separator, npm interprets `--run` as one of its own CLI flags (it isn't), and the arg never reaches vitest — so the command behaves the same as `npm test` rather than failing loudly. Just use `npm test`. (To intentionally pass an arg through to vitest, use `npm test -- <args>`.)

## Architecture

### View Mode State Machine

The application has no router. `App.jsx` manages a single state machine over eight view modes (see `VIEW_MODES` in `src/view-modes.js`, which also maps each mode to its page title). The game, not the view, owns docking: `player.docked` (saved, announced as `DOCKED_CHANGED`) says whether the ship is at the station. `App.jsx` never sets `STATION`; it shows `STATION` whenever its own mode is `ORBIT` and the ship is docked.

```
                ┌─────────┐
       ┌───────►│  TITLE  │
       │        └────┬────┘
       │             │ new game
       │             ▼
       │      ┌─────────────┐
       │      │ SHIP_NAMING │
       │      └────┬────────┘
       │           │
       │           ▼          (load game returns to ORBIT, or to an open ENCOUNTER)
       │      ┌──────────┐         ┌───────────┐
       │      │  ORBIT   │ ──────► │ ENCOUNTER │
       │      └────┬─▲───┘ encounter└─────┬─────┘
       │  docked   │ │ undocked resolves  │
       │ (shown as)▼ │ ◄──────────────────┘
       │      ┌──────────┐
       │      │ STATION  │  = ORBIT + player.docked
       │      └────┬─▲───┘
       │ pavonisRunEvent │ cancel (→ ORBIT, still docked)
       │           ▼ │
       │      ┌─────────────┐
       │      │ PAVONIS_RUN │
       │      └────┬────────┘
       │           │ complete (markVictory)
       │           ▼
       │      ┌──────────┐
       │      │ EPILOGUE │
       │      └────┬─────┘
       │           │ post-credits (enterPostCredits docks; → ORBIT)
       │           ▼
       │      ┌──────────────────┐
       │      │ STATION          │
       │      │ (postCredits=true)│
       │      └────┬─────────────┘
       │           │ return to title
       └───────────┘

  ORBIT or ENCOUNTER ──► SHIP_LOST ──► STATION (rescued, once acknowledged)
                         (derived) ──► TITLE   (hard mode: the captain died)
```

Key transitions (all live in `src/App.jsx`):

- `TITLE → SHIP_NAMING` on new game; `TITLE → ORBIT` on load, or `TITLE → ENCOUNTER` when the save has an open encounter. `resumeGame` undocks a save made at the station, so it resumes in orbit; a finished game resumes docked at the colony.
- `ORBIT ↔ STATION` via `game.dock()` / `game.undock()`, which set `player.docked`. Never `setViewMode(STATION)`: a station screen the game has not docked for would offer business every station action refuses. Each station action and its check refuse in orbit with `game.nav.notDocked` (`GameCoordinator`'s docked gate), so a caller other than the station screen can't trade from orbit either. A jump undocks first.
- `ORBIT → ENCOUNTER` happens when the game opens an encounter (`game.startEncounter`, announced as `ENCOUNTER_TRIGGERED`); `useEncounterOrchestration` receives `setViewMode` from `App.jsx` and shows it, after the jump animation if one is running. DangerManager owns the open encounter and its phase in `world.openEncounter`, which is saved. At most one is open, and a jump is refused while it is. Every choice goes through `game.chooseEncounterOption`. `ENCOUNTER → ORBIT` after resolution. Encounters **never** transition directly to PAVONIS_RUN or EPILOGUE.
- `ORBIT` or `ENCOUNTER → SHIP_LOST` is derived, never set: `App.jsx` shows it while `game.getShipLoss()` holds a loss and no jump is running. The game has already applied and saved everything by then (a rescue, or in hard mode the deleted save), so a reload returns to the rescue and can't avoid it. After a rescue, Continue calls `game.acknowledgeShipLoss()` and then docks as usual. A death leads only to `TITLE`. Until the loss is acknowledged, jumping and docking refuse with `game.nav.shipLost`.
- `STATION → PAVONIS_RUN` is triggered by a `pavonisRunEvent` from the game engine. Cancel sets `ORBIT`; the ship is still docked, so `STATION` shows. `PAVONIS_RUN → EPILOGUE` on completion.
- After the credits, `game.enterPostCredits()` docks the ship at the colony and the mode goes back to `ORBIT`, which shows `STATION` with `postCredits=true` state. Then `STATION → TITLE` via return-to-title.
- The dev-admin panel can teleport straight to EPILOGUE for testing.

`PANEL`-style overlays (trade, refuel, repair, upgrades, info broker, cargo, ship status) are rendered on top of `STATION` rather than being separate modes — `activePanel` is a sibling state variable to `viewMode`, not a viewMode value. Narrative event overlays work the same way: they render on top of whatever view mode is active, without changing `viewMode`.

### Bridge Pattern

The single most important pattern in this codebase. It connects the imperative `GameCoordinator` singleton to React's declarative model. Three pieces:

- **`GameContext`** (`src/context/GameContext.jsx`) — exposes `GameCoordinator` via React Context.
- **`useGameEvent(eventName)`** (`src/hooks/useGameEvent.js`) — subscribes to a `GameCoordinator` event, re-renders when an emit brings a value that is not `Object.is`-equal to the last (so emit a changed slice as a new object), auto-unsubscribes on unmount. Returns the event's payload — for state-tracked events, the value extracted via `EVENT_STATE_MAP` in `src/game/state/event-state-map.js`; for direct-data events (such as `SAVES_SUSPENDED`), the payload the manager emitted. Every payload is a read-only view (`EventSystemManager.emit` wraps it), and so is the first value the hook reads before any event: a write at any depth throws. It keeps only the latest payload, so a queue of events can't live behind it: the game keeps narrative events waiting to be seen, and `App.jsx` reads the one on screen with `game.getCurrentNarrative()`. A mapped event reads null before a game is loaded, so only code that renders on the title screen or ship naming (`App.jsx`, `useEncounterOrchestration`) calls it for one.
- **`useInGameEvent(eventName)`** (same file) — `useGameEvent` for a mapped event in a component that renders only once a game exists. It throws if no game is loaded and returns the slice without null. Every panel, HUD and encounter component uses it.
- **Writes** call the coordinator's methods on `useGame()`: `game.buyGood(goodType, qty)`. There is no hook layer for writes: the coordinator method or its manager gates each action (see "Action checks" below), so a wrapper would only pass the call through. `game` is created once in `main.jsx`, so it is stable in dependency arrays.

**Critical rule:** UI code must never call `GameCoordinator.getState()`, and must never copy game state into React `useState`. `getState()` returns a snapshot, not a subscription — values read during render won't update when the underlying state changes, so the UI silently goes stale. Copying game state into `useState` creates a second source of truth that drifts from the coordinator as soon as the coordinator mutates without going through your setter. Lint bans zero-argument `getState()` calls in `src/features/`, `src/components/`, `src/hooks/`, `src/context/`, `src/App.jsx` and `src/main.jsx`, including inside `useEffect` and action handlers; use a specific getter. Lint also bans `useState(game.x())`, `useState(() => game.x())` and `useState(useGameEvent(...))` (or `useInGameEvent`) in the same files. `getState()` and every facade getter that returns a state object (`getPlayer()`, `getShip()`, `getNPCState()`, `getActiveMissions()` and the like) return read-only views: a write through them throws, so change state through a coordinator method. Event payloads, and the values `useGameEvent` returns, are read-only views too. Tests that set up fixtures write `game.state` directly, or write through `game.npcManager.ensureNPCState(id)` or `game.questManager.ensureQuestState(id)`. Use the `ensure` methods because the manager getters store nothing for an NPC the player hasn't met or a quest without a record. For those, they return a read-only default that throws on write.

#### The three-tier read/write pattern

| Tier | Use for | How |
|---|---|---|
| **Reactive read** | Values that must trigger a re-render when they change (credits, cargo, fuel, current system) | `useInGameEvent(EVENT_NAMES.CARGO_CHANGED)` (`useGameEvent` before a game exists or for a direct-data event) |
| **One-shot read** | Values needed *once* per render that don't need to re-render on change, or where the relevant event already triggers the re-render | Specific getter methods: `game.getCurrentSystem()`, `game.getCurrentSystemPrices()`, `game.getShip()`, `game.getAchievementProgress()` |
| **Write / action** | Any state mutation | The coordinator's method on `useGame()`: `game.buyGood(goodType, qty)` |

**Never** call `game.getState()` in UI code — use a specific getter instead. Lint also keeps UI away from what is writable: `requireState()`, `game.state`, the coordinator's `*Manager` fields and any `capabilities`. To check that a game is loaded, call `game.assertGameLoaded()`.

A one-shot getter read during render is only as fresh as the events that re-render the component. When the getter's manager exports the list of events its reads depend on (`PREVIEW_JUMP_EVENTS` beside `previewJump`, `TANAKA_MISSION_DISPLAY_EVENTS` beside `getTanakaMissionDisplay`), subscribe with `useGameEvents(LIST)` from `src/hooks/useGameEvent.js`. A new read in the getter then needs its event added in the same file; `tests/unit/event-lists-cover-reads.test.js` records the state each getter reads and fails on a read no listed event covers, and it requires every exported `*_EVENTS` list to be registered there. It also fails on a UI file that calls a listed getter without naming every event in its list. Some components still list the events by hand, such as `DangerWarningDialog`.

#### Example

```javascript
import { useState } from 'react';
import { useGame } from '@context/GameContext';
import { useInGameEvent } from '@hooks/useGameEvent';
import { EVENT_NAMES } from '@game/event-names.js';

function TradePanel({ onClose }) {
  // Local UI state only — not game state
  const [selectedGood, setSelectedGood] = useState(null);
  const [quantity, setQuantity] = useState(1);

  // Reactive reads — these re-render the panel when state changes
  const cargo = useInGameEvent(EVENT_NAMES.CARGO_CHANGED);
  const credits = useInGameEvent(EVENT_NAMES.CREDITS_CHANGED);
  const currentSystemId = useInGameEvent(EVENT_NAMES.LOCATION_CHANGED);

  // One-shot non-reactive lookup via specific getter — re-runs whenever
  // currentSystemId changes (because that subscription already triggered a re-render)
  const game = useGame();
  const prices = game.getCurrentSystemPrices();

  // Actions call the coordinator, which gates them
  const buy = () => game.buyGood(selectedGood, quantity);

  return /* ... */;
}
```

**Why it works:**

1. `useInGameEvent(EVENT_NAMES.CREDITS_CHANGED)` subscribes to the event through `useGameEvent`.
2. When credits change, `EventSystemManager` fires the event.
3. The hook keeps each event's latest value in a `useSyncExternalStore` store. The event's payload replaces the stored value and triggers a re-render. Before the first event, the value is a top-level copy of state. On subscribe, the hook re-reads state with a shallow comparison, so a change made only below the top level between render and subscribe is not caught until the next event.
4. Unmount cleans up the subscription automatically.
5. The non-reactive lookup (`getCurrentSystemPrices`) does not subscribe — but it re-runs on every render, and renders are driven by the reactive subscriptions above. If you need a value to drive a re-render, subscribe to its event.

#### Action checks

A rule that decides whether an action is allowed belongs in the game, once. An action that follows this has a check beside it that returns `{ valid, reason }`. The action calls its check first and turns a refusal into `{ success: false, reason }`. Panels call the same check to turn a button on or off, rather than re-deriving the rule from the values they display. A second copy in the panel can drift, and a button then stays on for a click the game refuses. When that happens the panel shows the game's reason.

Twenty-four actions follow this today, and `tests/property/check-matches-action.property.test.js` pins each check to its action. It fails if the inputs never reach both an allowed and a refused outcome:

| Check | Action |
|-------|--------|
| `validateBuy` | `buyGood` |
| `validateSell` | `sellGood` |
| `validateMoveToHidden` | `moveToHiddenCargo` |
| `validateMoveToRegular` | `moveToRegularCargo` |
| `validateRepair` | `repairShipSystem` |
| `validateRepairAll` | `repairAll` |
| `validateEmergencyPatch` | `applyEmergencyPatch` |
| `validateCannibalize` | `cannibalizeSystem` |
| `validateIntelligencePurchase` | `purchaseIntelligence` |
| `validateRumorPurchase` | `purchaseRumor` |
| `validateUpgradePurchase` | `purchaseUpgrade` |
| `validateAcceptMission` | `acceptMission` |
| `validateInspectionChoice` | `chooseEncounterOption` (open inspection) |
| `validateMechanicalFailureChoice` | `chooseEncounterOption` (open mechanical failure) |
| `validateDistressChoice` | `chooseEncounterOption` (open distress call) |
| `validateCombatChoice` | `chooseEncounterOption` (open combat) |
| `validateRefuel` | `refuel` |
| `canRequestFavor` (`loan`) | `requestLoan` |
| `canRequestFavor` (`storage`) | `storeCargo` |
| `canGetFreeRepair` | `applyFreeRepair` |
| `canGetTip` | `takeTip` |
| `canContributeSupply` | `contributeSupply` |
| `canAdvanceQuest` | `advanceQuest` |
| `canOfferColeFavor` | `resolveColeFavor` (accept) |

A completeness test in the same file lists every `validate*`/`can*` method on `GameCoordinator` and fails on one that is neither pinned there nor listed in its `EXEMPT` map with a reason.

Encounter choices differ in one way. An encounter result's `success` already says how the encounter went (a bribe can fail), so a refused choice returns `{ refused: true, reason }` and changes nothing. The encounter flow then shows the reason and keeps the player on the same choice screen.

The finance panel's payment buttons follow a variant. `makeDebtPayment` does not refuse a payment the player can't cover with its fee; it shrinks the payment to fit. A tier button must pay the amount on its label, so it uses `validateDebtPayment`, which says yes only when the payment would go through in full. The property test pins that meaning.

Two kinds of panel logic sit beside the checks by design. Some panels hide a button the check would refuse anyway: the trade panel hides Sell for mission cargo and for goods with no market price, and hides the hidden-cargo controls without Smuggler's Panels. A drift there can only hide a button the check would allow. The repair, refuel and info broker panels read the NPC discount only to show it; each manager looks the discount up itself when it prices and charges, as trading and docking do.

Because a check reads the game directly, a panel must still subscribe to every event its checks depend on (credits, cargo, missions, ship condition), even when it doesn't display that value.

### GameCoordinator + Manager Delegation

`GameCoordinator` (`src/game/state/game-coordinator.js`) is a facade. Almost all of its body is delegation methods — the real logic lives in domain managers under `src/game/state/managers/`. This is intentional; the facade is the project's public API surface.

#### The domain managers

| Manager | Responsibility | File |
|---------|----------------|------|
| StateManager | Credits, the captain's name, lifetime stats, read-only state views | `state.js` |
| ShipManager | The whole ship: condition, fuel, cargo, upgrades, quirks | `ship.js` |
| TradingManager | Prices, market conditions, price knowledge | `trading.js` |
| NavigationManager | Jumps, current system, visited systems | `navigation.js` |
| RefuelManager | Refuel calculations and transactions | `refuel.js` |
| RepairManager | Hull / engine / life-support repair | `repair.js` |
| DangerManager | Karma, faction reputation, encounter probability, the open encounter and choice routing | `danger.js` |
| CombatManager | Pirate combat resolution | `combat.js` |
| NegotiationManager | Pirate negotiation paths | `negotiation.js` |
| InspectionManager | Customs inspection encounters | `inspection.js` |
| DistressManager | Civilian distress calls | `distress.js` |
| MechanicalFailureManager | Ship system failure checks | `mechanical-failure.js` |
| NPCManager | NPC presence, reputation, tips, and discounts | `npc.js` |
| NPCFavorsManager | NPC loans, stored cargo, and Father Okonkwo's gift | `npc-favors.js` |
| DialogueManager | Dialogue tree state | `dialogue.js` |
| MissionManager | Jobs: the board, Cole's favors, passengers, payment, and failure | `mission.js` |
| QuestManager | Runs hand-written quests: stages, requirements, and rewards | `quest-manager.js` |
| TanakaManager | The Tanaka quest's supplies and HUD line | `tanaka.js` |
| AchievementsManager | Unlock tracking | `achievements.js` |
| DebtManager | Cole's debt amount, finance terms and loans | `debt.js` |
| InfoBrokerManager | Intelligence purchases | `info-broker.js` |
| EventSystemManager | Event pub/sub (powers Bridge Pattern) | `event-system.js` |
| EventsManager | Active economic events | `events.js` |
| TimeManager | The day counter and each new day's work | `time.js` |
| EventEngineManager | Narrative event flags, cooldowns, triggers, and the saved queue of narrative events waiting to be seen | `event-engine.js` |
| EncounterTriggerManager | Decides when encounters and narrative events fire (jump, dock, time, debt cleared) | `encounter-trigger.js` |
| TutorialManager | Which first-run tutorial step is current and what completes it | `tutorial.js` |
| ShipLossManager | What losing the ship does: the rescue and its bill, or the record of a death | `ship-loss.js` |
| OutcomeManager | Applies resolved encounter and narrative-choice costs and rewards | `outcome.js` |
| InitializationManager | A new game's starting state | `initialization.js` |
| SaveLoadManager | Save / load with debounced writes | `save-load.js` |

Most managers extend `BaseManager` (`src/game/state/managers/base-manager.js`; `EventSystemManager` and `InitializationManager` do not), and every manager receives a **capabilities** object (not the full GameCoordinator) — each manager file declares its own `*Capabilities` typedef, the getters and mutators it may call, and `tests/unit/capabilities-colocated.test.js` keeps each one there. This is how cross-manager reads and writes stay explicit rather than turning into a god object. A manager writes its own slice through `getOwnState`, and other slices only through their owners' setter capabilities (`updateCredits`, `updateCargo`, ...). `BaseManager` makes every other capability return a read-only view, whatever its name, and so do the functions of an API object such as `dialogueApi`. A direct write to another slice throws. A record built from a view or an event payload and kept in state has to be a plain copy (`JSON.parse(JSON.stringify(...))` or a spread of primitives), or later writes to it throw; `tests/integration/no-views-in-state.integration.test.js` fails on any view left in state.

#### State slice ownership

The coordinator owns the single `this.state` object. A manager's `getOwnState` returns live references into the slice it owns, and the manager mutates through them, assigning fields as well as editing what they hold. A slice spread across the state tree comes as an object of live fields (`live-fields.js`), so an assignment lands there too. The read-only views come from `read-only-view.js`; `DangerManager._writeOpenEncounter` shows the plain copy.

Exception: cargo holds are announced to subscribers, who keep the array they were given. So `ship.cargo` and `ship.hiddenCargo`, and their stacks, are never edited through a reference: writers build a new hold and pass it to `ShipManager`'s `updateCargo` or `updateHiddenCargo`.

| Manager | Owned state paths |
|---|---|
| ShipManager | `ship.*` (hull, engine, lifeSupport, fuel, cargo, hiddenCargo, ...) |
| StateManager | `player.credits`, `player.captainName`, `stats.*` |
| NPCManager | `npcs.*`, except the fields NPCFavorsManager owns |
| NPCFavorsManager | `loanAmount`, `loanDay`, `lastFavorDay`, and `storedCargo` of each `npcs.*` record |
| TradingManager | `world.priceKnowledge`, `world.marketConditions`, `world.currentSystemPrices` |
| DangerManager | `player.karma`, `player.factions`, `world.dangerFlags`, `world.openEncounter` |
| NavigationManager | `player.currentSystem`, `player.pendingArrival`, `player.docked`, `world.visitedSystems` |
| MissionManager | `missions.*` |
| QuestManager | `quests.*` |
| DebtManager | `player.debt`, `player.finance` |
| ShipLossManager | `world.shipLoss` |
| AchievementsManager | `achievements.*` |
| EventsManager | `world.activeEvents` |
| TimeManager | `player.daysElapsed` (and runs each new day's work) |
| EventEngineManager | `world.narrativeEvents.*` (flags, fired, cooldowns) |
| DialogueManager | `dialogue.*` |
| Coordinator | `meta.*`, `preferences.*` (TutorialManager sets `preferences.tutorialStep` through `setPreference`) |

Shared top-level keys:

- `state.player` is fragmented: credits and captainName (StateManager), karma/factions (DangerManager), currentSystem, pendingArrival and docked (NavigationManager), daysElapsed (TimeManager), debt and finance (DebtManager)
- `state.world` is fragmented: priceKnowledge/marketConditions/currentSystemPrices (TradingManager), activeEvents (EventsManager), narrativeEvents (EventEngineManager), visitedSystems (NavigationManager), dangerFlags and openEncounter (DangerManager)

#### Save pattern

A manager constructor stores its capabilities but never calls one, because a capability may name a manager the coordinator builds later. Work that needs capabilities at startup, such as subscribing to events, goes in a `start()` method the coordinator calls once every manager exists. `tests/unit/manager-constructors-call-no-capability.test.js` enforces this.

Managers call `this.capabilities.markDirty()` after mutations. They never call `saveGame()` directly. `SaveLoadManager` debounces all dirty marks with a 500ms trailing write (`MARK_DIRTY_DEBOUNCE_MS`), so a burst of mutations produces a single `localStorage` write. Marks made while a save loads are ignored, so the title screen never writes the save, which would stop another tab from saving; `resumeGame()` marks the game dirty when the player continues.

A pending write is flushed when the page is hidden (`pagehide`, or `visibilitychange` to hidden), since mobile browsers often skip `beforeunload`; `src/persistence-lifecycle.js` wires this up from `main.jsx`. If another tab writes or removes the save (a `storage` event), this tab calls `game.suspendSaves()`: it stops writing for the rest of the page's life and App shows a dialog asking the player to reload. A page restored from the back/forward cache missed any storage events sent while it was away, so `pagehide` records the stored save after flushing and a persisted `pageshow` suspends saves if it has changed since.

#### Encounter RNG

Combat, inspection, distress, and mechanical-failure paths use `SeededRandom` (`src/game/utils/seeded-random.js`) with deterministic seeds from `buildEncounterSeed(gameDay, systemId, encounterType, gameSeed)`, where `gameSeed` is `state.meta.seed`. **Never use `Math.random()` in gameplay paths** — within one game, the same game day + same system + same encounter type must produce the same outcome; each game rolls its own.

### Three.js Engine

The Three.js stack lives in `src/game/engine/` (`scene.js`, `stars.js`, `wormholes.js`, `interaction.js`, `game-animation.js`) and is mounted by `src/features/navigation/StarMapCanvas.jsx`. `initScene()` (`scene.js`) is called once per mount, in a `useEffect` whose deps are the game and its star data, which don't change while the map is mounted. It is guarded by `sceneRef.current` so React StrictMode double-mounts don't reinitialize. It returns an object containing `scene`, `camera`, `renderer`, `controls`, `lights`, `stars`, `wormholes`, and `sectorBoundary`, which `StarMapCanvas` stores in `sceneRef` for the lifetime of the component.

**Setup:** the star map, the code viewer, and the 3D stations make their renderer and camera controls with `three-setup.js`, never directly. It turns three.js's color management off, because every color in the game was chosen without it, and keeps zoom, touch, and the drawing order of see-through things the same when three.js changes its defaults. The 3D stations opt out of that drawing order (`sortFarthestFirst: false`), which is for the star map's lanes. It overrides private methods of `OrbitControls`, so expect `three-setup.test.js` to fail first in a three.js upgrade.

**Container handoff:** the renderer's `domElement` is appended to a stable `containerRef` `<div>`. The ref is set once and the renderer never re-attaches.

**Animation loop:** `requestAnimationFrame` runs inside `StarMapCanvas` (`animate()` closure), decoupled from React's render cycle. It animates label scale, selection rings, and camera damping, then calls `renderer.render()`. While the docked screen covers the map (the `hidden` prop) the loop keeps running but draws nothing. It sets React state only to report a failed frame: `setFrameError` rethrows the error during a render, because an error thrown in `requestAnimationFrame` never reaches the `ErrorBoundary` by itself. Every other React update comes from `useGameEvent` subscriptions, never from the loop.

**Data flow:** `createStarSystems(scene, starData)` and `createWormholeLines(scene, connections, starObjects)` receive their data as parameters at init time — they do not read from `GameCoordinator`. Dynamic updates (current-system indicator, selection ring, fuel-range coloring) are imperative function calls from `StarMapCanvas` in response to `useGameEvent` re-renders.

**Click routing:** `StarMapCanvas` picks the clicked star in screen space (`pickStar`); on hit it calls `selectStar()` on its selection (`createStarSelection()` in `interaction.js`, one per mount) to mutate the scene, then fires the `onSystemSelected(systemId)` callback prop so React can open the system panel. Programmatic selection (e.g. from the system panel itself) goes through `StarmapContext` (`src/context/StarmapContext.jsx`), which exposes `selectStarById` / `deselectStar` backed by the same selection.

**Cleanup:** on unmount, `StarMapCanvas` cancels the rAF loop, disposes the renderer, traverses the scene to dispose geometries and materials, and removes DOM listeners. The selection object dies with the mount, so a remount starts with no selection and a fresh current-system material. Selection and current-system rings reuse shared materials/geometries to keep GPU memory bounded; that cleanup path is the only place they're disposed.

### Save System

The save system is the only place game progress is kept. Treat it as load-bearing. The language, form of address, sound, and 3D stations choices belong to the browser, not to a game, so each has its own `localStorage` key (`trampFreighterLocale`, `trampFreighterAddressForms`, `trampFreighterSound`, and `trampFreighterStations3d`) outside the save. The captain's name belongs to the game, so it is saved, as `player.captainName`; a save from before names loads with none.

**Backend:** `localStorage`, key `'trampFreighterSave'` (`SAVE_KEY` in `src/game/save-format.js`). A second key, `'trampFreighterSave.rejected'` (`REJECTED_SAVE_KEY`), holds a copy of the last save a load refused (see Error handling). No remote sync, no IndexedDB. The only file export is the download of that refused copy. Private browsing breaks saves.

**Format:** The state tree is serialized as JSON, except `dialogue`: a load always starts with no conversation open, so it is never written. Each save includes `meta.timestamp` (epoch ms) and is tagged with the current `SAVE_FORMAT_VERSION` (see `src/game/save-format.js`).

**Versioning and migration:** Save schema versioning is real. The `MIGRATIONS` table in `src/game/state/save-migrations.js` maps each old version to the step that upgrades it. Each step stamps the literal version it produces. `restoreState()` runs `applyMigrations()`, which applies the steps in order and throws if the chain does not end at `SAVE_FORMAT_VERSION`. Saves before 4.0.0 lack sections and use older cargo field names, both of which `addStateDefaults` fixes on every load, so their one step (`migratePreV4`) just drops null sections and restamps. When a change must transform data that old saves already hold (rename, rescale, restructure), you must (a) bump `SAVE_FORMAT_VERSION`, (b) write a step function in `save-migrations.js`, and (c) add a `[previousVersion, step]` row to `MIGRATIONS` so existing saves don't break. When a change only adds a field, don't bump (see `paad/adrs/0014-save-version-bumps-only-for-transforms.md`). A plain optional field (a number, array or object with a fixed default) is one row in `OPTIONAL_SAVE_FIELDS` (`save-structure.js`): its path, its type check and its load default. `findStructureProblem` checks it and `addStateDefaults` fills it from that row. Then add its type to `game-state.d.ts` and set it in the new game (`initialization.js`); `tests/unit/optional-save-fields.test.js` fails until the new game does. A field that needs more than a default, such as a whole section merged with its `createDefault*` factory (`state-defaults.js`) or a value repaired from others, stays as code in `addStateDefaults` and its check in `findStructureProblem`.

**Error handling:**
- Log each failure once, where it is handled, never at a site that only logs and rethrows. `devLog`/`devWarn` and a manager's `log` are for optional dev output; real problems use `console.warn`/`console.error`, or a manager's `warn`/`error`, which always print, so production leaves a trace. Error boundaries do not log, because React already logs every error they catch. Errors that escape every handler (animation frames, click handlers, unawaited promises) reach `src/error-reporting.js`, which shows the player one notice per `UNEXPECTED_ERROR_NOTICE_COOLDOWN_MS` (`src/game/constants/game.js`); the browser prints them. In dev builds an error an error boundary catches also shows this notice, because React 18's dev build replays the failed render in a way that fires a window `error` event; production builds do not.
- Save failures log via the manager's `error()` method and emit `EVENT_NAMES.SAVE_FAILED` at most once per `SAVE_FAILED_NOTICE_COOLDOWN_MS` (`src/game/constants/game.js`); failures inside that window are only logged. The game does not stop.
- Load failures are reported, never patched over. Any rejected save (unreadable JSON, incompatible version, failed validation, or a throw during restore) makes `loadGame()` return `null` and record the reason in English, for the log and bug reports, readable via `game.getLoadError()`. `game.getLoadErrorKind()` names the failure as a `LoadErrorKind` (`corrupted`, `incompatible`, `invalid` or `unreadable`), which the title screen translates; both read null once a save is written. Boot then starts a fresh in-memory game, but the save in `localStorage` is left untouched: the title screen hides Continue, shows its translated message for the kind instead of the reason, and warns that New Game will replace the save. The refused save is also copied, byte for byte, to `REJECTED_SAVE_KEY`, so New Game's first write doesn't destroy it. The title screen offers that copy as a download on every visit while it exists, not only while the load error stands, with a confirmed discard that deletes it (`game.getRejectedSave()`, `game.discardRejectedSave()`). Only the latest refused save is kept. If storage is too full to copy it, the older copy is deleted too, so it is never offered as this save. If a step after `restoreState` installs the new state throws, the coordinator puts the previous state back. State events are emitted last, so a throw before them leaves subscribers untouched; a throw while emitting re-emits the previous state's events.
- A save section that is present must have the shape its readers assume. `validateStateStructure` refuses a malformed missions, stats, quests, achievements, preferences, `player.finance`, `world.activeEvents`, `world.marketConditions` or `world.narrativeEvents` section (a `pending` or `fired` list that is not a list becomes an empty one), an NPC record or job whose fields have the wrong type, and `restoreState` refuses a `currentSystem` that is not a star. Ids the game needs for a name must resolve too: a save is refused for an unknown good, for a cargo origin (hold, hidden hold or NPC storage) or pending favor destination that is not a star, for a passenger job with no passenger, and for a job or failure notice of an unknown type or whose text can't be built. `save-loader-any-input.property.test.js` puts a wrong value in each field of a game in progress, then plays on; a new saved field belongs in its `saveInProgress`. A section that is missing or null is still filled by `addStateDefaults`, except that a null `world.dangerFlags` is refused, and so is a null `npcs` or `player.factions` from version 4.0.0 on (a missing `player.finance` gets `createDefaultFinance(daysElapsed)`, so its first checkpoint is dated from the load day). `stats` counters and `finance` fields must be numbers (apart from `borrowedThisPeriod`, `debtClearedBonusGiven`, `lastBorrowDay` and `pendingFavor`), so adding a field of another type to either means updating its check, or every save with it is refused. Before validating, `resetNullNumbers` (`save-repairs.js`) resets null `stats` counters and null credits to 0, since issue #57 persisted NaN as null.
- Load repairs are reported, not silent. When `restoreState` accepts a save but drops or resets part of it (null credits or stats, an unknown quirk or upgrade), it adds a `LoadRepair` id (`src/game/state/game-state.d.ts`) to the `repairs` it returns. `loadGame()` keeps them for `game.getLoadRepairs()`, and the title screen lists them until the player continues or starts a new game. A Continue that finds a repair not yet on screen stays on the title screen to show it. A new kind of repair needs all four: the id in `LoadRepair`, a `title.loadRepair.*` key in every catalog, its entry in `LOAD_REPAIR_KEYS` (`src/features/title-screen/TitleScreen.jsx`), and the `repairs.add(...)` call where the data is fixed.

**Deleting the save:** in a hard-mode game, losing the ship deletes it. `SaveLoadManager.endCareer()` runs in the same step that loses the ship: it cancels the pending write, removes the save, and blocks further writes, so the debounce and the flush on page close can't bring it back. A new game or a successful load allows writes again. A tab whose saves are suspended deletes nothing, because the save is another tab's.

**Wiping a save during development:**
1. DevTools → Application → Local Storage → `http://localhost:5173` → delete the `trampFreighterSave` key, and `trampFreighterSave.rejected` if present. Or:
2. From the browser console: `localStorage.removeItem('trampFreighterSave')` (and `'trampFreighterSave.rejected'`).

The Dev Admin panel (gear icon) has no clear-save control. It appears only under `npm run dev` with a `.dev` file at the repo root (`touch .dev`; it's in `.gitignore`). Production builds, including `npm run preview`, never show it. The coordinator methods only the panel and tests need (the raw `set*`/`update*` setters, such as those for credits, cargo, time and narrative flags, quirk and upgrade edits, `devTeleport`) call `requireDevBuild()` (`src/game/utils/dev-mode.js`) and throw in a production build. Game code reaches those slices through the managers, not through these methods.

**Testing:** `tests/setup.js` provides a `localStorage` mock so tests do not pollute the host environment. Integration tests that exercise save/load should reset the mock between cases.

### Sound

The game synthesizes its sounds with Web Audio; there are no audio files. Everything is in `src/sound/`, which imports nothing from the UI:

| File | Job |
|---|---|
| `recipes.js` | The config module for sound: the defaults, the tuning numbers, and one function per sound and background |
| `sound-settings.js` | The player's choices and their subscribers |
| `sound-engine.js` | The audio context, playing and stopping voices, and crossfades |
| `index.js` | The one way to make a sound: checks the choices and catches errors |
| `jump-sound.js` | Times the jump sound so its thump lands as the ship arrives |

Code outside `src/sound/` makes sound only through `@/sound/index.js` (or `withJumpSound` in `jump-sound.js`, which `StarMapCanvas` uses), never through the engine. The Sound dialog (`src/features/sound/`) also reads the volume's range and step from `recipes.js`. `useGameSound`, at the app root, plays clicks and docking, picks the background for the current screen, and suspends sound while the tab is hidden. Jumps and encounter alerts are played where they happen.

The choices are kept in `localStorage` under `trampFreighterSound`, never in the game save. If Web Audio is missing or throws, `index.js` closes the engine and the game carries on silently until the page is reloaded.

**Adding a sound:**

1. Add its name to the `SoundName` typedef in `sound-engine.js` and its recipe to `RECIPES`. Give every source a stop time, or the sound never ends. `kit.lfo` takes no stop time and never stops by itself, so use it only in backgrounds.
2. Add it to `SWITCH_OF` in `index.js`, naming the switch that silences it.
3. Call `playSound(name)` where the thing happens.

A new switch also needs the `SoundSwitch` typedef and `normalise` in `sound-settings.js`, `SOUND_DEFAULTS`, `PREVIEW_OF` in `index.js`, and a row in `SoundModal` with its message in each catalog. A new background needs the `BackgroundName` typedef, an entry in `BACKGROUNDS`, and one in `BACKGROUND_OF` in `useGameSound.js`.

Tests stand in `tests/fake-audio-context.js` for the browser's `AudioContext`. It records what was built, so no test says how anything sounds: listen to a change before calling it done.

### Code viewer

**Enter the Matrix**, in the settings menus, shows the game's own code as a sphere of stars beside a panel of figures. It is a visitor's guide to the project, not a development tool. The design is `docs/superpowers/specs/2026-12-23-matrix-code-viewer-design.md`.

- **The map is made by the build.** `scripts/code-map-plugin.js` serves the module `virtual:code-map`, which `scripts/code-map.js` builds from the files in `src`: overviews, links, tests that import each file, and design decisions. `scripts/code-map-regions.js` puts each file in a region by its path; a new top-level folder in `src` needs a row of its own there, or `tests/unit/code-map.test.js` fails. The dev server builds the map once, so restart it to see changes to files.
- **A build shows coverage only when it is fresh.** It reads the coverage report only if `CODE_MAP_COVERAGE=1`, which `make all` and `make deploy` set right after running the whole suite. Every other build says "Not measured". Don't set it by hand for a build: an old report would pass for a new one.
- **`make dev` shows the last report, however old.** Nobody but you sees it, so it sets the flag whenever `coverage/coverage-final.json` exists. After code changes, or a coverage run of only some tests, the figures are wrong until the next `make cover`. `npm run dev` never shows them.
- **`make deploy` refuses** uncommitted changes, and a commit that isn't on GitHub (`scripts/check-deployable.sh`), because the viewer links to that commit. It checks again after the build, in case the code changed while the tests ran.
- **Two parts.** The shell (`MatrixDialog.jsx`, `matrix-navigation.js`, `load-viewer.js`) ships with the game, so keep it small. Everything else in `src/features/matrix/` downloads when the viewer is opened, and each source file when it is read.
- **Its own scene.** `matrix-scene.js` must not call the star map's scene, star, or lane builders, which share module-level state with the live map. The star map stops drawing while the viewer is open. Closing the viewer releases its WebGL context, because a browser drops the oldest once there are too many.
- **The panel holds everything the sphere shows,** so the viewer works without WebGL and for screen readers. Anything new goes in the panel first.

### 3D stations

**3D stations (experimental)**, in the settings menus and on the new-game screen, off by default, replaces the docked screen's painting with a 3D model of the station. The models are built with Blender: see `scripts/stations/NOTES.md`. The built files are in `public/stations/`.

- **One renderer.** `station-scene.js` knows nothing of React or the game, because the viewer in `scripts/stations` draws with it too. `scripts/stations/check.mjs` tests it in a real browser. The tests here use a stand-in for WebGL, so look at a change before calling it done.
- **Two parts.** The shell (`Station3d.jsx`, `station-show.js`, `station-files.js`, `station-3d-setting.js`, `crash-marker.js`, and the two hooks) ships with the game, so it must never import three.js or the renderer except through `loadRenderer()`. With the setting off, nothing else downloads.
- **The painting is the fallback, not a loading screen.** Its place stays empty until the model has compiled its shaders and drawn a frame, then the model fades in (no fade with reduced motion). The painting fades in only when no model is coming: a failure, a device too slow, or a crash on the last launch. It stays until the next dock.
- **Compile before drawing.** A shader that is first compiled by a draw freezes the page for a second or more. Anything new in the scene has to go through `prepare.js`. Measure a first visit with the viewer's `?fresh=1`, because browsers remember shaders.
- **A crash turns the setting off.** While a station is loading or drawn, a marker in `localStorage` (`trampFreighterStations3dDrawing`) and a browser lock say so. A marker that is still there at the next launch, with no window holding the lock, means that the tab went down. Two windows share the marker, so a window that is drawing puts it back when another removes it. Without Web Locks (plain HTTP), a launch that finds the marker removes it, and takes it for a crash only if no window puts it back within `STATION_3D_CONFIG.crashAnswerMs`. Closing a laptop's lid is fine, but a force quit counts as a crash.
- **A slow device gives up one thing at a time:** the steps in `STATION_3D_CONFIG.slow`, then the model, until the game is reloaded.

### Styling

Component styles are CSS Modules (ADR `paad/adrs/0011-css-modules-for-component-styles.md`). Only `css/variables.css` (design tokens) and `css/base.css` (resets and element rules) are global; `tests/unit/css-global-stylesheets.test.js` fails on any other global stylesheet.

- **Co-located modules.** A component's styles live in `X.module.css` next to `X.jsx`. A style several components share lives in `src/components/styles/` and is reused with `composes:`. No module styles another component's markup: add a prop-selected variant to the child's module instead.
- **`:where()` in shared modules.** Shared selectors are wrapped in `:where()`, so a component's own rule beats them whatever order Vite emits the CSS in.
- **camelCase and kebab-case keys.** `localsConvention: 'camelCase'` exports both, so `styles.fadeOut` and `styles['tier-' + x]` both work. A `@keyframes` name whose camelCase form equals a class name takes over that key; give keyframes a distinct name.
- **No class lookups in JS.** Production hashes class names while Vitest doesn't, so `querySelector('.foo')` passes tests and breaks the build. Use `data-*` attributes or ids (`tests/unit/no-class-selectors-in-js.test.js`).
- **No id selectors in CSS.** Panels keep their ids for ARIA and tests only.

### Double-clicks and held Enter

The second click of a double-click goes to whatever is under the pointer by then. `src/components/first-click.js` drops it, for the whole app, when it lands on a different button than the first and the first click changed the screen. A new button needs nothing for that. A press just after a miss, on the map or bare background, counts as a first click if the quick clicks so far have pressed no button. After a quick move from one button to its neighbor, a guard on the neighbor refuses the first press, which may be the end of a sloppy double-tap, and takes the next as a first click. Neither holds for a button that those clicks brought up, or whose `data-click-item` they changed: a guard refuses it until a pause. Three cases still need a guard from the same file:

- a button that must not act twice, such as Borrow: `firstClickOnly`
- a list keyed by index, whose rows reuse one another's buttons: `firstClickOnly`, or `repeatClicks` if the button is meant for quick clicks. Put `data-click-item` on each row, or on the whole list when its contents change together, naming what the buttons act on. React keeps the same button when that changes, so the filter can't see it otherwise
- a dialog's confirm button, because a second tap can land just beside the button that opened it: `firstClickOnly`

A screen that opens by itself, or under the pointer (an encounter, the loss screen, the code viewer), goes inside `DoubleClickGuard` (`src/components/`), which refuses pointer clicks until the player could have read it.

`first-click.js` also drops every repeat of a held Enter, for the whole app, because a browser presses the focused button for each one. No component needs its own check. Held Escape is not covered.

### Mobile

Mobile is a first-class target. The HUD, panels, camera toolbar, and z-index layering all branch on viewport.

**Detection:** `useMobileLayout()` (`src/hooks/useMobileLayout.js`) watches `matchMedia('(max-width: 600px)')` (`MOBILE_BREAKPOINT_PX` in `src/components/ui-config.js`). It returns `{ isMobile }`. `App.jsx` calls this once and wraps the tree in `<MobileProvider isMobile={isMobile}>`.

**Consumer hook:** Components read mobile state with `useMobile()` from `@context/MobileContext`. It throws if used outside `MobileProvider`, so the consumer assumption is safe.

**Z-index layering:** Every layer above 1 names a `--z-*` token from `css/variables.css`. Desktop and mobile use separate scales. The mobile tokens keep the camera toolbar, HUD, and full-screen panels from overlapping on phones. The docked screen uses them too, up to 1050px (`STATION_COMPACT_BREAKPOINT_PX`), because its HUD is the phone's bar there; the achievements and settings buttons drop to `--z-hud-collapsed` with it.

| Token | Value | Purpose |
|---|---|---|
| `--z-background` | 1 | Starmap canvas |
| `--z-tutorial-on-map` | 5 | The tutorial's box on a phone's map, under the toolbar's popover |
| `--z-camera-toolbar` | 10 | Mobile camera/zoom toolbar |
| `--z-panel-fullscreen` | 20 | Mobile full-screen panels (trade, repair, etc.) |
| `--z-fullscreen-mobile` | `var(--z-panel-fullscreen)` | What the shared full-screen rule uses; modal panels (danger warning, negotiation, pirate encounter) set it to `--z-modal` so they stay above the System Panel |
| `--z-tutorial-under-bar` | 25 | The tutorial's box where the HUD is a bar: phones, and the docked screen at 1050px or less |
| `--z-hud-collapsed` | 30 | Collapsed mobile HUD |
| `--z-hud-expanded` | 40 | Expanded mobile HUD with quick-access buttons |
| `--z-system-panel` | 150 | Desktop system info panel |
| `--z-station` | 180 | Docked screen above 1050px: over the map and its system panel, under the HUD |
| `--z-hud` | 200 | Desktop HUD |
| `--z-camera-controls` | 210 | Desktop camera controls. With settings open they go to `--z-tutorial` + 1, over the tutorial and station panels. On the docked screen at 1050px or less they drop to `--z-hud-collapsed`, and with settings open only while the HUD bar is expanded |
| `--z-panel` | 300 | Desktop panels |
| `--z-tutorial` | 310 | The tutorial's box, over the panel it explains |
| `--z-title-screen` | 1000 | Title screen |
| `--z-modal` | 1100 | Modals and encounter overlays |
| `--z-notification` | 9999 | Notifications, above any modal |
| `--z-skip-link` | 9999 | Skip-to-content link |
| `--z-dev-tools` | 9999 | Dev admin button and panel preview |

The orderings that have already caused overlap bugs: on desktop the system panel sits below the HUD and the camera controls sit above it. On mobile, full-screen panels sit above the camera toolbar and below the HUD. Use these tokens rather than raw numbers so those orderings hold.

`make lint-css` (`scripts/lint-css-z-index.sh`) enforces this: any `z-index` in `css/` or `src/` other than `0`, `1`, `-1`, `auto`, a `var(--z-…)` that `css/variables.css` defines, or `calc(var(--z-…) + N)` fails `make lint-css`, and so `make all`. Add a variable to the `:root` block in `css/variables.css` for a new layer.

**Testing mobile:**
- See `notes/uat.md` for the canonical mobile UAT checklist, including viewport sizing tips and the "Expand HUD" interaction model.
- Use a 375×812 viewport for iPhone-sized testing.
- The `find` tool by `ref` is more reliable than coordinate clicks when driving the browser at mobile sizes.
- Trade and repair panels go full-screen on mobile; ensure changes don't break the full-screen layout.

## Directory Structure

```
project-root/
├── index.html                    # Vite entry point
├── vite.config.js                # Build configuration
├── vitest.config.js              # Test configuration
├── shared-config.js              # Path aliases (shared by Vite + Vitest)
├── package.json
│
├── src/
│   ├── main.jsx                  # React entry
│   ├── App.jsx                   # View mode state machine
│   ├── view-modes.js             # VIEW_MODES and page titles
│   ├── error-reporting.js        # Errors no handler or error boundary caught
│   ├── persistence-lifecycle.js  # Saves when the page hides or closes; notices another tab's save
│   ├── globals.d.ts              # Types for the globals the build defines
│   │
│   ├── components/               # Shared UI primitives
│   │   ├── Button.jsx
│   │   ├── CustomSelect.jsx / LanguageSelect.jsx
│   │   ├── CaptainNameField.jsx / CaptainNameSetting.jsx / CaptainFormSelect.jsx   # The captain's name and grammatical form
│   │   ├── ErrorBoundary.jsx / BootFailure.jsx   # A crash in play / a game that can't start
│   │   ├── Modal.jsx
│   │   ├── NotificationContainer.jsx / NotificationList.jsx
│   │   ├── DoubleClickGuard.jsx  # Refuses clicks made before a new screen could be read
│   │   ├── first-click.js        # Stops a double-click or held Enter pressing an unchosen button
│   │   ├── message-text.js       # Text for a message held in component state
│   │   ├── ui-config.js          # UI-only settings (timings, breakpoint, status thresholds)
│   │   ├── condition-class.js    # Condition % → status CSS class
│   │   ├── styles/               # CSS modules that several components share
│   │   └── portraits/            # Portrait, GoodIcon, portrait URLs (used by most features)
│   │
│   ├── context/
│   │   ├── GameContext.jsx       # GameCoordinator provider (Bridge Pattern)
│   │   ├── StarmapContext.jsx    # Three.js scene context
│   │   ├── MobileContext.jsx     # Viewport / mobile layout
│   │   └── NotificationContext.jsx
│   │
│   ├── hooks/
│   │   ├── useGameEvent.js       # Bridge Pattern: subscribe
│   │   ├── useEncounterOrchestration.js   # Shows the open encounter
│   │   ├── encounter-outcome-display.js   # Turns a resolved outcome into outcome-screen text
│   │   ├── useDangerZone.js / useJumpValidation.js
│   │   ├── useDialogue.js / useStarData.js
│   │   ├── useGameNotices.js     # Notices for what the game reports by event alone
│   │   ├── usePageForView.js     # Focus, page title, and language for the current screen
│   │   ├── useGameSound.js       # Sounds for clicks, docking, and screens
│   │   ├── useLocale.js          # useT(): the active language's translator
│   │   ├── useFocusTrap.js       # Keyboard focus for dialogs
│   │   ├── useNotification.js
│   │   └── useMobileLayout.js / useMediaQuery.js / useClickOutside.js
│   │
│   ├── features/                 # Feature modules (component + utils co-located)
│   │   ├── achievements/         # Achievement tracking and display
│   │   ├── cargo/                # Cargo manifest panel
│   │   ├── cargo-storage/        # Cargo storage picker
│   │   ├── danger/               # Encounter UI (combat, negotiation, inspection, distress)
│   │   ├── dev-admin/            # Developer admin panel
│   │   ├── dialogue/             # Dialogue tree UI
│   │   ├── endgame/              # Pavonis Run + epilogue
│   │   ├── finance/              # Loans and debt UI
│   │   ├── hud/                  # HUD overlay (resources, ship, quick access)
│   │   ├── info-broker/          # Intelligence purchase panel
│   │   ├── instructions/         # In-game help
│   │   ├── matrix/               # Code viewer (see Code viewer above)
│   │   ├── missions/             # Mission board and cargo missions
│   │   ├── narrative/            # Narrative event overlays
│   │   ├── navigation/           # StarMapCanvas (Three.js), SystemPanel
│   │   ├── refuel/               # Refueling panel
│   │   ├── repair/               # Repair panel
│   │   ├── ship-loss/            # The screen shown when the ship is lost
│   │   ├── ship-status/          # Ship status panel
│   │   ├── sound/                # Sound dialog
│   │   ├── station/              # StationMenu, PanelContainer
│   │   ├── station-3d/           # 3D stations (see 3D stations above)
│   │   ├── title-screen/         # Title and ship-naming
│   │   ├── trade/                # Trading panel
│   │   ├── tutorial/             # First-run tutorial box and its text
│   │   └── upgrades/             # Upgrades panel
│   │
│   ├── download.js               # Gives up on a stalled download; below every layer
│   │
│   ├── sound/                    # Synthesized sound (see Sound above)
│   │   ├── index.js              # What the rest of the app calls
│   │   ├── recipes.js            # Config module: defaults, numbers, and recipes
│   │   └── sound-engine.js / sound-settings.js / jump-sound.js
│   │
│   ├── i18n/                     # Player-facing text (see docs/adding-a-language.md)
│   │   ├── index.js              # t(), the active language, and the message keys
│   │   ├── catalog-loaders.js    # Downloads the translations
│   │   ├── i18n-config.js        # Config module: how long a language may take to download
│   │   ├── keyed-text.js         # Text held as a key and parameters, translated when drawn
│   │   ├── with-elements.jsx     # React elements inside a translated sentence
│   │   └── locales/              # One catalog folder per language
│   │
│   └── game/                     # Pure game logic — no React
│       ├── constants/            # Game rules and tuning numbers, one file per domain
│       ├── render-config.js      # Starmap rendering settings
│       ├── save-format.js        # Save key, version, debounce
│       ├── event-names.js        # Bridge Pattern event names
│       ├── event-conditions.js
│       ├── game-trading.js / game-navigation.js / game-events.js
│       ├── game-dialogue.js / game-npcs.js / game-information-broker.js
│       ├── mission-generator.js / mission-text.js   # Makes jobs / words them from their ids
│       │
│       ├── state/
│       │   ├── game-coordinator.js  # The facade singleton
│       │   ├── game-state.d.ts      # The shared types
│       │   ├── read-only-view.js    # Game state that throws when written to
│       │   ├── live-fields.js       # Lets a manager treat state spread over the tree as one object
│       │   ├── save-load.js
│       │   ├── state-defaults.js    # New-game sections, also used to fill and migrate saves
│       │   ├── cargo-stack-check.js # The cargo stack rule, shared by the loader and cargo writes
│       │   ├── save-structure.js    # Save shape check
│       │   ├── save-repairs.js      # Load-time defaults and repairs (addStateDefaults)
│       │   ├── save-migrations.js   # Save format migrations
│       │   ├── event-state-map.js   # Event name → state slice, for useGameEvent and the load/new-game resync
│       │   └── managers/            # domain managers (see table above)
│       │
│       ├── engine/                  # Three.js
│       │   ├── three-setup.js       # Renderer and camera controls, for the star map, code viewer, and 3D stations
│       │   ├── scene.js
│       │   ├── stars.js / star-visuals.js   # The stars / each spectral type's colour and size
│       │   ├── wormholes.js
│       │   ├── region-tint.js       # Colours for the Regions view
│       │   ├── starmap-math.js      # Click, label and rotation geometry; draws nothing
│       │   ├── jump-effects.js      # The light effects of a jump
│       │   ├── interaction.js
│       │   └── game-animation.js
│       │
│       ├── data/                    # Static game data
│       │   ├── star-data.js         # 135 stars in 99 systems
│       │   ├── wormhole-data.js / region-data.js
│       │   ├── economic-events.js   # Each economic event's duration, price effects and odds
│       │   ├── dialogue-trees.js / dialogue/
│       │   ├── danger-events.js / narrative-events.js
│       │   ├── narrative-text.js    # keyedContent and keyedChoice
│       │   ├── news-snippets.js     # The newsfeed's interchangeable parts
│       │   ├── npc-data.js
│       │   ├── achievements-data.js
│       │   ├── cole-missions.js / quest-definitions.js
│       │   └── epilogue-data.js
│       │
│       └── utils/
│           ├── seeded-random.js     # Deterministic RNG for encounters
│           ├── navigation-formulas.js  # Distance from Sol, fuel price bands, jump time
│           ├── credits.js           # Rounding and arithmetic on whole credits
│           ├── cargo-space.js       # The hold-space rule
│           ├── refuel-limits.js     # How much fuel a refuel can take
│           ├── npc-loans.js         # When an NPC's loan is due and in default
│           ├── ship-effects.js / ship-capabilities.js   # What quirks and upgrades do / the capacities they give
│           ├── encounter-costs.js / taken-costs.js      # What a result charges / limited to what the player has
│           ├── black-market.js      # What fences pay, and what it costs in standing
│           ├── refusal.js           # The shape of a refused action
│           ├── display-names.js / npc-text.js   # Names in the active language
│           ├── restricted-goods.js / inspection-rules.js / pirate-rules.js / encounter-odds.js
│           ├── standing.js / date-utils.js / mission-deadlines.js
│           ├── captain-name.js / ship-name.js / string-utils.js / wormhole-graph.js
│           └── clock.js / dev-logger.js / dev-mode.js / star-systems.js / regions.js
│
├── scripts/                      # The code map, the CSS lints, the portrait build, the deploy check, and the 3D station models (`stations/NOTES.md`)
├── images/                       # Source art, which build-portraits.sh turns into public/portraits/
├── public/                       # Files served as they are
│
├── css/                          # The only global stylesheets
│   └── base.css / variables.css  # Resets and element rules / design tokens
│
└── tests/
    ├── unit/                     # Unit tests
    ├── property/                 # Property-based tests (fast-check)
    ├── integration/              # Integration tests
    ├── e2e/                      # Browser tests (Playwright)
    ├── setup.js
    ├── react-test-utils.jsx
    └── test-utils.js / test-data.js / ...   # Shared helpers
```

### Path Aliases

Defined in `shared-config.js` and used by both Vite and Vitest:

| Alias | Resolves to |
|-------|-------------|
| `@` | `src/` |
| `@components` | `src/components/` |
| `@features` | `src/features/` |
| `@hooks` | `src/hooks/` |
| `@context` | `src/context/` |
| `@game` | `src/game/` |
| `@i18n` | `src/i18n/` |
| `@css` | `css/` (root) |

## Coding Standards

See [`CLAUDE.md`](./CLAUDE.md) — it is the single source of truth for constants, numeric rounding, TDD discipline, testing requirements, React patterns, accessibility expectations, git commit format, and style. Do not duplicate those rules here; if you find a gap, update `CLAUDE.md`.

## Development Workflow

1. `npm run dev` — start Vite (HMR is reliable; full reload is rare).
2. Edit files under `src/`.
3. `npm run test:watch` — keep tests running in the background while editing.
4. `npm run lint` and `npm run format:check` before committing.
5. Run `make all` (lint, CSS lints, format, typecheck, knip, dup, test with coverage floors, browser suite, build) before opening a PR.

## Testing

### Suites

- **Unit** (`tests/unit/`) — functions and components in isolation.
- **Property-based** (`tests/property/`) — invariants verified across generated inputs with `fast-check` (≥100 runs).
- **Integration** (`tests/integration/`) — multi-component workflows (a complete trade, a jump cycle, an encounter).
- **Browser** (`tests/e2e/`, Playwright) — what only a real browser shows: the 3D map, two tabs, the back button, layering, and focus. Files end in `.spec.js`, which Vitest doesn't collect.

### Unit test example

```javascript
// tests/unit/trade-checks.test.js
import { describe, it, expect } from 'vitest';
import { createTestGame } from '../test-utils.js';

describe('validateBuy', () => {
  it('refuses a purchase the player cannot afford', () => {
    const game = createTestGame();
    game.state.player.credits = 0;

    expect(game.validateBuy('ore', 1)).toEqual({
      valid: false,
      reason: 'Insufficient credits',
    });
  });
});
```

### Property test example

```javascript
// tests/property/karma-clamping.property.test.js
/**
 * Feature: danger-system, Property 12: Karma Clamping
 * Validates: Requirements 9.1, 9.2, 9.3, 9.8
 */
import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import { KARMA_CONFIG } from '@game/constants/danger.js';
import { createRealGame } from '../test-utils.js';

describe('Karma Clamping Properties', () => {
  it('stays within bounds after any single modification', () => {
    fc.assert(
      fc.property(fc.integer({ min: -500, max: 500 }), (amount) => {
        const game = createRealGame();
        game.modifyKarma(amount, 'test');
        const karma = game.getKarma();
        return karma >= KARMA_CONFIG.MIN && karma <= KARMA_CONFIG.MAX;
      }),
      { numRuns: 100 }
    );
  });
});
```

Conventions to follow:
- **Tag the file** with the design text that states its rule, in one of two forms. `tests/unit/source-rule-locks.test.js` fails on a property test whose tag doesn't resolve.
  - Spec form, when a `docs/specs/<folder>/design.md` states the rule: `Feature: <folder>, Property <N>: <title exactly as in design.md>`, then `Validates: Requirements <x.y>, …` with the requirements that property lists.
  - Plan form otherwise: `Validates: docs/plans/<file>.md#<heading-slug>`, or the same with `docs/superpowers/specs/`.
  - A new property test needs its design heading first. If no design states the rule, add a short heading stating it to the closest feature design.
- **Pass `{ numRuns: 100 }`** explicitly to `fc.assert` — CLAUDE.md mandates ≥100 iterations.
- **Build state through `GameCoordinator`**, not ad-hoc objects. Property tests exercise the real coordinator the same way integration tests do.
- **Return a boolean predicate** from `fc.property` for clear pass/fail. Use `expect()` for one-shot setup assertions outside `fc.assert`.

Shared test helpers live in `tests/react-test-utils.jsx` (React rendering wrappers) and `tests/test-utils.js` (game-state factories and DOM setup). For a started game, use `createRealGame()` (the real starmap; pass `{ seed }` for repeatable runs) or `createTestGame()` (a small test starmap). Build a `GameCoordinator` by hand only when the test needs a game that has not started yet, for example to load a save into it.

### Mocks

A test that mocks one of our modules can't see that module's behaviour: in
440172a8 a panel test mocked `useGameEvent`, so dropping the panel's event
subscription passed. `tests/unit/no-internal-mocks.test.js` enforces:

- **No `vi.mock` / `vi.doMock` of anything under `src/`.** Render with
  `createRealGame()` (`tests/test-utils.js`) and `createWrapper()`
  (`tests/react-test-utils.jsx`), and change state through the game. A
  component that reads the starmap also needs
  `createWrapper(game, { starmap: noopStarmap })` (`noopStarmap` is in
  `tests/react-test-utils.jsx`).
- **Except the scene** (`@game/engine/scene`): `initScene` needs WebGL, which
  jsdom lacks. The mock spreads the real module and overrides what it must:
  `async (importOriginal) => ({ ...(await importOriginal()), initScene: ... })`.
- **Mock paths are string literals**, so the lock can resolve them.
- **`vi.spyOn` on the real game is fine** for forcing one answer (a "not
  allowed" check, a roll). It fails loudly if the method is renamed.
- **`vi.spyOn` on a `src` module's export is fine too**, including a constant
  through its getter: `vi.spyOn(saveFormat, 'SAVE_FORMAT_VERSION', 'get')`.
  Restore it with `vi.restoreAllMocks()` in `afterEach`; `tests/setup.js`
  only clears mocks.
- **Dev mode:** `setDevMode(on)` (`tests/test-utils.js`) runs the real
  `initDevMode()`. The flag outlives the test, so set it in `beforeEach`.
- **Packages** (`three`, `node:child_process`) may be mocked.

The lock's `LEGACY` list, which once let older files keep their mocks, is
empty. Never add an entry or raise `LEGACY_TARGET_COUNT` from 0: convert the
test instead.

## Troubleshooting

### Port already in use

```bash
lsof -ti:5173 | xargs kill -9
```

### Module resolution errors

```bash
rm -rf node_modules package-lock.json
npm install
```

### Vite cache issues

```bash
rm -rf node_modules/.vite
npm run dev
```

### Three.js scene doesn't render

1. Check browser console for WebGL errors. The map needs WebGL 2.
2. Verify `StarMapCanvas` is mounted (React DevTools).
3. Confirm `initScene` is called exactly once per mount (the `useEffect` with the deps `[game, starData]`).
4. Verify the container ref is attached before scene init.
5. Make sure Three.js resources aren't disposed prematurely on a parent re-render.

### Tests fail after a refactor

1. Run `npm run test:watch` and read the first failing assertion.
2. Check that Bridge Pattern hooks haven't been bypassed (no direct `getState()` in UI code).
3. Confirm subscriptions are cleaned up (`useGameEvent` does this automatically; custom listeners must too).

## Performance

### React

- `React.memo` on panels that re-render frequently.
- `useMemo` / `useCallback` for expensive derivations and stable references.
- React 18 automatic batching covers most multi-update flows.

### Three.js

- Scene initialized once; never re-initialized.
- `requestAnimationFrame` loop runs outside React's render cycle.
- All geometries, materials, textures disposed on unmount.
- Container access via ref, not `document.querySelector`.

### Bundle

- React, Three.js, `intl-messageformat` and the English catalog are split into separate chunks (`vite.config.js`). Every player downloads English, the fallback. Each other language is a chunk of its own, downloaded when a player uses it (`src/i18n/catalog-loaders.js`): `initLocale()` loads the first one before the first render, and `setLocale()` waits for the download before it switches, so `t()` stays synchronous.
- `public/THIRD-PARTY-LICENSES.txt` ships the licence of every bundled package. A test fails when a runtime dependency is added, or its licence changes, without updating it.
- Tree shaking removes unused exports — run `npm run knip` periodically to surface dead code.
- The built page carries a Content-Security-Policy meta tag (`default-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'`), added by a build-only plugin in `vite.config.js`. A meta tag, because `make deploy` copies files to a static host whose headers we don't control. Build only, because the dev server injects inline scripts. So a script, stylesheet, font or image from another origin, or a `data:`/`blob:` URL, works under `npm run dev` and is blocked in production. `tests/unit/build-content-policy.test.js` fails on such a URL in `index.html`, `src` or `css` (a link the player clicks is fine); for one built at runtime, check with `npm run build && npm run preview`. Vite's asset inlining is off (`assetsInlineLimit: 0`) for the same reason.

## Resources

### External docs

- [Vite](https://vitejs.dev/)
- [React](https://react.dev/)
- [Vitest](https://vitest.dev/)
- [React Testing Library](https://testing-library.com/react)
- [fast-check](https://fast-check.dev/)
- [Three.js](https://threejs.org/docs/)

### In-repo

- `CLAUDE.md` — canonical coding standards (constants, rounding, commits, TDD).
- `docs/adding-a-language.md` — how translation works, the rules for messages, and what a new language needs.
- `notes/tramp-freighter.md` — product requirements and design notes.
- `docs/specs/` — older feature specs, kept because property-test tags cite their properties and requirements.
- `docs/specs/react-migration/` — historical migration spec (kept for reference; current architecture is documented above).
