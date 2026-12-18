# Architecture Report — tramp-freighter

* **Date:** 2026-12-18
* **Model:** Claude Opus 5.5 (claude-opus-5-5)
* **PAAD version:** 2.1.0
* **Commit:** 137e3e30fdc458ac5349eace18705b8abe0989a7
* **Languages:** JavaScript (ES modules, JSDoc checked by `tsc --strict`), React 18, Three.js 0.150, Vite 5; Vitest + fast-check for tests
* **Key directories:** `src/game/state/` (coordinator, capabilities, validators), `src/game/state/managers/` (27 domain managers), `src/game/` (rules, config, pure systems), `src/game/data/`, `src/game/engine/` (Three.js), `src/game/utils/`, `src/features/`, `src/hooks/`, `src/i18n/`, `tests/`
* **Scope:** full repository (`src/`, with `tests/` and tooling where relevant)

## Repo Overview

Tramp Freighter Blues is a single-player space trading game that runs entirely in the browser. There is no backend; the game saves to `localStorage`. `src/` holds about 289 source files (~60k lines), and `tests/` about 800 test files (unit, property-based and integration).

The core is the `GameCoordinator` (`src/game/state/game-coordinator.js`). It is a facade and composition root over 27 domain managers. Each manager receives a typed capabilities object instead of references to other managers. React reads state through event hooks (`useGameEvent`/`useInGameEvent` plus `EVENT_STATE_MAP`) and writes through coordinator methods. The game rules live in `src/game/constants.js` and in pure "system" classes such as `TradingSystem`. A versioned save format has a migration chain and a validator layer, `state-validators.js`. Many architecture rules are enforced mechanically, by custom ESLint rules and by tests about the source itself.

## Strengths

### [S-1] One owner per state slice, enforced at runtime
- **Category:** S1 Clear modular boundaries (also S3)
- **Impact:** High
- **Explanation:** Every `get*` capability a manager receives returns a read-only Proxy view, so a write to another manager's slice throws at any depth. The ownership table documents which manager owns which slice. State is shared, but each slice has exactly one write path.
- **Evidence:** `src/game/state/managers/base-manager.js:12-24` (`readOnlyGetters`), excerpt: "`/^get/.test(name) && name !== 'getOwnState' ? (...args) => readOnlyView(cap(...args))`"; `src/game/state/read-only-view.js:44-53` (`readOnlyView`); `src/game/state/capabilities.js:22-50` (STATE SLICE OWNERSHIP table); `tests/unit/state-root-read-only.test.js`
- **Found by:** Structure & Boundaries, Coupling & Dependencies, Integration & Data

### [S-2] Layer direction is clean and lint-enforced
- **Category:** S4 Dependency direction is stable
- **Impact:** High
- **Explanation:** Nothing under `src/game` imports React, features, hooks, components or context, and lint rules forbid it. Hooks may not import features either.
- **Evidence:** `eslint.config.mjs:66-79` (`FEATURE_IN_HOOK`, `UI_IN_GAME`, `RENDER_IN_STATE`), applied at `:347`, `:385`, `:394`; a grep for those imports under `src/game` finds none.
- **Found by:** Coupling & Dependencies

### [S-3] Almost no circular imports
- **Category:** S5 Dependency management hygiene (also S4)
- **Impact:** High
- **Explanation:** A strongly-connected-components scan of runtime imports across 287 `src` files finds exactly one cycle, which is small and harmless (see F-12). The apparent 43-file cycle through `capabilities.js` exists only in JSDoc `import()` types.
- **Evidence:** cycle `src/game/mission-text.js:1` → `src/game/utils/danger-utils.js:17` → `src/game/utils/string-utils.js:9` → `mission-text.js`; `capabilities.js` has no runtime imports.
- **Found by:** Coupling & Dependencies (re-checked independently by the verifier)

### [S-4] Saves survive write failures and multiple open tabs
- **Category:** S12 Resilience patterns
- **Impact:** High
- **Explanation:** A failed write leaves the state dirty and emits `SAVE_FAILED`. Writes are debounced and flushed on `pagehide` and on `visibilitychange→hidden`. A `storage` event from another tab, or a back/forward-cache restore that finds a changed save, suspends writes, and every later change re-announces `SAVES_SUSPENDED`.
- **Evidence:** `src/game/state/managers/save-load.js:45-53` (`suspendSaves`), `:76-95` (`markDirty`), `:119-139` (`_forceSave`), excerpt: "`this._isDirty = true; ... emit(EVENT_NAMES.SAVE_FAILED`"; `src/persistence-lifecycle.js:18-64`; `src/game/state/save-load.js:14-39`
- **Found by:** Integration & Data, Error Handling & Observability, Security & Code Quality

### [S-5] Loading a save is a validated boundary, and a rejected save is never destroyed
- **Category:** S7 Robust error handling
- **Impact:** High
- **Explanation:** Parsed data is typed `RawSave` until `restoreState` takes it through version check, migrations, NaN repair, `checkSave`, `addStateDefaults` and installation, rolling back if anything throws. A rejected save sets `_loadError` and is left in place, and the title screen shows the reason before anything can overwrite it.
- **Evidence:** `src/game/state/game-coordinator.js:791-850` (`restoreState`); `src/game/state/managers/save-load.js:160-195` (`loadGame`, `_failLoad`); `src/features/title-screen/TitleScreen.jsx:39`; `tests/unit/load-failure-safety-net.test.js`, `tests/integration/save-load-compat-safety-net.integration.test.js`
- **Found by:** Integration & Data, Security & Code Quality, Error Handling & Observability

### [S-6] Versioned save format with an enforced migration chain
- **Category:** S6 Consistent API contracts
- **Impact:** High
- **Explanation:** Each migration step stamps the literal version it produces. `applyMigrations` throws if the chain does not end at the current version, so a version bump without its migration fails loudly. ADR 0014 sets the policy that a bump is only for a transform.
- **Evidence:** `src/game/save-format.js:21` (`SAVE_FORMAT_VERSION = '7.0.0'`); `src/game/state/state-validators.js:212` (`MIGRATIONS`), `:244-258` (`applyMigrations`), excerpt: "`Migration chain stopped at ..., expected ...`"; `paad/adrs/0014-*.md`, `paad/adrs/0008-*.md`
- **Found by:** Integration & Data

### [S-7] Unexpected errors reach the player by one route, and a failing subscriber cannot break game logic
- **Category:** S7 Robust error handling (also S8)
- **Impact:** High
- **Explanation:** Each event subscriber runs in its own try/catch, so a broken React listener cannot interrupt a manager's multi-step write. Errors that escape every local handler reach `reportUnexpectedError`. It shows one notice per cooldown window and copes with the clock stepping backwards.
- **Evidence:** `src/game/state/managers/event-system.js:136-143` (`emit`, `onSubscriberError`); `src/error-reporting.js:12-23` (`registerErrorReporting`); `src/game/state/game-coordinator.js:957-971` (`reportUnexpectedError`); `src/game/state/managers/encounter-trigger.js:154-161` (`guarded`)
- **Found by:** Error Handling & Observability, Integration & Data, Coupling & Dependencies

### [S-8] Failure recovery keeps state consistent
- **Category:** S7 Robust error handling
- **Impact:** High
- **Explanation:** Code that can fail midway restores a consistent state before it rethrows. A throwing encounter resolution closes the encounter first, so it cannot come back broken on every reload. A failed restore puts the previous state back, and encounters have their own error boundary.
- **Evidence:** `src/game/state/managers/danger.js:436-445`, excerpt: "`catch (error) { this.closeEncounter(); throw error; }`"; `src/game/state/game-coordinator.js:833-845`; `src/App.jsx:599` (`EncounterErrorBoundary`)
- **Found by:** Error Handling & Observability

