# Rethink log

## 2026-11-27 — F-1 fix options (failed save load becomes a new game)

**Verdict:** Premise false (conclusion survives in modified form) + Lucky.

**What went wrong:** The recommended option said "stay on the title screen and
show an error notification." Toasts are only rendered inside the in-game view
branch of `App.jsx` (`<NotificationContainer />` sits under
`viewMode !== TITLE && !== SHIP_NAMING`), so the error would have been invisible.
The remaining premises (no writes while on the title screen, `flushSave` is a
no-op unless dirty, New Game confirms and only writes at ship naming) were true
but had not been checked before recommending. The cost of the alternative that
checks the save on the title screen was overstated without reading the tests.

**Guidance for future sessions:**

- Before proposing "show a notification/toast" for any flow, confirm the
  notification container is mounted in the view mode where it fires. On the
  title screen and during ship naming it is not; use inline UI or mount the
  container outside the view-mode switch.
- Before claiming "nothing writes to the save until X", trace every
  `markDirty`/`saveGame`/`flushSave` caller reachable in that view mode,
  including getters with side effects (`getNPCState`, `checkAchievements` after
  a successful restore). Don't rely on a grep of one function.
- Before stating a test-cost tradeoff for an option ("these tests would need
  revisiting"), open the tests and check what fixture data they use. Here every
  Continue-visibility test used a real, loadable save, so the cost was near zero.
- Any stored error or failure flag must have a stated clearing rule (on
  successful load, successful save, or New Game) as part of the option, or it
  goes stale.
- Never re-run `loadGame()` as a "probe": on success it assigns state, emits to
  subscribers and can mark dirty. Record the result of the boot-time load and
  read that instead.

## 2026-11-27 — F-2 fix options (encounter trigger pipeline)

**Verdict:** Wrong reason + Lucky. The recommended option (move trigger rules
into a game-layer manager) survives, but option 2 was described with a false
premise and the recommendation's comparison rested on an unchecked one.

**What went wrong:**
- Option 2 proposed "add a JUMP_COMPLETED event". That event already exists, is
  emitted inside `updateLocation` (before jump wear, and also on `markVictory`
  and `devTeleport`), and drives quest jump-count objectives. Moving it would
  have silently changed quest progress.
- Option 2's stated downside ("encounters only fire while App is mounted") has
  no practical effect: `useEventTriggers()` runs unconditionally in App, and App
  is never unmounted. Only headless/test use is affected.
- The "one behaviour change" in option 1 was undercounted: pirate chance, threat
  level and the hull-damage condition fallback also read pre-wear state today,
  not just the mechanical check. A post-credits New Game also runs a jump check
  at Sol today (stale `lastSystemRef`), which option 1 would stop.
- The direct call from `executeJump` loses the event bus's per-subscriber
  try/catch; a throw would surface as a failed jump.

**Guidance for future sessions:**
- Before proposing a new event name, grep `EVENT_NAMES` in `constants.js` and
  every `emit(`/`subscribe(` for it. An existing name with other consumers is
  not free to move.
- Before citing "only works while X is mounted" as a cost, find where X is
  mounted and whether that tree can ever unmount.
- When moving a check earlier or later in a sequence, list every input the
  check reads (not just the one the report named) and say which ones change.
- When replacing an event subscription with a direct call, keep the bus's
  error isolation (wrap the call) or say explicitly that a throw now
  propagates to the caller.
- Heuristics such as "skip the first emission" usually have a stale-state path
  (here: Return to Title after victory). Trace the reset paths before claiming
  a heuristic's replacement is behaviour-preserving.

## 2026-11-27 — F-4 fix options (encounter outcome application)

**Verdict:** Premise false + Lucky. The recommended "compute the whole result
from a snapshot first, then write" design rested on two false premises and
would have introduced a bug.

**What went wrong:**
- Claimed "most failures land before the first write". The writes are where
  the realistic throws are: `updateTime` runs a long chain (debt interest,
  mission deadlines, market updates), `modifyFactionRep` throws on bad faction
  names from mission penalty data, `modifyKarma` runs achievements. A pure
  compute step can pre-check only fuel bounds and the outcome's own faction
  keys.
- Claimed "markDirty in a finally means anything written still gets saved" as
  a benefit. Several writes already call markDirty, and the save serialises the
  whole live state, so a half-applied outcome is already persisted. The finally
  guarantees the half state is saved; it prevents nothing.
- Snapshot-merging salvage would resurrect mission cargo: `updateTime` ->
  `checkMissionDeadlines` -> `removeMissionCargo` filters `ship.cargo` in place
  mid-outcome (distress "loot" has both days and cargo rewards).
- Assumed the narrative panel's own markDirty was redundant; it is the only
  save trigger for choices without effects (`markFired`/`setCooldown`/`setFlag`
  do not mark dirty).
- Test-cost estimate missed that several tests use partial mock games or spy
  on facade methods, and that `use-encounter-orchestration.test.jsx`'s mock
  game would need the new facade method.

**Guidance for future sessions:**
- Before claiming a "compute first, write second" design prevents half-applied
  state, trace every write it calls for throw sites AND for side-effect chains
  (time ticks, achievements, mission checks) that mutate state the compute step
  read. If any write mutates its inputs, a snapshot is stale by construction.
- In this codebase `updateTime` is not a plain setter; treat it as an event
  that changes cargo, debt and missions, and keep its position in any sequence
  explicit.
- Before calling a save call redundant or a "finally markDirty" a benefit,
  check which callees already mark dirty and what the save serialises.
- Before estimating test churn for moving a free function behind the facade,
  grep for partial mock games, `vi.spyOn(game, ...)` on the callees, and
  `vi.mock` of the module path, not just direct call sites.

## 2026-11-27 — Review S1/S2 (post-jump condition warning, dev teleport)

**Verdict:** Lucky, with a mislabelled option. Both recommendations held, but
the load-bearing premise ("only one narrative popup shows per jump") was
asserted from a code comment before React batching and the synchronous jump
path were checked.

**What went wrong:**
- "Only the last narrative is shown" came from the comment in
  `encounter-trigger.js`, not from `useGameEvent`, the App narrative effect and
  `executeJump`'s pre-`await` section. It holds only because every emit lands
  in one synchronous run under React 18 batching; a narrative emitted in a
  later render is held and shown after the current one closes.
- Labelled an option "exact old behaviour" without checking timing. On main
  the jump-time checks ran at the ORIGIN system and before jump wear, so no
  option on the branch reproduces the old behaviour exactly.
- Described "call completeJump on teleport" as "behaves like the old teleport";
  it also runs a time check the old teleport never ran, and has no
  same-system skip.

**Guidance for future sessions:**
- Before claiming a player sees only one of several emitted events, check the
  receiving hook (setState of latest payload?), the consumer's guard, and
  whether the emits share one synchronous tick. Do not cite a code comment as
  proof.
- Before calling an option "the old behaviour", diff the event ORDER and the
  state each check saw (location, wear, day) on main versus the branch.
- When an option reuses an existing method for a new caller, list every check
  that method runs and compare it to what the old caller ran.

## 2026-11-27 — Premises of the Medium flaws F-5..F-10 (architecture report triage)

**Verdict:** Premise false (F-5 and F-10 impact) + Wrong reason (F-6) + Lucky
(F-7, F-8, F-9) + Ungrounded (F-7 half-applied jump).

**What went wrong:**
- F-10's load-bearing claim (events missing from `_emitAllStateEvents` leave the
  UI stale) was false: all game UI mounts outside TITLE/SHIP_NAMING, so every
  subscriber remounts after load and reads its initial value fresh. Hull/engine
  "omissions" don't exist in `EVENT_STATE_MAP`.
- F-5's bypasses all re-do the emit and markDirty; `updateCredits` does no
  validation, so the info-broker `credits -=` skips nothing. The implied fix
  (freeze/copy `getState`) is mis-aimed: writes leak through live `getOwnState`
  / `getShipCargo` / `getStats` capability getters, not `getState`.
- F-6 cited the wrong evidence: refuel cost is always integer and the finance
  fee formula matches `debt.js`. The real defect is repair-all with an NPC
  discount (display ceils once, charge ceils three times; `validateRepairAll`
  checks the undiscounted total → false "Insufficient credits").
- F-9 said "bypassed even where facade methods exist"; true only for
  `dangerManager`. The facade has no navigation equivalents.

**Guidance for future sessions:**
- Rate a flaw's impact by an observable defect, not by structural impurity. For
  every "X can drift" claim, check whether the two copies disagree TODAY, with a
  concrete input.
- For "missing event → stale UI" claims, find the subscribers and check whether
  any is mounted across the transition before calling it a bug.
- For ownership/bypass claims, compare the bypass to the sanctioned path line by
  line; if the sanctioned path adds nothing, the bypass is cosmetic.
- When a fix direction is implied ("return copies"), trace where mutation
  actually flows before endorsing it.
- "Facade bypassed" needs the facade method named for each call site.

## 2026-11-27 — F-6 fix options (repair pricing) and agentic-architecture skill review

**Verdict:** Wrong reason (F-6 option 1 survives) + Lucky (remaining premises).

**What went wrong:**
- Said option 2 "leaves the duplicate formulas"; false. The manager's
  `getRepairCost` already takes a discount (only the facade drops it), so
  option 2 can delete the duplicates too. The real difference is one charge vs
  three (up to ₡2).
- Called "all-or-nothing" a behaviour change; partial Repair All failure is
  unreachable once validation passes. The real symptom is a false
  "Insufficient credits" when credits sit between the discounted and
  undiscounted totals.
- "Manager owns all repair pricing" missed a third price copy:
  `canAffordRepairAboveThreshold` in repairUtils.js.
- Skill review: 3 of 5 earlier rethink entries were caused by fix-architecture's
  own fix options, not by the architecture report.

**Guidance for future sessions:**
- Before presenting fix options, grep each one's claimed differentiator. If
  "option B can't do X" is the case for A, check that B really can't.
- Don't list a behaviour change without showing the old behaviour is reachable:
  name the input that triggers it today.
- When an option claims to own "all" of something, grep every copy of the
  formula (including helpers that use the constant) before naming its scope.

## 2026-11-27 — Pushback I2 options (emergency patch affordability gate)

**Verdict:** Premise false (option 1 loses its standing) + Lucky (remaining premises) + Wrong reason (minor, savings cap).

**What went wrong:**
- Recommended deleting the "can't afford repair" gate without reading the
  feature's design doc. `docs/plans/2026-02-18-critical-damage-confinement-design.md:20,27,62`
  requires the patch be offered only when the player can't afford repair. The
  recommendation named this exact fact as its flip condition and never checked it.
- Said a rich player saves at most ₡105; the cheapest real button is +10 (₡50)
  or +25 (₡125), so the cap was computed against a repair the panel can't sell.
- Treated the 3-day penalty as cheap; time advance runs debt interest, loan
  default checks and mission deadlines.

**Guidance for future sessions:**
- Before recommending removal of a rule, grep `docs/plans/` for the feature
  and read its design doc. If a flip condition is checkable on disk, check it
  before presenting it.
- Price "what the player saves" against the actions the UI actually offers,
  not against an idealised exact amount.
- Before calling a time penalty cheap, read what `updateTime` triggers.

## 2026-11-28 — Drop the passenger_business fallback (agentic-review S1 on ovid/images-2)

