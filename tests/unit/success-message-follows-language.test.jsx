import { describe, it, expect, afterEach, vi } from 'vitest';
import {
  render,
  screen,
  cleanup,
  fireEvent,
  act,
} from '@testing-library/react';
import { TradePanel } from '@features/trade/TradePanel.jsx';
import { FinancePanel } from '@features/finance/FinancePanel.jsx';
import { MissionBoardPanel } from '@features/missions/MissionBoardPanel.jsx';
import { missionText } from '@game/mission-text.js';
import { RepairPanel } from '@features/repair/RepairPanel.jsx';
import { InfoBrokerPanel } from '@features/info-broker/InfoBrokerPanel.jsx';
import { REPAIR_CONFIG } from '@game/constants/ship.js';
import { setLocale, translatorFor } from '@i18n/index.js';
import { createWrapper } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';

// A success message a panel keeps on screen is drawn from its key, so it
// follows a language switch, as a refusal does.

const fr = translatorFor('fr');
const frCredits = (amount) => fr('common.credits', { amount });

describe('a success message kept on screen', () => {
  afterEach(() => {
    act(() => setLocale('en'));
    cleanup();
    vi.restoreAllMocks();
  });

  it("redraws Cole's sale receipt in the new language", () => {
    const game = createRealGame();
    const price = game.getCurrentSystemPrices().grain;
    // Bought cheaper than it sells, so Cole takes a cut of the profit
    game.updateCargo([
      { good: 'grain', qty: 1, buyPrice: Math.floor(price / 2), buySystem: 0 },
    ]);
    const before = game.getPlayer().credits;

    render(<TradePanel onClose={() => {}} />, {
      wrapper: createWrapper(game),
    });
    fireEvent.click(screen.getByRole('button', { name: 'Sell 1' }));
    const receives = game.getPlayer().credits - before;
    act(() => setLocale('fr'));

    expect(screen.getByRole('status').textContent).toBe(
      fr('trade.feedback.saleWithheld', {
        revenue: frCredits(price),
        withheld: frCredits(price - receives),
        receives: frCredits(receives),
      })
    );
  });

  it('redraws the borrow message in the new language', () => {
    const game = createRealGame();

    render(<FinancePanel onClose={() => {}} />, {
      wrapper: createWrapper(game),
    });
    fireEvent.click(screen.getByRole('button', { name: 'Borrow ₡1,000' }));
    act(() => setLocale('fr'));

    expect(document.body.textContent).toContain(
      fr('finance.panel.borrowed', { amount: frCredits(1000) })
    );
  });

  it('redraws the debt payment message in the new language', () => {
    const game = createRealGame();

    render(<FinancePanel onClose={() => {}} />, {
      wrapper: createWrapper(game),
    });
    fireEvent.click(screen.getByRole('button', { name: 'Borrow ₡1,000' }));
    fireEvent.click(screen.getByRole('button', { name: /^Pay ₡1,000/ }));
    act(() => setLocale('fr'));

    expect(document.body.textContent).toContain(
      fr('finance.panel.paidWithFee', {
        amount: frCredits(1000),
        fee: frCredits(100),
      })
    );
  });

  it('redraws the job accepted message in the new language', () => {
    const game = createRealGame();

    render(<MissionBoardPanel onClose={() => {}} />, {
      wrapper: createWrapper(game),
    });
    fireEvent.click(screen.getAllByRole('button', { name: 'Accept' })[0]);
    act(() => setLocale('fr'));

    const [accepted] = game.getActiveMissions();
    expect(document.body.textContent).toContain(
      fr('jobs.board.accepted', { title: missionText(accepted).title })
    );
  });

  it('redraws the free repair message in the new language', () => {
    const game = createRealGame();
    game.state.ship.hull = 70;
    game.npcManager.ensureNPCState('cole_sol').rep = 65;

    render(<RepairPanel onClose={() => {}} />, {
      wrapper: createWrapper(game),
    });
    fireEvent.click(screen.getByText('Get Free Repair'));
    act(() => setLocale('fr'));

    expect(document.body.textContent).toContain(
      fr('repair.panel.freeRepairCompleted', {
        message: fr('game.ship.repair.freeRepaired', { percent: 10 }),
      })
    );
  });

  it('redraws the emergency patch message in the new language', () => {
    const game = createRealGame();
    game.state.ship.hull = 10;
    game.state.player.credits = 0;

    render(<RepairPanel onClose={() => {}} />, {
      wrapper: createWrapper(game),
    });
    fireEvent.click(
      screen.getByRole('button', { name: /Emergency Patch Hull/ })
    );
    act(() => setLocale('fr'));

    expect(document.body.textContent).toContain(
      fr('repair.panel.patchApplied', {
        system: fr('repair.system.hull'),
        days: REPAIR_CONFIG.EMERGENCY_PATCH_DAYS_PENALTY,
      })
    );
  });

  it('redraws the cannibalize message in the new language', () => {
    const game = createRealGame();
    game.state.player.credits = 0;
    Object.assign(game.state.ship, { hull: 5, engine: 80, lifeSupport: 90 });

    render(<RepairPanel onClose={() => {}} />, {
      wrapper: createWrapper(game),
    });
    for (const slider of screen.getAllByRole('slider')) {
      fireEvent.change(slider, { target: { value: slider.max } });
    }
    fireEvent.click(screen.getByRole('button', { name: /^Cannibalize \(/ }));
    act(() => setLocale('fr'));

    expect(document.body.textContent).toContain(
      fr('repair.panel.cannibalized', { system: fr('repair.system.hull') })
    );
  });

  it('redraws the rumor purchased message in the new language', () => {
    const game = createRealGame();

    render(<InfoBrokerPanel onClose={() => {}} />, {
      wrapper: createWrapper(game),
    });
    fireEvent.click(screen.getByText(/Buy Rumor/));
    act(() => setLocale('fr'));

    expect(document.body.textContent).toContain(
      fr('infoBroker.panel.rumorPurchased')
    );
  });

  it('redraws the intelligence purchased message in the new language', () => {
    const game = createRealGame();
    const purchase = vi.spyOn(game, 'purchaseIntelligence');

    render(<InfoBrokerPanel onClose={() => {}} />, {
      wrapper: createWrapper(game),
    });
    fireEvent.click(screen.getAllByText('Purchase')[0]);
    act(() => setLocale('fr'));

    const [systemId] = purchase.mock.calls[0];
    expect(document.body.textContent).toContain(
      fr('infoBroker.panel.intelligencePurchased', {
        systemName: fr(`star.${systemId}`),
      })
    );
  });
});