### [S-9] High coverage, with floors that fail the build
- **Category:** S11 Testability & coverage
- **Impact:** High
- **Explanation:** Measured coverage is 98.4% of statements, 95.1% of branches and 94.6% of functions. `make all` fails below the floors. Save/load/migration, debt, quests, trading and encounters each have dedicated unit, property and integration suites.
- **Evidence:** `vitest.config.js:46-51` (thresholds 97/93/92/97); `coverage/index.html`; `tests/property/cole-debt*`, `tests/property/check-matches-action.property.test.js`
- **Found by:** Security & Code Quality

### [S-10] Managers depend on capabilities, not on each other
- **Category:** S3 Loose coupling
- **Impact:** Medium
- **Explanation:** Every cross-manager call goes through a named capability lambda that the coordinator builds and tsc checks against a typedef. The only direct import between managers is of a constant.
- **Evidence:** `src/game/state/managers/refuel.js:8`, excerpt: "`import { NPC_DISPLAY_EVENTS } from './npc.js'`"; `src/game/state/game-coordinator.js:118-680` (capability wiring)
- **Found by:** Coupling & Dependencies

### [S-11] Preview and action share one rule function
- **Category:** S13 Domain modeling strength
- **Impact:** Medium
- **Explanation:** Where a panel previews an outcome, it often calls the same rule function the manager applies, so the number shown and the number charged cannot disagree.
- **Evidence:** `src/game/utils/credits.js:38` (`calculateAbandonFee`), used by `src/game/state/managers/mission.js:488,514` and `src/features/missions/MissionBoardPanel.jsx:241`; `src/game/utils/danger-utils.js:288` (`hullDrawsCrew`), used by the threat tier and `encounter-trigger.js:280`
- **Found by:** Structure & Boundaries

### [S-12] Adding an NPC is a data change
- **Category:** S13 Domain modeling strength
- **Impact:** Medium
- **Explanation:** Dialogue reads the game only through a whitelisted `DIALOGUE_API`. At construction, the coordinator checks every name on that whitelist against its own methods. A new NPC is data: an `npc-data.js` entry, a dialogue file, a registry line and catalog text. Story NPCs (Tanaka, Cole) are referenced by id in a few places on purpose.
- **Evidence:** `src/game/state/managers/dialogue.js:27` (`DIALOGUE_API`); `src/game/state/game-coordinator.js:303-325`, excerpt: "`DIALOGUE_API names X, which the game lacks`"; `src/game/game-dialogue.js:84` (`buildDialogueContext`)
- **Found by:** Structure & Boundaries

### [S-13] Pure calculators are split from stateful managers
- **Category:** S2 High cohesion (also S14)
- **Impact:** Medium
- **Explanation:** Price, validation and cargo-stack rules live in static, side-effect-free systems. The managers own the state and call into those systems. `NavigationSystem`, `EconomicEventsSystem` and `InformationBroker` follow the same split.
- **Evidence:** `src/game/game-trading.js:16` (`class TradingSystem`); `src/game/state/managers/trading.js:132,367,629`
- **Found by:** Structure & Boundaries

### [S-14] Config discipline enforced by lint
- **Category:** S9 Configuration discipline
- **Impact:** Medium
- **Explanation:** `no-magic-numbers`, plus a declarator selector that catches `const X = 5`, keeps numbers in the four config modules and `src/game/data/`. `src` has exactly one disable comment for this rule, and it is justified.
- **Evidence:** `eslint.config.mjs:103-115`, `:185`, excerpt: "`'no-magic-numbers': ['error', { ignore: [0, 1, -1, 2, 100] }]`"; `src/game/engine/game-animation.js:104`
- **Found by:** Error Handling & Observability

### [S-15] Each check is pinned to its action by tests
- **Category:** S11 Testability & coverage (also S7)
- **Impact:** Medium
- **Explanation:** A property test fails when a `validate*`/`can*` check is not tied to the action it guards. The inspection fine preview is tested against the real resolvers, and lint bans `saveGame()` in managers.
- **Evidence:** `tests/property/check-matches-action.property.test.js`; `tests/unit/inspection-fine-debt-ui-matches-game.test.js`; `eslint.config.mjs:24`
- **Found by:** Error Handling & Observability

### [S-16] Observability fits a game with no backend, and is documented
- **Category:** S8 Observability present
- **Impact:** Medium
- **Explanation:** ADR 0004 sets the logging rule, managers prefix their logs with the class name, and log messages carry ids. The test setup fails any test that logs an unexpected warning or error. Faults the player needs to know about are surfaced on screen (see S-4, S-5, S-7).
- **Evidence:** `paad/adrs/0004-no-console-allows-warn-and-error.md`; `src/game/state/managers/base-manager.js:58-77`; `tests/setup.js:51-58`
- **Found by:** Error Handling & Observability

### [S-17] Action and validation results share typed shapes
- **Category:** S6 Consistent API contracts (also S14)
- **Impact:** Medium
- **Explanation:** Validators return `{valid, reason}`, and actions return `{success:false, reason}` or `{success:true, ...}`. The action hooks are typed as `GameCoordinator['method']`, so a signature change breaks the hook at type-check time. NPCManager's `{success, message?}` is a minor exception.
- **Evidence:** `src/hooks/useTradeActions.js:12,38`, excerpt: "`buyGood: (goodType, quantity) => game.buyGood(goodType, quantity)`"; `src/game/state/managers/trading.js` (`buyGood`/`sellGood`)
- **Found by:** Integration & Data, Structure & Boundaries

### [S-18] Repeated actions are guarded by state
- **Category:** S12 Resilience patterns
- **Impact:** Medium
- **Explanation:** A double click or repeated dispatch has no extra effect. Arrival clears `pendingArrival` before it applies docking effects, an encounter is a persisted state machine that refuses a second open, and jobs are looked up by id.
- **Evidence:** `src/game/state/managers/navigation.js:241-243,289-290` (`processArrival`); `src/game/state/managers/danger.js:387-390`, excerpt: "`An encounter is already open`"
- **Found by:** Integration & Data

### [S-19] Test seams are deliberate and enforced
- **Category:** S11 Testability & coverage
- **Impact:** Medium
- **Explanation:** `createRealGame({seed})` builds a real coordinator on the real map. ADR 0017's ban on mocking the project's own modules is enforced by a ratcheting test, and randomness and the wall clock are injectable through `SeededRandom` and `now()`.
- **Evidence:** `tests/test-utils.js:63` (`createRealGame`); `tests/unit/no-internal-mocks.test.js:587` (`LEGACY_TARGET_COUNT = 96`); `eslint.config.mjs:35-36` (Math.random ban); `src/game/utils/clock.js`
- **Found by:** Security & Code Quality

### [S-20] No secrets, no outbound network calls, no HTML injection points
- **Category:** S10 Security built-in
- **Impact:** Medium
- **Explanation:** The only `fetch` is the dev-only `.dev` probe, `src` contains no `dangerouslySetInnerHTML`, `innerHTML` or `eval`, and rich i18n text is assembled as React fragments. The one piece of player-entered text, the ship name, is sanitized in the domain layer.
- **Evidence:** `src/game/utils/dev-mode.js:26`; `src/i18n/with-elements.jsx`; `src/game/utils/string-utils.js:21` (`sanitizeShipName`)
- **Found by:** Security & Code Quality

### [S-21] Reads mostly have no side effects
- **Category:** S6 Consistent API contracts
- **Impact:** Low
- **Explanation:** For an NPC with no stored state, `getNPCState` returns a read-only default without storing it. The one getter that writes is listed as F-22.
- **Evidence:** `src/game/state/managers/npc.js:144-150` (`getNPCState`), excerpt: "`readOnlyView(this._defaultNPCState(...))`"
- **Found by:** Error Handling & Observability

