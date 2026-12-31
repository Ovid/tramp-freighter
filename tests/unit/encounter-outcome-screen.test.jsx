import { describe, it, expect, vi, afterEach } from 'vitest';
import {
  act,
  cleanup,
  render,
  renderHook,
  screen,
} from '@testing-library/react';

import { OutcomePanel } from '@features/danger/OutcomePanel.jsx';
import { formatCredits } from '@game/utils/string-utils.js';
import { useEncounterOrchestration } from '@hooks/useEncounterOrchestration.js';
import { t } from '@i18n/index.js';

import { createWrapper } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';

const RICH = 100000;

/** @param {ReturnType<typeof createRealGame>} game */
const mountHook = (game, showInfo = () => {}) =>
  renderHook(
    () => useEncounterOrchestration(game, { showError: () => {}, showInfo }),
    { wrapper: createWrapper(game) }
  ).result;

/** @param {ReturnType<typeof createRealGame>} game */
const snapshot = (game) => {
  const { fuel, hull, engine, lifeSupport } = game.getShip();
  return { fuel, hull, engine, lifeSupport, credits: game.getPlayer().credits };
};

/**
 * @param {ReturnType<typeof createRealGame>} game
 * @param {{current: ReturnType<typeof useEncounterOrchestration>}} hook
 */
const showOutcome = (game, hook) =>
  render(
    <OutcomePanel
      outcome={hook.current.encounterOutcome}
      encounter={hook.current.outcomeEncounter}
      onClose={() => {}}
      onContinue={() => {}}
    />,
    { wrapper: createWrapper(game) }
  );

/** A game whose pockets cover any credit cost an encounter asks */
function richGame() {
  vi.spyOn(console, 'log').mockImplementation(() => {});
  const game = createRealGame();
  game.updateCredits(RICH);
  return game;
}

const pirate = {
  type: 'pirate',
  encounter: { id: 'p1', type: 'pirate', systemId: 0, threatLevel: 'moderate' },
};

/** @param {ReturnType<typeof createRealGame>} game */
const openDistressCall = (game) =>
  game.startEncounter({
    type: 'distress_call',
    encounter: game.distressManager.buildDistressCall(),
  });

describe('the encounter outcome screen', () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  describe('when the ship can cover every cost', () => {
    it.each(['evasive', 'return_fire'])(
      'shows exactly what a %s fight took from the ship',
      (choice) => {
        const game = richGame();
        game.startEncounter(pirate);
        const hook = mountHook(game);
        act(() => hook.current.handleEncounterChoice('fight'));
        const before = snapshot(game);
        act(() => hook.current.handleEncounterChoice(choice));
        const after = snapshot(game);

        const changes = hook.current.encounterOutcome.resourceChanges;
        for (const key of ['fuel', 'hull', 'engine', 'lifeSupport']) {
          expect(changes[key] ?? 0).toBe(after[key] - before[key]);
        }
        expect(changes.credits ?? 0).toBe(after.credits - before.credits);
      }
    );

    it('shows exactly the fuel and life support a distress rescue used', () => {
      const game = richGame();
      openDistressCall(game);
      const hook = mountHook(game);
      const before = snapshot(game);
      act(() => hook.current.handleEncounterChoice('respond'));
      const after = snapshot(game);

      const changes = hook.current.encounterOutcome.resourceChanges;
      expect(changes.fuel).toBe(after.fuel - before.fuel);
      expect(changes.lifeSupport).toBe(after.lifeSupport - before.lifeSupport);
      expect(changes.fuel).toBeLessThan(0);
      expect(changes.lifeSupport).toBeLessThan(0);
    });
  });

  describe('explains what happened', () => {
    it('after a distress rescue', () => {
      const game = richGame();
      openDistressCall(game);
      const hook = mountHook(game);
      act(() => hook.current.handleEncounterChoice('respond'));
      showOutcome(game, hook);

      expect(
        screen.getByText(
          'You helped the distressed vessel repair their engines. They were grateful and offered payment for your assistance.'
        )
      ).toBeInTheDocument();
    });

    it('after ignoring a distress call, under its own badge', () => {
      const game = richGame();
      openDistressCall(game);
      const hook = mountHook(game);
      act(() => hook.current.handleEncounterChoice('ignore'));
      showOutcome(game, hook);

      expect(screen.getByText('Pragmatic')).toBeInTheDocument();
      expect(
        screen.getByText(
          'You ignored the distress call and continued on your way. The decision weighs on your conscience.'
        )
      ).toBeInTheDocument();
    });

    it('with nothing salvaged when the hold is full', () => {
      const game = richGame();
      const full = [
        { good: 'grain', qty: game.getShip().cargoCapacity, buyPrice: 10 },
      ];
      game.updateCargo(full);
      openDistressCall(game);
      const showInfo = vi.fn();
      const hook = mountHook(game, showInfo);
      act(() => hook.current.handleEncounterChoice('loot'));
      const { container } = showOutcome(game, hook);

      expect(game.getShip().cargo).toMatchObject(full);
      expect(game.getShip().cargo).toHaveLength(1);
      expect(showInfo.mock.calls).toEqual([
        ['Your hold is full \u2014 nothing salvaged.'],
      ]);
      expect(
        screen.getByText(
          'You stripped the distressed vessel for parts. The crew will remember your betrayal.'
        )
      ).toBeInTheDocument();
      expect(container.textContent).not.toMatch(/\d+ parts?\b|salvaged/i);
    });

    it('naming the credits paid when pirates take credits instead of cargo', () => {
      const game = richGame();
      game.updateCargo([]);
      game.startEncounter(pirate);
      const hook = mountHook(game);
      act(() => hook.current.handleEncounterChoice('surrender'));
      const paid = RICH - game.getPlayer().credits;
      showOutcome(game, hook);

      expect(paid).toBeGreaterThan(0);
      expect(
        screen.getByText(
          `The pirates have no use for your cargo. They demanded ${formatCredits(paid)} in credits instead.`
        )
      ).toBeInTheDocument();
    });

    it('with what an inspection confiscated', () => {
      const game = richGame();
      // Sol is a safe zone, where electronics are restricted
      game.updateCargo([{ good: 'electronics', qty: 5, buyPrice: 50 }]);
      game.startEncounter({
        type: 'inspection',
        encounter: {
          id: 'i1',
          type: 'inspection',
          systemId: 0,
          severity: 'routine',
        },
      });
      const hook = mountHook(game);
      act(() => hook.current.handleEncounterChoice('cooperate'));
      showOutcome(game, hook);

      expect(
        screen.getByText(t('app.encounterOutcome.restrictedConfiscated'))
      ).toBeInTheDocument();
      expect(
        screen.getByText(
          "The inspector's expression hardens. Restricted goods. There will be a fine."
        )
      ).toBeInTheDocument();
    });
  });
});
