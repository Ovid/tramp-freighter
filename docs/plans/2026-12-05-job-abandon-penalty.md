# Job Abandon Penalty Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** A failed job bans the giving station's board for 30 days, abandoning
also costs 10% of the job's listed pay, and jobs say "Pays"/"Payment" instead
of "Reward".

**Architecture:** The ban lives in `missions.boardBans` (system ID → day the
ban lifts). `failMission` sets it, so every failure path gets it (ADR 0007,
ADR 0013). `abandonMission` charges the fee. `refreshMissionBoard` empties the
board in state for a banned station. The UI reads the ban through one getter
on `GameCoordinator`.

**Tech Stack:** JS + JSDoc (checked by `tsc`), React 18, Vitest, Testing
Library.

**Design:** `docs/plans/2026-12-05-job-abandon-penalty-design.md`. Read it
first.

**Deviations from the design (the design is updated in Task 1):**

- The constant is `BOARD_BAN_DAYS`, not `ABANDON_BAN_DAYS`, because every
  failure sets the ban now.
- `abandonMission` keeps returning `{ success: true }`. Nothing reads a `fee`
  field, since there is no notice after an abandon.
- `calculateAbandonFee` lives in `src/game/utils/credits.js` and rounds with
  the existing `ceilCredits`, which snaps float noise such as
  `320.00000000000006` before rounding up.

**Rules that bite (from CLAUDE.md):**

- TDD: one failing test, then the minimal code, then the next test. Never
  write several failing tests at once.
- Numbers go in `src/game/constants.js` (lint). `0`, `1`, `2`, `100` are
  allowed inline.
- After a mutation in a manager, call `this.capabilities.markDirty()`.
- UI code never calls `game.getState()`. One-shot getters such as
  `game.getBoardBanDaysRemaining()` are fine.
- Commits use plain `-m` strings, several `-m` flags for a body. No `$(`,
  backticks or heredocs anywhere in the command (a hook blocks them). End
  every message with
  `-m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"`.
- Run one file: `npm test -- tests/unit/mission-abandonment.test.js`. Run by
  name: `npm test -- tests/unit/x.test.js --testNamePattern "fee rounds up"`.

---

### Task 1: Constants, the fee function, and the design fix-ups

**Files:**
- Modify: `src/game/constants.js` (`MISSION_CONFIG`, around line 582)
- Modify: `src/game/utils/credits.js`
- Modify: `docs/plans/2026-12-05-job-abandon-penalty-design.md`
- Test: `tests/unit/credits.test.js`

**Step 1: Write the failing test**

Add to `tests/unit/credits.test.js`. Extend the existing import from
`@game/utils/credits.js` to take `calculateAbandonFee`.

```js
describe('calculateAbandonFee', () => {
  it('is 10% of the pay, rounded up', () => {
    expect(calculateAbandonFee(3205)).toBe(321);
  });
});
```

**Step 2: Run it and watch it fail**

Run: `npm test -- tests/unit/credits.test.js`
Expected: FAIL, `calculateAbandonFee is not a function` (or an import error).

**Step 3: Minimal implementation**

In `MISSION_CONFIG` in `src/game/constants.js`, after `SATURATION_MAX_HISTORY`:

```js
  // A failed job keeps the giving station's board closed this long. Days pass
  // only on jumps (4.6 on average), so a shorter ban would rarely be met.
  BOARD_BAN_DAYS: 30,
  // Share of a job's listed pay charged for abandoning it
  ABANDON_FEE_RATE: 0.1,
```

In `src/game/utils/credits.js`, import `MISSION_CONFIG` next to
`ECONOMY_CONFIG` and append:

```js
/**
 * The fee for abandoning a job, from its listed pay.
 *
 * @param {number} pay - The job's `rewards.credits`
 * @returns {number}
 */
export const calculateAbandonFee = (pay) =>
  ceilCredits(pay * MISSION_CONFIG.ABANDON_FEE_RATE);
```

**Step 4: Run it and watch it pass**

Run: `npm test -- tests/unit/credits.test.js`
Expected: PASS.

**Step 5: One more test, for a job that pays nothing**

```js
  it('is nothing for a job that pays nothing', () => {
    expect(calculateAbandonFee(0)).toBe(0);
  });
```

