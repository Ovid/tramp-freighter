import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { createTestGame } from '../test-utils.js';
import { showDialogue, selectChoice } from '../../src/game/game-dialogue.js';
import { EVENT_NAMES } from '../../src/game/event-names.js';

const NPC_ID = 'chen_barnards';

describe('selectChoice result shape', () => {
  let game;

  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    game = createTestGame();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('returns success with the next display for a continuing choice', () => {
    const greeting = showDialogue(NPC_ID, 'greeting', game);
    const choice = greeting.choices.find((c) => c.next);
    const result = selectChoice(NPC_ID, choice.index, game);
    expect(result.success).toBe(true);
    expect(result.display.npcId).toBe(NPC_ID);
    expect(result).not.toHaveProperty('message');
  });

  it('returns success with display null when the dialogue ends', () => {
    const greeting = showDialogue(NPC_ID, 'greeting', game);
    const choice = greeting.choices.find((c) => c.next === null);
    expect(selectChoice(NPC_ID, choice.index, game)).toEqual({
      success: true,
      display: null,
    });
  });

  it('passes on the success message of a plain choice action', () => {
    game.questManager.getQuestState('tanaka').stage = 4;
    const greeting = showDialogue('vasquez_epsilon', 'greeting', game);
    const choice = greeting.choices.find((c) =>
      c.text.includes('message from Yuki Tanaka')
    );
    const result = selectChoice('vasquez_epsilon', choice.index, game);
    expect(result.message).toBe('Message delivered.');
  });

  it('startDialogue activates the dialogue, stores the display and emits it', async () => {
    const listener = vi.fn();
    game.subscribe(EVENT_NAMES.DIALOGUE_CHANGED, listener);

    const display = await game.startDialogue(NPC_ID, 'greeting');

    const state = game.getDialogueState();
    expect(display.npcId).toBe(NPC_ID);
    expect(state.isActive).toBe(true);
    expect(state.currentNpcId).toBe(NPC_ID);
    expect(state.currentNodeId).toBe('greeting');
    expect(state.display).toEqual(display);
    expect(listener).toHaveBeenCalledWith(
      expect.objectContaining({ isActive: true, currentNpcId: NPC_ID })
    );
  });

  it('the dialogue manager starts and advances dialogue without a promise', () => {
    const display = game.dialogueManager.startDialogue(NPC_ID, 'greeting');
    expect(display).not.toBeInstanceOf(Promise);
    expect(display.npcId).toBe(NPC_ID);

    const choice = display.choices.find((c) => c.next);
    const result = game.dialogueManager.selectDialogueChoice(
      NPC_ID,
      choice.index
    );
    expect(result).not.toBeInstanceOf(Promise);
    expect(result.success).toBe(true);
  });

  it('the game starts and advances dialogue without a promise', () => {
    const display = game.startDialogue(NPC_ID, 'greeting');
    expect(display).not.toBeInstanceOf(Promise);
    expect(display.npcId).toBe(NPC_ID);

    const choice = display.choices.find((c) => c.next);
    const result = game.selectDialogueChoice(NPC_ID, choice.index);
    expect(result).not.toBeInstanceOf(Promise);
    expect(result.success).toBe(true);
  });

  it('selectDialogueChoice returns { success } and stores the display', async () => {
    await game.startDialogue(NPC_ID, 'greeting');
    const choice = game.getDialogueState().display.choices.find((c) => c.next);
    const result = await game.selectDialogueChoice(NPC_ID, choice.index);
    expect(result.success).toBe(true);
    expect(game.getDialogueState().display.npcId).toBe(NPC_ID);
  });
});
