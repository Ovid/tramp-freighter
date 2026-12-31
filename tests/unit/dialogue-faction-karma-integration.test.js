import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { showDialogue } from '../../src/game/game-dialogue.js';
import {
  hasFactionRep,
  hasGoodKarma,
  hasBadKarma,
  isWantedByAuthorities,
  getKarmaFirstImpression,
} from '../../src/game/data/dialogue/faction-karma-conditions.js';
import { createRealGame } from '../test-utils.js';

describe('Dialogue Faction and Karma Integration', () => {
  let game;

  beforeEach(() => {
    vi.stubGlobal('localStorage', {
      getItem: vi.fn(() => null),
      setItem: vi.fn(),
      removeItem: vi.fn(),
      clear: vi.fn(),
    });

    game = createRealGame();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('Faction Reputation Conditions', () => {
    it('should check faction reputation correctly', () => {
      game.modifyFactionRep('civilians', 60, 'test');

      const context = {
        karma: game.getKarma(),
        factionReps: {
          authorities: game.getFactionRep('authorities'),
          outlaws: game.getFactionRep('outlaws'),
          civilians: game.getFactionRep('civilians'),
        },
      };

      expect(hasFactionRep('civilians', 50, context)).toBe(true);
      expect(hasFactionRep('civilians', 70, context)).toBe(false);
      expect(hasFactionRep('authorities', 50, context)).toBe(false);
    });

    it('throws on a faction that does not exist', () => {
      const context = { karma: 0, factionReps: {} };

      expect(() => hasFactionRep('invalid_faction', 50, context)).toThrow(
        'Invalid faction in dialogue condition: invalid_faction'
      );
    });

    it('should detect when player is wanted by authorities', () => {
      game.modifyFactionRep('authorities', -30, 'test');

      let context = {
        karma: game.getKarma(),
        factionReps: {
          authorities: game.getFactionRep('authorities'),
          outlaws: game.getFactionRep('outlaws'),
          civilians: game.getFactionRep('civilians'),
        },
      };

      expect(isWantedByAuthorities(context)).toBe(true);

      game.modifyFactionRep('authorities', 30, 'test'); // Back to 0
      context = {
        karma: game.getKarma(),
        factionReps: {
          authorities: game.getFactionRep('authorities'),
          outlaws: game.getFactionRep('outlaws'),
          civilians: game.getFactionRep('civilians'),
        },
      };
      expect(isWantedByAuthorities(context)).toBe(false);
    });
  });

  describe('Karma Conditions', () => {
    it('should check karma levels correctly', () => {
      game.modifyKarma(30, 'test');

      let context = {
        karma: game.getKarma(),
        factionReps: {
          authorities: game.getFactionRep('authorities'),
          outlaws: game.getFactionRep('outlaws'),
          civilians: game.getFactionRep('civilians'),
        },
      };

      expect(hasGoodKarma(context)).toBe(true);
      expect(hasBadKarma(context)).toBe(false);

      game.modifyKarma(-60, 'test'); // From 30 to -30

      context = {
        karma: game.getKarma(),
        factionReps: {
          authorities: game.getFactionRep('authorities'),
          outlaws: game.getFactionRep('outlaws'),
          civilians: game.getFactionRep('civilians'),
        },
      };

      expect(hasGoodKarma(context)).toBe(false);
      expect(hasBadKarma(context)).toBe(true);
    });

    it('should generate appropriate karma first impressions', () => {
      const goodImpression = getKarmaFirstImpression(60, 'neutral');
      const badImpression = getKarmaFirstImpression(-60, 'neutral');
      const neutralImpression = getKarmaFirstImpression(0, 'neutral');

      expect(goodImpression).toContain('trustworthy');
      expect(badImpression).toContain('dangerous');
      expect(neutralImpression).toBe('');
    });

    it('should vary impressions based on NPC personality', () => {
      const lawfulGoodImpression = getKarmaFirstImpression(60, 'lawful');
      const chaoticGoodImpression = getKarmaFirstImpression(60, 'chaotic');

      expect(lawfulGoodImpression).toContain('honest');
      expect(chaoticGoodImpression).toContain('clean');
    });
  });

  describe('Dialogue Integration', () => {
    it('should show faction-specific dialogue options for Wei Chen', () => {
      // Bad karma unlocks the option
      game.modifyKarma(-30, 'test');

      const dialogue = showDialogue('chen_barnards', 'greeting', game);

      const badDealOption = dialogue.choices.find((choice) =>
        choice.text.includes('understand the risks of bad deals')
      );
      expect(badDealOption).toBeDefined();
    });

    it('should show karma-based dialogue options for Captain Vasquez', () => {
      game.modifyKarma(30, 'test');
      game.modifyRep('vasquez_epsilon', 15, 'test'); // Warm tier

      const dialogue = showDialogue('vasquez_epsilon', 'greeting', game);

      const goodKarmaOption = dialogue.choices.find((choice) =>
        choice.text.includes('try to help people')
      );
      expect(goodKarmaOption).toBeDefined();
    });

    it('should modify NPC text based on faction reputation', () => {
      game.modifyFactionRep('civilians', 60, 'test');

      const dialogue = showDialogue('chen_barnards', 'greeting', game);

      expect(dialogue.text).toContain('appreciate your support');
    });

    it('should modify NPC text based on karma for new encounters', () => {
      game.modifyKarma(-60, 'test');

      const dialogue = showDialogue('chen_barnards', 'greeting', game);

      expect(dialogue.text).toContain('dangerous look');
    });

    it('should show authority-specific options for Whisper when player is wanted', () => {
      game.modifyFactionRep('authorities', -30, 'test');
      game.modifyRep('whisper_sirius', 25, 'test'); // Warm tier

      const dialogue = showDialogue('whisper_sirius', 'greeting', game);

      const authorityIntelOption = dialogue.choices.find((choice) =>
        choice.text.includes('authority patrol patterns')
      );
      expect(authorityIntelOption).toBeDefined();
    });

    it.each([
      [30, 50, true],
      [29, 50, false],
      [30, 49, false],
    ])(
      'offers the outlaw intel at Whisper reputation %i and authority standing %i: %s',
      (rep, authorities, offered) => {
        game.setNpcRep('whisper_sirius', rep);
        game.state.player.factions.authorities = authorities;

        const { choices } = showDialogue('whisper_sirius', 'greeting', game);

        expect(
          choices.some(({ text }) =>
            text.includes('intel on outlaw activities')
          )
        ).toBe(offered);
      }
    );

    it.each([
      [25, -25, true],
      [-25, 25, true],
      [25, 0, false],
      [0, 25, false],
      [-25, 0, false],
      [0, -25, false],
      [0, 0, false],
    ])(
      'offers the mixed-reputation talk at authority standing %i and outlaw standing %i: %s',
      (authorities, outlaws, offered) => {
        game.setNpcRep('whisper_sirius', 10);
        Object.assign(game.state.player.factions, { authorities, outlaws });

        const { choices } = showDialogue('whisper_sirius', 'greeting', game);

        expect(
          choices.some(({ text }) => text.includes('all kinds of people'))
        ).toBe(offered);
      }
    );
  });

  describe('Error Handling', () => {
    it('should handle missing context gracefully', () => {
      // The conditions read their context with no null guard
      expect(() => hasGoodKarma(null)).toThrow(TypeError);
      expect(() => hasFactionRep('civilians', 50, null)).toThrow(TypeError);
    });

    it('should handle dialogue conditions with missing game', () => {
      expect(() => {
        showDialogue('chen_barnards', 'greeting');
      }).toThrow(TypeError);
    });
  });
});
