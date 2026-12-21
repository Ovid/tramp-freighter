# F-24 Colocate Capabilities, Split Constants Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Move each manager's `*Capabilities` typedef into the manager file, with a test that keeps it there. Then split `src/game/constants.js` into `src/game/constants/<domain>.js`.

**Architecture:** Two mechanical moves, one commit each. Node scripts in the scratchpad slice by verified line ranges, and check that every line lands exactly once. Import rewriting is scripted too. Nothing changes behaviour. tsc, lint and the frozen safety net show that.

**Tech Stack:** JS + JSDoc checked by tsc, Vitest, ESLint flat config.

**Spec:** `docs/superpowers/specs/2026-12-21-f24-colocate-capabilities-split-constants-design.md`

## Global Constraints

- Every export keeps its name and value. There is no barrel (`index.js`) in `src/game/constants/`.
- Frozen tests change only as approved: `game-constants-values.test.js` (imports only) and `capability-interfaces.test.js` (the source it reads). `game-constants.test.js` and `import-resolution.property.test.js` change their import lines only. Deviation, noted in review: each also had one title renamed, because the old title named `src/game/constants.js`, which this plan deletes. No assertion changed.
- `src` imports use aliases (`@game/constants/<domain>.js`), because lint bans `../`. Test files keep the path style they already use (relative stays relative, alias stays alias).
- `make all` passes before each commit. Commit messages are plain `-m` strings ending with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`. Run `git rev-parse` as a separate command.
- Use the writing-comments skill before writing the new files' header comments.
- Report status is in `paad/architecture-reviews/2026-12-19-tramp-freighter-architecture-report.md` (F-24 at `:397`). The log is `paad/logs/fix-architecture.md`, appended to under the current session's heading.

## Review Focus

1. The guard must not flag `import('@game/utils/ship-capabilities.js').computeShipCapabilities`, which ends up inside `NavigationCapabilities` (now `capabilities.js:566`). Match only type names that start with a capital letter. Task 1's test pins this case.
2. A type-position `import('…constants.js')` that the rewriter misses (`game-state.d.ts:6` and `:722`). tsc fails on it. Task 2 also ends with a grep that must return nothing.
3. `tests/module-paths.js` `resolveTarget` checks that a file exists (`:28`). Once `constants.js` is gone, the `no-internal-mocks.test.js` cases that name it (`:170-202`, `:292-336`) would resolve to `missing`. Point them at `src/game/render-config.js`.
4. Cycles between the domain files. The only links are `economy`→`game` (SOL/ALPHA ids, `constants.js:96`), `game`→`ship` (`:388`) and `danger`→`ship` (`:1066`). `ship.js` imports nothing, and the existing no-import-cycles test checks this.
5. A name exported from two domain files would be silently overwritten in the value test's spread. The split script asserts that each of the 52 exports is in exactly one file.

---

### Task 1: Each manager owns its capabilities typedef

**Files:**
- Create: `tests/unit/capabilities-colocated.test.js`
- Modify: the 26 manager files that reference `@game/state/capabilities.js` (find them with `grep -rl "state/capabilities" src`), `tests/unit/capability-interfaces.test.js`, `DEVELOPMENT.md` (`:24`, `:255`, `:433`, plus a new subsection), `CLAUDE.md` (the Managers bullet)
- Delete: `src/game/state/capabilities.js`

**Interfaces:**
- Produces: in each manager file, a top-level `@typedef {Object} <Name>Capabilities` used by its bare name in `@extends {BaseManager<<Name>Capabilities>}` and `@param`.

- [ ] **Step 1: Write the failing guard test** `tests/unit/capabilities-colocated.test.js`

```js
// Each manager's contract lives in its own file, so changing what one
// manager may do is a one-file change.
const CROSS_FILE = /import\(['"][^'"]+['"]\)\.[A-Z]\w*Capabilities\b/;

