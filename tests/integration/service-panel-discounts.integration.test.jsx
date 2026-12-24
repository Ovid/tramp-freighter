import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { npcName } from '../../src/game/utils/npc-text.js';
import { render, screen, fireEvent } from '@testing-library/react';
import { GameProvider } from '../../src/context/GameContext';
import { RefuelPanel } from '../../src/features/refuel/RefuelPanel';
import { InfoBrokerPanel } from '../../src/features/info-broker/InfoBrokerPanel';
import { ALL_NPCS } from '../../src/game/data/npc-data';
import { INTELLIGENCE_CONFIG } from '../../src/game/constants/economy.js';
import {
  NPC_BENEFITS_CONFIG,
  REPUTATION_BOUNDS,
} from '../../src/game/constants/npcs.js';
import { createRealGame } from '../test-utils.js';

describe('Service Panel Discounts Integration', () => {
  let game;

  beforeEach(() => {
    vi.stubGlobal('localStorage', {
      getItem: vi.fn(() => null),
      setItem: vi.fn(),
      removeItem: vi.fn(),
      clear: vi.fn(),
    });

    game = createRealGame();

    game.updateLocation(1);

    const refuelNPC = ALL_NPCS.find(
      (npc) => npc.system === 1 && npc.discountService === 'refuel'
    );

    if (refuelNPC) {
      // XXX: never reached, since no NPC discounts fuel, so the test of a fuel
      // discount returns before checking anything
      game.setNpcRep(refuelNPC.id, 35);
    }
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  const renderWithGameContext = (component) => {
    return render(<GameProvider game={game}>{component}</GameProvider>);
  };

  describe('RefuelPanel Discounts', () => {
    it('should display discount information in cost breakdown when available', () => {
      const refuelNPC = ALL_NPCS.find(
        (npc) => npc.system === 1 && npc.discountService === 'refuel'
      );

      if (!refuelNPC) {
        return;
      }

      renderWithGameContext(<RefuelPanel onClose={() => {}} />);

      const slider = screen.getByRole('slider');
      fireEvent.change(slider, { target: { value: '10' } });

      expect(screen.getByText(/Discount.*10%.*from/)).toBeTruthy();
      expect(screen.getByText(npcName(refuelNPC.id))).toBeTruthy();
    });

    it('should not display discount information when no discounts available', () => {
      // Neutral tier gives no discount
      const refuelNPC = ALL_NPCS.find(
        (npc) => npc.system === 1 && npc.discountService === 'refuel'
      );

      if (refuelNPC) {
        game.setNpcRep(refuelNPC.id, 0);
      }

      renderWithGameContext(<RefuelPanel onClose={() => {}} />);

      const slider = screen.getByRole('slider');
      fireEvent.change(slider, { target: { value: '10' } });

      const discountText = screen.queryByText(/Discount.*from/);
      expect(discountText).toBeFalsy();
    });
  });

  describe('InfoBrokerPanel Discounts', () => {
    // The only intel-discount NPC works at Sirius
    const SIRIUS = 7;
    const intelNPC = ALL_NPCS.find(
      (npc) => npc.system === SIRIUS && npc.discountService === 'intel'
    );

    beforeEach(() => {
      game.updateLocation(SIRIUS);
      game.setNpcRep(intelNPC.id, REPUTATION_BOUNDS.FRIENDLY_MIN);
    });

    it('should display NPC discount information when available', () => {
      renderWithGameContext(<InfoBrokerPanel onClose={() => {}} />);

      const discountSection = screen.queryByText('NPC Discount Applied');
      expect(discountSection).toBeTruthy();

      expect(screen.getByText(npcName(intelNPC.id))).toBeTruthy();
      expect(discountSection.parentElement.textContent).toMatch(
        /10%\s*discount on intelligence services/
      );

      expect(
        screen.getByText(/All prices shown above include this discount/)
      ).toBeTruthy();
    });

    it('should show discounted prices for rumor purchase', () => {
      renderWithGameContext(<InfoBrokerPanel onClose={() => {}} />);

      const discounted = Math.ceil(
        INTELLIGENCE_CONFIG.PRICES.RUMOR *
          (1 - NPC_BENEFITS_CONFIG.TIER_DISCOUNTS.friendly)
      );
      const rumorButton = screen.getByRole('button', { name: /Buy Rumor/ });
      expect(rumorButton.textContent).toBe(`Buy Rumor (₡${discounted})`);
    });

    it('should not display discount section when no discounts available', () => {
      // Neutral tier gives no discount
      game.setNpcRep(intelNPC.id, REPUTATION_BOUNDS.NEUTRAL_MIN);

      renderWithGameContext(<InfoBrokerPanel onClose={() => {}} />);

      const discountSection = screen.queryByText('NPC Discount Applied');
      expect(discountSection).toBeFalsy();

      const rumorButton = screen.getByRole('button', { name: /Buy Rumor/ });
      expect(rumorButton.textContent).toBe(
        `Buy Rumor (₡${INTELLIGENCE_CONFIG.PRICES.RUMOR})`
      );
    });
  });
});
