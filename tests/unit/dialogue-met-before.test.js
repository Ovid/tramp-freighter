import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { KARMA_CONFIG } from '../../src/game/constants/danger.js';
import { createTestGame } from '../test-utils.js';

const VASQUEZ = 'vasquez_epsilon';
const WHISPER = 'whisper_sirius';
const WEI_CHEN = 'chen_barnards';

/**
 * Returns the text of the last node reached by starting a conversation and
 * choosing, at each step, the choice that leads to the next node in `path`.
 */
function walk(game, npcId, path) {
  let display = game.startDialogue(npcId);
  for (const next of path) {
    const choice = display.choices.find((c) => c.next === next);
    expect(choice, `no choice leads to ${next}`).toBeDefined();
    game.selectDialogueChoice(npcId, choice.index);
    display = game.getDialogueState().display;
  }
  return display.text;
}

describe('a first conversation stays a first meeting', () => {
  let game;

  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    game = createTestGame();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  // Opinion-changing choices count as interactions as soon as they are made
  it('Vasquez still introduces himself after a rep-paying choice loops back', () => {
    const text = walk(game, VASQUEZ, [
      'trading_talk',
      'route_advice',
      'greeting',
    ]);

    expect(text).toMatch(/I'm Vasquez/);
  });

  it('Vasquez welcomes the captain back in a later conversation', () => {
    walk(game, VASQUEZ, ['trading_talk', 'route_advice', 'greeting']);
    game.clearDialogueState();

    expect(walk(game, VASQUEZ, [])).toMatch(/Welcome back, captain/);
  });

  it('Whisper keeps the karma first impression after a rep-paying choice loops back', () => {
    game.state.player.karma = KARMA_CONFIG.THRESHOLDS.VERY_GOOD;

    const text = walk(game, WHISPER, [
      'intel_business',
      'intel_details',
      'greeting',
    ]);

    expect(text).toMatch(/trustworthy air/);
  });

  // The panel can switch NPCs without closing, so nothing clears in between
  it('Vasquez introduces himself when opened straight from a Whisper conversation', () => {
    walk(game, WHISPER, ['intel_business', 'intel_details', 'greeting']);
    game.clearDialogueState();
    walk(game, WHISPER, []);

    expect(walk(game, VASQUEZ, [])).toMatch(/I'm Vasquez/);
  });

  it('Wei Chen gives a first impression only at the first meeting', () => {
    game.state.player.karma = KARMA_CONFIG.THRESHOLDS.VERY_GOOD;

    expect(
      walk(game, WEI_CHEN, ['small_talk', 'boring_response', 'greeting'])
    ).toMatch(/trustworthy air/);
    game.clearDialogueState();

    expect(walk(game, WEI_CHEN, [])).not.toMatch(/trustworthy air/);
  });
});