it('no src file names a *Capabilities type from another file', () => {
  const offenders = srcFiles().filter((f) => CROSS_FILE.test(read(f)));
  expect(offenders).toEqual([]);
});

it('does not flag a function whose name ends in Capabilities', () => {
  expect(CROSS_FILE.test("import('@game/utils/ship-capabilities.js').computeShipCapabilities")).toBe(false);
});

it('declares each *Capabilities typedef once, in a manager file', () => {
  // every `@typedef {Object} XCapabilities` in src is under
  // src/game/state/managers/ and appears exactly once; there are 26
});
```

`srcFiles()` lists every `.js`/`.jsx`/`.d.ts` under `src` (use `readdirSync(..., { recursive: true })`).

- [ ] **Step 2: Run it and confirm it fails**

Run: `npm test -- tests/unit/capabilities-colocated.test.js`
Expected: the first and third cases FAIL (26 offenders; typedefs are in `capabilities.js`). The second passes.

- [ ] **Step 3: Move the typedefs with a scratchpad script**

For each `@typedef {Object} XCapabilities` block in `capabilities.js`, insert it after the imports of the one manager that references `XCapabilities`. Rewrite that file's `import('@game/state/capabilities.js').XCapabilities` to `XCapabilities`. The script fails if a typedef has zero or several users, and checks that every typedef line of `capabilities.js` is placed exactly once. Drop the `// BATCH …` section banners and `export {}`.

- [ ] **Step 4: Move the header and delete the file**

Move the opening JSDoc block of `capabilities.js` (the ownership model, the slice table and the shared top-level keys) into `DEVELOPMENT.md` as a `#### State slice ownership` subsection after `:255`, with the table as a markdown table. Update `DEVELOPMENT.md:24`, `:255` and `:433`, and the `CLAUDE.md` Managers bullet, to say each manager declares its capabilities typedef in its own file. Delete `src/game/state/capabilities.js`.

- [ ] **Step 5: Repoint `capability-interfaces.test.js`**

The typedef source becomes the concatenated text of every file in `src/game/state/managers/`. The ownership assertions read `DEVELOPMENT.md`. Keep every assertion, but change the `'STATE SLICE OWNERSHIP'` literal to `'State slice ownership'` to match the heading. This is my call; name it in the log. Drop the `capabilities.js exists` case and change its describe text to match.

- [ ] **Step 6: Run the guard and the repointed test**

Run: `npm test -- tests/unit/capabilities-colocated.test.js tests/unit/capability-interfaces.test.js`
Expected: PASS.

- [ ] **Step 7: Full check**

Run: `make all`
Expected: exit 0. The test count is the old 8392, minus the dropped exists case, plus the 3 new cases.

- [ ] **Step 8: Commit and log**

Commit as `fix(architecture): [F-24] each manager declares its own capabilities`. In the log, add an F-24 entry for part 1: Options (1 + guard, then 2, as the user chose), Claims that failed, Surprises, and Outcome "part 1 of 2" with the SHA. Commit that as `docs(paad): log F-24 part 1`.

---

### Task 2: Split constants by domain

**Files:**
- Create: `src/game/constants/{economy,ship,navigation,missions,npcs,danger,narrative,game}.js`
- Delete: `src/game/constants.js`
- Modify: every importer (98 `src`, 257 `tests`; `grep -rlE "game/constants(\.js)?['\"]" src tests`), `src/game/state/game-state.d.ts:6,13-15,722`, `eslint.config.mjs:108,432`, `tests/unit/lint-locks.test.js:104`, `tests/unit/no-internal-mocks.test.js:170-336`, `tests/unit/game-constants-values.test.js:3,29`. Also the prose that names `constants.js`: `CLAUDE.md:46`, `AGENTS.md:31,130,149,190`, `DEVELOPMENT.md:26,294,295,422`, `src/game/render-config.js:4`, `src/components/ui-config.js:3`, `src/game/state/game-state.d.ts:409`, `src/game/data/dialogue/validation.js:37`, `tests/property/danger-zone-classification.property.test.js:81`.

