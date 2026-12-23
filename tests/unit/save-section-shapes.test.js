import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { createRealGame } from '../test-utils.js';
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

  // Load replaces the saved dialogue, so its shape can't break anything
  it('loads a save whose dialogue is malformed and resets it', () => {
    const game = createRealGame();
    const save = JSON.parse(JSON.stringify(game.state));
    save.dialogue = { currentNpcId: 7, isActive: 'yes', display: 'x' };
    expect(game.restoreState(save).success).toBe(true);
    expect(game.state.dialogue).toEqual(createDefaultDialogueState());
  });

  // Stands in for a dialogue key added after the save was written
  it('loads a save missing a dialogue key and fills its default', () => {
    const game = createRealGame();
    const save = JSON.parse(JSON.stringify(game.state));
    delete save.dialogue.display;
    expect(game.restoreState(save).success).toBe(true);
    expect(game.state.dialogue.display).toBeNull();
  });
});
