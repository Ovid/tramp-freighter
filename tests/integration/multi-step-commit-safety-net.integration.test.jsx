import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { GameProvider } from '../../src/context/GameContext.jsx';
import { NotificationProvider } from '../../src/context/NotificationContext.jsx';
import { NarrativeEventPanel } from '../../src/features/narrative/NarrativeEventPanel.jsx';
import { createRealGame, showNarrative } from '../test-utils.js';

/**
 * Pins the state a narrative choice and a sale leave behind, observed with a
 * real game, so moving their steps into one game-layer method can be checked
 * against the same outcome.
 *
 * Feature: narrative events, trading
 */

function narrativeEvent(overrides = {}) {
  return {
    id: 'test_narrative',
    category: 'narrative',
    type: 'dock',
    trigger: { system: null, condition: null, chance: 1 },
    once: false,
    priority: 1,
    cooldown: null,
    content: {
      text: ['A stranger waves you over.'],
      choices: [{ text: 'Listen', effects: null, flags: null, next: null }],
    },
    ...overrides,
  };
}

function renderPanel(game, event, onClose) {
  render(
    <GameProvider game={game}>
      <NotificationProvider>
        <NarrativeEventPanel
          event={showNarrative(game, event)}
          onClose={onClose}
        />
      </NotificationProvider>
    </GameProvider>
  );
}

describe('multi-step commits safety net', () => {
  let game;

  beforeEach(() => {
    vi.stubGlobal('localStorage', {
      getItem: vi.fn(() => null),
      setItem: vi.fn(),
      removeItem: vi.fn(),
      clear: vi.fn(),
    });
    vi.spyOn(console, 'log').mockImplementation(() => {});
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    vi.spyOn(console, 'error').mockImplementation(() => {});
    game = createRealGame({ seed: 'multi-step-commit' });
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  describe('a narrative choice', () => {
    it('sets its flags, fires the event, starts its cooldown and schedules a save', () => {
      const onClose = vi.fn();
      const event = narrativeEvent({
        cooldown: 5,
        content: {
          text: ['A stranger waves you over.'],
          choices: [
            {
              text: 'Listen',
              effects: null,
              flags: ['heard_stranger', 'met_stranger'],
              next: null,
            },
          ],
        },
      });

      renderPanel(game, event, onClose);
      const markDirty = vi.spyOn(game.saveLoadManager, 'markDirty');
      fireEvent.click(screen.getByText('Listen'));

      const narrative = game.getState().world.narrativeEvents;
      expect(narrative.flags).toMatchObject({
        heard_stranger: true,
        met_stranger: true,
      });
      expect(narrative.fired).toContain('test_narrative');
      expect(narrative.cooldowns.test_narrative).toBe(
        game.getState().player.daysElapsed + 5
      );
      expect(markDirty).toHaveBeenCalled();
      expect(onClose).toHaveBeenCalledTimes(1);
    });

    it('chains to an authored next step and records the first step', () => {
      const onClose = vi.fn();
      game.eventEngineManager.registerEvents([
        narrativeEvent({
          id: 'test_narrative_two',
          content: {
            text: ['The stranger leans closer.'],
            choices: [{ text: 'Nod', effects: null, flags: null, next: null }],
          },
        }),
      ]);
      const event = narrativeEvent({
        content: {
          text: ['A stranger waves you over.'],
          choices: [
            {
              text: 'Listen',
              effects: null,
              flags: null,
              next: 'test_narrative_two',
            },
          ],
        },
      });

      renderPanel(game, event, onClose);
      fireEvent.click(screen.getByText('Listen'));

      expect(screen.getByText('The stranger leans closer.')).toBeTruthy();
      expect(onClose).not.toHaveBeenCalled();
      expect(game.getState().world.narrativeEvents.fired).toContain(
        'test_narrative'
      );

      fireEvent.click(screen.getByText('Nod'));
      expect(game.getState().world.narrativeEvents.fired).toContain(
        'test_narrative_two'
      );
      expect(onClose).toHaveBeenCalledTimes(1);
    });

    it('applies nothing when its chain names an event that is not narrative', () => {
      game.updateCredits(100);
      game.eventEngineManager.registerEvents([
        narrativeEvent({ id: 'test_danger', category: 'danger' }),
      ]);
      const event = narrativeEvent({
        content: {
          text: ['A stranger waves you over.'],
          choices: [
            {
              text: 'Listen',
              effects: { costs: { credits: 30 }, rewards: {} },
              flags: ['heard_stranger'],
              next: 'test_danger',
            },
          ],
        },
      });
      renderPanel(game, event, vi.fn());
      // A click handler's throw is reported as a window error, not rethrown
      const onError = vi.fn((e) => e.preventDefault());
      window.addEventListener('error', onError);
      try {
        fireEvent.click(screen.getByText('Listen'));
      } finally {
        window.removeEventListener('error', onError);
      }

      expect(onError.mock.calls[0][0].error.message).toMatch(
        /not a narrative event/
      );
      const state = game.getState();
      expect(state.player.credits).toBe(100);
      expect(state.world.narrativeEvents.flags.heard_stranger).toBeUndefined();
      expect(state.world.narrativeEvents.fired).not.toContain('test_narrative');
    });
  });

  describe('a sale', () => {
    it('pays for the units sold, takes them from the hold and schedules a save', () => {
      game.updateCargo([{ good: 'grain', qty: 10, buyPrice: 1 }]);
      const markDirty = vi.spyOn(game, 'markDirty');
      const creditsBefore = game.getState().player.credits;
      const statsBefore = { ...game.getState().stats };

      const result = game.sellGood(0, 4);

      expect(result.success).toBe(true);
      const state = game.getState();
      expect(state.player.credits).toBe(creditsBefore + result.playerReceives);
      expect(result.playerReceives + result.withheld).toBe(result.totalRevenue);
      expect(state.ship.cargo).toMatchObject([{ good: 'grain', qty: 6 }]);
      expect(state.stats.cargoHauled).toBe(statsBefore.cargoHauled + 4);
      expect(state.stats.creditsEarned).toBe(
        statsBefore.creditsEarned + result.totalRevenue
      );
      expect(markDirty).toHaveBeenCalled();
    });
  });
});
