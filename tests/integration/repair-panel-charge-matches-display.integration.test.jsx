import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { GameProvider } from '../../src/context/GameContext';
import { RepairPanel } from '../../src/features/repair/RepairPanel';
import { ALL_NPCS } from '../../src/game/data/npc-data';
import { createRealGame } from '../test-utils.js';

// The repair panel shows a price on every button; the player must be charged
// exactly that price. These cases use damage levels where per-system and
// combined rounding agree, so they pin behaviour that must not change when the
// price calculation moves out of the panel.
const REPAIR_NPC = ALL_NPCS.find((npc) => npc.discountService === 'repair');
const FRIENDLY_REP = 35;
const PLENTY_OF_CREDITS = 10000;

function priceOf(button) {
  // The separator follows the locale: ',', '.' or a space (ADR 0009)
  const digits = button.textContent.match(/₡(\d{1,3}(?:[.,\s]\d{3})*)/)[1];
  return Number(digits.replace(/\D/g, ''));
}

describe('RepairPanel charges the price it displays', () => {
  let game;

  beforeEach(() => {
    vi.stubGlobal('localStorage', {
      getItem: vi.fn(() => null),
      setItem: vi.fn(),
      removeItem: vi.fn(),
      clear: vi.fn(),
    });
    game = createRealGame({ navigation: true });
    game.updateCredits(PLENTY_OF_CREDITS);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  const renderPanel = () =>
    render(
      <GameProvider game={game}>
        <RepairPanel onClose={() => {}} />
      </GameProvider>
    );

  const giveDiscount = () => {
    game.updateLocation(REPAIR_NPC.system);
    game.npcManager.ensureNPCState(REPAIR_NPC.id).rep = FRIENDLY_REP;
    expect(game.getServiceDiscount(REPAIR_NPC.id, 'repair').discount).toBe(0.1);
  };

  it('charges the Repair All price with no discount and restores every system', () => {
    game.updateShipCondition(70, 80, 90);
    renderPanel();

    const button = screen.getByRole('button', { name: /Repair All to Full/ });
    const shown = priceOf(button);
    fireEvent.click(button);

    expect(shown).toBe(3000);
    expect(game.getState().player.credits).toBe(PLENTY_OF_CREDITS - shown);
    expect(game.getState().ship.hull).toBe(100);
    expect(game.getState().ship.engine).toBe(100);
    expect(game.getState().ship.lifeSupport).toBe(100);
  });

  it('disables Repair All when the player cannot afford the undiscounted total', () => {
    game.updateShipCondition(70, 80, 90);
    game.updateCredits(2999);
    renderPanel();

    expect(
      screen.getByRole('button', { name: /Repair All to Full/ })
    ).toBeDisabled();
  });

  it('charges the Repair All price with a discount when rounding agrees', () => {
    giveDiscount();
    game.updateShipCondition(90, 90, 90);
    renderPanel();

    const button = screen.getByRole('button', { name: /Repair All to Full/ });
    const shown = priceOf(button);
    fireEvent.click(button);

    expect(shown).toBe(1350);
    expect(game.getState().player.credits).toBe(PLENTY_OF_CREDITS - shown);
    expect(game.getState().ship.hull).toBe(100);
  });

  it('charges the per-system discounted price shown on the button', () => {
    giveDiscount();
    game.updateShipCondition(50, 100, 100);
    renderPanel();

    const button = screen.getAllByRole('button', { name: /\+25% \(₡/ })[0];
    const shown = priceOf(button);
    fireEvent.click(button);

    expect(shown).toBe(1125);
    expect(game.getState().player.credits).toBe(PLENTY_OF_CREDITS - shown);
    expect(game.getState().ship.hull).toBe(75);
  });

  it('charges the per-system Full price with no discount', () => {
    game.updateShipCondition(100, 60, 100);
    renderPanel();

    const buttons = screen.getAllByRole('button', { name: /^Full \(₡/ });
    const engineFull = buttons.find((b) => priceOf(b) > 0);
    const shown = priceOf(engineFull);
    fireEvent.click(engineFull);

    expect(shown).toBe(2000);
    expect(game.getState().player.credits).toBe(PLENTY_OF_CREDITS - shown);
    expect(game.getState().ship.engine).toBe(100);
  });

  describe('Repair All with a discount, where per-system rounding differs', () => {
    it('charges exactly the discounted total shown on the button', () => {
      giveDiscount();
      game.updateShipCondition(99.9, 99.9, 99.9);
      renderPanel();

      const button = screen.getByRole('button', {
        name: /Repair All to Full/,
      });
      const shown = priceOf(button);
      fireEvent.click(button);

      expect(shown).toBe(14);
      expect(game.getState().player.credits).toBe(PLENTY_OF_CREDITS - shown);
      expect(game.getState().ship.hull).toBe(100);
      expect(game.getState().ship.engine).toBe(100);
      expect(game.getState().ship.lifeSupport).toBe(100);
    });

    it('lets a player who can afford the discounted total repair everything', () => {
      giveDiscount();
      game.updateShipCondition(99.9, 99.9, 99.9);
      game.updateCredits(14);
      renderPanel();

      const button = screen.getByRole('button', {
        name: /Repair All to Full/,
      });
      expect(button).not.toBeDisabled();
      fireEvent.click(button);

      expect(screen.queryByText(/Insufficient credits/)).toBeNull();
      expect(game.getState().player.credits).toBe(0);
      expect(game.getState().ship.hull).toBe(100);
    });
  });
});
