import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, cleanup, fireEvent, act } from '@testing-library/react';
import { DevAdminPanel } from '@features/dev-admin/DevAdminPanel.jsx';
import { ALL_NPCS } from '@game/data/npc-data.js';
import { npcName, npcRole } from '@game/utils/npc-text.js';
import { createWrapper } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';

// The dev panel's inputs open with the game's values and follow its events,
// but a value the developer is typing survives unrelated events.
describe('DevAdminPanel input sync', () => {
  let game;
  let container;

  const inputFor = (labelText) =>
    Array.from(container.querySelectorAll('.dev-admin-control'))
      .find((c) => c.querySelector('label')?.textContent === labelText)
      .querySelector('input');

  const openPanel = () => {
    ({ container } = render(<DevAdminPanel onClose={() => {}} />, {
      wrapper: createWrapper(game),
    }));
  };

  beforeEach(() => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    game = createRealGame();
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('opens with the current game values', () => {
    game.setCredits(1234);
    game.setDebt(567);
    game.setFuel(42.6);
    game.updateShipCondition(50.4, 60.6, 70.2);
    game.setKarma(-7);
    openPanel();

    expect(inputFor('Credits:').value).toBe('1234');
    expect(inputFor('Debt:').value).toBe('567');
    expect(inputFor('Fuel:').value).toBe('43');
    expect(inputFor('Hull (%):').value).toBe('50');
    expect(inputFor('Engine (%):').value).toBe('61');
    expect(inputFor('Life Support (%):').value).toBe('70');
    expect(inputFor('Karma:').value).toBe('-7');
  });

  it('follows game changes made after it opens', () => {
    openPanel();
    act(() => {
      game.setCredits(999);
      game.setDebt(11);
      game.setFuel(12.4);
      game.updateShipCondition(20, 30, 40);
    });

    expect(inputFor('Credits:').value).toBe('999');
    expect(inputFor('Debt:').value).toBe('11');
    expect(inputFor('Fuel:').value).toBe('12');
    expect(inputFor('Hull (%):').value).toBe('20');
    expect(inputFor('Engine (%):').value).toBe('30');
    expect(inputFor('Life Support (%):').value).toBe('40');
  });

  it('follows karma and faction changes made after it opens', () => {
    openPanel();
    act(() => {
      game.setKarma(1);
      game.setFactionRep('authorities', 5);
    });

    expect(inputFor('Karma:').value).toBe('1');
    expect(inputFor('authorities:').value).toBe('5');
  });

  it('keeps a typed value through an unrelated game event', () => {
    openPanel();
    fireEvent.change(inputFor('Credits:'), { target: { value: '31337' } });
    act(() => {
      game.setFuel(55);
    });
    expect(inputFor('Credits:').value).toBe('31337');
  });

  it('shows an NPC the player has not met at its initial reputation', () => {
    openPanel();
    const npcSection = Array.from(
      container.querySelectorAll('.dev-admin-section')
    ).find((section) => section.textContent.includes('NPC Reputation'));
    fireEvent.click(npcSection.querySelector('.custom-select-trigger'));
    const option = npcSection.querySelector('.custom-select-option');
    const npc = ALL_NPCS.find(
      (n) => `${npcName(n.id)} — ${npcRole(n.id)}` === option.textContent
    );
    fireEvent.click(option);

    expect(npcSection.querySelector('input[type="number"]').value).toBe(
      String(npc.initialRep)
    );
  });
});
