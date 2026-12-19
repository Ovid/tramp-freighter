import { describe, it, expect, vi, afterEach } from 'vitest';
import { act, renderHook } from '@testing-library/react';

import { useEncounterOrchestration } from '@hooks/useEncounterOrchestration.js';
import { setLocale, t } from '@i18n/index.js';

import { createWrapper } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';

/** @param {ReturnType<typeof createRealGame>} game */
const mountHook = (game) =>
  renderHook(
    () =>
      useEncounterOrchestration(game, {
        showError: () => {},
        showInfo: () => {},
      }),
    { wrapper: createWrapper(game) }
  ).result;

describe('an outcome on screen when the language changes', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('explains the outcome in the new language', () => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    const game = createRealGame();
    game.startEncounter({
      type: 'distress_call',
      encounter: game.distressManager.buildDistressCall(),
    });
    const hook = mountHook(game);
    act(() => hook.current.handleEncounterChoice('respond'));

    act(() => setLocale('fr'));

    expect(hook.current.encounterOutcome.explanation).toBe(
      t('game.distress.respond')
    );
    expect(hook.current.encounterOutcome.explanation).not.toMatch(/You helped/);
  });

  it('shows the badge in the new language', () => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    const game = createRealGame();
    game.startEncounter({
      type: 'distress_call',
      encounter: game.distressManager.buildDistressCall(),
    });
    const hook = mountHook(game);
    act(() => hook.current.handleEncounterChoice('ignore'));

    act(() => setLocale('fr'));

    expect(hook.current.encounterOutcome.badge).toBe(
      t('danger.distress.ignoreType')
    );
    expect(hook.current.encounterOutcome.badge).not.toBe('Pragmatic');
  });

  it('formats the credits the pirates took in the new language', () => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    const game = createRealGame();
    game.updateCredits(100000);
    game.updateCargo([]);
    game.startEncounter({
      type: 'pirate',
      encounter: {
        id: 'p1',
        type: 'pirate',
        systemId: 0,
        threatLevel: 'moderate',
      },
    });
    const hook = mountHook(game);
    act(() => hook.current.handleEncounterChoice('surrender'));
    const paid = 100000 - game.getPlayer().credits;

    act(() => setLocale('fr'));

    expect(hook.current.encounterOutcome.explanation).toBe(
      t('game.negotiation.creditDemand', {
        amount: t('common.credits', { amount: paid }),
      })
    );
  });

  it('lists what was confiscated in the new language', () => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    const game = createRealGame();
    game.updateCredits(100000);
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

    act(() => setLocale('fr'));

    expect(
      hook.current.encounterOutcome.consequences.additionalEffects
    ).toContain(t('app.encounterOutcome.restrictedConfiscated'));
  });
});