### [S-22] Dependency hygiene
- **Category:** S5 Dependency management hygiene
- **Impact:** Low
- **Explanation:** The package has four runtime dependencies and a committed lockfile, and knip reports nothing unused.
- **Evidence:** `package.json` `dependencies` (intl-messageformat, react, react-dom, three); `knip.json`
- **Found by:** Coupling & Dependencies

### [S-23] Adding a commodity is a local change
- **Category:** S14 Simple, pragmatic abstractions
- **Impact:** Low
- **Explanation:** Game logic iterates `COMMODITY_TYPES`. Outside `constants.js`, the economic-events data and the instructions text, no code names a specific good.
- **Evidence:** `src/game/constants.js` (`COMMODITY_TYPES`, `BASE_PRICES`); `src/game/data/economic-events.js`
- **Found by:** Structure & Boundaries

### [S-24] Dead-code and duplication checks run with no ignore list
- **Category:** S5 Dependency management hygiene
- **Impact:** Low
- **Explanation:** knip runs with no ignore list and reports nothing. jscpd fails the build above 1% duplication (currently 0.96%). Both run in `make all`.
- **Evidence:** `knip.json`; `package.json:21` (`jscpd src ... --threshold 1.0`)
- **Found by:** Security & Code Quality

1 security finding(s) written to paad/security/agentic-architecture-2026-12-18-tramp-freighter.md

## Flaws/Risks

### [F-1] Jump Warning lists risk factors the pirate formula doesn't apply, and leaves out one it does
- **Category:** 25 Business logic in the UI
- **Impact:** Medium
- **Explanation:** The pirate percentage comes from the game, but the dialog rebuilds its "Risk Modifiers" list from its own conditions. Case 1: with 10 grain in the hold (far below the 15,000 threshold), the formula applies no cargo multiplier, yet the dialog still shows "Cargo value affects pirate encounter chance". Case 2: illegal mission cargo multiplies the chance by 1.3, and no factor line says so. The player is given wrong reasons for the odds.
- **Evidence:** `src/features/danger/DangerWarningDialog.jsx:193`, excerpt: "`{cargo.length > 0 && (`"; `src/game/state/managers/danger.js:169-173`, excerpt: "`if (holdValue >= HIGH_VALUE_THRESHOLD) ... else if (holdValue >= LOW_VALUE_THRESHOLD)`", and `:196-198` (`ILLEGAL_CARGO_PIRATE_MULTIPLIER`); `src/game/constants.js:947`
- **Found by:** Error Handling & Observability
- **Status:** Fixed
- **Status reason:** `DangerManager.pirateEncounterOdds` returns the chance and the ids of the multipliers it applied from one pass; `previewEncounterChances` passes them on as `pirateFactors`, and the Jump Warning draws only those, adding a line for illegal job cargo
- **Status date:** 2026-12-18 UTC
- **Status commit:** 659c6770

### [F-2] Pirate Intel Offer is an orphaned contract: the UI and the game gate on different keys, and nothing writes either
- **Category:** 17 No clear ownership of data (also 31)
- **Impact:** Medium
- **Explanation:** The panel shows the option only when `INTELLIGENCE_CHANGED` yields a non-empty `world.intelligence`, while the resolver gates on `world.flags.hasPriorIntel`. No code writes either key or emits the event, and neither slice is in the ownership table. The player never sees the Intel Offer, and writing just one of the keys would not enable it. This is already on the backlog (commit 880044ee); what this report adds is the structural cause, one concept stored under two unrelated keys.
- **Evidence:** `src/features/danger/NegotiationPanel.jsx:54,71` (`useInGameEvent(EVENT_NAMES.INTELLIGENCE_CHANGED)`, `hasIntelligence`); `src/game/state/event-state-map.js:75`, excerpt: "`state.world.intelligence || {}`"; `src/game/state/managers/negotiation.js:250-252`; `src/game/state/game-state.d.ts:110-113` ("nothing writes it yet")
- **Found by:** Structure & Boundaries, Coupling & Dependencies
- **Status:** Fixed
- **Status reason:** Removed the unreachable Intel Offer: the panel option and status line, `intel_offer` from the negotiation choices, `resolveIntelOffer`, `NEGOTIATION_CONFIG.INTEL_OFFER`, the `getHasPriorIntel` capability, `INTELLIGENCE_CHANGED` and its map entry, `world.intelligence`/`world.flags` from the d.ts, and their catalog keys. A future intel feature starts from a design with one owned key and a writer
- **Status date:** 2026-12-18 UTC
- **Status commit:** 57a13896

### [F-3] The save validator's encounter-type list is maintained by hand
- **Category:** 9 Shotgun surgery
- **Impact:** Low
- **Explanation:** `ENCOUNTER_TYPES` is a plain string array, not derived from the `EncounterData` union. If a new encounter type is added everywhere except this list, a save taken during that encounter fails `isValidOpenEncounter` and the whole save is rejected. The list and the union agree today, and tests round-trip three of the four types.
- **Evidence:** `src/game/state/state-validators.js:63-68`, excerpt: "`const ENCOUNTER_TYPES = ['pirate','inspection','mechanical_failure','distress_call']`"; `src/game/state/game-state.d.ts:715-719`; `state-validators.js:649` (`isValidOpenEncounter`)
- **Found by:** Structure & Boundaries
- **Status:** Fixed
- **Status reason:** The validator's list is now derived from `ENCOUNTER_TYPE_SET`, a `Record<EncounterData['type'], true>`, so `npm run typecheck` (part of `make all`) fails when a type is added to the `EncounterData` union but not to the list (TS2741), or listed but not in the union (TS2353). Every write path to an open encounter is typed with the union, so only a loaded save reaches this check. No behaviour change; `save-hold-warning-jump-safety-net` round-trips all four types through a reload
- **Status date:** 2026-12-18 UTC
- **Status commit:** 4874042a