**Verdict:** Premise false (the bug can't happen in play today) + the plan
was missing a step (it would break the art test it relies on).

**What went wrong:**
- The review flagged that Cole's favor passenger mission shows the business
  portrait. That mission never reaches `missions.active`, because
  `events.js:135` discards `processDebtTick()`'s `favorMission`.
  `docs/backlog.md` already said so ("Cole passenger favor template would
  crash on completion"). The specialist and the Verifier both traced the
  mission's shape and never asked whether it could be active.
- The planned fix didn't account for `tests/unit/portrait-assets.test.js:50-58`,
  which requires art on every event with no NPC speaker. Removing the fallback
  fails that test, and the Wiring section of `docs/extra-npcs.md` promises it.

**Guidance for future sessions:**
- Before acting on a finding about a data shape, check that a real producer
  can put that shape into live state. Grep for the push or assignment site.
- Grep `docs/backlog.md` for the symbol before treating a finding as new. It
  often records why a path is unreachable.
- Before removing a default, look for tests that assert the default exists.

## 2026-11-28 — F-10 fix proposal (fix-architecture, ovid/architecture)

**Verdict:** Wrong reason (part 2, and a missed test caller in part 3) +
Lucky (most other premises held but were checked only after proposing).

**What went wrong:**
- Proposed "add the 5 missing re-emits" by diffing `_emitAllStateEvents`
  against `EVENT_STATE_MAP`, without checking whether anything ever emits
  those events. `CURRENT_SYSTEM_CHANGED` and `INTELLIGENCE_CHANGED` are never
  emitted anywhere in `src`, and nothing writes `world.intelligence`. Adding
  them to the load re-emit, plus a test that every map key is re-emitted,
  would make two dead events look alive.
- Claimed `_applyMigrations` had no callers besides `restoreState`;
  `tests/unit/migration-registry.test.js:39,49` call it directly.
- Grepped only `src/game` and only the `subscribe(EVENT_NAMES.` form when
  claiming the new emits have no side effects.
- Said part 3 had "no behaviour change" without noting that, on a future
  version bump, derived compatibility keeps accepting old saves where the
  hard-coded guard rejected them.

**Guidance for future sessions:**
- Before adding an event to a "sync everything" list, grep for a runtime
  `emit(EVENT_NAMES.X` of it. A map entry is not proof the event is live.
- When claiming "no other callers", grep `tests/` as well as `src/`.
- When claiming an emit has no side effects, grep every subscriber form
  (`useGameEvent`, `subscribe`, string literals) across all of `src`.
- "No behaviour change" means today *and* at the next obvious change
  (a version bump, a new field); say which.

## 2026-11-28 — Test-wiring options after the F-5a cargo fix (fix-architecture, ovid/architecture)

**What went wrong:**
- Offered "use a real game" as costing "only setup, not assertions" without
  reading the tests. Two tests in `cargo-run-completion.test.js` assert on
  mocks (lines 103, 134), and the credits test only expects 700 because
  `applyTradeWithholding` is mocked; a new game starts with 10,000 debt, so
  real withholding changes the number.
- Said the mocks "must stay in sync" with the real wiring. They don't mirror
  it now (none has `isTanakaQuestActive`), and they only need what the
  exercised path calls. A missing capability fails loudly with a TypeError,
  not through silent drift; the exception is a capability called with `?.()`.
- Gave "about 20–25 closures" without counting (the real figure is 24 keys).
- Checked for a shared fixture with one narrow grep.

**Guidance for future sessions:**
- Before saying a test rewrite "keeps the assertions", grep the files for
  `toHaveBeenCalled` and for mocks whose fixed return values decide an
  expected number (withholding, odds, random rolls).
- When arguing that copies drift, say how drift would show up: a loud
  TypeError, or silent `?.()` and `undefined`. That decides how much it costs.
- Count before giving a number. "Roughly N" is a claim too.

## 2026-11-28 — F-5 read-only state view (fix-architecture, ovid/architecture)

**Verdict:** Wrong reason (conclusion survives with a correction) + Lucky.

**What went wrong:**
- Claimed values read through the view reach writers only as primitives or
  fresh copies, after checking only the `cargoPercent` path in `outcome.js`.
  `mergeSalvage` copies the hold array (`[...state.ship.cargo]`) but not the
  stacks, so unmerged stacks are proxies and get stored back into live state.
  Harmless today (no writer edits a stack in place), a trap for the first one
  that does.
- Three load-bearing premises were never stated: no frozen objects in state
  (Proxy invariants), `game.state` is a plain writable field, and no UI code
  mutates values it got from `useGameEvent`. All held; none was checked.

**Guidance for future sessions:**
- When wrapping state in a proxy or view, grep every consumer for shallow
  copies (`[...x]`, `Object.values`, `.slice()`) handed to a writer; a
  shallow copy of a view is still a container of views.
- Before proposing a runtime guard on shared state, list the language-level
  preconditions it needs (Proxy invariants, structuredClone, identity) and
  check each one, not only the ones that came up in discussion.
- An experiment that passes the suite proves only the exercised paths. Pair it
  with a static read of the receivers before calling a premise verified.

## 2026-11-28 — Lint rules to replace CLAUDE.md prose (brainstorming, ovid/linting)

**Verdict:** Premise false (two items) + Wrong reason + Lucky.

**What went wrong:**
- Claimed eslint-plugin-jsx-a11y would enforce "aria-label on icon-only
  buttons". Its recommended config turns `control-has-associated-label` off,
  so nothing in the preset checks a button's accessible name.
- Offered jscpd as the duplication check without testing it on the duplicate
  the report names. At `--min-tokens 50` it misses the `updateStats` copies,
  and at default settings it skips any file over 1000 lines, including
  `game-coordinator.js`.
- Took "the rule exists" as "the rule enforces the CLAUDE.md sentence". That
  holds only in part for `no-magic-numbers` (misses `const X = 5`), react-hooks
  `purity` (render only) and `no-restricted-imports` (misses `import()`).
- About 8 tool-behavior premises came from memory and were only checked
  afterwards.

**Guidance for future sessions:**
- Before proposing a lint rule as a replacement for a prose rule, run it on
  a minimal stdin sample of the exact pattern the prose bans, plus one known
  escape route (`--no-config-lookup --rule ...`).
- Before proposing a detector (duplication, dead code), point it at a known
  positive from the report and confirm it finds it at the proposed settings.
  Check the tool's size and skip limits too.
- Check whether a plugin's *recommended* preset enables the rule you mean.
  Naming the plugin isn't enough.
- Delete CLAUDE.md prose only when the rule covers it fully. Otherwise
  shorten it to a one-line pointer to the lint rule.

## 2026-11-29 — Dev-mode gating fix options (fix-architecture, ovid/architecture)

**Verdict:** Wrong reason + Lucky. The recommended option still holds.

**What went wrong:**
- I listed a behaviour change about `vite preview` without running it. The
  preview server serves only the build output, so the input I named couldn't
  trigger it. This broke the config rule: "Name the input that triggers the
  old behaviour today."
- I said "about 10" tests from a `grep | head` whose output was cut off. The
  real figure is 46 renders across 11 files.
- I left out two side effects of the option. It also silences DEV_MODE
  logging (`dev-logger.js`), and it leaves `dev-admin.css` in the bundle
  (`main.jsx:24`).
- Several premises held but were not checked before I recommended:
  tree-shaking, no other route to the dev tools, `vi.stubEnv` support, and no
  deploy that depends on it.

**Guidance for future sessions:**
- Before calling something a behaviour change, run the triggering input
  against the real server, for example `vite preview` on a build in the
  scratchpad.
- Never quote a count from output piped through `head`. Re-run it with
  `wc -l`.
- When an option changes a flag, grep every reader of that flag and list each
  side effect in the option.
- For "the bundler will drop X" claims, build a scratch copy and grep the
  output before recommending.

## 2026-11-29 — F-18 dialogue async removal options (fix-architecture, ovid/architecture)

**Verdict:** Lucky, plus a grounded defect in the recommended option. The
premises held (no import cycle, no overrides of `validateState`, a single
caller chain, exactly 4 tests to change, option 2 needs no test changes), but
none was checked before I recommended. The premise that mattered most, that
removing async doesn't change `DialoguePanel`'s mount timing, was never
stated.

**What went wrong:** The recommended option removed an async boundary. That
moved a ref write from after a microtask to before the first effect pass. The
panel then stayed open only because the hook's initial value is a live,
in-place-mutated object. A scratch-copy experiment found this. Reading the
code didn't.

**Guidance for future sessions:**
- When an option removes `async` or `await` from a UI path, list each effect
  and ref in the consuming component, and say what runs before and after the
  first commit, both today and after the change. Then run the change in a
  scratch copy against the frozen tests before recommending it.
- "Only N tests change" is a claim. Prove it by applying the change in a
  scratch copy and running the full suite, not by grepping for mocks.
- A sync `try/catch` around a call that used to be awaited silently turns any
  future rejection into success. Name this whenever an option drops an
  `await` inside a `try`.

## 2026-11-29: F-20 fix options (result shapes, buyGood price, useGameEvent gap)

**Verdict:** Wrong reason (C1, A1's dialogue half), Lucky (B1's price and
quantity premises), Sound (A1's navigation consumers, B1's single caller).

**What went wrong:**
- C1 was sold as "closes the subscribe gap" with a shallow re-check. The gap
  is reachable only under dev StrictMode, and state changes nested values in
  place (missions, quests, NPC entries, price knowledge), so a shallow compare
  of two copies taken from state misses nested-only changes.
- A C1 copy written as `{...value}` would turn primitives into `{}` and arrays
  into non-arrays.
- A1 renamed dialogue's failure field at the manager boundary only; the
  dialogue engine and the NPC picker operations below it still use `message`.

**Guidance for future sessions:**
- Before recommending "fix the gap", name the concrete path that reaches it.
  If none exists in production, call the change hardening, not a bug fix.
- A shallow comparison is only valid when every writer replaces the top-level
  object. Check the writers (not the emitters) before relying on one.
- When renaming a result field for convention, follow the value down to where
  it is created, not just to the layer the flaw names.
- Copy helpers for mixed values must branch on `Array.isArray` and pass
  primitives and null through.

## 2026-11-29: tests for every panel that shows an engine failure reason

**Verdict:** Lucky (the trade-panel and no-silent-writes premises were true
but unchecked when the call was made), plus one grounded inconsistency.

**What went wrong:**
- A mutation sweep (swap `.reason` for `.message`, see if any test fails)
  counted 12 "untested" sites. The count was taken as a to-do list. Ten of the
  12 cannot be reached in play: each panel disables the button on the same
  condition the engine refuses on.
- One test had already been written by changing game state without its event
  (stub active missions), which reaches an impossible state. It was kept while
  the same reasoning was used to skip the other ten.

**Guidance for future sessions:**
- A surviving mutant means "no test notices", not "a test is missing". Before
  writing one, ask whether a player can reach the line. If the UI guard and
  the engine check are the same condition, the line is a defensive branch.
- A test that sets `game.state` without the matching event reaches a state
  real play cannot. Use it only to pin a deliberate guard, and say so.
- Errors thrown in a React click handler are not shown to the player; error
  boundaries only catch render errors. Check for global handlers before
  claiming either way.

## 2026-11-29: one game-side check per action, used by action and panel

**Verdict:** Wrong reason (three claims made to the user were overstated;
the design stands), plus Lucky (re-render coverage, event coverage and test
strength were asserted before they were checked).

**What went wrong:**
- "The action succeeds exactly when its check says yes" was claimed for all
  ten actions. Intelligence still has a refusal after its check ("System not
  found", in the static helper it calls).
- The new property test was described as pinning every check to its action.
  It covers eight of ten, and some properties succeed in only 2% of samples.
- The docs said panels "never re-derive the rule". Show/hide gates for sell
  buttons (mission cargo, no market price) still copy game rules.
- A removed double-click guard was called harmless. A fast double-click now
  buys two rumors and shows only the second.

**Guidance for future sessions:**
- After splitting an action into check plus action, read the action's tail
  and every helper it calls for a remaining refusal, not just its head.
- A property test that compares two outcomes needs its success rate measured.
  Sample the generators once and report the valid share; tune if it is low.
- Before writing "never" or "every" in docs, grep for the exceptions.
- Before removing a guard, name what it guarded against, then check whether
  the new code covers all of that, not just the cause in its comment.

## 2026-11-29: which panels still keep their own action rules

**Verdict:** Wrong reason (RefuelPanel was called "not a duplicate"; its
slider max is a second copy that has drifted), plus Lucky (the bribe and
call-for-help "no game check" claims, and Finance being "stricter on
purpose", were stated before the full path was traced).

**What went wrong:**
- RefuelPanel was cleared because its button calls the game's check. The
  slider max comes from a panel helper that hard-codes 100% capacity, so the
  Extended Tank's extra 50% can't be bought.
- "No game check" was concluded from reading one resolver function, not the
  path through the coordinator to where credits are deducted.
- Intent ("on purpose") was asserted for Finance with no comment, commit or
  doc saying so; only a test pins the behavior.
- The sweep for panel-only rules started from the review's list, and missed
  DistressCallPanel.

**Guidance for future sessions:**
- A panel "uses the game's check" only if every limit it shows comes from
  the game: button gates, slider maxes, presets and quantity pickers.
- Trace "the game doesn't check X" from the UI event to the state write,
  not just the function whose name matches.
- Don't state intent for code; say "pinned by test" or "unstated" unless a
  comment, commit or doc says why.
- When correcting someone's list, sweep for it yourself (`grep "disabled={"`)
  rather than only auditing the entries they gave.

## 2026-11-29: F-18, making dialogue synchronous

**What went wrong in the proposal:**
- It claimed tests that `await startDialogue(...)` would keep passing
  because awaiting a plain value works. That was true for direct callers, but
  four panel tests mock the facade with `mockRejectedValue`. Once the hook is
  sync, its try/catch no longer catches a rejected promise.
- It said option 2 had "no advantage" without probing. Option 2 does avoid
  one extra `onClose` when a stale saved dialogue meets a failed start.

**Guidance for future sessions:**
- When changing a function from async to sync, grep the tests for
  `mockRejectedValue`/`mockResolvedValue` on it, not just for `await`.
  Mocks encode the old return type.
- Say "no difference found" only after running at least one edge case that
  separates the options; otherwise say "unchecked".
- A comment that justifies code by pointing at a backlog entry goes stale
  when the entry is resolved. Check that the entry still exists.

## 2026-11-29: F-15, observability and logging

**What went wrong in the proposal:**
- It said moving the ErrorBoundary log to one place leaves "one log". React
  itself logs every boundary-caught error (in dev and in production), so the
  boundary's own console.error is already a duplicate.
- It scoped "log-and-rethrow" to the two sites the report cited, and missed
  the same pattern in game-animation.js and main.jsx (log, rethrow, then an
  unhandled rejection that prints it again).
- It treated "the browser already prints uncaught errors" as settled, which
  it never checked, and used it to decline a global hook without looking for
  paths only a hook could reach (rAF callbacks, click handlers, fire-and-forget
  promises).
- It didn't check that tests/setup.js fails on unmocked console output, so
  making a log always print breaks tests that exercise that path.

**Guidance for future sessions:**
- Before removing or moving a log, check what the framework logs on the same
  path (React's logCapturedError).
- When a flaw cites two instances of a pattern, grep for the pattern itself
  before proposing a fix scoped to the two.
- Before declining a global handler, list the error paths that bypass every
  local handler; "nothing to catch" has to be shown.
- Changing a DEV-gated log to always-on: grep the tests that drive that path
  for console spies, since the setup guard throws on unmocked output.

## 2026-11-30 — pushback on code review S7 (`?? 100` condition fallbacks)

**What went wrong:**
- Recommended "no code change" on the premise that the fallbacks never fire,
  without tracing it first. It turned out true (only tests reach them), so the
  call was lucky, not checked.
- Argued that a 100% fallback "misrepresents unknown condition as healthy"
  without checking what the game itself does with a missing value.
  `addStateDefaults` fills a missing hull/engine/lifeSupport with
  `SHIP_CONFIG.CONDITION_BOUNDS.MAX`, so 100 is the game's own rule.
- Offered "add a new constant" as an option when one already existed
  (`CONDITION_BOUNDS.MAX`).

**Guidance for future sessions:**
- Before calling a UI fallback wrong, check what value the load validator
  repairs that field to; the UI should match the game's repair, not your taste.
- Before proposing a new constant, grep constants.js for one that already holds
  the value with the same meaning.
- "This never fires in play" needs a traced data path (event-state-map, emitters,
  validator) before it goes into a recommendation, not after.

## 2026-12-01 — Cole debt-cleared rep farm (review I1, ovid/npc-services.md)

**Verdict:** Premise false + Lucky.

**What went wrong:** The recommended fix (grant `REP_DEBT_CLEARED_BONUS` only
once in `makePayment`) rested on an unstated premise: that the +15 bonus was the
only farmable Cole rep source. It was not. `makePayment` gives
`max(1, floor(amount/500))` rep per call, and `borrow()` gives +1 per call, with
no cooldown. Borrow ₡100 → repay ₡100 still farms +2 per cycle after the fix, and
splitting an existing debt into ₡100 clicks farms +1 each at no extra cost. The
comment at `debt.js:313` ("splitting … gains nothing") is true for heat only.
The other claims (no once-only guard, borrowing ungated, checkpoint penalty
never fires after a clear, plan:1394 lists stale timers as a known edge) were
true but were checked only after the recommendation was made.

**Guidance for future sessions:**

- Before recommending a fix for a "can be farmed" finding, list every call
  site that grants the same resource (grep `modifyColeRep`, `modifyRep*` with
  the NPC id) and check each for a per-call floor, a missing cooldown or a
  missing once-only guard. Fix the class, not the instance the review named.
- Any `Math.max(1, …)` on a per-action reward is a farm when the action can
  be split. Check whether the UI lets the player split it.
- Don't trust a code comment's claim about a whole function; check it against
  each quantity the function changes.
- When a review lists a plan as an intent source, read the plan's
  "known edges" / "deliberately left alone" sections before accepting the
  review's claims as bugs.
- When a review says a penalty "fires", trace the guard condition (here
  `madePayments`) rather than the scheduling field alone.

## 2026-12-01 — Jettison form rebinding (review S5/S7, ovid/npc-services.md)

**Verdict:** Wrong reason + Lucky.

**What went wrong:** The recommendation downgraded S5 by claiming the open
form's jump to another row is visible because "the form's label updates". The
label is the form's `aria-label` only; the form shows no good name as text
(`CargoManifestPanel.jsx:72-98`), and the user's focus is on the row they just
confirmed. The conclusion (one open form, parent owns focus) survived. The
unstated load-bearing premise — a fully jettisoned stack is removed from the
array, shifting indices (`game-trading.js:495-500`) — was true but unchecked.
S7's scope was also incomplete: the Jettison control is not rendered for
mission cargo (`:188`), so a mission stack shifting into the slot also drops
focus to the body.

**Guidance for future sessions:**

- Before calling a UI change "visible", read the JSX and separate visible
  text from `aria-label`/`title`. An aria-label change is invisible to sighted
  users.
- Ask where the user's attention is at the moment of the change; a change in
  a row they aren't looking at is effectively silent.
- For any index-keyed list bug, first confirm the removal really shifts
  indices (filter/splice vs. zeroing the entry).
- When a focus fix is "move focus when the element unmounts", enumerate every
  condition that unmounts it (last row, conditional render such as
  `!missionId`, a section wrapped in `length > 0 &&`), not only "last row".
- Check whether tests mock the action that would change the list; a mocked
  action means no test can catch shift or unmount bugs.

## 2026-12-01 — Combat drop per outcome vs per encounter (pushback 2/2, passenger satisfaction design)

**Verdict:** Lucky, with one wrong detail. The recommendation (one drop per
hull-damage outcome, documented) holds: an encounter tops out at two
hull-damage outcomes (failed initial flee, then any combat-phase hull outcome;
the escalated-negotiation route reaches the same two). But the pushback
asserted the "max two" and "back to back toasts" claims without tracing every
path. The toasts are not back to back: a player decision on the combat panel
always sits between them.

**Missed by the option set:** pirate damage that does not go through
`resolveCombatChoice`. When the player can't pay a pirate demand,
`resolveCannotPayPirates` (`negotiation.js:331`) either kidnaps a passenger
(chance = type's `KIDNAP_WEIGHTS`) or damages a random system, hull one time in
three. A spec that defines "combat means pirate damage" but places the marker
only in `resolveCombatChoice` leaves that hit unmarked.

**Guidance for future sessions:**

- When a spec says "X means <category>" and places the hook in one function,
  grep for every producer of the category (here: every `costs.hull` from a
  pirate path), not just the function the spec names.
- Before claiming a per-event count ("at most two", "fires twice"), trace each
  UI phase transition in the orchestration hook, including escalation and
  close buttons.
- Don't describe UI timing ("back to back") without checking whether a player
  action sits between the two events.

## 2026-12-01 — new-images.md: where to compute the encounter-outcome image key

**Decision under review:** pushback on `docs/new-images.md` Tier 3 recommended
computing an `outcomeKey` in `transformOutcomeForDisplay`, because the brief's
claim that keys come from `encounterType` + `choiceMade` + `success` fails for
can't-pay (kidnap vs ship damage) and cooperate (fined vs clean).

**Verdict:** Sound on the two collisions (read in code before recommending);
Lucky on the recommendation's coverage — the rest of the table was taken from
the brief unchecked, and it was wrong in three more places.

**Missed by the option set:**

- `choiceMade` is the UI button string, not the resolver choice.
  `useEncounterOrchestration.js` maps `flee` → `evasive` for the resolver but
  passes `'flee'` to the transform on three of four evasive routes.
- `surrender` resolves as `accept_demand` (`game-coordinator.js:1827`) and
  reaches the panel as `choiceMade: 'surrender'`.
- The dev-admin OutcomePanel preview (`panelPreviewData.js`) bypasses the
  transform, so it needs the key in its fixture.

**Guidance for future sessions:**

- A display-layer field named after a game concept (`choiceMade`) may carry the
  UI's vocabulary, not the game's. Trace the value from the click to the panel
  before treating it as a key.
- When a doc maps (type, choice, result) to something, check every row against
  the resolvers, not only the rows that looked suspicious.
- Find every renderer of a panel (including dev previews), not only every
  caller of its data transform.

## 2026-12-03 — pushback on docs/plans/2026-12-03-credit-scale-x10.md, issue "three small plan errors"

**Verdict:** Wrong reason (primary), Lucky (secondary).

- The claim that an implementer would stop over the wrong "(it gets 5)" leaned on a
  "stop on unexpected failures" rule. That rule lives in Task 2 Step 3 only; Task 1
  has none. The fix still stands: the predicted number is wrong.
- "Ore becomes cheapest, so 33" was right, but rested on a grep that showed only
  matching lines of `BASE_PRICES`, not the whole object.
- "Export a save from main": the game has no export feature. The save lives only in
  localStorage (`trampFreighterSave`), so the step means copying that key by hand.

**Guidance for future sessions:**

- When citing a plan's rule as the mechanism, quote the line and check which task
  it governs. A rule in one task does not bind another.
- Before computing min/max over a constants object, read the whole object, not
  the grep hits inside it.
- When a plan says "export", "import" or "download" a save, check that the game has
  that feature. If it doesn't, the step needs the manual method spelled out.

## 2026-12-03 — pirates taking job cargo, option A (spare job stacks from percentage losses)

**Verdict:** Premise false (primary), Sound (secondary).

- Sound: the bug itself was checked in code before recommending. Percentage loss
  hits every stack, and completion only checks that a job stack exists.
- False, unstated: "protecting job cargo costs the player nothing." In
  `resolveAcceptDemand`, a hold with only job cargo would stop counting as
  payable, which leads to the credit demand. A player who can't pay can then
  have a passenger kidnapped or the ship damaged.
- False, unstated: "every `cargoPercent` is pirate tribute." Dump Cargo uses
  the same key, so a guard in `outcome.js` would also stop the player from
  jettisoning job cargo.
- Missed precedent: kidnapping and the Cole favors design both treat losing job
  goods or passengers to pirates as failing the job, not something the job is
  shielded from.

**Guidance for future sessions:**

- Before exempting something from a cost, trace what the code does when the
  exemption leaves nothing to pay with. Fallback paths can be harsher than the
  cost you removed.
- Before guarding a shared cost key, list every producer (`grep` the key). One
  key can carry costs the player chose and costs imposed on them.
- Check `docs/backlog.md` and `docs/plans/` for an existing rule or open
  question before proposing options. This bug was already logged twice.

## 2026-12-03 — pushback on docs/plans/2026-12-03-job-cargo-pirate-loss-design.md, issue "old saves with a short job"

**Verdict:** Premise false (primary), Lucky (secondary).

- False: "the player sees 'Job cargo is no longer in your hold.' at the
  destination." Only `MissionCompleteNotifier` consumes `completionBlocker`,
  through `getCompletableMissions` (which filters) and `completeMission`
  (which ignores `reason`). A blocked job is silently not offered, so
  rewording the message changes nothing the player sees.
- Lucky, and broader than claimed: an old short job fails on any outcome with
  `cargoLoss`, `cargoPercent`, `restrictedGoodsConfiscated` or
  `hiddenCargoConfiscated` (`outcome.js:154-161`), not just tribute. The
  screen says "(its cargo is gone)" even when most of it was still aboard.
- Missed source: `state-validators.js` drops `missionId` stacks from NPC
  storage on load, which also produces short jobs from old saves.

**Guidance for future sessions:**

- Before proposing to reword a message, trace it to the UI that renders it.
  A returned `reason` string is not proof that anyone displays it.
- When a fix rests on "only old saves hit this", grep the load path
  (`state-validators.js`, `restoreState`) for code that already changes the
  affected data. Load-time cleanup can create the very state you're
  reasoning about.

## 2026-12-03 — pushback on docs/plans/2026-12-03-job-cargo-pirate-loss-plan.md, issue "No cargo to plunder outcome text"

**Verdict:** Lucky.

- All premises held. The string at `negotiation.js:324` is returned on the
  credit branch. After Task 4, that branch runs while cargo is still aboard.
  Task 6 repeats the string after a failed medicine claim. No test asserts
  it, and the plan never touches it.
- Unchecked before recommending: whether the outcome `description` reaches
  the player. It does: `transformOutcome.js:132` turns it into
  `explanation`, which `OutcomePanel.jsx:106-107` renders.
- Missed: the doc comments on `PIRATE_CREDIT_DEMAND_CONFIG`
  (`constants.js`) and on `resolveAcceptDemand` (`negotiation.js:282`) say
  "no trade cargo" too, and go stale the same way.

**Guidance for future sessions:**

- When a finding says "the player sees X", trace X to the component that
  renders it before presenting the finding, not after. (This repeats the
  lesson from the entry above; apply it at pushback time.)
- When a plan rewords a concept, such as "no trade cargo" becoming "too
  little trade cargo", grep comments and outcome descriptions as well as
  panel copy for the old wording.

## 2026-12-03 — brainstorming on scratch/linting-research.md, z-index check options

**Verdict:** Wrong reason (primary), Lucky (secondary).

- Option 1 ("give every raw z-index a variable with its current value")
  assumed all 11 raw values were live, global layers. Three are dead CSS:
  `#game-menu`, `#notification-area` and `.ship-indicator`/`.ship-reticle`
  match nothing in `src/` or `index.html`. One, `.dev-preview-toolbar`
  (10000), only matters inside its parent's stacking context.
- `hud.css:868` is `.title-screen`, not a second `#game-menu`.
- The research said 16 raw values; there are 15 (11 plus four `z-index: 1`).
- Unchecked: "no visual change" holds, but
  `tests/unit/css-z-index-hierarchy.test.js:22` and
  `tests/unit/camera-controls-css.test.js:27` parse numeric z-index values and
  would fail.
- Unchecked: a copy of `scripts/lint-css-font-sizes.sh` scans only `css/`, so
  it would miss `src/features/endgame/endgame.css`, which uses
  `calc(var(--z-modal) + 1)`.

**Guidance for future sessions:**

- Before proposing to rename or tokenize CSS values, grep `src/` for each
  selector. Dead rules should be deleted, not named.
- Label a CSS line by the selector whose block contains it, not by the nearest
  rule above it that you happened to see.
- Check whether an element's parent creates a stacking context before treating
  its z-index as a global layer.
- Before changing CSS values, grep `tests/` for regexes that parse them.
- A CSS check must scan every directory that holds CSS (`css/` and `src/`).

## 2026-12-03: grounding for Whisper's threat answer (dialogue dead ends pushback)

**Verdict:** Wrong reason. Grounding the answer in `DANGER_CONFIG` was still right, but several of the facts behind it were false.

- "Sirius and Epsilon Eridani are contested" came from the comment at `constants.js:1319`. System 10 is L 726-8 B; Epsilon Eridani is 13. Any system within 15 LY that isn't Sol, Alpha Centauri or Barnard's Star defaults to contested (`danger.js:66`).
- The cargo thresholds use `>=` (`danger.js:159`, `:161`), not the `>` the constants comments give. ×1.5 replaces ×1.2 rather than stacking on it.
- "A battered hull means tougher pirates" overstates things. The threat tier only drives the label, the colour and the portrait. Combat reads `strengthModifier`, which only a failed negotiation sets.
- Missed: ship quirks and upgrades also change pirate odds (`danger.js:169-173`).
- Unchecked until now, but it held: hull does not affect pirate odds.

**Guidance for future sessions:**

- A trailing comment in `constants.js` is a claim, not the system. Before quoting which systems a list holds, look the ids up in `star-data.js`.
- Before stating a rule's comparison or how its multipliers combine, read the function that applies it, not the constant that feeds it.
- Before telling a player that a stat "makes X tougher", trace which code reads that stat. If only the UI reads it, it is cosmetic.

## 2026-12-03: faction reputation balance (customs vs pirates brainstorm)

**Verdict:** Wrong reason, plus Lucky. Recommending a money payoff for outlaw standing still holds, but two stated facts were false and most of the premises were unchecked.

- "Outlaw standing above +50 makes pirates tougher" was false. The threat tier is display-only, and this log already said so in the previous entry. I didn't read the log first.
- "Only a discovered intel deal moves both reputations" was false. Intel success gives only +3 outlaws, and the option is unreachable anyway. The only event that moves both at once is hidden cargo being found (+5 outlaws, -20 authorities).
- "Restricted goods are the high-profit path" was unchecked and false in live play. The black-market price code is dead, so contraband is pure risk. The only illegal premium is mission pay.
- Unchecked but true: outlaw standing has no mechanical payoff beyond pirate odds, and authority's only other payoff is flavour dialogue. Zones exist and the multipliers already scale with zone base odds.

**Guidance for future sessions:**

- Read this log before making claims about the danger system. The same mistake recurs.
- Before claiming a game value "does X", trace its readers in `src/game`, not just its producer. Encounter fields like `threatLevel` and `severity` are UI-only.
- Before calling something "the profitable path", find the live call path for the price. Config and manager methods can be dead code reachable only from tests.
- Before saying two stats are independent, enumerate every `modifyFactionRep` and `rewards.factionRep` producer, including mission-generator reward and penalty data.

## 2026-12-03: black-market fence, same-station buy-and-fence loop (pushback finding 1)

**Verdict:** Lucky. The finding holds, but the premises behind its severity and behind option 1 were not checked before I stated them. One small wording gap in option 1 was harmless.

- I asserted prices stay fixed for the whole visit after reading only the getter. Verified later: only arrival, a new game and load write `currentSystemPrices`; trading changes only `marketConditions`.
- I said a clean Cooperate refills authority after seeing only the constant. Verified later: +5 reaches `player.factions` through `OutcomeManager` and `modifyFactionRep`.
- I recommended filtering on `buySystem` without checking whether stack merging or moves keep it. Verified later: every merge matches on `buySystem`, and nothing reassigns it.
- Option 1 as I wrote it (`buySystem !== currentSystem`) passes stacks with an undefined `buySystem`. Only mission cargo has one, and the spec already excludes mission cargo, so this did no harm. It is still safer to reuse `getStackSalePrice`'s full "imported" predicate.
- Option 2's cost was unchecked. Verified later: it breaks only the `getMaxBuyQuantity`/`validateBuy` agreement property unless both change.

**Guidance for future sessions:**

- Before calling a price "locked", grep every writer of the state it reads, not just the getter.
- Before recommending a filter on a cargo field, read every stack creator and merger (`recordCargoPurchase`, `addToCargoArray`, `mergeSalvage`, mission cargo) to see whether that field survives.
- When proposing to reuse an existing guard, copy the whole predicate (here: `buySystem` defined, different from here, not mission cargo), not the clause that's easy to remember.

## 2026-12-03: black-market fence plan, "Fence 1" overcharge (plan pushback issue 1)

**Verdict:** Lucky, with one ungrounded premise and a gap in the option set. The overcharge is real (ceil per sale, only 1/All buttons, no sell-quantity input, the rest of the stack stays fence-eligible). I had read the panel and `removeFromCargoStack` before deciding. But "the design doesn't intend a splitting penalty" was an inference, and the design's "follows the chosen quantity" is ambiguous.

- I recommended dropping Fence 1 without listing its main cost: with no quantity input, the player can no longer fence part of a stack. They can only sell the rest at market first, or juggle the hidden compartment.
- I treated the option set as complete while the design's "follows the chosen quantity" might mean a quantity chooser that the plan never built.

**Guidance for future sessions:**

- When recommending removing a UI control, first name what the player can no longer do, and check for other paths to the same result.
- When the design's UI wording ("chosen quantity", "follows the selection") implies a control, grep for that control before treating a plan's fixed buttons as faithful.
- A rounding rule applied per action and fixed-size buttons interact: check them together for splitting penalties or exploits.

## 2026-12-04: CSS panel scoping (wrap each panel file in `#panel-id { }` nesting + "every rule scoped" lint)

**Verdict:** Premise false on the method, wrong reason on the goal. Scoping plus a lint is still right. But "wrap the whole file under `#id`" was not mechanical and not best practice:
- bare ID scoping raises specificity, while MDN recommends `:where(#id)` for zero-weight scoping
- `@keyframes` nested in a rule is silently dropped (esbuild doesn't warn), and `@import` can't be nested
- existing `#combat-panel.visible` selectors turn into descendant selectors under nesting and stop matching
- Modal content is portaled to `document.body`, outside the panel root
- shared classes (`.validation-message`, `.portrait-row`) only reach some panels by leaking

**Guidance for future sessions:**

- Before proposing a CSS scoping wrapper, grep for `createPortal`, `@keyframes`, `@import`, and selectors that already name the root.
- Prefer `:where(#root)` over `#root` when scoping, so scoping doesn't change which rule wins.
- Check which components use a class (`grep className`) before assuming a stylesheet's classes belong to one panel. A "collision" can be a shared style that works only because it leaks.
- Before inventing a lint, look for existing tests that already check CSS text (`tests/unit/*css*.test.js`). Extend that pattern rather than adding a parallel mechanism.

## 2026-12-04: handoff pushback issue 2, why `info` is in `validation.module.css`

**Verdict:** Sound on the main premise, Lucky on two supporting ones. The correction (option 1) is accurate. Repair never renders `info`: I had read its `setValidationClass` calls before deciding. Refuel does render it, and the two sheets' `info` rules differ only in border. But "repair.css loads after refuel.css" came from the ORDER list in `scratch/merge_leaks.py`, not from `src/main.jsx`. And "the guard fails on an unused class in a shared module" came from memory. Both hold: `main.jsx` imports refuel at line 31 and repair at line 32, and `tests/unit/css-module-usage.test.js` runs on every `*.module.css` under `src`. Neither was checked before the call. The original error was a reason written from memory ("Refuel and Repair both use it"), when one grep of `RepairPanel.jsx` would have refuted it.

**Guidance for future sessions:**

- Before writing *why* a shared-module class exists, grep each named user for the class. A justification is a checkable claim, just like a path or a line number.
- Settle cascade order from `src/main.jsx` (and the component-level `@css` imports), not from a scratch script's copy of it.
- When the guard's scope matters to a decision, read `tests/unit/css-module-usage.test.js` (its `modules` filter and `DYNAMIC`) rather than recalling it.
- At skill start, list `paad/config/` and read every file whose name matches the running skill, not just `paad.md`. `pushback.md` was missed in this run.

## 2026-12-05: pirate threat tiers pushback issue 1, hull and outlaw-rep rules gaining combat odds

**Verdict:** Wrong reason, plus a grounded gap in the option set. The recommendation to drop the hull rule survives, but the "death spiral" it rested on is overstated. Low hull doesn't raise pirate encounter chance (`danger.js` never reads hull). Jumps are blocked at hull 20 or below until the player repairs. Every station can repair, and surrender or dump-cargo exits ignore the tier. The real reason is legibility: the player is never told that hull sets the tier. The option set also missed the outlaw rule. The pre-jump warning tells players that positive outlaw rep "may deter some pirates" and that negative rep "increases pirate aggression", and the tier rule does the opposite. Return-fire wins raise outlaw rep, so winning fights would earn a Strong-crew penalty. Rep below −50 is all but unreachable: the only decrease is −2 for a failed illegal mission.

**Guidance for future sessions:**

- Before claiming a feedback loop, trace both halves in code. Check that the bad state makes the triggering event more likely (encounter chance), and look for the exits: jump blocks, repair, guaranteed escape options.
- When a cosmetic rule starts to have mechanical effect, grep the player-facing text (warning dialogs, help, NPC dialogue) for claims about the same inputs. Contradictions there decide whether the rule "feels correct".
- When recommending that one of two sibling rules be left alone, give it the same scrutiny as the one being changed. Don't wave it through as "out of scope" because the design did.

## 2026-12-05: pirate threat tiers, are the outlaw-rep tier rules backwards?

**Verdict:** Premise false on the remembered history. Ungrounded on "backwards" by any spec, but the code settles which way the rest of the game points. The outlaw tier rules (`rep > +50 → strong`, `< −50 → weak`) came from 04321a4d (2025-12-29) and never changed after that. The customs/pirate balancing branch (merge 35bc4c27) didn't touch them. The original comments show the direction was deliberate: "High outlaw reputation means facing rival pirates" and "Pirates underestimate law-abiding players". Those comments were lost in the 2026-02-19 move. Every other outlaw-rep signal runs the other way: encounter chance (`danger.js:176`), the warning dialog (`DangerWarningDialog.jsx:242,252`), Whisper (`whisper.js:369`), and the inspection analogue (`danger-utils.js:130`, hostile authorities → thorough).

**Guidance for future sessions:**

- When a rule's direction looks odd, run `git log -S'<literal>'` back to its first commit and read the comments it was born with. Moves and refactors drop the rationale.
- Don't confirm or deny a user's memory of "we did this in the X work" from recall. Diff the merge commit of that branch against the files in question.
- When pitching a rule as "cosmetic, so leave it", say whether a later change will give it teeth. Rationale that was harmless while cosmetic needs re-reading once the rule moves the odds.

## 2026-12-05: fuel units brainstorm, how the collapsed mobile HUD chip shows fuel

**Verdict:** Lucky. All seven premises hold, but only two were checked before the recommendation (option A: units, coloured and ranked by units). Those two were that the mobile chip uses share of tank (`MobileHUD.jsx:25`) and that the encounter panels colour raw units (one grep). The rest came from reasoning, not reading: jump cost ignores capacity (`game-navigation.js:68-117`), every game-logic fuel threshold is raw units (`event-conditions.js:48`, `distress.js:56`, `wormholes.js:31-35`), thresholds above 100 classify cleanly (`string-utils.js:77-82`), and "the base ship behaves exactly as today". The last one is off by 1 at four values (14.5, 28.5, 56.5, 57.5) because `toPercent` rounds `fuel/100*100` with float error. The check also found a supporting fact nobody had cited: the starmap's wormhole colours already judge fuel in raw units.

**Guidance for future sessions:**

- Before saying "X should mean units, not share", grep every *consumer* of the value (display colouring, event conditions, starmap, validation), not just the panels in view. The strongest evidence here (`wormholes.js`) was outside the files being discussed.
- Say "the same within rounding" rather than "exactly as today" unless the two formulas are algebraically identical in floating point. `Math.round(x/100*100)` is not `Math.round(x)`.
- At skill start, read `paad/config/` before dispatching any subagent, so config reaches the subagent. This run read it after the dispatch.

## 2026-12-05: job-abandon penalty, is a 4-day station lockout meaningful?

**Verdict:** Premise false. The "Come back in 4 days" figure was made up with no check. Time only moves on jumps, never waiting (navigation.js:86, outcome.js:176, repair.js:316). The shortest jump is 2 days (navigation-formulas.js:71-76 over the star data). The fastest out-and-back from any system is 4 days, and that holds at only 18% of systems. Mean round trips are 9 days for 1-hop jobs, 18 for 2-hop and 28 for 3-hop. Abandoning works from anywhere (HUD is always rendered), so the player is usually already away from the giver. A 4-day ban almost never bites. The station-ban *shape* still holds: `giverSystem` equals the accepting system for board jobs (mission-generator.js:271,378).

**Guidance for future sessions:**

- Before proposing any duration in game days, look up how days pass (jumps only, at least 2 days each) and the round-trip times. In this game, "N days" means "N/4.6 jumps".
- Check where an action can happen (here: abandon from anywhere) before assuming where the player is when a penalty starts.
- `giverSystem` is also set on Cole's jobs (debt.js:576). Filter by `source` before keying anything on it.

## 2026-12-06: jump-animation watchdog, delete it and rely on try/finally?

**Verdict:** Wrong reason, plus Lucky. Deleting the 10s watchdog still holds, but only with one added change. The recommendation said the phases "only stall when the tab is hidden" and "finish instantly on return", and neither is true. Each frame callback in `game-animation.js` (`animateCameraFrame`, `animateShipFrame`) only gets `resolve`. A throw inside one leaves the promise pending forever, so `finally` never runs, input stays locked and every later jump animation is skipped. The watchdog is currently the only way out of that. On return, only the phase that was running finishes instantly. Later phases restart their clocks and run their full 1-3s. The premises that held were checked only after the recommendation: rAF pauses in background tabs while throttled timers still fire (MDN), and no test depends on the watchdog. The check also found something nobody had raised. The watchdog's `_cleanup` nulls `originalCameraState`, so a resumed run skips the zoom-out and leaves the camera at the side view. Jumps are also not gated by the animation at all: `executeJump` commits state, and `SystemPanel` and star picks ignore the lock.

**Guidance for future sessions:**

- Before calling a timeout "redundant", trace every way the thing it guards can fail to settle. A `new Promise(resolve => rAF(...))` with no `reject` hangs forever on any throw inside the frame callback.
- "Progress comes from elapsed time" only holds within one phase. Every sequential phase that takes a fresh `startTime` runs its full duration after a pause.
- When an animation guards something, check whether the action itself is gated, not just the animation. Here the game state commits before the animation starts.

## 2026-12-06: timers plan Task 1, how to make the throwing-frame test pass

**Verdict:** Wrong reason, plus Lucky. The recommendation (option 1: make the `controls.update` stub throw only on its first call) still holds. One claim used to wave off option 3 (make each `_cleanup` step run even if an earlier one throws) was false: "the ship indicator stays visible if cleanup throws". The indicator is shown only during ship travel and hidden at its end (`game-animation.js:496-497`, `535-536`). An always-throwing `controls.update` fails on the first zoom-in frame, before travel starts, so the indicator is never shown. Option 3's real benefit is different. `playJumpAnimation` is documented to resolve, and its `catch` swallows errors on purpose, but a throwing `_cleanup` makes it reject. That only happens when `controls.update` throws every time, which also breaks the starmap render loop (`scene.js:372`, `StarMapCanvas.jsx:451`, `537`), so the contract break is minor in practice. Only P1 (the plan's always-throwing stub fails after the fix, because `_cleanup` re-calls `controls.update` inside `catch`) was checked before recommending. The once-throwing stub going red, then green, then staying green after the watchdog is deleted, and the `camera.position.copy` seam hitting the same re-throw, were all checked only afterwards.

**Guidance for future sessions:**

- When a test stubs a dependency to throw, grep the error/cleanup path for the same dependency. A cleanup that calls the broken thing again turns "settles" into "rejects".
- Before recommending a replacement test, run it red and green. Don't stop at showing the original test is wrong.
- Before naming a symptom ("indicator stays visible"), trace when that state is set in the failing phase. Visibility tied to one phase can't leak from an earlier phase.

## 2026-12-06: timers plan Task 9, is react-hooks/set-state-in-effect right, and suppress it or subscribe directly?

**Verdict:** Premise false, plus Wrong reason, plus Lucky. The recommendation was to suppress `set-state-in-effect` on the encounter-event effect in `useEncounterOrchestration.js` and put "subscribe directly" on the backlog. It rested on subscribing directly being a big change: the hook's signature, about 20 tests, and a behaviour that holds a second encounter until the first closes. That is false. App is the only production caller. Only 3 tests feed an encounter in, and the mock can already emit (`use-encounter-orchestration.test.jsx:412`, `:437`, `:444`). A variant that subscribes directly lints clean. The hold-for-later behaviour is untested. In real play only one danger event fires per completed jump, so as far as checked only the dev admin panel can reach it. The explanation for why the error appeared was also wrong. It was not the `useCallback`. eslint-plugin-react-hooks 7.0.1 runs `set-state-in-effect` inside the React Compiler, and the compiler skips every function that contains an `eslint-disable` for `react-hooks/exhaustive-deps` or `rules-of-hooks` (`DEFAULT_ESLINT_SUPPRESSIONS`, `eslint-plugin-react-hooks.development.js:53341`; bail-out at ~53540). So removing the suppressions exposed the error. The rule being right (it flags a store value copied into state by an effect, costing an extra render and commit per encounter) was only checked afterwards.

**Guidance for future sessions:**

- An `eslint-disable` for `react-hooks/exhaustive-deps` or `rules-of-hooks` silently turns off every React Compiler lint rule (set-state-in-effect, refs-in-render, purity, ...) for the whole enclosing component or hook, not just that line. Treat each such suppression as hiding unknown errors. When removing one, expect new errors from other rules.
- Before calling an alternative "big", count the callers and tests that actually exercise the changed contract. A test that passes the default `null` costs nothing to update.
- Before explaining why a lint error appeared, lint the before version and a variant that changes only one thing. Here, stripping just the disable comments from HEAD reproduced the error.
- A behaviour nobody tests that only a dev tool can reach is not, by itself, a reason to keep a pattern. Check whether real play reaches it before weighing it.

## 2026-12-06: pushback on the security architecture report, SEC-F1 option A (fix the report text and widen the backlog entry)

**Verdict:** Lucky, plus a corrected consequence. Option A holds. All six premises hold. P1, P2, P3 and P6 were checked before recommending: the null-unsafe cargo loop, `storedCargo` never being validated, the backlog entry covering only nulls, and that entry being committed. P4 (a malformed hidden-cargo stack survives load) was inferred, not traced. It held when checked afterwards: a save with `hiddenCargo: [{good:'grain', qty:'5'}]` restores with `success: true` and keeps the stack. P5 (`paad/security/` is gitignored) came from the skill text and was confirmed afterwards with `git check-ignore`. The stated consequence was imprecise. The hidden-cargo `reduce` in `managers/ship.js:535` does build the string "05". But `getHiddenCargoRemaining` subtracts it from capacity, which turns it back into a wrong number (capacity − 5, or − 53 for '5' then 3), not a string.

**Guidance for future sessions:**

- Before saying corrupt data "survives loading", run it through `restoreState` in a scratch test. Validator, defaults and repair passes each have a chance to drop it, and reading them is slower and less certain.
- When naming what a type-confused value causes, follow it to the value the player or caller actually sees. JS coercion often turns an intermediate string back into a wrong number.
- Check claims about where generated files live (gitignored or not) with `git check-ignore -v`, not from a skill's description.

## 2026-12-06: F-1 brainstorm Question 4, one game-layer entry point (chooseEncounterOption) or keep the resolvers and add a gate

**Verdict:** Wrong reason, plus several overclaims, plus Lucky. Option 1 holds, but part of its case was false. The case against option 2 rested on "one choice becomes several calls that each have to stay in step with the save". That is false. `markDirty` only arms a 500ms timer (`save-load.js:74-92`), and flushes run from `pagehide` and `visibilitychange` (`persistence-lifecycle.js:50,52`), so nothing can interleave between synchronous calls in one handler. The real risks are a throw partway through, and steps that span handlers (escalation on Continue, the failed flee into combat). Three claims about option 1 were too broad:
- It does not, by itself, make "can't resolve an encounter that isn't open" true. The public resolvers, `applyEncounterOutcome` and the dev panel's direct `ENCOUNTER_TRIGGERED` emits (`DevAdminPanel.jsx:426-499`) all bypass it.
- Not every choice closes the encounter. A failed flee applies hull damage and stays open, and a failed counter-proposal escalates without applying anything.
- The game should not return display data. `transformOutcomeForDisplay` is a UI module.

Two premises held without being checked first. The coordinator's pirate branches are unreachable (and `flee` is too, not just fight and negotiate). The resolvers are not pure: they bump danger flags (`combat.js:113`, `negotiation.js:109`). Side finding: "negotiate disabled after escalation" is enforced only by the UI (`PirateEncounterPanel.jsx:302`).

**Guidance for future sessions:**

- Before using "the save could land between these calls" as an argument, check how saves flush. Here they are timer- and DOM-event-driven, so synchronous calls in one handler are atomic with respect to the save. The real non-atomicity is an exception partway through, or state that spans handlers.
- When claiming a single entry point "makes X impossible", list every other public path to the same effect, dev tools included. A new front door does not close the old ones.
- When describing what an entry point does "for each choice", list the exceptional paths (partial success, escalation, refusal) before writing the sentence.
- Keep display shaping in the UI. A game method returns the raw outcome; the hook formats it.

## 2026-12-07: S:F-1 brainstorm, price rule for hidden-hold and NPC-stored stacks (reject like the main hold, or repair to 0)

**Verdict:** Grounded defect in the chosen option, plus Wrong reason, plus Lucky. Option 1 (one shared stack rule, reject) holds, but "the same rule as the main hold" has a hole. The main-hold rule accepts the old `purchasePrice` name only because `normalizeCargoStack` then renames it, and that runs on `ship.cargo` alone (`state-validators.js:803`). A hidden stack with only `purchasePrice` would pass and then get `buyPrice = 0`, losing its cost. A stored stack would keep no `buyPrice` at all, which gives NaN on sale (`trading.js:320`). The case also cited DEVELOPMENT.md:282, "reported, never patched over". Earlier the same session had already found that line is about rejected saves, not repairs. The supporting rule is the next bullet, :283 ("A save section that is present must have the shape its readers assume"). The cost given for option 2, "two stack rules to keep in step", was overstated: it would be one shared function with a flag. These held but were not checked before recommending: every runtime writer copies an already-priced stack (P1), and the main-hold check throws on null (P5). The migration scope was also too narrow. Besides the 4.0→4.1 null NPC read, the 5→6 migration spreads `ship.cargo`, `hiddenCargo`, `missions.active` and `missions.board` with `?? []`, which throws on a truthy non-iterable.

**Guidance for future sessions:**

- When proposing "apply rule X to more data", check what makes rule X safe where it already applies. Here, accepting an old field name depended on a rename step that runs on one hold only.
- Don't re-cite a document line this session has already shown to mean something else. Search the doc again for the sentence that actually decides the question.
- Grepping for `.push(` does not find every writer. Look for spreads, assignments, filter results and helpers such as `addToCargoArray` before claiming "nothing writes X".
- `?? []` guards null and undefined, not wrong types. When listing unguarded reads, include spreads and `for…of` over values that could be truthy non-iterables.
- Give an option's cost from the code (could it share the existing function?), not from how it sounds.

## 2026-12-07: F-7 part (b), dock handler order (coordinator-owned dock sequence, or keep construction order plus a test)

**Verdict:** Premise false, plus an overstated stake, plus Lucky. Option 1 (the coordinator subscribes to DOCKED once and calls the quest scan, then the trigger check) was recommended with the cost "QuestManager's two hooks would be wired differently". The option set never looked at how jumps already solve the same problem. QuestManager hears JUMP_COMPLETED on the bus, and NavigationManager calls `completeJump` explicitly after the jump's state is in place (`navigation.js:125`; `encounter-trigger.js:35-38` documents it). Doing the same for docks, with an explicit trigger call between the DOCKED emit and `markDocked`, removes the tradeoff that option 1 admitted to. The flaw report and the code comment also overstate what is at stake. The order changes no outcome. Dock events are all narrative (every danger event is `type: 'jump'`), and no condition or content reads the exotic-matter fields that the quest scan writes. Only the order of a toast and a narrative overlay inside one batched update changes. These held but were not checked before recommending: option 2's test fails on reorder, and `guarded` exists for per-step isolation.

**Guidance for future sessions:**

- Before proposing a new way to sequence two handlers, find the nearest sibling path that already sequences the same managers (jump against dock, time against outcome) and copy it. A tradeoff you name may already be solved next door.
- Before treating "X must run before Y" as a real dependency, trace what X writes and whether Y reads any of it. A comment that asserts an order is a claim, not evidence of a dependency.
- When you replace a bus subscription with an explicit call, the bus's per-subscriber try/catch goes with it. Name what replaces it.

## 2026-12-10: F-13, where the Tanaka HUD text goes (QuestManager, or a UI function fed by facade getters)

**Verdict:** Wrong reason, plus Lucky. Option 1 (move the method and its helpers into QuestManager, add a victory capability) holds, but two claims in its case were false. "Option 2 would need `checkObjectivesComplete` added to the facade" is false. The facade already exposes it as `checkQuestObjectives` (`game-coordinator.js:1383`); the grep only looked for the manager's name. What option 2 really lacks is a victory getter, because UI code can't call `getState()`. "Two of F-12's four copies of the requirement keys" overcounted. Only three places hold the keys: the producer in QuestManager, the coordinator's HUD map, and the dialogue's hint switch. ActiveMissions' list is event subscriptions, and useJumpValidation has nothing to do with Tanaka. These held but were not checked before recommending: QuestManager can reach everything except victory; quest state never records a win, so the capability is needed (the `post_credits` flag is set later than `markVictory` and is not equivalent); managers here routinely build player-facing text; the HUD tests call only the facade, so they pass unchanged.

**Guidance for future sessions:**

- When claiming "X is not on the facade", grep for the manager method's name inside `@type {Manager['x']}` annotations as well. Facade methods are often renamed (`checkObjectivesComplete` → `checkQuestObjectives`).
- When counting copies of a rule, open each cited location and confirm it holds the same thing. A subscription list that tracks the same requirements is a different coupling from a copy of the keys.
- Before adding a capability for a value, check whether existing state already records it, and whether a similar flag is set at the same moment. `post_credits` looks like a victory flag but is set after the credits.

## 2026-12-10: F-14, where the "NPC is here" gate goes (every NPC service in the managers, favors only, or the facade)

**Verdict:** Lucky, plus an understated cost for option C. Option A (NPCManager reads the current system and narrative flags and refuses favors, loan repayment and cargo retrieval for an absent NPC; RepairManager does the same for free repair) holds. Every premise was true, but only the station lists had been checked before recommending: not every path that opens dialogue, and not whether any mechanic acts at a distance by design. The dialogue panel opens only from `StationPeople.jsx:35` via `App.jsx:338`, rendered only by StationMenu and PostCreditsStation, which both list NPCs with `getNPCsAtSystem`; undocking closes it. PostCreditsStation's literal `{ post_credits: true }` matches the game flags because `App.jsx:529` renders it only when the game flag is set. Nothing repays or retrieves remotely: `checkLoanDefaults` never calls `repayLoan`, and stored cargo is read only from the dialogue's picker. Option C's case left out that the manager methods call each other (`npc.js:615, :835`; `repair.js:544`), so a facade gate on `canRequestFavor` would not cover facade `requestLoan`, `storeCargo` or `getFreeRepair`; every facade method would need its own gate. The cost of A was measured, not guessed: 103 tests in 18 files need the player placed at the NPC's system (81 in 15 under B), fixtures only.

**Guidance for future sessions:**

- Before claiming "only the UI reaches X", trace how the panel that calls X is opened, not only which component lists the items. The entry point decides reachability.
- When comparing "gate in the facade" with "gate in the manager", check whether the manager methods call each other. A facade gate covers only the facade method it sits on.
- Before adding a location or ownership gate, search for mechanics that act on the same state at a distance (defaults, timers, remote payments) and confirm they don't go through the method being gated.
- When a fix will break many existing tests through their fixtures, measure the count in a scratch copy before choosing, and say how many there are in the option's cost.

## 2026-12-10: F-9, how a subscriber error reaches the player (one coordinator reporter, async rethrow, or guarded() only)

**Verdict:** Lucky, plus a defect in the chosen option's shape. Option A (GameCoordinator.reportUnexpectedError owns the message and throttle; the bus and guarded() call it; the window reporter calls it too) holds. Option B, rethrowing caught errors on a microtask so the window listener reports them, was measured in a scratch copy: the suite passes every test but exits 1 with 8 uncaught errors, because vitest fails a run on unhandled errors by default. The shared throttle is consistent only if the window reporter stops using `event.timeStamp` (page-origin milliseconds), since `now()` is epoch milliseconds. A bare positional callback on EventSystemManager would break silently: `event-names.test.js:65,80` construct it with `{ state: null }`, so it takes an options object. The F-9 evidence line `quest-manager.js:22-29` is not a catch; it is a throwing helper. Two log-only catches outside F-9 stay silent: choice conditions (`game-dialogue.js:219`) and the jump animation (`game-animation.js:696`).

**Guidance for future sessions:**

- Before proposing "rethrow async so the global handler sees it", check the test runner's unhandled-error policy. Vitest fails the run by default.
- When two throttles merge, check both clocks share an origin. `Event.timeStamp` is page-relative; `Date.now()` is epoch.
- Before adding a constructor parameter, grep tests for every `new X(` and see what they already pass.
- Open each cited evidence line before reasoning from it. A cited "catch" can be a throw.

## 2026-12-10: F-5, where the inspection rules live (pure rules in src/game/utils, facade getters, or a forwarding UI util)

**Verdict:** Lucky, plus a missed copy. Option A (one pure rules module in `src/game/utils` used by DangerManager, TradingManager, InspectionManager and the panels) holds. The copy list missed the fourth core-system test at `danger.js:224` (calculateInspectionChance), so A gains an `isCoreSystem` helper. Unchecked before recommending but true: 40 UI files already import from `@game/utils` and lint restricts only `../` imports; the fence's copy ignores mission cargo safely because `_isImportedStack` excludes mission stacks first; every production caller of `countRestrictedGoods` passes a system id; the copies differ only for a null current system. Option B's real cost was not stated: render-time facade getters turn the panels' subscriptions into hand-kept mirrors, the F-12 pattern. F-17 objects to imports that bypass an existing hook or facade, not to pure helpers. Outside F-5: missions carry their own `isIllegal` flag (a second source of truth that agrees today), and `determineInspectionSeverity` calls any cargo `hasRestrictedGoods`.

**Guidance for future sessions:**

- When listing copies of a rule, grep for each sub-condition (here `SOL_SYSTEM_ID || ALPHA_CENTAURI_SYSTEM_ID`), not only the config constants the rule reads.
- Before moving a UI computation behind a facade getter, count the inputs it would hide. Each becomes a subscription someone must keep in step.
- Before citing another flaw as a reason against an option, read that flaw's text. F-17's objection is narrower than its title.

## 2026-12-10: F-20, getters that write (split reads from writes and rename actions, non-writing facade reads only, or document)

**Verdict:** Lucky. Option A (NPCManager `ensureNPCState` for writers and a non-creating `getNPCState`; QuestManager `ensureQuestState` with a non-writing `getQuestState`; `getTip` -> `takeTip`, facade `getFreeRepair` -> `applyFreeRepair`; `repayLoan` and `takeTip` call `npcsChanged`) holds, but nothing was checked before recommending it. The load-bearing question was whether the record that opening a dialogue used to create matters: canRequestFavor answers "NPC not met" without one. It doesn't: every starting rep is below the lowest favor tier, dialogue reads only `.available`, and a scripted probe over 186 first-conversation paths for all 12 NPCs found no difference in text, tier, choices, credits, achievements, quests or warnings, only in whether the record exists. Quest records are seeded by `registerQuest` after every init and restore, so a non-writing `getQuestState` changes nothing. Measured cost: after a mechanical rename of 305 test calls, two tests failed, both hard-coded sorted method lists.

**Guidance for future sessions:**

- Before making a get-or-create read non-creating, find every check that tests for the record's existence ("not met", `?.`, `?? default`) and every count of records, and confirm the default values give the same answer.
- When a rename touches hundreds of test lines, measure the fallout in a scratch copy with the sed applied; the residue is what needs judgement.
- Sorted hard-coded lists in tests break on an in-place rename; move the entry, don't change what is listed.

## 2026-12-10: F-6, multi-step commits (one narrative method plus checks before the first write, snapshot and restore, or narrative only)

**Verdict:** Lucky, plus Wrong reason on one part of the chosen option. Option A (GameCoordinator.resolveNarrativeChoice; claimStageRewards and completeMission check NPC and faction names before writing; _completeSale removes cargo before paying) holds, less the reorder. The report's "only malformed content can throw" is true for shipped content and validated saves: the throws need an unknown faction, unknown NPC id or fuel above capacity. But the save validator never checks names inside saved missions' rewards, so a stale save can throw in completeMission after the splice; the up-front check covers it. The _completeSale reorder protects nothing today, since nothing after payment can throw, and no test could fail without it; it was dropped. Option B was weaker than it looked: a restore must re-emit every state event, which re-runs the time trigger, cannot recall achievement or warning toasts, and cloning mid-game state through read-only proxies is unsettled. Outcome application (`OutcomeManager.apply`) has its own non-atomic steps; that is in `docs/backlog.md`.

**Guidance for future sessions:**

- Before arguing for an ordering fix, name the call after the first write that can throw. If there is none, say the reorder is hygiene.
- "Malformed content" includes saved data: check what the save validator verifies about ids inside saved records, not just the shipped data files.
- A snapshot-and-restore transaction must re-emit state events; check what subscribers do on those events (triggers, toasts) before proposing it.

## 2026-12-11: OOSS1, failMission with a bad penalty name (skip the name and warn, or check first and throw)

**Verdict:** Wrong reason, plus Lucky. Option A (failMission skips a penalty whose NPC or faction name is unknown, warns in dev mode, and finishes the failure) holds, but two claims made for it were wrong. "A job with a bad name stays stuck" is false on the deadline path: every active job has a deadlineDay (acceptMission requires one; load rejects active jobs without one), and checkMissionDeadlines takes expired jobs off `active` before failing them, so under option B they vanish silently rather than stick. They stay stuck only for abandon, cargo-loss and kidnap, which remove nothing before calling failMission. "Nothing catches the throw" is false: SystemPanel's jump handler catches and toasts, and other paths reach the window error reporter. The conclusion survives on a stronger premise nobody checked: a throw inside the jump's time tick leaves fuel spent and the day advanced with the player not arrived, no ship wear, and no debt tick. Unchecked but true: modifyRep and modifyFactionRep both throw; nothing at load validates names in saved missions' penalties or rewards; generated jobs only use valid faction names, so bad names come from a stale or edited save (including saved board entries).

**Guidance for future sessions:**

- Before arguing that a throw "leaves something stuck", list every removal path and what each removes before the throwing call; batch paths often remove first.
- Before saying a throw is unguarded, trace up to the UI handler; this codebase catches some actions there (SystemPanel's jump) and relies on the window error reporter for the rest.
- For a throw inside a multi-step action (a jump, a tick), list the steps after it; the half-done action is usually the real cost.

## 2026-12-11: F-22, useAnimationLock (facade read methods and a thin hook, or an event-driven lock)

**Verdict:** Lucky, plus Wrong reason against option 2. Option 1 (`GameCoordinator.isInputLocked()` / `isAnimating()`, the hook reading through them at call time, QuickAccessButtons' try/catch removed, polling kept) holds. Unchecked but true: the hook returns a new object each render, so QuickAccessButtons' effect re-runs on every render, and the frozen "re-enable buttons when animation completes" case passes only because of that (it asserts synchronously after `rerender`); memoizing the hook would break it. The throw messages are asserted nowhere, and the "inputLockManager missing" throw is unreachable in production (JumpAnimationSystem always creates one; StarMapCanvas is the only non-null `setAnimationSystem` caller), but some test mocks lack `inputLockManager`, so the facade read must tolerate it. Option 2's "needs an engine emit path" was false: lock and unlock happen only inside `playJumpAnimation`, which only `executeJump` awaits, so the coordinator could emit around the await (in a `finally`; reduced motion never locks). Option 2 still falls: three frozen cases flip mock lock flags without any event. No existing event marks the lock's release; `JUMP_ANIMATION_NEAR_END` fires before the zoom-out. StarMapCanvas also reads `inputLockManager`, but on its own scene.

**Guidance for future sessions:**

- Before claiming an option needs engine changes, find who awaits the engine call; a caller that awaits the whole window can emit around it.
- Before changing a hook's return identity (memoizing it), check which effects list it as a dependency and which tests rely on the re-run.
- When a facade read replaces a hook's direct reach, check the test mocks' shapes, not only the production class.

## 2026-12-11: F-24, error-screen styles and logging (one shared CSS module or one per screen; Won't fix the logging, or an always-on BaseManager warn)

**Verdict:** Premise false for A1, Lucky for B1. A1 (one `ErrorScreen.module.css` for both screens) rested on an unstated premise that no convention says where modules go; ADR 0011 says each stylesheet becomes an `X.module.css` next to its component, and a shared module is only for a style several components rely on. The two screens share no markup or look (one dark, one unthemed), so A2 (a module per screen) follows the ADR. B1 (logging is documented and followed) holds and is stronger than argued: `DEVELOPMENT.md:280` and ADR 0004 state the rule, and ADR 0004 rejects an always-on logging choke point, which is what B2 partly reopens; B2 would also break two non-frozen tests in `apply-encounter-outcome.test.js` that assert the warning's arguments. One call breaks the documented rule: `game-dialogue.js:412` always warns when a dialogue action is refused, including ordinary gameplay refusals the player already sees. Moving error-screen font sizes to tokens changes them on viewports of 600px or narrower (12/14/16px to 16/18/20px) and makes them follow browser text size.

**Guidance for future sessions:**

- Before proposing where a new file goes, read `paad/adrs/` for a placement rule; ADR 0011 covers CSS modules.
- Before calling a convention "documented", find every place it is stated (DEVELOPMENT.md, ADRs, the module's own doc) and whether an ADR already rejected the alternative on the table.
- "None of N calls breaks the rule" needs each call judged, not listed; a warn on a routine refusal is debug output.
- `css-module-usage.test.js` requires every class in a module to be read and every read class to exist; budget for it when moving inline styles.

## 2026-12-12: F-18, splitting `src/game/constants.js` (layered split with a relocation map, whole-export moves only, or a re-exporting barrel)

**Verdict:** Wrong reason, with Lucky alongside. The recommendation (Option 1, a full layered split) survives, but its case was incomplete. It never surfaced the module's own header (`constants.js:1-9`), which records single-file as a deliberate choice; no ADR covers it. It understated churn ("~60 src files, most of 284 test files"; actual about 80-85 src and 99 test files). It missed a `vi.mock('@game/constants.js')` in `migration-version-bump.test.js` that silently stops applying once `SAVE_FORMAT_VERSION` moves, and it left `UI_CONFIG.UNEXPECTED_ERROR_NOTICE_COOLDOWN_MS` with no home, `BROWN_DWARF_VISUALS` (private, used by `STAR_VISUALS_BY_CLASS`) unmoved, and two lint messages (`eslint.config.mjs:68, 75`) naming the old file. The layer-usage claims held but rested on skimmed greps. The option set also dropped the narrow fix (keep one file, fix only the cited leaks) that triage had offered.

**Guidance for future sessions:**

- Before proposing to restructure a module, read its header comment and `paad/adrs/` for a recorded design choice, and put that choice in front of the developer with the options.
- Before moving an export, grep tests for `vi.mock('<old path>'`; a mock keyed to the old path stops applying without an import error.
- When moving a group of constants, list each sub-key's destination (a leftover key in a renamed group is a gap) and every private constant the moved ones read.
- Give churn as counted numbers from a script, not "most of N"; count only files that import a moved name.
- A safety-net test that pins a whole module with exact equality blocks every intended addition or sub-key move; when the planned fix restructures that module, write the net as "every frozen value still exists, at a listed location" from the start.
- Keep a narrow option that triage offered in the fix options unless the developer dropped it.

## 2026-12-13: property-test tagging rule (drop it, lock a describe prefix, or lock the full Feature/Property/Requirements tag)

**Verdict:** Premise false for the recommendation (drop the rule), with Lucky alongside. The case for dropping called the tags decoration pointing at old spec numbering; in fact `.kiro/specs/` still holds 13 specs and 7 of 8 sampled tags resolved to the named property and requirements (one, dynamic-economy P29, has drifted). It also missed that `AGENTS.md:83` states the rule too. "Nothing reads the tags" held, but was unchecked when stated. Counts were loose: 46 of 112 files carry the full tag, 66 fall short, 11 have none; the earlier "7 untagged" came from a regex that counted `describe('Property: …')` as a tag. The option set lacked "keep the rule as prose, don't lock it", which the resolvable tags support; the describe-prefix lock would enforce something with no traceability value.

**Guidance for future sessions:**

- Before calling references stale, resolve a sample of them against the place they point (`.kiro/specs/`, `docs/plans/`).
- When counting compliance with a written rule, count against the rule as written, not a loose regex; report full, partial and none separately.
- Find every place a rule is stated (CLAUDE.md, DEVELOPMENT.md, AGENTS.md) before proposing to drop or reword it.
- Don't offer a lock whose check can be met without delivering the rule's purpose.

## 2026-12-13: `any` in the `Callback` alias (exempt it, retype every use, or skip `.d.ts` in the lock)

**Verdict:** Premise false for the recommendation (exempt it), with Wrong reason alongside. The exemption's reason, "React handler props have no JSDoc-expressible type", is false: the repo already writes `{() => void}` and `{(systemId: number) => void}`, and tsc accepts and enforces them. The use count was wrong (43 `{Callback}` annotations in 31 files, not 91; the 91 counted prose). True: no plain `unknown[]` or `never[]` alias type-checks (16 and 35 errors). The option set missed a bivariant `unknown` alias, which removes `any` with 1 error left, and that error is a real mismatch `any` hid (`App.jsx:126` defaults `selectStarById` to `() => {}`).

**Guidance for future sessions:**

- Before claiming a type can't be written, grep the repo for one already written that way.
- Count type uses with the annotation form (`{Callback}`), not the bare word.
- When the claim is "no replacement compiles", run tsc on a scratch copy; don't reason from memory about variance.

## 2026-12-15: mock policy (ban internal `vi.mock` with a shrinking legacy list, plus a shape lock on boundary mocks; scope A `vi.mock` only vs B also `vi.spyOn`)

**Verdict:** Wrong reason, with Lucky alongside. The ban-plus-ratchet still holds, but two of the reasons behind it were wrong. "scene, game-animation and three are boundaries" is wrong: in jsdom only `initScene` fails ("WebGL not supported"), while game-animation and three import and run, and 7 test files already use them unmocked. The pattern cited, `source-rule-locks.test.js`, has no legacy list; the one with stale-entry checks is `mutators-mark-dirty.test.js:545`. Once the boundary list shrinks to scene, the shape lock has little left to guard, and a missing mock export already fails loudly (21/21 tests failed when the 440172a8 mock entry was removed). The premises that held (counts, all mock paths literal, tests not type-checked, the real-game panel test catches a dropped subscription) had not been checked when stated. `vi.spyOn` on game objects (250 calls in 88 files, 97 direct stubs) is a bigger channel than `vi.mock`, but spyOn already fails on a renamed method.

**Guidance for future sessions:**

- Before calling a mocked module a "boundary", import it in the test environment and call it; label it a boundary only if that fails.
- When citing an existing test as "the pattern", open it and confirm it has the feature you're borrowing (e.g. stale-entry checks).
- Before proposing a sync/shape lock on mocks, check what already fails loudly (missing export, spyOn on a missing method), and lock only the gap left.
- Explain option labels in plain words the first time they're offered ("swap out a whole file" vs "override one method on the real game"), not by API name.

## 2026-12-15: i18n library (A own `t()` on intl-messageformat, B i18next + react-i18next + i18next-icu, C hand-rolled; Lingui dismissed)

**Verdict:** Wrong reason, with Lucky alongside. A still holds, but two reasons for rejecting the others were false. "i18next typed keys are poor from JSDoc" is false: the repo already has `.d.ts` files, and one `CustomTypeOptions` declaration makes `t('typo.key')` fail tsc in a `.js` file. "Lingui requires a macro plugin and extraction CLI" is false: `i18n._('id', params)` with explicit IDs works without either, though production then needs `setMessagesCompiler`. The premises that held (intl-messageformat standalone and maintained, full ICU, JSDoc-typed catalog keys, i18next native format not ICU, ICU strings portable to i18next-icu, ~10 KB gz vs ~30 KB for B) were unchecked when stated. New fact the options missed: `vitest.config.js` runs game tests in the node environment, so an i18n module touching `document` must guard it.

**Guidance for future sessions:**

- Before rejecting a library for its TypeScript story, remember this repo has `.d.ts` files; check whether one declaration file solves it.
- Distinguish a library's default workflow from its requirements; test the minimal path in scratch before calling something "required".
- Before designing a module used by both game and UI code, check `vitest.config.js` for which test environment each runs in.
- Give bundle sizes from a measured build, not from vendor blogs.

## 2026-12-15: i18n plan pushback, issue 3 (code-built quote marks: A tip wrapper as a message plus a grep for `"${`, B lock on straight quotes, C leave to UAT), with every later language in mind

**Verdict:** Premise false, with Lucky alongside. "A straight-quote lock is noisy" is false once the lock is scoped: of 313 string nodes holding `"`, 281 are prose the literal lock already sends to the catalogs; restricted to literals that lock misses, it has about 32 hits, mostly real display text. "Grepping for `"${` finds the other sites" is false: `MissionBoardPanel.jsx:148` wraps in `&ldquo;…&rdquo;` and `NegotiationPanel.jsx:397` is JSX `Say: "{…}"`. The option set missed a whole class: about 50 player-facing punctuation-glue sites (`${label}: ${value}`, `.join(', ')`, `·`, `/`, `Intl.ListFormat('en')`) that differ per language (French ` :`, Chinese `：`/`、`, Arabic `،`), and the design says "Symbols and punctuation are allowed". The literal lock's WORDS regex also misses single-word and contraction prose (`"Goodbye."`, `"I understand."`, `"What's next?"`), so its ratchet can reach zero with English left. P1 (the tip line) and P2 (WORDS misses `\n\n"`) held but were not run before they were stated; "tips are shown often" was overstated (reputation Warm and a 7-day cooldown gate them).

**Guidance for future sessions:**

- Before relying on a lint regex, run it with node against real strings from the repo, including short lines, contractions and quoted one-word lines.
- When one site of a pattern is found, count its siblings with an AST scan, not a single grep shape; JSX entities and JSX text don't match a template-literal grep.
- For i18n, review a fix against every planned language, not only the first one: punctuation, quotes and list separators differ per language.
- Call a lock "noisy" only after counting its hits with the scope it would actually have.
- Check which task in the plan owns a file before assigning a fix to a task.

## 2026-12-18: fix-architecture F-11 (move `resolveNarrativeChoice` into EventEngineManager vs a new NarrativeManager vs won't fix)

**Verdict:** Wrong reason, with Lucky alongside. The choice (EventEngineManager) holds. The stated cost was wrong: "converting `narrative-event-panel.test.jsx` to a real game only changes how the game is built; its assertions stay" is false. About 15 of its cases assert spies or stubbed returns on coordinator methods (`markEventFired`, `setNarrativeFlag`, `applyEncounterOutcome`, `getEventById`), which a manager calling its own methods never touches, and `markDirty` is passed as a bound copy (`game-coordinator.js:546`), so a spy on `game.markDirty` misses it too. "Only one new capability" (P4), "late binding is safe" (P5) and "no test routes through coordinator spies" (P9) held but were asserted before they were checked. "This gives F-10 an owner for the pending check" was overstated: EncounterTriggerManager selects and emits narrative events (`encounter-trigger.js:350-370`), so a pending record in EventEngineManager needs a new capability from it.

**Guidance for future sessions:**

- Before saying a test "only needs its construction changed", read its assertions: spies on facade methods stop seeing calls once the logic moves into a manager.
- A capability passed as `fn.bind(this)` is a copy; a spy installed on the coordinator later misses it. Spy on the manager underneath (`game.saveLoadManager.markDirty`) or assert state.
- When moving a use case, list every member it reads first (P4-style); "only X is new" is a checkable claim.
- When claiming a refactor "gives the next fix a home", check where that next fix's data is created and emitted, not only where the slice lives.

## 2026-12-18: fix-architecture F-7 (A delete the action hooks and write through `useGame()`, B route every write through hooks, C docs only)

**Verdict:** Wrong reason, with Lucky alongside. A still holds. The case against B was false: "lint can't tell `setFuel` from `getFuel` without a hand-kept list of every mutator" fails on two counts. First, a prefix rule needs only a short exception list (`check*` is mixed; `cannibalizeSystem` matches `/^can/`; about five reads have no prefix). Second, tsc can enforce it through a narrowed `Pick` type, and the repo already does this (`DIALOGUE_API` in `managers/dialogue.js:27-71`, `wormholes.js:145`). P2 (`game` is stable, so switching dependency arrays changes nothing), P3 (no UI caller for `dock`/`undock`/`updateCredits`) and P4 (the `getState()` lint ban) all held, but were asserted before they were checked. Several counts were wrong. There are 4 domain-hook calls in 2 files, not 11, and 24 `useGame()` component files, not 26. A's cost was understated by several items: an `AGENTS.md` that also documents the hooks, the only test that `refuel` emits its events (it goes through the hook), a LEGACY entry in `no-internal-mocks`, and two members that are not 1:1 (`repair` → `repairShipSystem`, and `dismissRestrictedHint` binds a preference key).

**Guidance for future sessions:**

- Before arguing that an option "can't be enforced", look for an existing enforcement pattern in the repo. A `Pick<GameCoordinator, ...>` type checked by tsc is precedent here.
- A grep for a pass-through shape proves nothing about the lines it doesn't match. Read every multi-line hit before calling a layer "pure pass-through".
- When deleting a wrapper layer, grep tests for behaviour reached only through it (events emitted, state changed), not just tests named after it.
- Grep every agent-instruction file (`CLAUDE.md`, `AGENTS.md`, `DEVELOPMENT.md`) before scoping a doc change.
- Count with a command whose output you keep, and quote it. Don't round counts from memory.

## 2026-12-18: fix-architecture F-12 (A move `formatFailedJob` into `mission-text.js`, B A plus a cycle-lock test, C B plus a `standing.js` for the standing and faction helpers)

**Verdict:** Wrong reason, with Lucky alongside. B holds, and it costs less than stated. "A cycle-lock test needs a hand-written alias resolver, and the aliases are in `vite.config.js`" is false. The aliases live in `shared-config.js`, which `vite.config.js` and `vitest.config.js` import, and `tests/unit/no-internal-mocks.test.js` already exports `resolveTarget`, built on them. The cycle test can reuse that. Three premises held but were asserted before they were checked: "only one cycle" (from a regex scan that skipped side-effect and dynamic imports; an AST scan with `@babel/parser` agrees), "the move leaves no cycle" (reasoning only; a simulated graph confirms it), and "nothing runs at load" (a grep for top-level `const` only; reading the files confirms it). "Only the import line changes" undercounted the work: three multi-name imports have to be split or merged. The aliases are also defined in `jsconfig.json` and `knip.json`, with no sync test (backlogged).

**Guidance for future sessions:**

- When a grep for a config value prints nothing, the value lives somewhere else. Find where before building an argument on its absence.
- Before costing a new source-lock test, read the existing ones (`no-internal-mocks.test.js`, `source-rule-locks.test.js`) for helpers to reuse.
- Scan imports with the repo's own parser (`@babel/parser`, `espree`), not a regex. Simulate a proposed move on the graph before claiming it removes a cycle.
- "Only the import line changes": check whether the import names more than one binding.

## 2026-12-18: fix-architecture F-16 (A wrap every capability result, B A plus `dialogueApi` plus copy the reputation tier, C probe every capability in the guard test)

**Verdict:** Premise false, with Wrong reason and Lucky alongside. B rested on "the full suite passed, so wrapping every result is safe". That is false. Under A or B the distress call built by `checkDistressCall`/`buildDistressCall` is stored by reference (`encounter-trigger.js:319`), so a read-only proxy lands in `state.world.openEncounter` on the real jump path, and no test opens a distress call and then clones state. The same kind of bug already exists without any change: `setEncounterPhase` (`danger.js:429`) and the failed-flee path spread a view from `getOpenEncounter`, so every pirate fight stores a proxy in state. "Nothing leaks today" was false too: `restoreState` returns the live root and `processDebtTick` returns the live pending-favor mission. Both callers ignore the value or only test it for truthiness. C's dismissal was the wrong reason: a fresh game per call (the `mutators-mark-dirty.test.js` pattern) removes the "writers change what's checked" objection, though C still can't catch a fresh result that is later stored. P2 (`dialogueApi` is the only nested object of functions), P3 (the tier is the only dialogue result stored), P4 (no hot-path cost) and P7 (`readOnlyView` is idempotent) held. P2-P4 were not checked before I recommended B.

**Guidance for future sessions:**

- A green suite after a cross-cutting wrapper change proves only the paths tests exercise. Before claiming it's safe, grep every call site for a result that is stored into state or written to.
- Read-only views are proxies. Spreading one (`{ ...view }`) copies nested proxies, so storing the spread puts proxies in state. Look for this pattern whenever views are introduced.
- To see whether a proxy is in state, `structuredClone(game.state)` throws `DataCloneError`. That's a cheap probe.
- Before ruling out a probe-everything test, check for a precedent that calls every method on a fresh game (`mutators-mark-dirty.test.js`).
- "Nothing leaks" needs the writers checked too, not only the readers. Read their return statements.

## 2026-12-18: fix-architecture F-22 (1 create `finance` at load in `addStateDefaults`, 2 keep lazy creation in `getFinance` plus `markDirty`)

**Verdict:** Wrong reason, with Lucky alongside. Option 1 still holds, but I recommended it on the unstated assumption that it leaves the frozen safety-net tests passing. That is false: `debt-manager.test.js:834-845` deletes `finance` from a live game and calls `getDebtInfo()`. Under option 1 that throws at `debt.js:655`, and I had credited that test as F-22's safety net. It can only pass again if its setup goes through `restoreState`, which is a frozen-test change and needs the developer's yes. The other premises held but were only partly checked before I recommended, and the analyst settled them:
- No migration creates `finance`. Saves from before commit 61d8dbe5 (1.0.0 to early 5.0.0) lack it and still load.
- `restoreState` is the only load path, and `daysElapsed` is validated before `addStateDefaults` runs.
- `TimeManager` sets the new day before the debt tick.
- Nothing reads `finance` at load. So the checkpoint change is real: it is counted from the first read today, and from the load day under option 1.
- `finance` can be required in the d.ts: tsc stays clean.
- Option 2's `markDirty` never runs during render or restore.

**Guidance for future sessions:**

- Before recommending a fix, grep the tests you just credited as the safety net for the state the fix makes unreachable (`delete ...`, `= undefined`). A frozen test that builds that state on a live game will break.
- When a getter lazily fills state, read when it is first called before describing the behaviour change. "Counted from the load day" was wrong: nothing reads it at load.
- Use `git log -S` on a field to find the save versions that lack it, rather than assuming from the migration list.
- Try a throw-on-absent probe in a scratch copy with the full suite. It finds every test that reaches the lazy path in one run.

## 2026-12-18: fix-architecture F-3 (1 a `Record<EncounterData['type'], true>` the validator's list is derived from, 2 a data-driven test over the danger-event generators)

**Verdict:** Lucky. All premises hold, but five were asserted before they were checked:
- `Object.keys` gives the same strings and typechecks.
- `make all` runs `tsc -p jsconfig.json` (`Makefile:41-42`, `package.json:20`).
- A generator that returns a type outside the union already fails tsc (TS2322 at the returned literal). The `case` label itself is an unchecked string.
- tsc does not check `tests/` (`jsconfig.json` `"include": ["src"]`), so option 2's stated limit is real.
- Every write path to an open encounter is typed `EncounterData`. Only a loaded save gets past tsc, and that is what F-3 guards.

The tsc-on-the-record probe and the single-user grep were checked before recommending.

**Guidance for future sessions:**

- Before claiming "tsc would catch X", probe it in a scratch copy with the same command `make all` runs (`npm run typecheck`). Reading a return annotation is not proof.
- Check `jsconfig.json` `include` before saying a test can or cannot hold a type-level check: tests are outside tsc here.
- When an option rests on "this type is the source of truth", grep for every write path and every cast to it.

## 2026-12-18: fix-architecture F-15 (1 depth counter for beginJump/endJump, 2 a scoped `withTimeChecksHeld(fn)` replacing both pairs)

**Verdict:** Lucky. Every premise holds, but the load-bearing one was only half checked when I recommended. "Nesting is unreachable today" rested on a grep of who subscribes to `TIME_CHANGED`; I had not checked whether the time tick or events fired inside a jump can reach another hold. The analyst traced every path that advances time (only player actions reach outcomes, repair or jumps) and every game-layer subscriber (only `EncounterTriggerManager` and `QuestManager`). An instrumented full-suite run saw 563 holds, all at depth 1, with no unbalanced end and no `TIME_CHANGED` while held. "Option 2 only edits two names in `mutators-mark-dirty`" also needed a caveat: the test fails on stale entries, and any new public coordinator method needs an entry. `EncounterTriggerManager` lives as long as the coordinator, so a stuck counter would outlast a new game; `try/finally` placement rules that out.

**Guidance for future sessions:**

- "X can't nest" needs every path that reaches X traced from inside the hold (ticks, emits, subscribers), not just the obvious subscribers. An instrumented full-suite run that records the maximum depth is cheap evidence.
- Before costing an edit to a classification test (`mutators-mark-dirty`, lint locks), read how it treats stale and new entries.
- When recommending the smaller of two options, say whether the larger one buys protection against future callers. With this project's config, that is part of the trade, not a side note.

## 2026-12-18: fix-architecture F-23 (1 ErrorBoundary with an optional Close for overlays, 2 plain Reload boundaries)

**Verdict:** Wrong reason, plus Lucky. The premise that "each overlay sits in its own conditional, so a boundary inside it unmounts on close and reopening starts clean" is false for three of the five overlays. InstructionsModal is always rendered and takes an `isOpen` prop. `activePanel` goes straight from one panel to another, because StationMenu stays up beside the panel. `viewingSystemId` changes when the player clicks another star while SystemPanel is open. Under either option an errored boundary would show the old error over the next panel. The choice of option 1 survives once the boundary is keyed on what it shows. Also unchecked: a fallback button wired as `onClick={onClose}` passes the click event as `handleCloseSystemPanel`'s `keepSelection`, and the narrative crash loops through Reload too, because the pending narrative is saved.

**Guidance for future sessions:**

- Before claiming "the boundary resets when the overlay closes", find every setter of the overlay's controlling state and check whether it can change from one non-null value to another. Also check whether the overlay is conditional at all or always mounted with an `isOpen` prop.
- When passing an existing handler as a React callback, read its parameters: a default parameter turns the DOM event into an argument.
- Look for an in-repo precedent before designing (DevPanelPreview already resets its boundary on `panelName`).

## 2026-12-18: fix-architecture S:F-1 (details in the git-ignored `paad/security/` file)

**Verdict:** Premise false, plus Lucky. The fix's scope came from the finding's examples, not from the class being changed, and missed methods with the same effect.

**Guidance for future sessions:**

- When a fix covers "the X methods", enumerate X from the thing being changed (every public method on the class), not from the finding's examples or one caller's usage. Then check for other public methods with the same effect.
- When an option's case against the alternative is "it would need private access", list the public methods that could do the same job before saying so.
- Report test-file counts for the exact call shape the change affects (`game.X(`), not for any `.X(`.
- Keep a security flaw's specifics out of tracked logs; they belong in `paad/security/`.

## 2026-12-19: fix-architecture F-6, 57 safety-net assertions broken by the added reasonKey/reasonParams (1 add the fields to each expected object, 2 toMatchObject, 3 revert)

**Verdict:** Lucky. Every premise held, but I had classified the 57 failures from vitest's one-line summaries (`…(3)` vs `…(1)`) without reading a diff. The analyst read every diff block: the only additions are `reasonKey`, plus `reasonParams` that is `{}` in 40 and non-empty in 8 (an NPC name, an encounter choice), and no expected field is missing or different. Option 1's edits are therefore not all `reasonParams: {}`. "No design avoids the breakage" was only true for the spread-based design: a non-enumerable property passes `toEqual`, but spreading drops it, so it can't travel through `...refusal()`. A Symbol key fails `toEqual` in vitest 1.6. Side finding: a refusal that comes through a capability carries `reasonParams` as a read-only view. That's harmless while nothing stores refusals in state.

**Guidance for future sessions:**

- Before calling a batch of test failures "only extra fields", read the diffs (strip ANSI from the saved output and count `+`/`-` lines); vitest's `…(n)` summary hides values.
- When results gain fields, check how `toEqual` treats undefined-valued keys (ignored) and non-enumerable ones (ignored, but lost on spread) before saying a test must change.

## 2026-12-19 — fix-architecture F-12 coverage-floor fallout (fix forward vs revert binds)

- Before recommending that something be removed, grep the tests for any lock that requires it, as well as for callers. Here `capability-interfaces.test.js` requires `emit`/`markDirty` in every capability typedef, and the recommendation missed it.
- When a coverage floor drops after a change, measure the floor at the previous commit before calling the change the cause. A scratch worktree and one coverage run settle it.
- "Unused" needs an indirect-use check as well as a property grep: destructuring, passing `this.capabilities` whole, and a base class.
- Run `make all`, not just `npm test`, after each fix in a fix session; coverage floors and knip fail only there.

## 2026-12-19 — fix-architecture F-9 (requireState returns the live root): 1 assertGameLoaded + lint ban, 2 lint ban only, 3 private field

**Verdict:** Premise false, with Wrong reason alongside. Option 1 was presented as "ban the root in UI", on the unstated premise that requireState and `game.state` were the UI's routes to writable state. They are not the only ones: the coordinator's 27 managers are public fields, `capabilities` is public on each (base-manager.js:68), and `getOwnState` is the one capability left unwrapped (base-manager.js:18-36), so `game.shipManager.capabilities.getOwnState()` returns a live slice. No UI file does this today, and no lint rule stops it. Separately, I claimed a `game.state` selector had "the same weakness as the getState selector". That was false: the getState selector matches any receiver. The dev-admin block's own `no-restricted-syntax` list (eslint.config.mjs:322-326) would also have needed the new selectors, and the options didn't mention it.

**Guidance for future sessions:**

- Before offering an option that closes a route to a resource (a lint ban, a guard, a wrapper), list every other route to the same resource and say which ones the option leaves open.
- Read an existing selector before comparing a proposed one to it.
- In eslint flat config a later block's options replace the earlier list, so when adding a `no-restricted-syntax` selector, grep every block that redefines the rule.

## 2026-12-20 — F-15 options (fix-architecture, report 2026-12-19)

Verdict: Lucky. All premises held, but three were unchecked when option 1 was recommended: that the suspended modal blocks the language picker (taken from the report), that the UI event hook passes a bare `true` payload through, and that an event can be emitted with no payload. Not false, but understated: `event-payload-types.test.js` uses `SAVE_FAILED` as its example of a typed event, so option 1 needs a new example event there, not just an assertion edit.

**Guidance for future sessions:**

- When an option changes an event payload's shape, read the emit typing and the UI hook's handling of non-object payloads before presenting it, and name any test that uses the event as a typing example.
- A claim that a modal "blocks" something needs both pointer and keyboard checked; a focus trap only covers the keyboard.

## 2026-12-20 — F-5 options (fix-architecture, report 2026-12-19)

Verdict: Wrong reason, plus Lucky. False: option 1 said telling "incompatible version" from "failed validation" needed `restoreState` to return a kind. The save manager already holds the parsed save and can classify it with the exported `findUnreadableSave` before restoring (`state-validators.js:500`, `managers/save-load.js:188`). The choice survives and gets smaller. Overstated: `load-error-safety-net.test.jsx:112` forbids only the thrown engine error's text, not every raw reason. Unchecked but held: the alert assertions match by containment. Missed: a second `role="alert"` element would break six `getByRole('alert')` assertions. The copy has to re-read the raw string, because the loader returns a parsed and later mutated object. Adding `kind` to the `LOAD_FAILED` payload would break exact `toHaveBeenCalledWith` checks.

**Guidance for future sessions:**

- Before claiming a change "requires" widening a shared return shape, check whether the caller already holds the input and an exported helper that can derive the same answer.
- When an option adds UI next to an element tests find by role, grep for `getByRole` on that role. A second match throws.
- When an option copies or preserves stored data, check whether the loader returns the raw bytes or a parsed object that later steps mutate.

## 2026-12-20 — F-4 options (fix-architecture, report 2026-12-19)

Verdict: Wrong reason, plus Lucky. False: the option said the distress panel re-derives only the fuel half of the respond check. It also re-derives life support (`DistressCallPanel.jsx:193`), so option 1 needs both halves behind the game. Missed: making the good-id lists `const` breaks `.includes(string)` calls (`danger-utils.js:41`, `portrait-url.js:47`; `state-validators.js:59` by analogy). Missed: the report's list of copies was incomplete. `CombatPanel.jsx:243` re-derives the engine penalty (`danger-utils.js:241`). Held but unchecked: three medicine copies; the satisfaction thresholds have two users; the salvage over-promise is reachable (looting has no gate, and the reward is clamped at `outcome.js:342`); the frozen tests survive, because the panels take no cargo prop and the satisfaction test needs a pure function, not a lookup by mission id. A fit preview can understate the parts given, since the day's tick may free job cargo first, but it can never overstate them.

**Guidance for future sessions:**

- When an option moves a UI check behind the game, list every comparison in that component against the same config block, not only the line the report cites.
- Before proposing `@type {const}` on a shared array, grep its `.includes(` calls with a `string` argument; each needs a guard.
- Treat a report's list of copies as a sample. Grep the flaw's pattern (UI comparisons against rule thresholds) across `src/features` before scoping.

## 2026-12-20 — S:F-2 options (fix-architecture, report 2026-12-19; details in paad/security/)

Verdict: Wrong reason, plus Lucky. False: the claim that option 2 saves only a call-shape change in tests. Where a check sits in the order decides which refusal tests need new fixtures, and option 2 could put its new check last. Overstated: a new capability was proposed where an existing one, already wired to one manager only, could be rewired (`capabilities.js:513`). Counts were off by one, because one grep hit was a wiring line in `tests/test-utils.js:111`, not a call. Missed: `cole-favor-missions.test.js:29` takes the other path through the same method, and `test-utils.js:111` holds a second copy of the wiring. Held but unchecked: the only `src` callers, the other path's ids, the pin scan's discovery rule, the frozen tests' assertions. A pre-existing defect surfaced (board ids not guaranteed unique), recorded in `docs/backlog.md`.

**Guidance for future sessions:**

- When an option adds a refusal to a check with several refusals, say where it goes in the order, and count the tests that assert each earlier refusal's exact reason.
- Before claiming two options cost the same test churn, count the tests that expect success separately from those that expect each refusal.
- Grep `tests/test-utils.js` for hand-wired copies of any capability the option rewires.
- Separate a grep's call sites from its definitions and wiring before quoting a count.

## 2026-12-20 — F-6 test repair: docked test helpers vs `dock()` per file (fix-architecture, report 2026-12-19)

Verdict: Wrong reason, plus Lucky. False: that every failure was a missing dock. `event-lists-cover-reads.test.js` fails because the gated getters now read `player.docked` and five panel display event lists don't include the dock events. That is a gap in the source change, not test setup. False: that no frozen file was failing. `accepted-job-keeps-its-terms.test.js` (b215b51e) was failing, but it passes once the helpers change. Held, but only after an experiment in a copy of the tree: the helper change fixes 124 of 129 files (466 → 55 failing tests), leaving 6 test files and 1 source fix. Held but unchecked when proposed: `dock()`'s side effects (navigation.js:265-285), and the group of tests that call `initNewGame()` again and so lose the helper default.

**Guidance for future sessions:**

- When a change adds a new state read to a getter, run `event-lists-cover-reads.test.js` before classifying failures; a getter that reads new state needs its event list widened.
- Before calling a suite-wide failure "all setup", group the failures by assertion message, not by sampling files.
- Check the failing-file list against `git show --stat` of the safety-net commits before claiming no frozen test fails.
- When a test-helper default is the proposed fix, run it in a copy of the tree (rsync without node_modules, symlinked) before quoting the remaining file count.

## 2026-12-20 — fix-architecture F-23 slice B options (convert stubbed child components)

Verdict: Lucky (primary), with small Wrong-reason corrections. All premises held, but the key one, that every stub-only query has a real element to point at with the same expected outcome, was not checked before option 1 was recommended. A scratch conversion of all 10 files proved it (65 tests pass, no src change).
Corrections: group (b) is 13 query rewrites, not 22 (22 is mock targets); `pavonis-run`'s `GameContext` mock is dead (`PavonisRun.jsx` no longer calls `useGame`), and its `markDirty` "not called" assertion is vacuous; `hud-mobile-switch` needs a real-game wrapper added.

Guidance for future sessions:
- When an option rewrites test queries, name the replacement query for each assertion and run it in a scratch copy before recommending; "find the real element" is a claim, not a plan.
- Count queries and mock targets separately; one mock target can back zero or several assertions.
- Before converting a mock, check that the module under test still imports what is mocked; dead mocks are deletions, not conversions.

## 2026-12-20 — fix-architecture F-23 slice E2 options for `starmap-unmount-resets-star-caches`

Verdict: Premise false (primary), plus Lucky. False: that the call-count assertions (`resetStarCaches` not called before unmount, called once after) cannot survive without the `stars.js` module mock because `vi.spyOn` cannot patch an ESM namespace export. Under this repo's Vitest 1.6.1 it can: `vi.spyOn(starsNamespace, 'resetStarCaches')` sees StarMapCanvas's call, passes, and fails when the call at `StarMapCanvas.jsx:273` is removed. Every recommended option changed frozen assertions for nothing. Held but unchecked when recommended: `createSelectionRing` shares the cache `resetStarCaches` clears; nothing during mount resets or disposes that cache; the post-unmount dispose comes from the reset, not the scene traverse (true only because the stub scene has no stars).

Guidance for future sessions:
- Before saying an assertion "cannot be kept" without a mock, prototype the setup-only route (here, `vi.spyOn` on the module namespace, calling through); a claim about what the test runner cannot do is a premise, not a fact.
- In the F-23 work, prefer a call-through spy over changing a frozen assertion; offer assertion rewrites only after the spy route fails in a prototype.
- A dispose-count assertion depends on what the stub scene contains; note that dependency when proposing it.

## 2026-12-20 — fix-architecture F-23 slice D2 options for `encounter-buffering` (`SystemPanel` stub)

Verdict: Wrong reason (primary), plus Lucky. False: that the deselect in the 3D scene is the only effect unique to `handleJumpComplete`. The player can open System Info mid-jump (`QuickAccessButtons.jsx:47-52` has no jump gate), and the jump's end closes that panel through `deselectStar` → `onSystemDeselected` → `setViewingSystemId(null)` (`StarMapCanvas.jsx:387-393`, `App.jsx:374-376`). That's a DOM-visible replacement for `:305`. Also false in effect: that option 1 needs the 4-second real animation; `game.setJumpAnimator` after the map mounts, or a `matchMedia` stub for reduced motion, controls when the jump ends. Held but unchecked when recommended: no other test covers `handleJumpComplete` (the App jump tests that might are vacuous; see the backlog entry on `window.StarmapBridge`), so deleting `:305` would leave it uncovered. Unsettled: why the prototype's real jump left the ship at Sol.

Guidance for future sessions:
- Before saying a behaviour is visible only in the scene, list every UI path that can reach the same state mid-flow (here, buttons not gated by the jump).
- When a test needs an async flow to finish, look for the game's own seam first (`setJumpAnimator`, reduced motion) before waiting out real animation time.
- Before offering "delete the test" as an option, grep for other coverage and check that what you find actually runs (conditional `if (button)` clicks can skip silently).

Follow-up (same day): option A as first prototyped was flaky and then hollow. An encounter rolled on some seeds disabled System Info, and when abandoned, its reveal at the jump's end hid the panel regardless. Guidance: after any rethink-recommended test rewrite, run the mutation check on several runs before trusting it, and read logged objects at the right depth (`getOpenEncounter()` wraps the encounter, so `.type` is always undefined).

## 2026-12-20 — fix-architecture F-23 slice D2 proposal for `app-endgame-flow` (3 endgame stubs)

Verdict: Lucky (primary), with the load-bearing part Sound. All seven premises held. Sound because checked before proposing: the trade→dialogue swap guards the same App behaviour. The last session's mutation check (Return to Title not closing the panel) fails the converted test, and the analyst confirmed `handleOpenPanel`/`handleClosePanel` hold every panel in one `activePanel` state (`App.jsx:341-349, 431-434`). The original UAT bug (H33, commit 8e93b5cb) was a stale dialogue, not trade. Held but unchecked when proposed: no other reachable heading ends in "Colony" (only the post-credits h2 does; Yumi's "Delta Pavonis Colony" is a span); "EPILOGUE" and `#pavonis-run` are unique; Vitest 1.6.1 isolates each file by default, so the unrestored `Element.prototype.animate` stub can't leak; FADE_OUT_MS + FADE_HOLD_MS is exactly the Epilogue's wait before the credits. Residual risk: the final "Close dialogue is gone" check passes vacuously if the dialogue would reopen only after a later effect, because DialoguePanel renders null until its start-dialogue event returns.

Guidance for future sessions:
- When a lookup moves from a test id to a text or heading match, grep the locale catalogs for that text and check whether each match renders in a heading in the screens the test reaches. Record that in the proposal.
- When an assertion's target changes, trace both targets to the same state and code path in the component under test, and cite the lines. A mutation check alone shows that the test fails now, not why.
- A negative check (`queryBy… toBeNull`) on a component that renders after an effect can pass vacuously. Re-run the mutation that would make it present each time the test is touched.

## 2026-12-21 — economy balance Task 9 options (relax courier band / widen gaps past 2× / bring lien or starting capital into scope)

Verdict: Premise false (primary), plus Wrong reason and Lucky. False: "moving the mixed band won't help". It was true only at the 0.6 markup that met the courier band. At gaps 0.16 with markup 1.0, 97% of mixed careers paid off (p10/median/p90 177/228/265), and a payoff band of [200, 230] passes both mixed checks in `tests/balance/bands.js`. Wrong reason: "trading from 5,000 credits loses money even at 2×" came from the sweep's median over a random station and day. The trader bot's net worth rose about 290/day over its first 60 days at 0.16. Held but unchecked: that the lien is the main lever. A later experiment confirmed it: with unlimited cash, the 5% lien on gross revenue halves trade profit at 0.16 (574 → 267/day) and flips it negative at 0.08 (206 → −66). Defect in the option set: the trader bot pays Cole only above its 10,000 trading capital, so it misses checkpoints. Any payment, even ₡1, counts. Its lien climbs to 10–20% (3 of 5 seeds by day 90 at 0.08), which contaminates every trader result the options were weighed on.

Guidance for future sessions:
- A static sweep's median (a random station on a random day) is not a bot's or a player's income. Before calling a strategy unprofitable, check bot net worth over time alongside the sweep.
- A claim that "moving a band won't help" must name the parameter values it was measured at. Re-check it at every candidate setting, not only the one that triggered the stop.
- Before trusting bot results under debt, log `getDebtInfo().heat` and `lienRate` at the sample days. A bot that lets heat climb plays a different, harsher game.
- When one fee looks like the lever, run the cheap in-memory experiment (set the constant on the imported config object in a scratch test) before offering it as an option.

## 2026-12-21 — economy balance: finish with a slowly sinking courier, or raise mission pay and add a day-300 check

Verdict: Premise false (primary), plus Wrong reason and Lucky. False: "the courier sinks because mission pay is too low". It sinks because the bot pays Cole down to a 2,000-credit cushion. Any setback then forces a loan from Cole, each loan adds 8 heat and pulls the next checkpoint closer, and the lien climbs to 15–20%. Mission pay is padded only for 5% (`AFTER_LIEN`), so those careers spiral. 27 of 30 careers borrowed; the ones that didn't stayed flat. With a 10,000 cushion, the one the trading bots already use, only 3 careers borrow, none stall, debt at day 150 is 100k, and median net worth goes −91k → −96k from a start of about −93k. Raising pay to 0.65–0.70 left the worst tenth at about −150k to −158k and broke the day-150 band at 0.70. Wrong reason: I called the stall shift from the fee fix (3 → 4) noise. It was spiral sensitivity: which careers tip depends on cash timing. Lucky: the fee fix being right in principle held but wasn't checked until now. The fee is 10% against at most 3–5% interest saved over the 20-day window.

Guidance for future sessions:
- Before blaming an economy number for a bot's long-run decline, split the careers by what happened in them (borrowing, heat, lien) and compare the groups. A median over two populations hides a spiral.
- Sweep a bot policy knob (cash cushion, reserve) before a game constant. A bot fault that every option assumes away contaminates every option.
- When a fix moves a band by one seed, trace the seeds that moved before calling it noise.
- For any bot under debt, log draws, heat and lien rate at the sample days by default.

## 2026-12-21 — review response decisions: balance bands after the evented-price fix, lone-mission markup, lien on profit, out-of-scope additions

Verdict: Premise false (primary), plus Wrong reason and Lucky. False: "restoring a break-even lone mission costs the courier band". That came from balance-log.md:110, measured before the courier's 10,000 cushion (c7ae6658). In a scratch copy of HEAD, markup 0.70 gives a lone mission +7.5/day and courier debt at day 150 of 92k (band 85k–115k), with 0 stalls. 0.75 gives +23.1/day and 89k. False: "one keep/split/revert answer for both out-of-scope additions". The review's handoff says the user decides per item. Wrong reason: the questions were ordered as if independent. A gross lien (scratch run) pushes the mixed band median to 292 and leaves the trader below 50% payoff. So the lien decides whether the bands are reachable at all. The markup barely moves the mixed bot (237 at 0.60–0.70, 233 at 0.75) and never moves the trader. Lucky: the evented-price fix alone moved the bands (checked afterwards at 77966b45 vs 83bc2f44). The "275 vs 253" gap is real: the band check medians over all careers with unpaid as Infinity, and the table medians payers only (p10/median/p90). The proposed new band numbers had no source; they were fitted to the measurement.

Guidance for future sessions:
- Before offering a trade-off from the balance log, check the log entry's date against later bot-policy commits. A trade-off measured under an old bot policy is stale.
- When several owner decisions feed the same balance result, measure each in a scratch copy first, and ask them in dependency order (lien, then markup, then bands).
- Never offer band numbers fitted to the latest measurement without saying they are fitted and naming what the spec allows.
- Name which statistic a band uses (all careers vs payers only) when quoting a balance median.
- Follow a review report's handoff instructions on how to ask (per item vs batched) exactly.

## 2026-12-21 — cultural regions: how each star gets its region (computed nearest anchor / explicit lists / region manager)

Verdict: Premise false (primary), plus Wrong reason and Lucky. False: "a region price factor in the normal price formula reaches every price". Evented goods return early (`game-trading.js:84-97`), and `getGalaxyMaxNormalPrice` ignores region. A +15% regional good can then sit above the event price (premium 1.1), so an event would lower its price. Defect in the option set: all three options assumed straight-line distance to an anchor. Computed that way, regions are patchwork on the wormhole graph players travel. Sol Sphere's Wolf 359 and Lalande are reached only through Sirius, Procyon links only to Sol, and the Outer Reach's 16 reachable stars split into 12 fragments. Wrong reason: "stateless lookups are utilities". `getDangerZone` is a stateless manager method, but there are utility lookups too, so the choice of a utility survives. Lucky: no state or save migration is needed (event conditions are a pure switch on `context.system`). The reachable flag is Sol's wormhole component, companions carry `primary`, and lint lets `src/game/data/` hold ID arrays. All of this held, but none of it was checked before the options were offered.

Guidance for future sessions:
- Before proposing how stars are grouped, compute the grouping and check it against the wormhole graph, not only 3D distance. Players experience jumps, not light-years.
- Any new price multiplier must be checked against the early return for event pricing and against `getGalaxyMaxNormalPrice`. "One more factor in calculatePrice" is never the whole change.
- "Reachable" means `r === 1` (Sol's wormhole component), not `isWormholeConnected`. The two disagree on 26 stars.
- A static list keyed to real star IDs won't follow the injected `TEST_STAR_DATA`. Pin derived lists (such as the Outer Reach = dangerous zone) with a test against the live rule.

## 2026-12-21 — cultural regions pushback, Issue 1: guaranteed profit between regions (add guards / rearrange table / shrink factors / rely on make balance)

Verdict: Premise false (primary), plus Wrong reason and Lucky. False: "`make balance` stays green as written; the trader band can only fail by being too slow". In a scratch copy with ×0.85/×1.15 and the event ceiling raised, the trader band fails: median Infinity (37% pay off, against 60% at baseline) and 6 stalls against 3, while its fast quartile speeds up (p25 106 against 210). Mixed moves from 233 to 219 and passes. So a lower bound on the trader band aims at a failure that doesn't happen. Option 3 (×0.93/×1.07) is worse: it also fails mixed (267). Wrong reason: "regions alone never guarantee a profit; ×1.35 only ties the ±15% wave". The wave's worst ratio on a jump depends on the phase offset (`systemId × 0.15`) and the jump days. It is about 0.93–0.99, not 0.74, so ×1.35 beats it. 29 pairs become guaranteed, some from −107, and 14→9 medicine becomes guaranteed against the tech gap. Lucky: the margin figures held. Prices are frozen at arrival, so buy day and sell day can be further apart than the jump. Counting that, Centauri→Sol grain is −23 in the worst case today and +18 with regions, so regions make the start route guaranteed where it wasn't.

Guidance for future sessions:
- Before claiming a band can't see a change, run `npm run balance` in a scratch copy with the change patched in (about 15 seconds a variant). Predicting the bots from the price table was wrong in direction.
- A "guaranteed profit" check has to use arrival-snapshot prices and allow any delay between buying and selling, plus the +1-day engine penalty, not just base jump time.
- Don't reason about the temporal wave from its amplitude alone. Neighbouring systems' phases are correlated, so the worst swing on a real jump is small.
- The trader band sits at its stall limit at baseline (3 of 30). Changing only the event-price ceiling tips it. Treat a trader-band failure as a signal to trace seeds, not as a measure of how rich routes are.

## 2026-12-21 — cultural regions: starting-route cap (one global cap / per-pair / grain only / sign rule) and the failing trader band (refit / change factors / fix bot / accept)

Verdict: Premise false (primary) for the cap, plus Wrong reason, and Sound for the band. False: "one global cap set to today's maximum guards the anti-goal". The maximum (+101, Sol→Barnard's electronics) predates regions unchanged, so the only route regions turned positive (Alpha Centauri→Sol grain, −23→+18) can never trip it. Also partly false: "positive per-unit margin means a guaranteed profitable trip". Grain at +18 nets about +40 a trip at 5,000 credits and loses money under about 37 units; the electronics routes net thousands and were already there. Wrong reason: the min−max model was justified by "the player can wait before selling"; there is no wait action (snapshot set only on arrival; time passes without a jump only through encounters and the emergency patch). The figure survives as a conservative lower bound. Sound: the spec said to trace stalling seeds before reading the trader failure as a verdict on regions; the trace shows all 6 stalls are bot policy (one-hop bot saturates the new grain shuttle, then explores into an expensive corridor with an empty hold). Smaller factors (×0.93/×1.07) fail mixed and stall 9 traders, confirmed.

Guidance for future sessions:
- When a cap is set to "the measured maximum", check which pair sets that maximum and whether it predates the change. A cap set by an unrelated pair guards nothing about the change.
- Check per-unit margins against a whole trip (fuel, docking, lien, affordable hold) before calling a route "guaranteed profit". Per-unit numbers mislead across goods with very different prices.
- Before writing a "player can do X" justification into a model or ADR, find the action in the code. If none exists, say what bound the model actually is.
- Quote before/after figures from an exact run at each commit, not from dividing out a factor (0→1 electronics was 69, not 70).

## 2026-12-22: Balance bands after the trader bot's exploration fix (cultural regions)

Options: keep ±15% region factors and refit the bands (recommended), ±10% and refit, slow the economy with a non-region lever, or shrink regions to ±2%.

Verdict: premise false. The recommendation rested on "the bands were fitted to a weaker bot, so they are stale". With regions off, the fixed bot reproduces the logged pre-regions numbers exactly (mixed 160/233/268, trader 210/253/283), so the bands still describe the no-regions economy. The speed-up from 233 to 161 comes from regions and the fixed bot together. The regions spec (line 60) also lists "undo the bands the balance work just set" as an anti-goal. Lucky: the "spec aimed at 120–150" premise held, but it was quoted from a bands.js comment instead of the spec. Missing option: about 60% of both bots' planned trade profit runs Barnard's Star ↔ 70 Ophiuchi: medicine and electronics out, tritium back. That loop sits one jump from Sol, and regions make both legs pay. Every option offered tuned a global knob, and none looked at that loop.

Guidance for future sessions:
- Before you call a band "stale because the bot was weak", rerun the fixed bot with the new feature off. If it reproduces the logged numbers, the band is not stale; the feature moved it.
- Read the spec's anti-goals before you recommend refitting a band a spec names. "Undo the bands" was written down as an anti-goal.
- Before you tune a global factor, tally where the bots' profit comes from (by good and destination). A single loop can carry most of the effect, and a global factor is the bluntest way to touch it.
- Measure the threshold you quote. "Passes only at ±1–2%" was interpolated, not run.

Follow-up (same day): the loop finding was wrong about its cause. Dropping either regional leg (Sol cheap medicine→parts, Outer Reach cheap tritium→ore) left mixed at 165/167. The loop's largest leg, electronics to 70 Ophiuchi, comes from the tech gradient, not regions. With full price knowledge and regions off, mixed pays off at 167, already under the 215–245 band. The bands measure how little the bots know, not only the economy.
- Before blaming a feature for a route, turn the feature off for that route alone and rerun. A tally of where profit flows does not tell you why it flows there.

## 2026-12-22: Form-of-address check for new languages (language guide pushback, finding 1)

Options: limit the catalog test's `register`/`captainRegister` exemption to the lines that get them (recommended), add `mission-text.test.js` to the guide's list of tests to change, or keep only the written warning.

Verdict: wrong reason. The recommendation holds, but it copied its list of lines from the guide under review, and the guide is wrong for two `dialogue.*` keys: `dialogue.actionFailed` and `dialogue.vasquez_epsilon.tanaka_message.delivered`. `selectChoice` formats both outside `withParams`. Lucky: "the same mistake in Spanish would pass" and "only `mission-text.test.js` catches the Cole line" were stated before a full-suite run, and both held.

Guidance for future sessions:
- When a fix turns a document's table into a test, check the table against the code first. A test built from a wrong table locks the error in.
- For "these lines always get X", trace what runs outside the wrapper too, such as a choice's action, and not only the wrapper's callers.
- Before writing "only test T catches this", run the full suite on the mutation, or say which tests you ran.

## 2026-12-23: Stray clicks as an encounter opens (nits plan pushback, issue 2)

Options: start the click guard's wait when the encounter opens and focus the engine failure panel's title (recommended), start the wait but leave focus alone, or leave the plan as is.

Verdict: wrong reason. The recommendation rested on a player clicking the map mid-jump and hitting a choice. The map ignores input during a jump, and in headless Chrome no choice card was in view on opening at 375x667 or 1280x720; at larger sizes the screen centre never held one. The wait is still needed: with reduced motion the panel opens about 5 ms after the click, so the second half of a double-click on Proceed landed on Fight (1440x900) and Flee (1920x1080). Also false: "the keyboard gap is engine failure only". Customs inspection's Cooperate already takes one Enter, and is off screen at 1280x720.

Guidance for future sessions:
- Before you say a stray click can hit a control, open the real screen at phone, laptop, and desktop sizes and check what is under the pointer. A timing constant doesn't show that input is accepted or that a control is there.
- Check the reduced-motion path of anything timed by an animation. It can remove the delay a design relies on.
- When a guard covers a set of screens, check the click that opens the first one. It happens outside the guard.
- When one panel has a focus problem, press Enter on every panel that shares the focus code before proposing a special case.
- jsdom event timestamps use Date.now(), not performance.now(). A guard test that doesn't set the timestamp can pass without testing anything.

## 2026-12-23: In-game 3D codebase viewer ("Matrix")

Options: areas of the code on a sphere with drill-down (on the table), every file and import at once, or a flat 2D view.

Verdict: premise false for the goal of judging quality. "The live game has everything this needs" was true of the JavaScript but not of the evidence: no tests, coverage, ADRs, or lint config ship, and neither do the CSS or type files. Also unproven: that a sphere helps people understand code. CodeCity's gains were measured against Eclipse plus Excel, not a 2D view, and a 2D/2.5D/VR study found no real task advantage for 3D. Weak: folders as parts. Only 45.5% of links stay inside a top-level folder and 16.2% inside a second-level one. Lucky: the import graph's size and depth came from a regex script and held exactly under an AST parse.

Guidance for future sessions:
- When you say "the build has everything", list what the stated goal needs and check each item. Source code alone doesn't show quality.
- Before you cite a study for a visualization, check its baseline. Beating an IDE and a spreadsheet doesn't show that 3D beats 2D.
- Before you draw folders as regions, measure how many links stay inside them.
- Don't call the starmap's scene, star, or lane builders from a second scene. They share module-level state with the live map, which stays mounted.
- The Vite dev server answers a missing `.map` file with index.html and status 200, so checking `response.ok` isn't enough.

## 2026-12-25: Guarding buttons against double-clicks

Options: a guard on each button, all sharing `first-click.js` (chosen); one rule for the whole app that drops a later click landing on a different button; or wrap more screens in `DoubleClickGuard`.

Verdict: premise false. "The buttons that matter are now guarded" was never checked, and a scan of the real app found more, including one that charges for a repair and one that skips the tutorial. Nothing in lint or the tests catches an unguarded button. Lucky: `first-click.js` and `DoubleClickGuard` do differ, and tests pin the differences, but nobody had compared them.

Follow-up: the rule for the whole app was adopted in 4b27dd60. The guards on named buttons stay, for the cases it can't see.

Guidance for future sessions:
- When a bug belongs to a kind of button, list every button and test each one before saying it is fixed. Three commits in a row fixed only the buttons someone had thought of.
- If a fix must be repeated at each call site, ask what catches the next site that forgets it. If nothing does, prefer a default with exceptions.
- Double-click every button in the real app at 360x640 as well as at desktop size. Most overlaps appear only on small screens.
- Check that a scan reached the buttons it counts. The first one here counted buttons hidden behind the open panel as tested.
- Guards on clicks don't cover a held Enter. Test it separately.

## 2026-12-26: Cole passenger jobs with no passenger in old saves (architecture F-1)

Options: fill in the passenger when a save loads (recommended), a migration to save version 8.0.0, or let the payment code accept a job with no passenger.

Verdict: premise false. All three assumed that saves made between 83881cb5 and b389a1a4 can hold the job. No committed build could write one: `checkCheckpoint` built the favor and every caller threw the result away. The first code to store or accept a favor is dfba6c5d, 16 minutes after b389a1a4 fixed the template. The old code, run for 20 games of 299 days, made 280 of these jobs and saved none. The crash is real, but only for a hand-made save, which is how the report reproduced it. Lucky: the claims about how each option behaves held when run, but most had only been read from the code.

Alternative named: refuse such a job at load, as every other passenger job without a passenger already is.

Guidance for future sessions:
- When a flaw says old saves hold a bad value, find the code in that period that wrote it to the state. A template or generator with the fault doesn't show that its output was saved.
- A save made by hand proves that the loader accepts it, not that any player has one. Say which one a reproduction shows.
- Check that a flaw can be reached before writing options for it. Verifying the options took the flaw itself for granted.
- `git archive <commit>` into the scratchpad runs an old build without touching the working tree.

## 2026-12-28: What destroys a ship (death in hard mode, rescue in normal)

Options: any system at zero loses the ship, with three times the wear at or below 20% and a forecast on the jump screen (recommended); a displayed, rising chance of disaster on each jump below 20%; or keep the 20% jump lock and let only fights kill.

Verdict: wrong reason. "Life support can't realistically reach zero" was false: pirates who can't be paid take 15-25 points from a random system, and it reached zero in 16 of 120 careless bot careers. "Dumping cargo always works" was false with an empty hold. "The longest jump is fatal from 20% life support" was true only of a lane that can't be reached from Sol. The recommendation survived, but it needs breakdowns as well as surrender to stop short of destroying the ship. Lucky: that a careful player rarely dies held for bots, but nobody had measured it. Ungrounded: the death rate of a player who heeds the forecast.

Guidance for future sessions:
- Before saying that a value can't reach a bound, grep every place that lowers it, encounters included. Wear alone gave the wrong answer.
- Before calling a choice "always available", read its validate method and try it with an empty hold, no credits, and no fuel.
- Compute lane distances over the systems reachable from Sol, not over every wormhole.
- `make balance` bots can test a danger rule cheaply. Run them before recommending one, with a careful and a careless repair policy.
- For each way of dying, list the choices left to a broke player with an empty hold. If none is safe, the death isn't the player's fault.

## 2026-12-28: Whether the rescue tow raises Cole's heat

Options: no heat, as the ship loss draft said (chosen, with no reason given); the ordinary loan formula, which gives 16 for ₡20,000; or a smaller fixed amount.

Verdict: premise false. The rule only makes sense if the tow is a charge, like a docking fee, which adds debt without heat. Those fees are a few credits, and heat is Cole's worry about his borrower: "your account is trending in the wrong direction". Ovid's objection held. "It doesn't raise Cole's heat" was also untrue of the rescue as a whole, because a missed check-in adds 10 and a failed mandatory Cole job adds 15. Ungrounded: whether 16 more heat tips rescued careers into the known debt spiral.

Guidance for future sessions:
- Give the reason for every rule marked as Claude's proposal. A rule with no reason can't be checked, and this one fell to the first question about it.
- Before writing that an event "doesn't raise" a value, list everything else the event sets off, failed jobs and passing days included.
- When a rule borrows from a precedent, compare the sizes. A rule made for a small fee may not suit a ₡20,000 bill.
- When an event both adds debt and passes days, say which comes first. It decides whether interest and a check-in apply to the new debt.

## 2026-12-30 — Freeze trial for the experimental 3D stations (pushback issue 2)

**Verdict:** Premise false (the option list was incomplete, and the timings behind it were from a warm cache) + Lucky (shaders were the cause, but nobody had measured that).

**What went wrong:** The review quoted first-visit freezes of 52 to 100 ms. A fresh Chrome profile had not cleared the graphics driver's own shader cache. With shaders the machine had never compiled, the same four stations blocked for 283 to 803 ms. The review also blamed shaders without splitting the time, blamed the station id in the cache key when new shader text is the main cost, and recommended spreading the work one material at a time without trying it. That method leaves blocks of about 160 to 196 ms on a fast Mac, because one shader program can't be split. Waiting for the shaders in the background, through a small patch to three.js 0.150, cut every x1 block to 60 ms or less.

**Guidance for future sessions:**

- When timing shader compilation, add a unique, live constant to every shader. A new browser profile is not a cold start: macOS and the driver keep a cache of their own.
- Chrome's CPU throttling does not slow shader compilation, so it says nothing about a slow phone's freeze.
- Split a long task into its parts before naming its cause or proposing a cure.
- Before recommending "spread it over frames", measure the smallest piece that can't be split.
- Before offering "upgrade the library" as the only way to get a feature, check whether the browser feature under it can be reached from the installed version.

## 2026-12-30 — Fallback for a rejected shader in the experimental 3D stations (3D plan pushback, issue 2)

**Verdict:** Premise false (the recommended option loses to one that was dismissed) + Lucky (the rest held, but nobody had broken a shader to see).

**What went wrong:** The review said three.js's own shader check could only log an error. It has a callback, `renderer.debug.onShaderError`, that can cancel the swap to the 3D model. The review recommended reading every shader's link result once, right after `compileAsync`. That misses the shadow and background shaders, which are made in later draws, and the 8 that changing edge smoothing makes again. It also counts sky shaders that the station never draws, so it could reject a good model. The check's cost was left as "not timed". By default it blocks the first draw for about 280 to 420 ms, but run early, before anything draws, it takes about 4 ms.

**Guidance for future sessions:**

- Before saying a library "can only log" something, read its debug and error hooks in the installed source.
- Before proposing a fallback for a failure, cause that failure once and watch what happens.
- When a check runs once, list what is created after it: later warm-up draws, changed settings, and the next station.
- When a check covers "all" of something, ask whether it includes items that aren't in use, and what a failure there would do.
- Don't reject an option on a cost nobody has measured. Measure it, and try moving the slow call to where nothing is waiting for it.

## 2026-12-30 — Moving the 3D station renderer into src (3D plan pushback, issue 3)

**Verdict:** Premise false (the recommended option loses to a corrected form of one it dismissed) + Lucky (the error counts were real, but nobody had looked behind them).

**What went wrong:** The review recommended a lint exemption for the drawing files, because moving 204 numbers to config would mean inventing about 200 names. It never looked at how the game's other three.js code meets the same rule: the code viewer's scene and the star map read grouped objects in `render-config.js`, and no rendering file in `src` is exempt. Of the 204, about 71 are strides, file-format numbers, and random-generator constants, which need a few shared names. About 124 are rendering values, 74 of them distinct. The precedent it cited, `src/game/data/`, holds no drawing code. `src/sound/recipes.js` is the near one. It said that code kept outside `src/` skips the type check, but `tsc` follows the import and reports the same 240 errors. It also missed the coverage floor.

**Guidance for future sessions:**

- Before proposing an exemption from a rule, find the existing files most like the new one and see how they comply.
- An error count is not a work estimate. Group the errors by cause, and count distinct values, before saying how much a rule costs.
- Before saying that code outside a folder skips a check, import it from inside the folder and run the check. `tsc` follows imports, while ESLint, knip, jscpd, and coverage go by path.
- Give a lint exemption its own block that turns off only the one rule. Joining the existing exemption block replaces `no-restricted-syntax`, which drops the UI locks, and no test notices.
- When code moves into `src/`, include the coverage floors in the cost.