Run it. It should pass straight away. If it does, keep it as the record of the
edge case.

**Step 6: Update the design to match the deviations**

In `docs/plans/2026-12-05-job-abandon-penalty-design.md`:
- Replace `ABANDON_BAN_DAYS` with `BOARD_BAN_DAYS` (all three occurrences).
- Replace `It returns \`{ success: true, fee }\`.` with
  `It still returns \`{ success: true }\`; nothing reads the fee.`
- In the `calculateAbandonFee` bullet, replace
  `` `Math.ceil(credits * ABANDON_FEE_RATE)` `` with
  `` `ceilCredits(credits * ABANDON_FEE_RATE)` in `utils/credits.js` ``.

**Step 7: Commit**

```bash
git add src/game/constants.js src/game/utils/credits.js tests/unit/credits.test.js docs/plans/2026-12-05-job-abandon-penalty-design.md
git commit -m "feat(missions): abandon fee is 10% of a job's listed pay, rounded up" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 2: `boardBans` in mission state and save validation

**Files:**
- Modify: `src/game/state/state-validators.js:262-272` (`createDefaultMissionState`)
- Modify: `src/game/state/state-validators.js:602-616` (`MISSION_LISTS`, `isValidMissions`)
- Modify: `src/game/state/game-state.d.ts:227-245` (`MissionState`)
- Test: `tests/unit/state-validators.test.js`

**Step 1: Write the failing test (an old save gets `{}`)**

Inside the `describe` that holds `'short jobs in old saves'` (it has
`addStateDefaults` and `TEST_STAR_DATA` in scope), add:

```js
    it('gives a save from before board bans an empty ban list', () => {
      const state = JSON.parse(JSON.stringify(createTestGame().state));
      delete state.missions.boardBans;
      expect(addStateDefaults(state, TEST_STAR_DATA).missions.boardBans).toEqual(
        {}
      );
    });
```

**Step 2: Run it and watch it fail**

Run: `npm test -- tests/unit/state-validators.test.js --testNamePattern "board bans"`
Expected: FAIL, received `undefined`.

**Step 3: Minimal implementation**

In `createDefaultMissionState()` add `boardBans: {},` after
`pendingFailureNotices: [],`.

In `game-state.d.ts`, add to `MissionState`, after `pendingFailureNotices`:

```ts
  /** System ID → day its job board opens again after a failed job */
  boardBans: Record<number, number>;
```

In `state-validators.js`, `MISSION_LISTS` must skip the new non-array key:

```js
const MISSION_LISTS = Object.keys(createDefaultMissionState()).filter(
  (key) => key !== 'boardLastRefresh' && key !== 'boardBans'
);
```

**Step 4: Run it and watch it pass**

Run the same command. Expected: PASS.

**Step 5: Write the failing test (a malformed ban list is rejected)**

In the `validateStateStructure` describe, next to
`'rejects an active job with no deadline day'`:

```js
    it('rejects a board ban that is not a day number', () => {
      validState.missions = { boardBans: { 3: 'soon' } };
      expect(validateStateStructure(validState)).toBe(false);
    });

```

Run: `npm test -- tests/unit/state-validators.test.js --testNamePattern "board ban"`
Expected: FAIL (the validator returns `true`).

**Step 6: Minimal implementation**

In `isValidMissions`, after the `boardLastRefresh` line:

```js
    isOptional(
      missions.boardBans,
      (bans) =>
        isPlainObject(bans) &&
        Object.values(/** @type {object} */ (bans)).every(isNumber)
    ) &&
```

Run it again. Expected: PASS.

**Step 7: Typecheck and the whole file**

Run: `npm run typecheck && npm test -- tests/unit/state-validators.test.js`
Expected: no type errors, all tests pass. (If `typecheck` isn't the script
name, check `package.json`; it runs `tsc`.)

**Step 8: Commit**

```bash
git add src/game/state/state-validators.js src/game/state/game-state.d.ts tests/unit/state-validators.test.js
git commit -m "feat(save): mission state records board bans; old saves get none" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 3: Every job failure bans the giving board

**Files:**
- Modify: `src/game/state/managers/mission.js:393-410` (`failMission`)
- Test: `tests/unit/mission-abandonment.test.js`

The existing `testMission` in that file has `giverSystem: 0`.
`createTestGame()` starts on day 0.