### [F-4] Load-time repairs change player data without telling the player
- **Category:** 20 Weak error handling strategy
- **Impact:** Low
- **Explanation:** A save with null (NaN) credits loads with credits reset to 0, and unknown upgrade or quirk ids are dropped. Each repair only writes to the console; the player is told nothing. Other load problems do reach the screen. Rated Low because the NaN source (issue #57) is fixed.
- **Evidence:** `src/game/state/game-coordinator.js:803-806`, excerpt: "`console.warn('Save had corrupted credits (NaN), resetting to 0')`", and `:812-819`; `src/game/state/state-validators.js:115-127` (`validateShipConfigIds`)
- **Found by:** Error Handling & Observability
- **Status:** Fixed
- **Status reason:** `restoreState` returns `repairs`, the `LoadRepair` ids (`credits`, `stats`, `quirks`, `upgrades`) of each repair that dropped or reset player data; `addStateDefaults` takes an optional set for the quirk and upgrade drops. `SaveLoadManager` keeps them beside `_loadError`, exposed as `getLoadRepairs()`, and the title screen lists them in a `role="status"` notice above Continue (checked in the built app). The console warnings stay. Lifetime (corrected after review, 1e1cdac1): repairs are reset on load and cleared when the player continues or starts a new game (`clearLoadRepairs()` in `resumeGame`/`initNewGame`); a save written meanwhile clears only `_loadError` and keeps them. When Continue's reload finds a repair the first load did not, the title screen stays up to show it (d6306eb4)
- **Status date:** 2026-12-18 UTC
- **Status commit:** 7c223f9d, 1e1cdac1, d6306eb4

### [F-5] The UI re-derives game rules for previews
- **Category:** 25 Business logic in the UI
- **Impact:** Low
- **Explanation:** Structural only. The inspection reputation preview re-sums the same constants as `resolveInspectionCooperate`, and unlike the fine preview it is tested only against literal values. A change to how the resolver combines penalties would therefore leave the preview wrong with its tests still passing. RepairPanel picks its tier label by comparing to `FREE_REPAIR_LIMITS.family`. Both copies agree today.
- **Evidence:** `src/features/danger/inspectionUtils.js:50-72` (`cooperateRepPreview`); `src/game/state/managers/inspection.js:156-193` (`resolveInspectionCooperate`); `tests/unit/inspection-panel-utils.test.js:150-170`; `src/features/repair/RepairPanel.jsx:549-553`
- **Found by:** Structure & Boundaries, Error Handling & Observability
- **Status:** Fixed
- **Status reason:** `cooperateRepChange` in `danger-utils.js` holds how the Cooperate reputation changes add up; `resolveInspectionCooperate` applies it and `cooperateRepPreview` builds its lines from it. `canGetFreeRepair` returns the granting `tier`, which RepairPanel reads instead of comparing limits. `inspection-rep-preview-matches-game.test.js` checks the preview against applied outcomes
- **Status date:** 2026-12-18 UTC
- **Status commit:** 6516983b

### [F-6] Managers return translated text as the failure result
- **Category:** 13 Inconsistent boundaries (also 34)
- **Impact:** Low
- **Explanation:** Structural only. 18 managers import `t`, and 127 sites return `reason: t(...)`. The kind of failure therefore exists only as localized text plus ad-hoc flags such as `alreadyJumping`, and a caller that needs to branch on the reason has nothing stable to compare. No caller compares reason text today, so ADR 0019 is not violated. The save module adds a second convention: `saveGame` returns `{success:false, error}`, while `loadGame` logs and returns `null`.
- **Evidence:** `src/game/state/managers/trading.js`, excerpt: "`reason: t('game.trade.noCargoSpace')`"; `src/game/state/game-coordinator.js:1109-1110` (`alreadyJumping`), read at `src/features/navigation/SystemPanel.jsx:187`; `src/game/state/save-load.js:36-38,64,79`
- **Found by:** Structure & Boundaries, Coupling & Dependencies, Error Handling & Observability
- **Status:** Fixed
- **Status reason:** A refusal now carries its catalog key. `refusal(key, params)` (`src/game/utils/refusal.js`) returns `{reason, reasonKey, reasonParams}`. All 128 `reason: t(...)` sites in game code spread it, and 27 pass-through sites use `reasonOf()`. Three helpers that returned bare text (`favorRefusal`, `notHereReason`, `completionBlocker`) now return the same shape. Panels that kept refusal text in React state (Trade, Finance, Upgrades, Mission Board, Cargo Manifest, Info Broker, Repair, Dialogue picker) keep the refusal and draw it through `messageText()` (`src/components/message-text.js`), so it follows a language switch. SystemPanel branches on `reasonKey === 'game.nav.alreadyJumping'`. `tests/unit/refusal-keys.test.js` locks both rules. The 63 safety-net assertions that compare a whole refusal with `toEqual` gained `reasonKey`/`reasonParams`, with every expected text unchanged, at the user's decision. Not covered: the `alreadyJumping` flag stays, because a safety-net test pins it. Params that already hold translated text (e.g. a tier name) stay in the old language after a switch. Success messages that panels store as text are unchanged. `saveGame`/`loadGame` keep their own convention on purpose: they carry an error for the log, not text for the player
- **Status date:** 2026-12-19 UTC
- **Status commit:** 9f78aab9

### [F-7] Components write through `useGame()` while the docs say writes go through action hooks
- **Category:** 13 Inconsistent boundaries (steering-file contradiction)
- **Impact:** Low
- **Explanation:** Structural only. DEVELOPMENT.md's table says every state mutation goes through `useGameAction()` or a feature hook. Several components call mutating coordinator methods directly. Compared line by line, the bypass skips nothing, because the hooks are pure pass-throughs. The docs and the code disagree, and the hook layer adds no behaviour. `useGameAction` also exposes a raw `updateCredits` setter that no UI code uses.
- **Evidence:** `src/features/narrative/NarrativeEventPanel.jsx:49` (`game.resolveNarrativeChoice`); `src/features/navigation/CameraControls.jsx:66,114` (`game.setPreference`); `src/App.jsx:282,303,316,336,443,448,471` (`initNewGame`, `updateShipName`, `dock`, `undock`, `markVictory`, `enterPostCredits`); `DEVELOPMENT.md:122,132`; `src/hooks/useGameAction.js:79`
- **Found by:** Structure & Boundaries, Coupling & Dependencies
- **Status:** Fixed
- **Status reason:** The docs now match the code: the UI writes by calling the coordinator's methods on `useGame()`, and the coordinator gates them. Deleted `useGameAction` and the seven `use*Actions` hooks (all pass-throughs, `dock`/`undock`/`updateCredits` unused) and moved their 14 consumers to `game.x()`; `repair` became `repairShipSystem` and `dismissRestrictedHint` an inline `setPreference('restrictedExplained', true)`. Deleted the tests that pinned only the hook layer; the refuel-emits-events property moved to `actions-trigger-events.property.test.js` and calls the game. CLAUDE.md, DEVELOPMENT.md and AGENTS.md updated. Not done: a type that keeps dev-only setters (`setCredits`, `devTeleport`) out of ordinary screens, which neither the old hooks nor this change enforce
- **Status date:** 2026-12-18 11:37 UTC
- **Status commit:** 3296be8a

### [F-8] Star and wormhole data are partly injected and partly imported
- **Category:** 23 Dependency injection misuse
- **Impact:** Low
- **Explanation:** Structural only. The coordinator takes `starData` and `wormholeData` as constructor parameters. But Cole's favor destinations come from a module-global graph built from the static data. So a coordinator built on test data still picks favors from the real 99-system map, and the parameter suggests an isolation that isn't there. Production passes the same data, so players see no difference.
- **Evidence:** `src/game/state/game-coordinator.js:88-99` (constructor); `src/game/state/managers/debt.js:12,680-681` (`favorDestinations` → `getReachableSystems`); `src/game/utils/wormhole-graph.js:2-3,259-292` (`getDefaultGraph`)
- **Found by:** Structure & Boundaries, Coupling & Dependencies
- **Status:** Fixed
- **Status reason:** The module-global graph had four readers, not one: Cole's favors (`debt.js`), the dock rumor (`narrative-events.js`), and, through `isWormholeConnected`, economic events (`game-events.js`) and Info Broker rumors (`game-information-broker.js`). The Debt, EventEngine, Events and InfoBroker managers now get `wormholeData` through their capabilities, as MissionManager already did, and each path calls `getWormholeGraph(starData, wormholeData)`; `isWormholeConnected`, `updateEvents`, `generateRumor` and `generateContent` take the map. `getDefaultGraph`, its three wrappers, `_resetCacheForTesting` and the static data imports are gone from `wormhole-graph.js`, so nothing can read the built-in map by default. The dock rumor's `reachableIds.delete(currentSystem)` was dead (the graph never lists the origin) and is removed. Two tests stopped mocking the data modules and left the internal-mocks LEGACY list (93 → 89 targets). A golden test pins the seeded favor picks on the real map, unchanged
- **Status date:** 2026-12-18 UTC
- **Status commit:** e53d46e9

### [F-9] Two hand-kept lists map state to events
- **Category:** 9 Shotgun surgery
- **Impact:** Low
- **Explanation:** Structural only. The resync emitter `_emitAllStateEvents` and `EVENT_STATE_MAP` are separate lists, and they already differ: `INTELLIGENCE_CHANGED` appears only in the map, and the two read fuel capacity from different sources. Three tests catch any drift, so the cost is double maintenance for each new state event, not silent drift.
- **Evidence:** `src/game/state/game-coordinator.js:878-927` (`_emitAllStateEvents`); `src/game/state/event-state-map.js:34,75`; `tests/unit/default-state-sources.test.js`, `tests/unit/state-shape-safety-net.test.js`, `tests/unit/event-state-map.test.js`
- **Found by:** Structure & Boundaries, Coupling & Dependencies
- **Status:** Fixed
- **Status reason:** `_emitAllStateEvents` now loops over `EVENT_STATE_MAP` and emits a JSON deep copy of each object payload, so the map is the only list, a new state event is one map entry, and fuel capacity is read from one source (`state.ship.fuelCapacity`, which load recomputes from the upgrades). The hand-written 23-emit list, its per-event copy rules and its unreachable slice guards are gone. Earlier partial fix: the F-2 fix removed `INTELLIGENCE_CHANGED` (57a13896)
- **Status date:** 2026-12-18 UTC
- **Status commit:** f1b72f36

### [F-10] The pending narrative event lives only in React, and `resolveNarrativeChoice` trusts whatever it is given
- **Category:** 17 No clear ownership of data
- **Impact:** Low
- **Explanation:** Structural only. Encounters live in saved state, but the narrative queue is React `useState`, and the coordinator applies whatever event and choice the caller passes without checking that the event is pending. That conflicts with CLAUDE.md's rule to gate an action in its coordinator or manager. A reload while a narrative panel is open drops the event. No double-apply path was found.
- **Evidence:** `src/App.jsx:411-421` (`narrativeQueue`); `src/game/state/game-coordinator.js:2262-2297` (`resolveNarrativeChoice(event, choice)`); `src/game/state/managers/encounter-trigger.js:186-188`
- **Found by:** Integration & Data
- **Status:** Fixed
- **Status reason:** `EventEngineManager` owns the queue: `world.narrativeEvents.pending` saves ids only, and the steps are rebuilt from their definitions on load, so no `t()` text enters the save (ADR 0019). `queueNarrative` replaces `EncounterTriggerManager.emitNarrative`; `announce` emits `NARRATIVE_EVENT_TRIGGERED` with the head (or null) and drops ids that no longer name a narrative event, so old saves load without a migration. `resolveChoice` throws unless the event is the step on screen and the choice is one of its own. App reads `game.getCurrentNarrative()` instead of keeping a `useState` queue. Tests queue their fixtures through `showNarrative` in `tests/test-utils.js`; no safety-net assertion changed. A reload partway through a chain restarts it at the first step, which is accepted and not covered by a test
- **Status date:** 2026-12-18 09:32 UTC
- **Status commit:** bcef30b3

### [F-11] The coordinator holds use-case logic beyond delegation
- **Category:** 2 God object
- **Impact:** Low
- **Explanation:** Structural only. The large delegation surface is the intended facade. The issue is a few cross-manager use cases that live in the facade instead of in a manager. `resolveNarrativeChoice` checks the chain, applies the outcome, sets flags, marks the event fired, sets the cooldown and marks the save dirty, all in the coordinator. It was moved out of the UI on purpose (7061cc94).
- **Evidence:** `src/game/state/game-coordinator.js:2262-2297` (`resolveNarrativeChoice`); `:1491` (`getStatsSnapshot`)
- **Found by:** Structure & Boundaries
- **Status:** Fixed
- **Status reason:** `EventEngineManager.resolveChoice` applies a narrative choice, since every write it makes lands in that manager's `world.narrativeEvents` slice; it takes outcomes through a new late-bound `applyEncounterOutcome` capability, as DangerManager does. `StateManager.getStatsSnapshot` builds the stats snapshot. Both coordinator methods are one-line delegates. `narrative-event-panel.test.jsx` now renders with a real game and checks what the panel shows (off the LEGACY list, target 96 → 94); one spy in `multi-step-commit-safety-net` moved to `saveLoadManager.markDirty`, because the engine holds a bound `markDirty`
- **Status date:** 2026-12-18 08:59 UTC
- **Status commit:** bcb180f1

### [F-12] A generic utility module depends on domain text, which closes the only import cycle
- **Category:** 29 "Utility" dumping ground (also 5)
- **Impact:** Low
- **Explanation:** Structural only. `string-utils.js` mixes generic helpers with mission-text builders, so a generic utility depends on a domain module. That closes the cycle `danger-utils → string-utils → mission-text → danger-utils`, which is harmless only because every use sits inside a function body. `danger-utils.js` has 23 exports, including the general `standingChange` that debt and missions use.
- **Evidence:** `src/game/utils/string-utils.js:9` (imports `missionText`), `:80` (`formatFailedJob`), `:112` (`eventTimeLeft`); `src/game/utils/danger-utils.js:17`; `src/game/mission-text.js:1`
- **Found by:** Structure & Boundaries, Coupling & Dependencies
- **Status:** Fixed
- **Status reason:** `formatFailedJob` moved into `mission-text.js` beside `missionText`, so `string-utils` imports only constants and i18n and the cycle is gone. `tests/unit/no-import-cycles.test.js` fails on any import cycle in `src`, reading imports with TypeScript's `preProcessFile` and resolving them with the Vite-alias resolver now shared from `tests/module-paths.js`. `standingChange`, `isFaction` and `assertFaction`, used by the trading, debt, mission, outcome and danger managers and by the state validators, moved to `utils/standing.js`; `danger-utils` drops from 24 exports to 21. `eventTimeLeft` stays in `string-utils`: it imports nothing from the domain. `danger-utils` still mixes inspection, threat and karma rules
- **Status date:** 2026-12-18 12:09 UTC
- **Status commit:** 3d561de0

### [F-13] A few module-level mutable globals
- **Category:** 1 Global mutable state
- **Impact:** Low
- **Explanation:** Structural only. The active locale and the dynamically scoped `sharedParams` are module globals. `withParams` restores the params in `finally`, but an async callback inside it would leak them. Modal also keeps a module-level open count. All are small and intentional, and the coordinator itself is not a module global.
- **Evidence:** `src/i18n/index.js:48` (`let locale`), `:59` (`let sharedParams`); `src/components/Modal.jsx:2` (`let openModalCount`)
- **Found by:** Structure & Boundaries
- **Status:** Fixed
- **Status reason:** `openModalCount` is gone: Modal's overlay carries `data-scroll-lock`, and a closing modal unlocks the page only when no such overlay remains, so the lock reads the DOM instead of a mirror count (the other `data-modal-overlay` panels never lock scroll, hence a separate marker). `withParams` throws when its callback returns a promise, the case where the params would be lost mid-callback. `locale` stays a module global on purpose: it is the external store `useSyncExternalStore` subscribes to, one language per page
- **Status date:** 2026-12-18 UTC
- **Status commit:** a9a5bfb6

### [F-14] Construction order relies on late-bound lambdas
- **Category:** 27 Temporal coupling
- **Impact:** Low
- **Explanation:** Structural only. Capability lambdas refer to managers that are built later in the constructor. That is safe only because no manager constructor calls a capability, and nothing enforces it; tsc cannot see that a field is still undefined.
- **Evidence:** `src/game/state/game-coordinator.js:134-136`, excerpt: "`assignShipQuirks: (rng) => this.shipManager.assignShipQuirks(rng)`"; `:214-215` ("DangerManager is built later; the arrow reads it only once called")
- **Found by:** Coupling & Dependencies
- **Status:** Fixed
- **Status reason:** The premise "no manager constructor calls a capability" was false: EncounterTriggerManager and QuestManager subscribed to events in their constructors, which was safe only because the event system is built first. Those subscriptions moved to a `start()` on each manager, which the coordinator calls once every manager exists (QuestManager first, keeping the old subscription order). `tests/unit/manager-constructors-call-no-capability.test.js` fails on a capability call in any manager constructor, and DEVELOPMENT.md states the rule. Construction order no longer matters. Not covered: the check is syntactic, so a constructor calling its own method that then calls a capability would pass. Today no constructor calls any method but `super`
- **Status date:** 2026-12-18 UTC
- **Status commit:** 27ff0544

### [F-15] The jump guard is a non-reentrant boolean
- **Category:** 27 Temporal coupling
- **Impact:** Low
- **Explanation:** Structural only. `beginJump`/`endJump` set and clear one flag. If `updateTimeWithChecksHeld` ever ran inside a jump, its `finally { endJump() }` would turn time checks back on partway through. No call nests today.
- **Evidence:** `src/game/state/managers/encounter-trigger.js:75-81` (`beginJump`/`endJump`); `src/game/state/game-coordinator.js:2217-2223` (`updateTimeWithChecksHeld`)
- **Found by:** Coupling & Dependencies
- **Status:** Fixed
- **Status reason:** `EncounterTriggerManager.withTimeChecksHeld(work)` replaces the `beginJump`/`endJump` pair. It holds time checks while `work` runs and restores the previous hold in `finally`, so a hold inside a hold releases only when the outer one ends, and no caller can forget the end or get the order wrong. The jump body (`navigation.js`) and `updateTimeWithChecksHeld` run inside it; the coordinator's `beginJump`/`endJump` and their `mutators-mark-dirty` exemptions are gone. Structural only: an instrumented full-suite run saw 563 holds, all at depth 1. New tests cover a nested hold and a hold whose work throws
- **Status date:** 2026-12-18 UTC
- **Status commit:** 4e56ce46

### [F-16] Read-only protection depends on method names
- **Category:** 6 Leaky abstractions
- **Impact:** Low
- **Explanation:** Structural only. Only capabilities whose names match `/^get/` are wrapped, and the guard test filters on the same pattern. A `find*` capability returning a live slice would pass both, and so would anything reached through the nested `dialogueApi` object. Today the coordinator getters behind `dialogueApi` return views themselves, so nothing leaks.
- **Evidence:** `src/game/state/managers/base-manager.js:17-18`; `tests/unit/state-root-read-only.test.js:98-101`; `src/game/state/game-coordinator.js:302-325` (`dialogueApi`)
- **Found by:** Coupling & Dependencies
- **Status:** Fixed
- **Status reason:** `BaseManager` wraps every capability's result except `getOwnState`, whatever its name, and the functions of an API object such as `dialogueApi` too (`readOnlyResults`, `isApi`). That closed two non-`get` capabilities that handed out live state (`restoreState`'s root, `processDebtTick`'s pending-favor mission), though their callers ignored it. Wrapping more meant more views could be stored back into state, which this fix had to guard: `DangerManager._writeOpenEncounter` stores a JSON copy (it had already been storing the spread view on every pirate fight, fixed in be59c231), and the dialogue display stores a copy of the reputation tier, which was also the shared `REPUTATION_TIERS` entry. `tests/unit/capability-views.test.js` pins the rule by kind; `tests/integration/no-views-in-state.integration.test.js` fails on any view left in state after a pirate fight, a distress call or each NPC's greeting. The safety-net test's `/^get/` filters are unchanged and now narrower than the code
- **Status date:** 2026-12-18 12:50 UTC
- **Status commit:** 55b0cdbe

### [F-17] Event payloads hand live nested state to the UI
- **Category:** 17 No clear ownership of data
- **Impact:** Low
- **Explanation:** Structural only. Managers cannot write each other's slices, but React subscribers receive shallow copies whose nested arrays and records are the live ones. Only the useState lint and review keep a component from mutating game state through them. No component does so today.
- **Evidence:** `src/game/state/managers/mission.js` (emits `{ ...missions }`); `src/game/state/game-coordinator.js:903-919`; `src/hooks/useGameEvent.js:68-79`; `src/game/state/managers/debt.js:792-796` ("payloads skip readOnlyView")
- **Found by:** Integration & Data
- **Status:** Fixed
- **Status reason:** `EventSystemManager.emit` hands every subscriber `readOnlyView(payload)`, so a write to any payload at any depth throws instead of reaching state (`tests/unit/event-payload-read-only.test.js`); `useGameEvent`'s first value, a top-level copy read before any event, is wrapped the same way (4bb9e7ca), so it matches every emitted payload. Views are cached per object, so re-render behaviour is unchanged (`tests/unit/use-game-event-nested-payload.test.jsx`, `use-game-event-fresh-payload.test.jsx`). The F-9 fix had already made the load/new-game resync emit deep copies. Two tests that proved isolation by writing to a payload now expect the write to throw
- **Status date:** 2026-12-18 UTC
- **Status commit:** 68922a08

### [F-18] Adding a save field touches several hand-kept places
- **Category:** 9 Shotgun surgery
- **Impact:** Low
- **Explanation:** Structural only. A new field in a manager's slice needs changes in the manager, `game-state.d.ts`, `addStateDefaults`, the structure checks and, for ship/player/world, `initialization.js`. Shared `createDefault*` factories cover only some slices. About 40 `fix(save…)` commits since November show where this effort goes.
- **Evidence:** `src/game/state/state-validators.js:267-333` (`createDefault*`), `:976` (`addStateDefaults`); `src/game/state/managers/initialization.js`; `src/game/state/game-state.d.ts`
- **Found by:** Integration & Data
- **Status:** Fixed
- **Status reason:** The report counted three places; there were four, since `findStructureProblem` also held a hand-written type check per optional field. `OPTIONAL_SAVE_FIELDS` (`state-validators.js`) now declares the 15 plain optional fields (path, type check, load default) once. `findStructureProblem` checks them per section, and `addStateDefaults` fills them first through `fillOptionalFields`, replacing about 13 hand-written checks and 15 fills. `tests/unit/optional-save-fields.test.js` requires a new game to set every row and pins each check's message. DEVELOPMENT.md says what a new field needs: one row, its type and its new-game value. What loads is unchanged; the 23-case safety net passes as written. Not covered: section merges (`createDefault*`), repairs (price knowledge, capacities, mission cargo, finance fields, `pendingArrival`) and the `game-state.d.ts` type stay hand-written. When a save has several problems, the first one reported within a section can differ from before
- **Status date:** 2026-12-19 UTC
- **Status commit:** 881360fb

### [F-19] Emitter and subscriber payload contracts are declared separately
- **Category:** 24 Inconsistent API contracts
- **Impact:** Low
- **Explanation:** Structural only. The emit side types only a few events, and the subscribe side asserts its types through `EventValue`. tsc therefore cannot check an emitter against what `useGameEvent` promises. The emitters sampled match today.
- **Evidence:** `src/game/state/managers/event-system.js:9-13` (`EventPayloads`); `src/hooks/useGameEvent.js` (`EventValue`, `DirectEventPayloads`); `src/App.jsx:417` (hand cast)
- **Found by:** Integration & Data
- **Status:** Fixed
- **Status reason:** `EventPayloads` (`event-system.js`) is now the one payload declaration: every `EVENT_STATE_MAP` event typed as its extractor's return type, plus the direct-data and other typed events keyed by `EVENT_NAMES`. `EmitFn` and `useGameEvent`'s `EventValue`/`MappedEventValue` all read it, and `DirectEventPayloads` is gone, so tsc rejects an emitter that drifts from what subscribers are told (`tests/unit/event-payload-types.test.js`). No emitter needed changing. The `App.jsx` hand cast the evidence cites had already gone with the F-10 fix
- **Status date:** 2026-12-18 UTC
- **Status commit:** c11f5ec2

### [F-20] Two warning conventions
- **Category:** 34 Inconsistent error/logging conventions
- **Impact:** Low
- **Explanation:** Structural only. `BaseManager.warn` prints only in dev mode, yet real data problems go through it. A sibling site in ShipManager calls `console.warn` directly because it must always print. ADR 0004 itself notes that nothing stops the wrong one being picked.
- **Evidence:** `src/game/state/managers/base-manager.js:66-68` (`warn` → `devWarn`); `src/game/state/managers/mission.js:541,549`; `src/game/state/managers/ship.js:853` ("Always printed")
- **Found by:** Error Handling & Observability
- **Status:** Fixed
- **Status reason:** `BaseManager.warn` always prints, like `error`; a manager's dev-only note goes through `log`. The routine reputation clamp (`npc.js`) moved to `log`; the fault sites (unknown queued narrative, a failure penalty naming an unknown NPC or faction, an unknown installed upgrade) now print in production. The `ship.js` direct `console.warn` went with F-21. `EventSystemManager` is not a `BaseManager`, so its direct `console.warn` stays; it already always printed. `dev-logger.js` header and an ADR 0004 amendment state the rule. Developer-approved: the two base-manager tests that pinned a silent `warn` outside dev mode now assert it prints; two tests that hit a real stale-data path mock `console.warn`, with their assertions unchanged. Outside managers, nothing yet stops a `console.warn` where `devWarn` would do
- **Status date:** 2026-12-18 UTC
- **Status commit:** 2445a856

### [F-21] `updateCargo` warns but still writes a malformed stack, which the loader later rejects
- **Category:** 20 Weak error handling strategy
- **Impact:** Low
- **Explanation:** Structural only. A stack missing `good`, `qty` or `buyPrice` is logged and then saved anyway. On the next load, the whole save is rejected for that stack. A caller bug would therefore surface as an unreadable save, not at the call that caused it. No current caller produces such a stack.
- **Evidence:** `src/game/state/managers/ship.js:847-862` (`updateCargo`); `src/game/state/state-validators.js:397-401` (`validateCargoStack`)
- **Found by:** Error Handling & Observability
- **Status:** Fixed
- **Status reason:** `updateCargo` and `updateHiddenCargo` throw, writing nothing, on any stack the loader's `findStackProblem` (now exported) would reject, so a caller's bug fails at the write instead of making the next load refuse the save, and write and load share one rule. The hidden hold had no check before. A probe found no game path that writes such a stack; every hit was a test fixture. Developer-approved test changes: fake goods (`food`, `water`, `fuel_cells`, `minerals`, `sealed_containers`) swapped for real ones; `check-matches-action`'s `unpriced` good became `registered_freight`, a real good no market prices; the two `updateCargo validation` warn tests now assert the refusal; four tests of a price-less stack shown as "bought at 0" were deleted, because the loader renames `purchasePrice` and no loaded or written stack can lack a price. `trade-panel-missing-buy-price.test.jsx` keeps only its job-cargo case, as `trade-panel-job-cargo-line.test.jsx`. The UI's missing-price fallbacks were left in place
- **Status date:** 2026-12-18 UTC
- **Status commit:** 91d15bc9

### [F-22] `getFinance` writes state without marking the save dirty
- **Category:** 12 Hidden side effects
- **Impact:** Low
- **Explanation:** Structural only. When `player.finance` is absent, which the validator allows for old saves, the getter creates it with a checkpoint based on the current day and does not call `markDirty`. A reload before some unrelated change triggers a save recomputes the checkpoint from a later day. The literal it creates also duplicates the one in `initialization.js`.
- **Evidence:** `src/game/state/managers/debt.js:31-54` (`getFinance`); `src/game/state/game-coordinator.js:636-638` (`initFinance`); `src/game/state/state-validators.js:738` (`isAbsentOr`)
- **Found by:** Error Handling & Observability
- **Status:** Fixed
- **Status reason:** A save from before finance existed gets the starting record at load: `addStateDefaults` fills `player.finance` from `createDefaultFinance(daysElapsed)`, which `initialization.js` also uses (day 0), so the literal exists once. `getFinance` is a plain read; the `initFinance` capability is gone; `PlayerState.finance` is required in the d.ts. Behaviour change, accepted: for such a save the first checkpoint is dated from the load day, not from whenever finance was first read. The frozen test `initializes finance state when loading old save without it` now builds its old save through `restoreState` instead of deleting finance from a live game (developer-approved; assertion unchanged). Left as is: the now-redundant `|| null` guard in the event map
- **Status date:** 2026-12-18 UTC
- **Status commit:** 8881ab79

### [F-23] A crash in an overlay panel takes down the whole game UI
- **Category:** 20 Weak error handling strategy
- **Impact:** Low
- **Explanation:** Structural only. Only the root, the starmap and the encounter view have error boundaries, so a render throw in TradePanel or any other overlay reaches the root fallback, which reloads the page. No data is lost, because the pending save is flushed on `pagehide`.
- **Evidence:** `src/App.jsx:483,513,599` (the three boundaries); `src/components/ErrorBoundary.jsx:111-113`
- **Found by:** Error Handling & Observability
- **Status:** Fixed
- **Status reason:** `ErrorBoundary` takes an optional `onClose`: its fallback then shows the error with a Close button in place of Reload, called with no arguments so `handleCloseSystemPanel` cannot read the click event as `keepSelection`. PanelContainer, SystemPanel and DevAdminPanel each sit in one, keyed on what they show (`activePanel`:`npcId`, `viewingSystemId`), so an error does not follow the player to the next panel. NarrativeEventPanel gets a Reload-only boundary. InstructionsModal is now mounted only while open, and its boundary offers Close (added in a follow-up commit at the user's request). Not covered: a narrative that throws stays pending in the save, so Reload shows it again (logged in `docs/backlog.md`); HUD, RumorAlert, StationMenu, PavonisRun and Epilogue still fall through to the root
- **Status date:** 2026-12-18 UTC
- **Status commit:** 9b87582a

### [F-24] Test helpers that knip can't see
- **Category:** 31 Dead code / unused dependencies
- **Impact:** Low
- **Explanation:** Structural only. Three helpers in `tests/test-utils.js` have no callers. One of them builds a hand-written repair-panel DOM from before the React UI. knip and jscpd check only `src/**`, so the ~800-file test tree has no dead-code or duplication check.
- **Evidence:** `tests/test-utils.js:85` (`setupRepairPanelDOM`), `:123` (`createMinimalStarData`), `:148` (`createMinimalWormholeData`); `knip.json` (`"project": ["src/**/*.{js,jsx}"]`)
- **Found by:** Security & Code Quality
- **Status:** Fixed
- **Status reason:** Deleted the three uncalled helpers. knip now scans `tests/**` too, with the console-net fixtures (run by a child vitest through a path string) declared as entries; it still reports an unused `src` export or file. jscpd stays on `src` only: `tests/` measures 20% duplication (1948 clones), mostly deliberate arrange/act/assert repetition, so the 1% threshold cannot apply there
- **Status date:** 2026-12-18 UTC
- **Status commit:** 5e0fb37e

### [F-25] Coverage floors sit further below measured coverage than their comment says
- **Category:** 32 Missing or inadequate test coverage for critical paths
- **Impact:** Low
- **Explanation:** Structural only. The comment says the floors are "just under the measured coverage", but they trail it by 1.4 to 2.6 points and have not been raised since 9cbcb2ec. Data and locale modules, always at 100%, inflate the overall figure, so a logic file can lose coverage while the total barely moves.
- **Evidence:** `vitest.config.js:45-51`, excerpt: "Floors just under the measured coverage" (97/93/92/97 against measured 98.4/95.1/94.6/98.4)
- **Found by:** Security & Code Quality
- **Status:** Fixed
- **Status reason:** `src/i18n/locales/**` (7,795 statements, always 100%, no logic) is excluded from coverage; `src/game/data/**` stays in because its generators hold logic. `src/game/state/**` has its own floor, 99/96.5/99/99 against measured 99.6/97.1/99.5/99.6 (corrected after review: an earlier version of this line gave 99.7/98.3/99.2/99.7, which no run reproduces). Vitest leaves glob-matched files out of the global figures, so the global floor now covers everything else: 97.3/93/88.7/97.3 against measured 97.8/93.4/89.2/97.8. The global function floor is numerically lower than before, but it now measures a set that game state no longer props up. Setting the state function floor to 100 fails the run, so the glob is enforced. A per-file floor was not added: dev-only panels and UI callbacks sit far below any useful per-file threshold
- **Status date:** 2026-12-18 UTC
- **Status commit:** ee794534

### [F-26] A test-only seam in the production constructor
- **Category:** 23 Dependency injection misuse
- **Impact:** Low
- **Explanation:** Structural only. `navigationSystem` defaults to `null` so that tests can attach it after construction (23 test sites do). Production always passes it, so the production code carries a nullable dependency, `require*` guards and late-binding comments only for the tests' convenience.
- **Evidence:** `src/game/state/game-coordinator.js:90-99` (`navigationSystem = null`), `:1065` (`requireNavigationSystem`); `src/main.jsx:28-30`
- **Found by:** Coupling & Dependencies
- **Status:** Fixed
- **Status reason:** The constructor takes only `starData` and `wormholeData` and builds its `NavigationSystem` from them, so jumps use the same lanes as favors, rumors and events. The nullable third parameter, `requireNavigationSystem`, the late-binding comments, `main.jsx`'s separate `NavigationSystem`, `createRealGame`'s `navigation` option and the two tests for a game with no navigation are gone
- **Status date:** 2026-12-18 UTC
- **Status commit:** aa61f5cf

2 security finding(s) written to paad/security/agentic-architecture-2026-12-18-tramp-freighter.md

## Coverage Checklist

Statuses count this report's findings only; routed findings are in the security file's checklist.

### Flaw/Risk Types 1–34
| # | Type | Status | Finding |
|---|------|--------|---------|
| 1 | Global mutable state | Observed | #F-13 |
| 2 | God object | Observed | #F-11 |
| 3 | Tight coupling | Not observed | — |
| 4 | High/unstable dependencies | Not observed | — |
| 5 | Circular dependencies | Observed | #F-12 |
| 6 | Leaky abstractions | Observed | #F-16 |
| 7 | Over-abstraction | Not observed | — |
| 8 | Premature optimization | Not observed | — |
| 9 | Shotgun surgery | Observed | #F-3, #F-9, #F-18 |
| 10 | Feature envy / anemic domain model | Not observed | — |
| 11 | Low cohesion | Not observed | — |
| 12 | Hidden side effects | Observed | #F-22 |
| 13 | Inconsistent boundaries | Observed | #F-6, #F-7 |
| 14 | Distributed monolith | Not applicable | — (single browser process, no services) |
| 15 | Chatty service calls | Not applicable | — (no network calls) |
| 16 | Synchronous-only integration | Not applicable | — (no remote integration) |
| 17 | No clear ownership of data | Observed | #F-2, #F-10, #F-17 |
| 18 | Shared database across services | Not applicable | — (one process, one store) |
| 19 | Lack of idempotency | Not observed | — |
| 20 | Weak error handling strategy | Observed | #F-4, #F-21, #F-23 |
| 21 | No observability plan | Not observed | — |
| 22 | Configuration sprawl | Not observed | — |
| 23 | Dependency injection misuse | Observed | #F-8, #F-26 |
| 24 | Inconsistent API contracts | Observed | #F-19 |
| 25 | Business logic in the UI | Observed | #F-1, #F-5 |
| 26 | Poor transactional boundaries | Not observed | — |
| 27 | Temporal coupling | Observed | #F-14, #F-15 |
| 28 | Magic numbers/strings everywhere | Not observed | — |
| 29 | "Utility" dumping ground | Observed | #F-12 |
| 30 | Security as an afterthought | See security file | see paad/security/ |
| 31 | Dead code / unused dependencies | Observed | #F-24, #F-2 |
| 32 | Missing or inadequate test coverage for critical paths | Observed | #F-25 |
| 33 | Hard-coded credentials or secrets in source | See security file | see paad/security/ |
| 34 | Inconsistent error/logging conventions | Observed | #F-20, #F-6 |

### Strength Categories S1–S14
| # | Category | Status | Finding |
|---|----------|--------|---------|
| S1 | Clear modular boundaries | Observed | #S-1 |
| S2 | High cohesion | Observed | #S-13 |
| S3 | Loose coupling | Observed | #S-10, #S-1 |
| S4 | Dependency direction is stable | Observed | #S-2, #S-3 |
| S5 | Dependency management hygiene | Observed | #S-3, #S-22, #S-24 |
| S6 | Consistent API contracts | Observed | #S-6, #S-17, #S-21 |
| S7 | Robust error handling | Observed | #S-5, #S-7, #S-8 |
| S8 | Observability present | Observed | #S-16 |
| S9 | Configuration discipline | Observed | #S-14 |
| S10 | Security built-in | See security file | see paad/security/ |
| S11 | Testability & coverage | Observed | #S-9, #S-15, #S-19 |
| S12 | Resilience patterns | Observed | #S-4, #S-18 |
| S13 | Domain modeling strength | Observed | #S-11, #S-12 |
| S14 | Simple, pragmatic abstractions | Observed | #S-23, #S-13 |

## Hotspots

1. `src/game/state/game-coordinator.js` — the composition root and facade. It holds the late-bound capability wiring (F-14), use-case logic (F-11, F-10), the test-only seam (F-26), and the strong points: the ownership wiring (S-1) and restore rollback (S-5, S-8).
2. `src/game/state/state-validators.js` — the save boundary. It holds the strongest resilience code (S-5, S-6) and is also where shotgun surgery lands (F-3, F-18); most recent `fix(save…)` commits touch it.
3. `src/features/danger/` with `src/game/state/managers/danger.js`/`inspection.js`/`negotiation.js` — where UI previews and manager rules diverge (F-1, F-5) and where the orphaned Intel Offer contract lives (F-2).

## Next Questions

1. Which other panels besides the Jump Warning rebuild a game rule's conditions locally instead of asking the manager for the factors it actually applied?
2. Should the action-hook layer carry real behaviour, or should DEVELOPMENT.md and CLAUDE.md describe `useGame()` writes as sanctioned?
3. Which other hand-kept lists mirror a type union or another list without a test that ties them together, as `ENCOUNTER_TYPES` does?
4. Should workflow state that spans several steps (narrative events, dialogue) survive a reload the way encounters do, and who should own it?
5. Do any callers, tests or logs need a stable failure code that `reason: t(...)` cannot provide?

## Analysis Metadata

- **Agents dispatched:** Structure & Boundaries; Coupling & Dependencies; Integration & Data; Error Handling & Observability; Security & Code Quality (5 specialists, parallel); 1 Verifier
- **Scope:** ~289 source files in `src/` (medium scope), with `tests/`, `eslint.config.mjs`, `vitest.config.js`, `knip.json`, `package.json`, `dist/` and the ADRs consulted where relevant
- **Raw findings:** 74 (72 categorized, plus 2 of the specialists' uncategorized observations that the verifier confirmed and placed in a category)
- **Verified findings:** 67 (merged into 53 distinct items: 24 strengths and 26 flaws in this report, 3 in the security file)
- **Filtered out:** 7
- **By impact:** Strengths: 9 high, 11 medium, 4 low. Flaws: 0 high, 2 medium, 24 low. (This report's findings only; routed findings are excluded.)
- **Security:** 3 finding(s) written to paad/security/agentic-architecture-2026-12-18-tramp-freighter.md
- **Steering files consulted:** CLAUDE.md, AGENTS.md, DEVELOPMENT.md, paad/adrs/0001–0019, paad/config/paad.md, paad/config/agentic-architecture.md
