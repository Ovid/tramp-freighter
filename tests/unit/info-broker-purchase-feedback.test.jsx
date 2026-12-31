import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { act, render, screen, fireEvent } from '@testing-library/react';
import { InfoBrokerPanel } from '../../src/features/info-broker/InfoBrokerPanel';
import { setLocale } from '@i18n/index.js';
import { createWrapper } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';

describe('InfoBrokerPanel Purchase Feedback', () => {
  let game;
  let mockOnClose;

  beforeEach(() => {
    game = createRealGame();

    game.state.player.credits = 1000;
    game.state.player.currentSystem = 0; // Sol

    mockOnClose = vi.fn();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  // The panel holds no purchase rule of its own, so a refusal it could not
  // predict must still turn the buttons off.
  it('turns Purchase off whenever the game would refuse the purchase', () => {
    vi.spyOn(game, 'validateIntelligencePurchase').mockReturnValue({
      valid: false,
      reason: 'refused',
    });

    render(<InfoBrokerPanel onClose={mockOnClose} />, {
      wrapper: createWrapper(game),
    });

    const purchaseButtons = screen.getAllByText('Purchase');
    expect(purchaseButtons.length).toBeGreaterThan(0);
    purchaseButtons.forEach((button) => expect(button).toBeDisabled());
  });

  it('should show success message when intelligence is purchased', () => {
    const wrapper = createWrapper(game);

    render(<InfoBrokerPanel onClose={mockOnClose} />, { wrapper });

    fireEvent.click(screen.getAllByText('Purchase')[0]);

    expect(screen.getByText(/Intelligence purchased for/)).toBeInTheDocument();
  });

  it("turns the bought system's Purchase button to Current", () => {
    const wrapper = createWrapper(game);

    render(<InfoBrokerPanel onClose={mockOnClose} />, { wrapper });

    const buttons = (name) => screen.queryAllByRole('button', { name });
    const onSale = buttons('Purchase').length;
    expect(buttons('Current')).toHaveLength(0);

    fireEvent.click(buttons('Purchase')[0]);

    expect(buttons('Current')).toHaveLength(1);
    expect(buttons('Current')[0]).toBeDisabled();
    expect(buttons('Purchase')).toHaveLength(onSale - 1);
  });

  it('should show success message when rumor is purchased', () => {
    const wrapper = createWrapper(game);

    render(<InfoBrokerPanel onClose={mockOnClose} />, { wrapper });

    const buyRumorButton = screen.getByText(/Buy Rumor/);
    fireEvent.click(buyRumorButton);

    expect(
      screen.getByText('Rumor purchased successfully')
    ).toBeInTheDocument();

    expect(screen.getByText(/Word on the street/)).toBeInTheDocument();
  });

  // The rumor stays on the panel, so it follows a language switch
  it('retells a bought rumor in the new language', () => {
    render(<InfoBrokerPanel onClose={mockOnClose} />, {
      wrapper: createWrapper(game),
    });
    fireEvent.click(screen.getByText(/Buy Rumor/));

    act(() => setLocale('fr'));

    expect(screen.getByText(/Le bruit court/)).toBeInTheDocument();
  });

  it("turns Purchase off when the player can't afford it", () => {
    const wrapper = createWrapper(game);

    game.state.player.credits = 1;

    render(<InfoBrokerPanel onClose={mockOnClose} />, { wrapper });

    for (const button of screen.getAllByText('Purchase')) {
      expect(button).toBeDisabled();
    }
  });

  it('should clear validation messages when switching tabs', () => {
    const wrapper = createWrapper(game);

    render(<InfoBrokerPanel onClose={mockOnClose} />, { wrapper });

    fireEvent.click(screen.getByText(/Buy Rumor/));
    expect(
      screen.getByText('Rumor purchased successfully')
    ).toBeInTheDocument();

    const marketDataTab = screen.getByText('Market Data');
    fireEvent.click(marketDataTab);

    const purchaseTab = screen.getByText('Purchase Intelligence');
    fireEvent.click(purchaseTab);

    expect(
      screen.queryByText('Rumor purchased successfully')
    ).not.toBeInTheDocument();
  });

  // Known prices are recalculated every day, so only the visit gets old
  it('Market Data gives the age of the visit, not of the prices', () => {
    game.updateTime(33);

    render(<InfoBrokerPanel onClose={mockOnClose} />, {
      wrapper: createWrapper(game),
    });
    fireEvent.click(screen.getByRole('tab', { name: 'Market Data' }));

    const list = document.getElementById('market-data-list');
    expect(list).toHaveTextContent('Last visited 33 days ago');
    expect(list).not.toHaveTextContent('days old');
  });

  // A visit's age beside a price would otherwise read as the price's age
  it("Market Data says that its prices are today's", () => {
    render(<InfoBrokerPanel onClose={mockOnClose} />, {
      wrapper: createWrapper(game),
    });
    fireEvent.click(screen.getByRole('tab', { name: 'Market Data' }));

    expect(
      screen.getByRole('heading', { name: "Today's Prices in Known Systems" })
    ).toBeInTheDocument();
  });
});