**Step 1: Write the failing test**

```js
  it('bans the giving board until 30 days from now', () => {
    manager.state.player.daysElapsed = 12;
    manager.acceptMission(testMission);
    manager.abandonMission(testMission.id);

    expect(manager.getState().missions.boardBans[0]).toBe(42);
  });
```

**Step 2: Run it and watch it fail**

Run: `npm test -- tests/unit/mission-abandonment.test.js --testNamePattern "bans the giving board"`
Expected: FAIL, received `undefined`.

**Step 3: Minimal implementation**

At the end of `failMission`, after the Cole block:

```js
    // Cole's jobs carry a giverSystem too, but missing his deadline is his
    // business, not the station's
    if (mission.source !== 'cole' && mission.giverSystem !== undefined) {
      const today = Math.floor(this.capabilities.getDaysElapsed());
      missions.boardBans[mission.giverSystem] =
        today + MISSION_CONFIG.BOARD_BAN_DAYS;
    }
```

Update the JSDoc on `failMission` to list the ban with the other penalties.

**Step 4: Run it and watch it pass**

Expected: PASS.

**Step 5: Next tests, one at a time**

Add each test, run it, and make it pass before you write the next one. Most
should pass already because the ban sits in `failMission`. If one passes
straight away, keep it: it pins a decision from ADR 0013.

```js
  it('a second failure at the same station restarts the ban', () => {
    manager.acceptMission(testMission);
    manager.abandonMission(testMission.id);
    manager.state.player.daysElapsed = 20;
    manager.acceptMission({ ...testMission, id: 'test_delivery_002' });
    manager.abandonMission('test_delivery_002');

    expect(manager.getState().missions.boardBans[0]).toBe(50);
  });

  it('a missed deadline bans the board', () => {
    manager.acceptMission(testMission);
    manager.updateTime(8);

    expect(manager.getState().missions.boardBans[0]).toBe(38);
  });

  it('seized cargo bans the board', () => {
    manager.state.missions.active = [
      {
        ...testMission,
        missionCargo: { good: 'unmarked_crates', quantity: 5 },
        deadlineDay: 10,
      },
    ];
    manager.state.ship.cargo = [];
    manager.state.ship.hiddenCargo = [];
    manager.failMissionsDueToCargoLoss();

    expect(manager.getState().missions.boardBans[0]).toBe(30);
  });

  it('a kidnapped passenger bans the board', () => {
    manager.acceptMission(testMission);
    manager.failMissionById(testMission.id, 'passenger_kidnapped');

    expect(manager.getState().missions.boardBans[0]).toBe(30);
  });

  it("a Cole job that misses its deadline bans nothing", () => {
    manager.acceptMission({ ...testMission, source: 'cole' });
    manager.updateTime(8);

    expect(manager.getState().missions.boardBans).toEqual({});
  });
```

Check: `updateTime(8)` against a 7-day deadline accepted on day 0 must fail
the job (`partitionExpiredMissions` fails it when `day > deadlineDay`). If the
Cole test throws in `applyColeFavorFailure`, look at the Cole tests in
`tests/unit/debt-manager.test.js` and copy the setup they use for a favor job.

**Step 5b: A failure at the giving station empties the board now**

On desktop the HUD's Abandon button stays live while the job board is open
(`App.jsx` always renders the HUD). The panel only calls
`refreshMissionBoard` on mount, so without this the open board keeps its
Accept buttons after the ban is set. This test fails until the code below is
in:

```js
  it('empties the board when a job fails at the station that gave it', () => {
    manager.state.player.currentSystem = 0;
    manager.refreshMissionBoard();
    expect(manager.getState().missions.board.length).toBeGreaterThan(0);

    manager.acceptMission(testMission);
    manager.abandonMission(testMission.id);

    expect(manager.getState().missions.board).toEqual([]);
  });
```

Inside the ban block in `failMission`, after setting the ban:

```js
      // The board panel may be open: every caller emits MISSIONS_CHANGED, so
      // clearing it here takes the Accept buttons away at once
      if (mission.giverSystem === this.capabilities.getCurrentSystem()) {
        missions.board = [];
      }
```

**Step 6: Run the whole suite**

