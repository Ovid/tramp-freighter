# Test roadmap

Twenty phases, done one per run of `/test-roadmap`. The evidence behind them is in `test-suite-analysis.md`: **R** numbers are rules, **W** numbers are weak tests, and **Q** numbers are questions the developer has answered. **F** numbers are suspected bugs, in `test-roadmap-findings.md`.

## Decisions

**Production code is never changed.** This roadmap only adds or edits tests.
A test that exposes a bug pins the current behaviour and the bug goes to the
findings log — it is never fixed here. When the developer later fixes it, that
test fails, and that failure is the signal.

Tiers (run | coverage):
- unit:        `npm test -- tests/unit tests/property` | `npm run test:coverage -- --run --coverage.thresholds=false --coverage.reportsDirectory=coverage/unit tests/unit tests/property`
- integration: `npm test -- tests/integration` | `npm run test:coverage -- --run --coverage.thresholds=false --coverage.reportsDirectory=coverage/integration tests/integration`
- e2e:         `npm run test:e2e` (created in Phase 16; none exists before it) | (no coverage tool for this tier)
- whole suite: `npm test` | `make cover`

Picked by the developer on 2026-12-31:
- **Weak tests:** fix all 213, not only those hiding a gap. Each is fixed in the phase for its area. Phase 20 adds the properties that replay a single case.
- **Browser tests:** a small Playwright suite, Phases 16 to 18, at first kept out of `make all`; part of it since 2027-01-01.
- **Order:** biggest risk first: saves, money, travel, quests, screens, browser, then cleanup.

Recorded defaults:
- **Framework:** Vitest and fast-check, as now. No new test library outside the browser suite.
- **Organization:** tiers are directories. Property tests stay in `tests/property/` and count as the unit tier.
- **Coverage of one tier** needs `--coverage.thresholds=false`, because the floors in `vitest.config.js` are for the whole suite, and its own report folder, because the code viewer reads `coverage/`.
- **Repo rules for tests** (CLAUDE.md and DEVELOPMENT.md): never `vi.mock` our own modules; build with `createRealGame()` or `createTestGame()`; `numRuns` at least 100; a new property test needs a heading in a design doc first, and a tag naming it.
- **A phase is done** when each bug in its `Catches:` line, put into a throwaway copy of the game, turns a named test red, and that test passes without it. A passing run or a coverage figure is not enough.
- **While working,** run only the tests a change can affect. Finish each phase with `make all`.
- **Removing a weak test's `XXX` comment** goes with fixing the test. Narrow or remove the backlog entry it came from as well.
- **A test that breaks a rule when it should not** is a finding. Never loosen the assertion. Bugs also go in `docs/backlog.md`, as `paad/config/paad.md` asks.

Before merging the branch, an `/agentic-review` of it in a fresh session is worth running.

## Phase 1: A saved game loads back whole

Tier:     integration
Catches:  a save that drops the game seed, an unpaid arrival, a job-board ban, the
          recent-routes list, or a story cooldown, so a reload changes later prices and
          rolls or lifts a penalty; a story opening over the ending when a won game
          loads; Cole describing the first save's job after a second save is loaded.
Produces: tests/integration/save-round-trip.integration.test.js, tests/property/reload-plays-on.property.test.js
Branch:   ovid/test-roadmap
Landed:   2026-12-31 509760bb (drop a state transition, one per behavior: all 7 caught)

Rules R18, R21, R22, R24. Go through the real `saveGame()`; most existing reload tests serialize `game.state` themselves and never run the writer. Compare the whole state apart from the exceptions R18 lists, then apply the same operations to the game and its reloaded twin. Five separate edits to the writer survive today.

## Phase 2: Saving when the page is left, restored, or starts a second game

Tier:     integration
Catches:  saving stopping for good after the back button returns to the page with a change
          pending; a second game in the same page inheriting something from the first; the
          3D stations switch failing when browser storage is full or blocked.
Produces: tests/integration/persistence-page-lifecycle.integration.test.js, tests/property/second-game-is-fresh.property.test.js
Branch:   ovid/test-roadmap
Landed:   2026-12-31 c2ce237d (drop a state transition, one per behavior: all 3 caught)

Rules R20, R23. Fixes 17 weak tests (W1–W17). Pins today's behavior for finding F6 (a tab that only opened the title screen can write the save and stop the first tab from saving), with simulated storage events.

## Phase 3: NPC loans and Cole's check-ins

