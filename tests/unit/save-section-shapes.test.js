import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { coleFavorMission, createRealGame } from '../test-utils.js';
import { createDefaultDialogueState } from '@game/state/state-defaults.js';

const REFUSED = {
  success: false,
  reason: expect.stringMatching(/^Save data failed structure validation: \S/),
};

describe('Save section shapes on load', () => {
  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  function loadWith(mutate) {
    const save = JSON.parse(JSON.stringify(createRealGame().state));
    mutate(save);
    return createRealGame().restoreState(save);
  }

  it('refuses missions whose lists are not arrays', () => {
    expect(loadWith((s) => (s.missions.active = null))).toEqual(REFUSED);
    expect(loadWith((s) => (s.missions = []))).toEqual(REFUSED);
    expect(loadWith((s) => (s.missions.boardLastRefresh = 'x'))).toEqual(
      REFUSED
    );
  });

  it('refuses stats whose counters are not numbers', () => {
    expect(loadWith((s) => (s.stats = 'x'))).toEqual(REFUSED);
    expect(loadWith((s) => (s.stats.jumpsCompleted = 'x'))).toEqual(REFUSED);
  });

  it('refuses quests that are not an object of staged entries', () => {
    expect(loadWith((s) => (s.quests = []))).toEqual(REFUSED);
    expect(
      loadWith((s) => (s.quests = { tanaka: { stage: 'x', data: {} } }))
    ).toEqual(REFUSED);
    expect(loadWith((s) => (s.quests = { tanaka: null }))).toEqual(REFUSED);
  });

  it('refuses achievements that are not an object', () => {
    expect(loadWith((s) => (s.achievements = 'x'))).toEqual(REFUSED);
    expect(loadWith((s) => (s.achievements = []))).toEqual(REFUSED);
  });

  it('refuses preferences of the wrong type', () => {
    expect(loadWith((s) => (s.preferences = 'x'))).toEqual(REFUSED);
    expect(
      loadWith((s) => (s.preferences.jumpWarningsEnabled = 'yes'))
    ).toEqual(REFUSED);
    expect(loadWith((s) => (s.preferences.autoRotationSpeed = 'x'))).toEqual(
      REFUSED
    );
    expect(loadWith((s) => (s.preferences.restrictedExplained = 1))).toEqual(
      REFUSED
    );
    expect(loadWith((s) => (s.preferences.regionsVisible = 'yes'))).toEqual(
      REFUSED
    );
    expect(loadWith((s) => (s.preferences.tutorialStep = 3))).toEqual(REFUSED);
  });

  it('refuses a current system that is not a known star', () => {
    expect(loadWith((s) => (s.player.currentSystem = 99999))).toEqual(REFUSED);
  });

  it('refuses player finance of the wrong type', () => {
    expect(loadWith((s) => (s.player.finance = 'x'))).toEqual(REFUSED);
    expect(loadWith((s) => (s.player.finance.heat = 'x'))).toEqual(REFUSED);
    expect(
      loadWith((s) => (s.player.finance.borrowedThisPeriod = 'no'))
    ).toEqual(REFUSED);
    expect(loadWith((s) => (s.player.finance.lastBorrowDay = 'x'))).toEqual(
      REFUSED
    );
  });

  it('refuses story records of the wrong type', () => {
    const withRecord = (key, value) =>
      loadWith((s) => (s.world.narrativeEvents[key] = value));
    expect(withRecord('dockedSystems', 'x')).toEqual(REFUSED);
    expect(withRecord('flags', null)).toEqual(REFUSED);
    expect(withRecord('cooldowns', null)).toEqual(REFUSED);
    expect(withRecord('cooldowns', { dock_sol_first: 'x' })).toEqual(REFUSED);
    expect(loadWith((s) => (s.world.narrativeEvents = 'x'))).toEqual(REFUSED);
  });

  it('refuses claimed rep gains that are not a list', () => {
    const withClaims = (value) =>
      loadWith((s) => {
        s.npcs.chen_barnards = {
          rep: 0,
          lastInteraction: 0,
          flags: [],
          interactions: 0,
          repGainsClaimed: value,
        };
      });
    expect(withClaims(['greeting:0']).success).toBe(true);
    expect(withClaims(null).success).toBe(true);
    expect(withClaims(5)).toEqual(REFUSED);
  });

  it('refuses a completed run that is not a record with a day', () => {
    const withRun = (run) =>
      loadWith((s) => (s.missions.completionHistory = [run]));
    expect(withRun({ from: 0, to: 1, day: 3 }).success).toBe(true);
    expect(withRun(null)).toEqual(REFUSED);
    expect(withRun({ from: 0, to: 1, day: 'x' })).toEqual(REFUSED);
  });

  it('refuses a job whose id, space, or rewards the game cannot use', () => {
    const source = createRealGame();
    const job = {
      ...coleFavorMission(source, 'cole_passenger'),
      rewards: { credits: 100, faction: { traders: 2 }, rep: { cole_sol: 1 } },
    };
    const inEachPlace = (edit) => {
      const bad = structuredClone(job);
      edit(bad);
      return [
        loadWith((s) => {
          s.missions.active = [{ ...bad, deadlineDay: 20 }];
        }),
        loadWith((s) => (s.missions.board = [bad])),
        loadWith((s) => {
          s.player.finance.pendingFavor = { mission: bad, mandatory: true };
        }),
      ];
    };
    const allRefused = [REFUSED, REFUSED, REFUSED];

    expect(inEachPlace(() => {}).map((r) => r.success)).toEqual([
      true,
      true,
      true,
    ]);
    // A favor made before favors paid standing lacks it
    expect(
      inEachPlace((m) => delete m.coleRepReward).map((r) => r.success)
    ).toEqual([true, true, true]);
    expect(inEachPlace((m) => (m.id = 5))).toEqual(allRefused);
    expect(inEachPlace((m) => (m.requirements.cargoSpace = 'x'))).toEqual(
      allRefused
    );
    expect(inEachPlace((m) => (m.coleRepReward = 'x'))).toEqual(allRefused);
    expect(inEachPlace((m) => delete m.rewards)).toEqual(allRefused);
    expect(inEachPlace((m) => delete m.rewards.credits)).toEqual(allRefused);
    expect(inEachPlace((m) => (m.rewards.credits = 'x'))).toEqual(allRefused);
    expect(inEachPlace((m) => (m.rewards.faction.traders = 'x'))).toEqual(
      allRefused
    );
    expect(inEachPlace((m) => (m.rewards.rep.cole_sol = 'x'))).toEqual(
      allRefused
    );
  });

  it('refuses an NPC loan or favor date that is not a number', () => {
    const withField = (key, value) =>
      loadWith((s) => {
        s.npcs.chen_barnards = {
          rep: 0,
          lastInteraction: 0,
          flags: [],
          interactions: 0,
          [key]: value,
        };
      });
    for (const key of [
      'lastTipDay',
      'lastFavorDay',
      'loanAmount',
      'loanDay',
      'lastFreeRepairDay',
    ]) {
      expect(withField(key, 5).success, key).toBe(true);
      expect(withField(key, null).success, key).toBe(true);
      expect(withField(key, 'x'), key).toEqual(REFUSED);
    }
  });

  // JSON drops what is written to a list under a name, so the next save would
  // lose it
  it('refuses a list where records are kept by id', () => {
    expect(loadWith((s) => (s.npcs = []))).toEqual(REFUSED);
    expect(loadWith((s) => (s.world.priceKnowledge = []))).toEqual(REFUSED);
  });

  // Load replaces the saved dialogue, so its shape can't break anything
  it('loads a save whose dialogue is malformed and resets it', () => {
    const game = createRealGame();
    const save = JSON.parse(JSON.stringify(game.state));
    save.dialogue = { currentNpcId: 7, isActive: 'yes', display: 'x' };
    expect(game.restoreState(save).success).toBe(true);
    expect(game.state.dialogue).toEqual(createDefaultDialogueState());
  });

  // Stands in for a dialogue key the save predates
  it('loads a save missing a dialogue key and fills its default', () => {
    const game = createRealGame();
    const save = JSON.parse(JSON.stringify(game.state));
    delete save.dialogue.display;
    expect(game.restoreState(save).success).toBe(true);
    expect(game.state.dialogue.display).toBeNull();
  });
});