Run: `npm test`
Expected: all pass. A test that builds `state.missions` by hand without
`boardBans` and then fails a job will throw on `missions.boardBans[...]`. Fix
that fixture by spreading `...createDefaultMissionState()` into it. Don't add a
`??= {}` to the manager: CLAUDE.md bans silent fallbacks, and every loaded save
already has the field.

**Step 7: Commit**

```bash
git add src/game/state/managers/mission.js tests/unit/mission-abandonment.test.js
git commit -m "feat(missions): a failed job bans the giving station's board for 30 days" -m "The ban sits in failMission, so abandoning, a missed deadline, seized cargo and a kidnapped passenger all set it (ADR 0013). Cole's jobs set none." -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

Add any fixture files you fixed in Step 6 to the `git add`.

---

### Task 4: Abandoning charges the fee

**Files:**
- Modify: `src/game/state/managers/mission.js:361-382` (`abandonMission`)
- Test: `tests/unit/mission-abandonment.test.js`

**Step 1: Write the failing test**

```js
  it('charges 10% of the listed pay, rounded up', () => {
    manager.state.player.credits = 1000;
    manager.acceptMission({ ...testMission, rewards: { credits: 3205 } });
    manager.abandonMission(testMission.id);

    expect(manager.getState().player.credits).toBe(679);
  });
```

**Step 2: Run it and watch it fail**

Expected: FAIL, credits still 1000.

**Step 3: Minimal implementation**

Import `calculateAbandonFee` from `@game/utils/credits.js` in `mission.js`.
In `abandonMission`, after `this.failMission(mission, 'mission_abandon');`:

```js
    // Takes what the player has and waives the rest, like every non-fine cost
    // (OutcomeManager); walking out never adds to debt
    const credits = this.capabilities.getCredits();
    const fee = Math.min(
      calculateAbandonFee(mission.rewards?.credits ?? 0),
      credits
    );
    if (fee > 0) this.capabilities.updateCredits(credits - fee);
```

**Step 4: Run it and watch it pass**

Expected: PASS.

**Step 5: Next tests, one at a time**

```js
  it('takes what the player has when the fee is more, and adds no debt', () => {
    manager.state.player.credits = 100;
    const debtBefore = manager.getState().player.debt;
    manager.acceptMission({ ...testMission, rewards: { credits: 3205 } });
    manager.abandonMission(testMission.id);

    expect(manager.getState().player.credits).toBe(0);
    expect(manager.getState().player.debt).toBe(debtBefore);
  });

  it('charges nothing for a job that pays no credits', () => {
    manager.state.player.credits = 1000;
    manager.acceptMission({ ...testMission, rewards: {} });
    manager.abandonMission(testMission.id);

    expect(manager.getState().player.credits).toBe(1000);
  });

  it("charges a passenger job's fee on its listed pay, not its satisfaction pay", () => {
    manager.state.player.credits = 1000;
    manager.acceptMission({
      ...testMission,
      type: 'passenger',
      rewards: { credits: 2000 },
      passenger: { name: 'Ada', type: 'business', satisfaction: 100 },
    });
    manager.abandonMission(testMission.id);

    expect(manager.getState().player.credits).toBe(800);
  });

  it('a missed deadline charges no fee', () => {
    manager.state.player.credits = 1000;
    manager.acceptMission(testMission);
    manager.updateTime(8);

    expect(manager.getState().player.credits).toBe(1000);
  });
```

If the passenger fixture trips `acceptMission` validation (cargo space,
passenger fields), compare it with the passenger jobs built by
`generatePassengerMission` in `src/game/mission-generator.js` and add the
missing fields. Don't change the manager to fit the test.

**Step 6: Commit**

```bash
git add src/game/state/managers/mission.js tests/unit/mission-abandonment.test.js
git commit -m "feat(missions): abandoning a job costs 10% of its listed pay" -m "The fee takes what the player has and waives the rest; it never adds to debt. A missed deadline charges no fee." -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 5: A banned station's board is empty

**Files:**
- Modify: `src/game/state/managers/mission.js:451-460` (`refreshMissionBoard`)
- Test: `tests/unit/mission-board-refresh.test.js`

The existing `beforeEach` puts the player on system 0, day 5, with a fresh
mission state.

**Step 1: Write the failing test**