Tier:     unit
Catches:  repaying a loan resetting the 30-day favor wait, so a Trusted NPC becomes Family in
          one visit; a single payment to Cole excusing every later check-in.
Produces: tests/unit/npc-favor-cooldown-sequence.test.js, tests/unit/cole-check-in-sequence.test.js
Branch:   ovid/test-roadmap
Landed:   2026-12-31 7f55ac45 (drop a state transition, one per behavior: both caught)

Rules R2, R3. Fixes 7 weak tests (W18–W24). Both are sequences: existing tests set the fields by hand and check one step. Pins today's behavior for finding F4 (a payment on a cleared debt excuses a new loan's first check-in).

## Phase 4: Job pay, late fees, and lost cargo

Tier:     unit
Catches:  a late passenger job charged its fee twice; Cole's cut taken from the listed fare
          instead of the fare paid; a job staying active after customs empties the hidden
          compartment that held its cargo; an old save's cargo run paying out and leaving
          the cargo aboard.
Produces: tests/unit/job-settlement.test.js
Branch:   ovid/test-roadmap
Landed:   2026-12-31 6a74ea9a (drop a state transition, one per behavior: all 4 caught)

Rules R4, R5, R6. Fixes 16 weak tests (W25–W40).

## Phase 5: What the job board offers

Tier:     unit
Catches:  the board ignoring how dangerous its station is; priority cargo jobs unlocked by
          civilian standing instead of trader standing; every passenger fare priced as if
          it were day 0.
Produces: tests/unit/job-board-terms.test.js
Branch:   ovid/test-roadmap
Landed:   2026-12-31 0e4edfec (negate a condition, alter a constant twice: all 3 caught)

Fixes 8 weak tests (W41–W48). Pins today's behavior for finding F1 (a job listed at one station can be accepted at another).

## Phase 6: The books balance over any sequence of play

Tier:     unit
Catches:  credits, debt, or cargo created or lost by some order of trading, borrowing, hiding,
          storing, and taking or failing jobs; a job counted twice or left in no list; a
          hold over capacity.
Produces: tests/property/books-balance.property.test.js
Branch:   ovid/test-roadmap
Landed:   2026-12-31 8f5f3382 (negate a condition, off-by-one a boundary twice, drop a state transition twice: all 5 caught)

Rule R7. A stateful property: random operations on a real game beside a plain ledger, checked after each one. Every operation must succeed at least once, or the run proves nothing. Keep it quick enough for `make all`. Encounters are applied as costs here; playing them out belongs to Phases 8 and 9.

## Phase 7: Prices, rumors, and bought intelligence

Tier:     unit
Catches:  a paid "cheap at X" rumor naming the dearest system; remembered prices ignoring the
          player's own trades, or an event that started that day; the broker falsifying the
          same goods in every system; a system seen only from orbit reading as never
          visited after 100 days; a sale below cost not adding to local supply.
Produces: tests/unit/market-information.test.js
Branch:   ovid/test-roadmap
Landed:   2026-12-31 2e17f5b5 (flip a comparison, negate a condition, drop a state transition four times: all 6 caught)

Rules R11, R17. Fixes 19 weak tests (W49–W67). Pins today's behavior for finding F2 (recorded prices disagree with the prices charged) in three cases: after a delay on arrival; after a trade, undocking, and docking again the same day; and after an emergency patch while docked, which was added after the phase landed.

## Phase 8: Breakdowns, distress calls, and the Jump Warning

Tier:     unit
Catches:  the Emergency Restart and Jury-Rig cards showing each other's chance of success; a
          system at exactly its safe threshold breaking down; the Jump Warning showing the
          wrong customs chance; a change to the random generator that re-rolls every seeded
          game.
Produces: no new file expected; repairs in tests/unit/ and tests/property/
Branch:   ovid/test-roadmap
Landed:   2026-12-31 53b0ed83 (flip a comparison, alter a constant three times: all 4 caught)

Fixes 20 weak tests (W68–W87). Nine are `danger-warning-system.property.test.jsx`, whose random jumps are possible in only 1 to 3 runs of 100, so the rest assert nothing: start from connected systems.

## Phase 9: Pirates and customs

Tier:     unit
Catches:  pirates kidnapping the least valuable passenger, or never kidnapping; a failed
          evasion costing more hull than the panel showed; negotiation going the same way
          every day; a haggle won with no money always ending in a kidnapping.
