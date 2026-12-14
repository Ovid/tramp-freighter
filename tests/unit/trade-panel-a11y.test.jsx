import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';

// Mock all hooks TradePanel depends on
vi.mock('../../src/hooks/useGameEvent', () => {
  const hooks = {
    useGameEvents: () => {},
    useGameEvent: vi.fn((eventName) => {
      const defaults = {
        cargoChanged: [],
        creditsChanged: 1000,
        locationChanged: 'sol',
        timeChanged: 1,
        cargoCapacityChanged: 20,
        upgradesChanged: ['smuggler_panels'],
        hiddenCargoChanged: [],
        missionsChanged: { active: [] },
        preferencesChanged: {
          jumpWarningsEnabled: true,
          autoRotationSpeed: null,
          restrictedExplained: false,
        },
      };
      return defaults[eventName] ?? null;
    }),
  };
  return { ...hooks, useInGameEvent: hooks.useGameEvent };
});

vi.mock('../../src/hooks/useTradeActions', () => ({
  useTradeActions: () => ({
    buyGood: vi.fn(),
    validateBuy: () => ({ valid: true, reason: null }),
    getMaxBuyQuantity: () => 1,
    sellGood: vi.fn(),
    validateSell: () => ({ valid: true, reason: null }),
    getCargoUsed: () => 0,
    getCargoRemaining: () => 20,
    recordVisitedPrices: vi.fn(),
    dismissRestrictedHint: vi.fn(),
    // The cargo is empty, so no stack is priced
    getStackSalePrice: () => undefined,
    getCurrentSystemPrices: () => ({
      grain: 100,
      ore: 150,
      tritium: 500,
      parts: 300,
      medicine: 400,
      electronics: 350,
    }),
  }),
}));

vi.mock('../../src/hooks/useNPCActions', () => ({
  useNPCActions: () => ({
    getBestServiceDiscount: () => ({ discount: 0, npcName: null }),
  }),
}));

vi.mock('../../src/hooks/useShipActions', () => ({
  useShipActions: () => ({
    moveToHiddenCargo: vi.fn(),
    validateMoveToHidden: () => ({ valid: true, reason: null }),
    moveToRegularCargo: vi.fn(),
    validateMoveToRegular: () => ({ valid: true, reason: null }),
    getHiddenCargoCapacity: () => 10,
    getHiddenCargoRemaining: () => 10,
  }),
}));

vi.mock('../../src/hooks/useStarData', () => ({
  useStarData: () => [
    {
      id: 'sol',
      name: 'Sol',
      economy: 'industrial',
      techLevel: 5,
      goods: {
        food: { basePrice: 10, qty: 100 },
        water: { basePrice: 8, qty: 100 },
      },
    },
  ],
}));

vi.mock('../../src/hooks/useDangerZone', () => ({
  useDangerZone: () => null,
}));

// No economic event, so the banner is the plain trade scene
vi.mock('../../src/context/GameContext.jsx', () => ({
  useGame: () => ({ getActiveEventForSystem: () => null }),
}));

describe('TradePanel accessibility', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('hidden cargo toggle button should have aria-expanded reflecting collapsed state', async () => {
    const { TradePanel } =
      await import('../../src/features/trade/TradePanel.jsx');
    render(<TradePanel onClose={() => {}} />);

    const toggleButton = screen.getByRole('button', { name: /show|hide/i });
    // Initially not collapsed, so aria-expanded should be true
    expect(toggleButton).toHaveAttribute('aria-expanded', 'true');
    expect(toggleButton).toHaveAttribute(
      'aria-controls',
      'hidden-cargo-content'
    );

    // Click to collapse
    fireEvent.click(toggleButton);
    expect(toggleButton).toHaveAttribute('aria-expanded', 'false');

    // Click again to expand
    fireEvent.click(toggleButton);
    expect(toggleButton).toHaveAttribute('aria-expanded', 'true');
  });
});