```js
  it("empties a banned station's board in state, even one generated today", () => {
    manager.refreshMissionBoard();
    expect(game.state.missions.board.length).toBeGreaterThan(0);

    game.state.missions.boardBans[0] = 35;
    manager.refreshMissionBoard();

    expect(game.state.missions.board).toEqual([]);
  });
```

Assert on state, not on the return value: the panel draws
`missions.board` and ignores what `refreshMissionBoard` returns.

**Step 2: Run it and watch it fail**

Expected: FAIL, the board still holds today's jobs.

**Step 3: Minimal implementation**

In `refreshMissionBoard`, right after `currentSystem` is read and **before**
the `boardLastRefresh === currentDay` early return:

```js
    // Before the same-day early return, so jobs generated before the failure
    // vanish. The panel draws missions.board from state, so clearing only the
    // return value would leave Accept buttons on a banned board.
    if (missions.boardBans[currentSystem] > currentDay) {
      missions.board = [];
      this.capabilities.emit(EVENT_NAMES.MISSIONS_CHANGED, { ...missions });
      return missions.board;
    }
```

**Step 4: Run it and watch it pass**

Expected: PASS.

**Step 5: Next tests, one at a time**

```js
  it('opens the board again on the day the ban lifts, and forgets the ban', () => {
    game.state.missions.boardBans[0] = 5;
    manager.refreshMissionBoard();

    expect(game.state.missions.board.length).toBeGreaterThan(0);
    expect(game.state.missions.boardBans).toEqual({});
  });

  it("leaves other stations' boards alone", () => {
    game.state.missions.boardBans[1] = 40;
    manager.refreshMissionBoard();

    expect(game.state.missions.board.length).toBeGreaterThan(0);
    expect(game.state.missions.boardBans).toEqual({ 1: 40 });
  });
```

The first one fails on the pruning. Make it pass by adding, right after the
ban check:

```js
    for (const [systemId, liftsOn] of Object.entries(missions.boardBans)) {
      if (liftsOn <= currentDay) delete missions.boardBans[Number(systemId)];
    }
```

**Step 6: Run the mission tests**

Run: `npm test -- tests/unit/mission-board`
Expected: all pass, including `mission-board-refresh-emission.test.js`.

**Step 7: Commit**

```bash
git add src/game/state/managers/mission.js tests/unit/mission-board-refresh.test.js
git commit -m "feat(missions): a banned station's job board is empty until the ban lifts" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 6: `getBoardBanDaysRemaining` getter

**Files:**
- Modify: `src/game/state/managers/mission.js` (new method, next to `refreshMissionBoard`)
- Modify: `src/game/state/game-coordinator.js:~2200` (delegate, next to `refreshMissionBoard`)
- Test: `tests/unit/mission-board-refresh.test.js`

**Step 1: Write the failing test**

```js
  it('counts the days left on the current station ban', () => {
    game.state.missions.boardBans[0] = 28;
    expect(game.getBoardBanDaysRemaining()).toBe(23);
  });
```

**Step 2: Run it and watch it fail**

Expected: FAIL, `getBoardBanDaysRemaining is not a function`.

**Step 3: Minimal implementation**

In `MissionManager`:

```js
  /** @returns {number} Days until this station's board opens; 0 if open */
  getBoardBanDaysRemaining() {
    const liftsOn =
      this.capabilities.getOwnState().boardBans[
        this.capabilities.getCurrentSystem()
      ];
    const today = Math.floor(this.capabilities.getDaysElapsed());
    return liftsOn === undefined ? 0 : Math.max(0, liftsOn - today);
  }
```

In `GameCoordinator`, next to `refreshMissionBoard`:

```js
  /** @type {MissionManager['getBoardBanDaysRemaining']} */
  getBoardBanDaysRemaining() {
    return this.missionManager.getBoardBanDaysRemaining();
  }
```

**Step 4: Run it and watch it pass**

Expected: PASS.

**Step 5: Next test**

```js
  it('is 0 at a station with no ban', () => {
    expect(game.getBoardBanDaysRemaining()).toBe(0);
  });
```

**Step 6: Commit**

```bash
git add src/game/state/managers/mission.js src/game/state/game-coordinator.js tests/unit/mission-board-refresh.test.js
git commit -m "feat(missions): game reports the days left on the current station's ban" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 7: The banned board's message