Produces: tests/unit/pirate-negotiation-rolls.test.js
Branch:   ovid/test-roadmap
Landed:   2026-12-31 de9fe4ab (flip a comparison, alter a constant four times: all 5 caught)

Rule R12. Fixes 17 weak tests (W88–W104). Several pass because an `if` skips the only assertion for the one seed tried: pass a roll in, and drop the `if`.

## Phase 10: Story events and economic events

Tier:     unit
Catches:  a repeatable story losing its rest period when its choice leads to another step, so
          free salvage can appear on every jump; a waiting story showing later figures than
          when it fired; an expired economic event still blocking its system.
Produces: tests/unit/story-cooldown-chain.test.js
Branch:   ovid/test-roadmap
Landed:   2026-12-31 9e9b4284 (drop a state transition three times: all 3 caught)

Rules R13, R16. Fixes 9 weak tests (W105–W113). Two backlog entries question how often economic events roll, so pin what happens now and don't call it right. Pins today's behavior for finding F7 (an unanswered story doesn't stop a jump).

## Phase 11: Quests, achievements, and the ending

Tier:     unit
Catches:  the Tanaka quest never installing the Range Extender or Advanced Sensors; danger
          achievements never unlocking; end credits that scroll to the end never reaching
          the colony, or Pause not pausing them; the epilogue showing the wrong reputation
          text or swapped totals; an 8-day wait where the dialogue says 7.
Produces: tests/unit/quest-upgrade-rewards.test.js, tests/unit/achievements-unlock.test.js
Branch:   ovid/test-roadmap
Landed:   2026-12-31 d477b61d (alter a constant five times, drop a state transition twice, off-by-one a boundary: all 8 caught)

Fixes 11 weak tests (W114–W124). Unlock each achievement by bringing the state behind it to its target. Pins today's behavior for finding F5 (goods sold back where they were bought count as earned and hauled).

## Phase 12: Conversations and what they unlock

Tier:     unit
Catches:  a reply built before the choice's reputation is paid, so it shows the old tier and
          choices; an NPC line that comes out empty; Whisper offering the mixed-reputation
          talk to anyone, or never offering the outlaw one.
Produces: no new file expected; repairs in tests/unit/ and tests/property/
Branch:   ovid/test-roadmap
Landed:   2026-12-31 94b3e5d8 (drop a state transition, alter a constant twice, negate a condition: all 4 caught)

Rule R15. Fixes 23 weak tests (W125–W147). Pins today's behavior for finding F3 (a conversation survives leaving the station).

## Phase 13: Jumping with a panel open

Tier:     integration
Catches:  a trade panel left open at a jump coming back at the next dock; the destination
          keeping its selection ring after arrival; on a phone, the system panel still
          being there after docking and undocking.
Produces: no new file expected; repairs in tests/integration/
Branch:   ovid/test-roadmap
Landed:   2026-12-31 86d4e45c (drop a state transition, one per behavior: all 3 caught)

Fixes 21 weak tests (W148–W168). Pins today's behavior for finding F8 (in the simulated browser, docking after a jump from the map leaves the station undrawn; a real browser draws it). The tests that should cover this look for `window.StarmapBridge`, which doesn't exist, and skip the jump. Use the Routes panel and `holdJump()`. Delete `trade-panel-animation-hide` once its rule is covered.

## Phase 14: Star map drawing and clicking

Tier:     unit
Catches:  clicking a star no longer opening its panel; lanes drawn between the wrong points;
          the camera starting in the wrong place; a phone's Zoom Out wired to Zoom In.
Produces: no new file expected; repairs in tests/unit/, tests/property/, and tests/integration/
Branch:   ovid/test-roadmap
Landed:   2026-12-31 1be9e5c0 (drop a state transition, alter a constant three times: all 4 caught)

Fixes 18 weak tests (W169–W186). Uses a simulated renderer with a real star in view. Phase 16 checks the same click in a real browser.

## Phase 15: Panels that keep up with the game

Tier:     unit
Catches:  the HUD cargo count going stale after a purchase; the Repair panel not following a
          repair or new credits; Ship Status printing the engine figure beside Hull; a
          refused info-broker purchase showing no message.
Produces: tests/unit/info-broker-refusals.test.jsx
Branch:   ovid/test-roadmap
Landed:   2026-12-31 f34be558 (drop a state transition four times, alter a constant: all 5 caught)

Fixes 15 weak tests (W187–W201). Don't call `rerender`: that hides the missing event subscription. The info-broker refusal and arrow-key tab switching have no test at all (`InfoBrokerPanel.jsx:76-92`, `:114-124`).

## Phase 16: Browser suite: the built game and the star map

Tier:     e2e
Catches:  a production build that won't start or that its security policy blocks; the 3D map
          drawing nothing; a click on a real star opening the wrong panel or none; a first
          trip, from New Game to docking at the next system, that can't be finished.
Produces: tests/e2e/, playwright.config.js
Branch:   ovid/test-roadmap
Landed:   2026-12-31 523f8c2c (alter a constant, drop a state transition, flip a comparison twice: all 4 caught)

Sets up Playwright, so it changes `package.json` and the lockfile, and may need entries in the lint, unused-code (`knip`), and typecheck settings: ask before committing those. Run against `npm run build` and `vite preview`, not the dev server. Name files `*.spec.js`, which Vitest doesn't collect. Add an `npm run test:e2e` script and keep it out of `make all`. Assert on what the player sees, never only that the page loaded.

## Phase 17: Browser suite: two tabs and the back button

Tier:     e2e
Catches:  two tabs overwriting each other's save; no warning in the tab that stopped saving; a
          page restored by the back button refusing to save, or overwriting a newer save.
Produces: tests/e2e/
Branch:   ovid/test-roadmap
Landed:   2026-12-31 a43b7160 (drop a state transition three times, flip a comparison: 3 of 4 caught at first, all 4 after a new test)

The only place real `storage` events and the back/forward cache exist. Playwright turns that cache off by default, so launch with `launchOptions: { ignoreDefaultArgs: ['--disable-back-forward-cache'] }`, and assert that `pageshow` has `event.persisted === true` before checking anything else. Only if the page still isn't cached with that setting, say so in a skipped test instead of faking the event. Also check finding F6 here, which so far has been seen only with simulated events: a tab that only opened the title screen can stop the first tab from saving.

Confirmed finding F6 (`test-roadmap-findings.md`): the title screen can write the save, which stops another tab from saving.

## Phase 18: Browser suite: what sits on top, and the keyboard

Tier:     e2e
Catches:  on a phone, the station menu covering its own sub-panels or the map showing through
          it; an encounter screen covered by an open menu; the keyboard focus ring missing;
          Tab leaving an open dialog.
Produces: tests/e2e/
Branch:   ovid/test-roadmap
Landed:   2026-12-31 6a7bc959 (alter a constant twice, drop a state transition, negate a condition twice: all 5 caught)

Check with the browser's own hit test (`elementFromPoint`) at phone and desktop sizes. The backlog lists two encounter panels believed to sit under others, and focus lost between encounter screens, both from reading the code. If a browser confirms them, pin what happens now and log it.

Found F9 (an open settings menu covers two encounter screens) and F10 (focus is lost between encounter screens); see `test-roadmap-findings.md`.

## Phase 19: Tests that check themselves

Tier:     unit
Catches:  the focus ring or the Abandon button's danger color removed; a close button named
          only "Close"; tests/setup.js no longer failing on unexpected console output.
Produces: no new file expected; repairs in tests/unit/ and tests/property/
Branch:   ovid/test-roadmap
Landed:   2026-12-31 9bfa0af7 (alter a constant three times, flip a comparison: all 4 caught)

Fixes 12 weak tests (W202–W213). Many run a copy of the code written in the test. Point each at the real code, or delete it where the analysis names a better test. Also from the backlog: the dead `Math.random` mock in `state-ownership-safety-net`, `...overrides` dropping defaults in `createTestGameState`, and three console mocks that can only hide a new error.

## Phase 20: Property tests that try only one case

Tier:     unit
Catches:  a screen that is right for the one starting game and wrong for any other credits, fuel,
          condition, or name; a saved NPC record that survives only at its default values.
Produces: no new file expected; repairs in tests/property/
Branch:   ovid/test-roadmap
Landed:   2026-12-31 9dd7dc80 (off by one at a boundary three times, alter a constant three times, negate a condition, drop a state transition: 7 of 8 caught at first, all 8 after a new test)

72 properties in 19 files use `fc.constant(...)`, so they replay one identical case 100 times, which also slows the suite (backlog, "UI tests time out"). Give each a real input to vary, or make it an ordinary test. List them with `grep -rlE "roperty\(\s*fc\.constant\(" tests`.
