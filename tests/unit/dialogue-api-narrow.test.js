import { describe, it, expect, vi, afterEach } from 'vitest';
import { createTestGame } from '../test-utils.js';

// The dialogue engine gets the calls it makes, not the whole game: it has no
// route to the coordinator or the state root.
describe('DialogueManager hands the dialogue engine a narrow API', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('gives no route to the whole game or its state', () => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    const caps = createTestGame().dialogueManager.capabilities;

    expect(caps.coordinatorRef).toBeUndefined();
    expect(caps.dialogueApi.getState).toBeUndefined();
    expect(caps.dialogueApi.updateCredits).toBeUndefined();
    expect(caps.dialogueApi.requestLoan).toEqual(expect.any(Function));
  });

  it('calls the game method current at call time, so later spies are seen', () => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    const game = createTestGame();
    vi.spyOn(game, 'getKarma').mockReturnValue(99);

    expect(game.dialogueManager.capabilities.dialogueApi.getKarma()).toBe(99);
  });

  // tsc catches a swapped entry only when the two methods' types differ
  it('wires every entry to the method of the same name', () => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    const game = createTestGame();
    // The game's own copies of these are dev-build only
    const owners = {
      addNPCFlags: game.npcManager,
      modifyColeRep: game.debtManager,
      modifyRepRaw: game.npcManager,
      setDialogueState: game.dialogueManager,
      updateQuestData: game.questManager,
    };
    const ownNames = { addNPCFlags: 'addFlags' };
    const api = game.dialogueManager.capabilities.dialogueApi;

    for (const [name, entry] of Object.entries(api)) {
      const result = Symbol(name);
      const spy = vi
        .spyOn(owners[name] ?? game, ownNames[name] ?? name)
        .mockReturnValue(result);

      expect(entry('arg'), name).toBe(result);
      expect(spy, name).toHaveBeenCalledWith('arg');
    }
  });
});