**Files:**
- Modify: `src/features/missions/MissionBoardPanel.jsx:216-218`
- Test: `tests/unit/mission-board-follows-game-check.test.jsx` (it already
  renders the panel against a real game; add a second `describe`)

**Step 1: Write the failing test**

```jsx
describe('MissionBoardPanel at a banned station', () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('says why there is no work, and for how long', () => {
    const game = createRealGame({ navigation: true });
    game.state.player.currentSystem = 0;
    game.state.missions.boardBans[0] = game.state.player.daysElapsed + 23;

    render(<MissionBoardPanel onClose={() => {}} />, {
      wrapper: createWrapper(game),
    });

    expect(
      screen.getByText(
        'The station master remembers the contract you didn\'t finish. No work for you here for another 23 days.'
      )
    ).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Accept' })).toBeNull();
  });
});
```

The wording fits every failure, not just abandoning: a missed deadline, seized
cargo or a kidnapped passenger bans the board too (ADR 0013).

**Step 2: Run it and watch it fail**

Run: `npm test -- tests/unit/mission-board-follows-game-check.test.jsx`
Expected: FAIL, the panel shows "No contracts available".

**Step 3: Minimal implementation**

In `MissionBoardPanel`, after `const game = useGame();`:

```jsx
  const banDays = game.getBoardBanDaysRemaining();
```

Replace the empty-board paragraph:

```jsx
        {(!missions?.board || missions.board.length === 0) &&
          (banDays > 0 ? (
            <p>
              The station master remembers the contract you didn&apos;t
              finish. No work for you here for another {banDays}{' '}
              {banDays === 1 ? 'day' : 'days'}.
            </p>
          ) : (
            <p>No contracts available. Check back tomorrow.</p>
          ))}
```

If `getByText` misses because JSX splits the text into several nodes, match
with a function or a regex such as `/another 23 days\./`. Don't rebuild the
JSX around the test.

**Step 4: Run it and watch it pass**

Expected: PASS.

**Step 5: Commit**

```bash
git add src/features/missions/MissionBoardPanel.jsx tests/unit/mission-board-follows-game-check.test.jsx
git commit -m "feat(missions): a banned board says the station master remembers you" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 8: The abandon dialog states the cost

**Files:**
- Modify: `src/features/hud/ActiveMissions.jsx:35-60, 126-135`
- Test: `tests/unit/active-missions-abandon.test.jsx`

**Step 1: Write the failing test**

Add `fireEvent` to the Testing Library import. Then:

```jsx
  it('states the fee and the ban before you abandon', () => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    const game = createRealGame({ seed: 'hud-abandon' });
    const today = game.state.player.daysElapsed;
    game.state.missions.active = [
      {
        id: 'm1',
        type: 'delivery',
        title: 'Cargo Run: Ore to Wolf 359',
        giverSystem: 0,
        rewards: { credits: 3200 },
        deadlineDay: today + 5,
      },
    ];
    render(
      <GameProvider game={game}>
        <ActiveMissions />
      </GameProvider>
    );
    fireEvent.click(screen.getByRole('button', { name: 'Abandon' }));

    expect(
      screen.getByText(
        'Abandon "Cargo Run: Ore to Wolf 359"? You\'ll pay a ₡320 contract-breaking fee, and Sol won\'t offer you work for 30 days.'
      )
    ).toBeInTheDocument();
  });
