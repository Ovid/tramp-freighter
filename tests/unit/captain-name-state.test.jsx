import { act, cleanup, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { ALL_DIALOGUE_TREES } from '@game/data/dialogue-trees.js';
import { EVENT_NAMES } from '@game/event-names.js';
import { SAVE_FORMAT_VERSION, SAVE_KEY } from '@game/save-format.js';
import { setCaptainForm, setCaptainName, setLocale, t } from '@i18n/index.js';

import { DialoguePanel } from '@features/dialogue/DialoguePanel.jsx';

import { createWrapper } from '../react-test-utils.jsx';
import { createRealGame, placeAtNPC } from '../test-utils.js';

const CHEN = 'chen_barnards';
const FRIENDLY = 'dialogue.chen_barnards.greeting.friendly';

const stored = () => JSON.parse(localStorage.getItem(SAVE_KEY));

/** Loads into a second game what is stored, changed by `edit` */
function loadEdited(edit) {
  const save = stored();
  edit(save);
  localStorage.setItem(SAVE_KEY, JSON.stringify(save));
  const next = createRealGame();
  localStorage.setItem(SAVE_KEY, JSON.stringify(save));
  return { next, loaded: next.loadGame() };
}

afterEach(() => {
  cleanup();
  setCaptainName('');
});

describe('the captain’s name in the game', () => {
  let game;
  beforeEach(() => {
    game = createRealGame({ seed: 'captain' });
  });

  it('starts empty, is trimmed, saved, and cleared by a blank', () => {
    expect(game.getPlayer().captainName).toBe('');
    expect(game.updateCaptainName(' Reyes ')).toEqual({
      success: true,
      reason: null,
    });
    expect(game.getPlayer().captainName).toBe('Reyes');
    expect(t(FRIENDLY)).toContain('Reyes');
    game.saveGame();
    expect(stored().player.captainName).toBe('Reyes');

    game.updateCaptainName('  ');
    expect(game.getPlayer().captainName).toBe('');
    expect(t(FRIENDLY)).toContain('friend');
  });

  it('refuses a name it cannot use, and keeps the old one', () => {
    game.updateCaptainName('Reyes');
    const listener = vi.fn();
    game.subscribe(EVENT_NAMES.CAPTAIN_NAME_CHANGED, listener);
    expect(game.updateCaptainName('a'.repeat(13))).toMatchObject({
      success: false,
      reasonKey: 'components.captainName.tooLong',
    });
    expect(game.updateCaptainName('Ana\u202E').success).toBe(false);
    expect(game.getPlayer().captainName).toBe('Reyes');
    expect(listener).not.toHaveBeenCalled();
  });

  it('is apart from the ship’s name', () => {
    const ship = game.getShip().name;
    game.updateCaptainName('Reyes');
    expect(game.getShip().name).toBe(ship);
    game.updateShipName('Nebula');
    expect(game.getPlayer().captainName).toBe('Reyes');
  });

  it('never outlives its game: a new or loaded one brings its own', () => {
    game.updateCaptainName('Reyes');
    game.saveGame();
    const reyes = localStorage.getItem(SAVE_KEY);

    game.initNewGame('another');
    expect(game.getPlayer().captainName).toBe('');
    expect(t(FRIENDLY)).not.toContain('Reyes');

    game.updateCaptainName('Okoro');
    // Or the load would write it over the save put there by hand
    game.saveGame();
    localStorage.setItem(SAVE_KEY, reyes);
    game.loadGame();
    expect(t(FRIENDLY)).toContain('Reyes');
    expect(t(FRIENDLY)).not.toContain('Okoro');
  });

  it('comes back when a load fails halfway', () => {
    game.updateCaptainName('Reyes');
    game.saveGame();
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const save = stored();
    save.player.captainName = 'Okoro';
    localStorage.setItem(SAVE_KEY, JSON.stringify(save));
    vi.spyOn(game.eventEngineManager, 'announce').mockImplementationOnce(() => {
      throw new Error('halfway');
    });
    expect(game.loadGame()).toBeNull();
    expect(game.getPlayer().captainName).toBe('Reyes');
    expect(t(FRIENDLY)).toContain('Reyes');
  });

  it('is empty in a save from before there were names', () => {
    game.updateCaptainName('Reyes');
    game.saveGame();
    const { next, loaded } = loadEdited((save) => {
      expect(save.meta.version).toBe(SAVE_FORMAT_VERSION);
      delete save.player.captainName;
    });
    expect(loaded).not.toBeNull();
    expect(next.getPlayer().captainName).toBe('');
    expect(t(FRIENDLY)).toContain('friend');
  });

  it.each([
    ['a number', 7],
    ['null', null],
    ['an object', { name: 'x' }],
    ['a long text', 'x'.repeat(500)],
    ['a directional override', 'Ana\u202Eeel'],
    ['a slot mark', '\uE000amount\uE000'],
  ])('loads a save whose name is %s, without the name', (_, bad) => {
    game.saveGame();
    const { next, loaded } = loadEdited((save) => {
      save.player.captainName = bad;
    });
    expect(loaded).not.toBeNull();
    expect(next.getPlayer().captainName).toBe('');
  });

  it('stays as typed when the language changes', () => {
    game.updateCaptainName('Zoë 田');
    for (const lang of ['zh-Hans', 'fr', 'en']) {
      setLocale(lang);
      expect(game.getPlayer().captainName).toBe('Zoë 田');
    }
  });
});

describe('rep-gain claims', () => {
  // The first choice that pays only once
  const [npcId, nodeId, index] = Object.entries(ALL_DIALOGUE_TREES)
    .flatMap(([npc, tree]) =>
      Object.entries(tree).flatMap(([node, { choices }]) =>
        choices.map((choice, i) => [npc, node, i, choice])
      )
    )
    .find(
      ([, , , c]) => c.repGain > 0 && !c.action && !c.picker && !c.condition
    );

  const pick = (game) => {
    game.setDialogueState(npcId, nodeId);
    const before = game.getNPCState(npcId).rep;
    game.selectDialogueChoice(npcId, index);
    return game.getNPCState(npcId).rep - before;
  };

  it('are paid once, whatever the captain is called since', () => {
    const game = createRealGame({ seed: 'claims' });
    placeAtNPC(game, npcId);
    expect(pick(game)).toBeGreaterThan(0);
    game.updateCaptainName('Reyes');
    expect(pick(game)).toBe(0);
    setLocale('es');
    setCaptainForm('feminine');
    expect(pick(game)).toBe(0);
    setCaptainForm('neutral');
    setLocale('en');
  });

  it('leave the name out, even of a choice whose English says it', () => {
    const choice = ALL_DIALOGUE_TREES[npcId][nodeId].choices[index];
    const { textKey } = choice;
    choice.textKey = FRIENDLY;
    try {
      const game = createRealGame({ seed: 'claims' });
      placeAtNPC(game, npcId);
      expect(pick(game)).toBeGreaterThan(0);
      game.updateCaptainName('Reyes');
      expect(t(FRIENDLY)).toContain('Reyes');
      expect(pick(game)).toBe(0);
    } finally {
      choice.textKey = textKey;
    }
  });
});

describe('an open conversation', () => {
  const open = async (rep = 60) => {
    const game = createRealGame({ seed: 'talk' });
    placeAtNPC(game, CHEN);
    game.modifyRepRaw(CHEN, rep - game.getNPCState(CHEN).rep, 'test');
    render(<DialoguePanel npcId={CHEN} onClose={() => {}} />, {
      wrapper: createWrapper(game),
    });
    return game;
  };

  it('is retold at once when the captain is renamed', async () => {
    const game = await open();
    expect(screen.getByText(/Hey there, friend!/)).toBeInTheDocument();
    const before = JSON.stringify(game.getNPCState(CHEN));
    act(() => {
      game.updateCaptainName('Reyes');
    });
    expect(screen.getByText(/Hey there, Reyes!/)).toBeInTheDocument();
    expect(JSON.stringify(game.getNPCState(CHEN))).toBe(before);
  });

  it('shows asterisks in the name as they are, not as emphasis', async () => {
    const game = await open();
    const emphases = () => document.querySelectorAll('em').length;
    const before = emphases();
    act(() => {
      game.updateCaptainName('*A*B*');
    });
    const line = screen.getByText(/Hey there,/);
    expect(line.textContent.replaceAll('\u2060', '')).toContain(
      'Hey there, *A*B*!'
    );
    expect(emphases()).toBe(before);
  });
});

describe('the simulation', () => {
  it('plays out the same whatever the captain is called', async () => {
    const play = async (name, lang, form) => {
      setLocale(lang);
      setCaptainForm(form);
      const game = createRealGame({ seed: 'same' });
      game.updateCaptainName(name);
      expect(game.dock().success).toBe(true);
      expect(game.buyGood('grain', 5).success).toBe(true);
      game.refreshMissionBoard();
      placeAtNPC(game, CHEN);
      game.startDialogue(CHEN, 'greeting');
      expect(game.selectDialogueChoice(CHEN, 0).success).toBe(true);
      game.clearDialogueState();
      const outcomes = [];
      for (let i = 0; i < 3; i++) {
        const [next] = game.getConnectedSystems(game.getPlayer().currentSystem);
        expect((await game.executeJump(next)).success).toBe(true);
        // An open encounter refuses the next jump
        if (game.getOpenEncounter()) {
          const result = game.chooseEncounterOption('flee');
          expect(result.kind).toBe('resolved');
          outcomes.push(result);
        }
      }
      expect(outcomes).not.toEqual([]);
      game.saveGame();
      const save = stored();
      expect(save.player.captainName).toBe(name);
      delete save.player.captainName;
      delete save.meta.timestamp;
      setCaptainForm('neutral');
      setLocale('en');
      return { save, outcomes };
    };
    const unnamed = await play('', 'en', 'neutral');
    expect(await play('Reyes', 'en', 'neutral')).toEqual(unnamed);
    expect(await play('*{x}*', 'es', 'feminine')).toEqual(unnamed);
    expect(await play('', 'fr', 'masculine')).toEqual(unnamed);
  });
});