**Interfaces:**
- Consumes: nothing from Task 1.
- Produces: the module-to-export table in the spec, verbatim (52 exports).

- [ ] **Step 1: Make the lint lock fail first**

In `tests/unit/lint-locks.test.js:104`, change the pass path to `src/game/constants/economy.js`.

Run: `npm test -- tests/unit/lint-locks.test.js`
Expected: FAIL. The numeric-declarators rule fires, because the exemption still names `src/game/constants.js`.

- [ ] **Step 2: Split with a scratchpad script**

Slice `constants.js` by line ranges into the eight files, following the spec's table. Each export takes its preceding comment block with it. Each file gets a short header naming its domain, and the old header's layer note moves into `game.js`. Add the cross-domain imports: `economy`←`game` (SOL_SYSTEM_ID, ALPHA_CENTAURI_SYSTEM_ID), `game`←`ship` (SHIP_CONFIG), `danger`←`ship` (SHIP_CONFIG). The script asserts every line `1..1506` is placed exactly once, or deliberately dropped (the old header), and that each of the 52 exports is in exactly one file.

- [ ] **Step 3: Rewrite the importers with a scratchpad script**

For each `import { … } from '<p>'` where `<p>` matches `(@game|@/game|(\.\./)+(src/game|game)?|\.\.?)/constants(\.js)?`, which can span lines and use `as` aliases: group the names by domain, and emit one import per domain in the same path style, always with a `.js` extension. Also rewrite `import * as domainConstants` in the value test, so that `reassembleFrozenShape` spreads all eight namespaces (`game-constants-values.test.js:29`). Rewrite the type positions too: `game-state.d.ts:6` `GoodLists` becomes `typeof import('@game/constants/economy.js')` for `COMMODITY_TYPES`, plus `typeof import('@game/constants/missions.js')` for the two cargo lists, and `:722` becomes `@game/constants/danger.js`. The script fails on any name not in the table.

- [ ] **Step 4: Lint, test fixtures and prose**

In `eslint.config.mjs:432`, change `'src/game/constants.js'` to `'src/game/constants/**'`, and update the `NUMERIC_HOME` message at `:108`. In `no-internal-mocks.test.js`, change every `game/constants` to `game/render-config` (fixture paths only). Update the prose listed under Files to name the domain file each kind of rule goes in, with `game.js` described as "ids, start and defaults that belong to no one domain".

- [ ] **Step 5: Run the lint lock and the safety net**

Run: `npm test -- tests/unit/lint-locks.test.js tests/unit/game-constants-values.test.js tests/unit/game-constants.test.js tests/property/import-resolution.property.test.js tests/unit/no-internal-mocks.test.js`
Expected: PASS.

- [ ] **Step 6: Confirm no old path remains**

Run: `grep -rnE "game/constants(\.js)?['\")]|\.\./constants\.js|[^/]constants\.js" src tests eslint.config.mjs CLAUDE.md AGENTS.md DEVELOPMENT.md`
Expected: only the fixture filename `constants.json` and test names in `it(...)` strings. Leave those: they describe history, not paths.

- [ ] **Step 7: Full check**

Run: `make all`
Expected: exit 0, with the same test count as after Task 1.

- [ ] **Step 8: Commit, then mark F-24 and close the log**

Commit as `fix(architecture): [F-24] split constants by domain`. Then, in the report, set F-24's Status to Fixed, write a Status reason covering parts 1 and 2 and the `game-state.d.ts` split we chose not to do, set Status date to 2026-12-21, and set Status commit to both SHAs. Add part 2 to the log's F-24 entry, plus the session's closing line of config guidance items (or "none"). Commit as `docs(paad): mark F-24 Fixed and log the commits`.