```

**Step 2: Run it and watch it fail**

Run: `npm test -- tests/unit/active-missions-abandon.test.jsx`
Expected: FAIL, the dialog shows the old "apply any penalties" text.

**Step 3: Minimal implementation**

In `ActiveMissions.jsx`:
- Import `MISSION_CONFIG` next to `EVENT_NAMES`, `calculateAbandonFee` from
  `@game/utils/credits.js`, `formatCredits` from
  `@game/utils/string-utils.js`, and `useStarData` from `@hooks/useStarData`.
- Widen the `missionToAbandon` state type to
  `/** @type {import('@game/state/game-state').Mission|null} */`.
- In the component, `const starData = useStarData();`.
- Above `return (`, build the message:

```jsx
  const abandonMessage = (() => {
    if (!missionToAbandon) return '';
    const fee = calculateAbandonFee(missionToAbandon.rewards?.credits ?? 0);
    const giver = starData.find(
      (s) => s.id === missionToAbandon.giverSystem
    )?.name;
    const ban = `${giver} won't offer you work for ${MISSION_CONFIG.BOARD_BAN_DAYS} days.`;
    return fee > 0
      ? `Abandon "${missionToAbandon.title}"? You'll pay a ${formatCredits(fee)} contract-breaking fee, and ${ban}`
      : `Abandon "${missionToAbandon.title}"? ${ban}`;
  })();
```

- Pass `message={abandonMessage}` to `ConfirmModal`.

This must stay **after** the `if (!missions?.active?.length && !tanakaMission)
return null;` line only if it uses no hooks. It uses none, so either place
works. Keep `useStarData()` with the other hooks, above that early return.

**Step 4: Run it and watch it pass**

Expected: PASS.

**Step 5: Next test (no fee clause)**

Copy the test with `rewards: {}` and expect
`'Abandon "Cargo Run: Ore to Wolf 359"? Sol won\'t offer you work for 30 days.'`.
Run it. It should pass.

**Step 6: Commit**

```bash
git add src/features/hud/ActiveMissions.jsx tests/unit/active-missions-abandon.test.jsx
git commit -m "feat(hud): the abandon dialog states the fee and the board ban" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 9: Reward → Pays / Payment

**Files:**
- Modify: `src/features/missions/MissionBoardPanel.jsx:190`
- Modify: `src/features/missions/MissionCompleteNotifier.jsx:113, 124, 144`
- Modify: `tests/unit/MissionCompleteNotifier.test.jsx:33, 49, 138`
- Modify: `tests/integration/mission-completion-dialog.integration.test.jsx:54`
- Test: `tests/unit/mission-board-follows-game-check.test.jsx`

Leave `DistressCallPanel.jsx` and every internal `rewards` field alone.

**Step 1: Write the failing test for the board**

In the first `describe` of `mission-board-follows-game-check.test.jsx`:

```jsx
  it('labels what a job pays as "Pays:"', () => {
    const game = createRealGame({ navigation: true });
    game.state.player.currentSystem = 0;

    render(<MissionBoardPanel onClose={() => {}} />, {
      wrapper: createWrapper(game),
    });

    expect(screen.getAllByText(/^Pays:/).length).toBeGreaterThan(0);
  });
```

Run it. Expected: FAIL. Change `Reward:{' '}` to `Pays:{' '}`. Run again.
Expected: PASS.

**Step 2: Flip the button tests first (RED)**

- `tests/unit/MissionCompleteNotifier.test.jsx`: rename the `it` on line 33 to
  `'uses unambiguous button labels for Collect Payment vs Later'`, and change
  `/claim reward/i` to `/collect payment/i` on lines 49 and 138.
- `tests/integration/mission-completion-dialog.integration.test.jsx:54`:
  `screen.getByText('Collect Payment')`.

Run: `npm test -- tests/unit/MissionCompleteNotifier.test.jsx tests/integration/mission-completion-dialog.integration.test.jsx`
Expected: FAIL.

**Step 3: GREEN**

In `MissionCompleteNotifier.jsx`, change both `<h4>Rewards:</h4>` to
`<h4>Payment:</h4>` and `Claim Reward` to `Collect Payment`.

Run the same command. Expected: PASS.

**Step 4: Catch stragglers**

Run: `grep -rn "Claim Reward\|Reward:" src tests`
Expected: hits only in `DistressCallPanel.jsx` and the `distress.js` JSDoc.

**Step 5: Commit**

```bash
git add src/features/missions/MissionBoardPanel.jsx src/features/missions/MissionCompleteNotifier.jsx tests/unit/MissionCompleteNotifier.test.jsx tests/integration/mission-completion-dialog.integration.test.jsx tests/unit/mission-board-follows-game-check.test.jsx
git commit -m "feat(missions): jobs say Pays and Payment, not Reward" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 10: Full check

**Step 1:** Run `make all` (not `npm run all`, which skips the CSS lints and
the build).
Expected: lint, format, typecheck, build, tests, knip and dup all pass.

**Step 2:** If `make all` reformatted files, commit them:

```bash
git add -A
git commit -m "style: format" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

**Step 3:** If `knip` reports `calculateAbandonFee` or the getter as unused,
something wasn't wired up. Fix the wiring; don't silence knip.
