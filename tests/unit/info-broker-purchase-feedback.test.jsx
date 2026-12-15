import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { act, render, screen, fireEvent } from '@testing-library/react';
import { InfoBrokerPanel } from '../../src/features/info-broker/InfoBrokerPanel';
import { setLocale } from '@i18n/index.js';
import { createWrapper } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';

/**
 * Test suite for Information Broker purchase feedback improvements
 *
 * Validates that the UI provides immediate feedback when purchasing intelligence:
 * - Success messages are displayed
 * - Button states update immediately
 * - Intelligence options list refreshes
 */
describe('InfoBrokerPanel Purchase Feedback', () => {
  let game;
  let mockOnClose;

  beforeEach(() => {
    // Create real game state manager for testing
    game = createRealGame({ navigation: true });

    // Set up test state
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

  // A second click before the next frame would buy a second rumor and
  // replace the first before the player has read it
  it('buys one rumor for a double-click', () => {
    const purchaseRumor = vi.spyOn(game, 'purchaseRumor');
    render(<InfoBrokerPanel onClose={mockOnClose} />, {
      wrapper: createWrapper(game),
    });

    const buy = screen.getByText(/Buy Rumor/);
    fireEvent.click(buy);
    fireEvent.click(buy);

    expect(purchaseRumor).toHaveBeenCalledTimes(1);
  });

  it('should show success message when intelligence is purchased', () => {
    const wrapper = createWrapper(game);

    render(<InfoBrokerPanel onClose={mockOnClose} />, { wrapper });

    // Find and click the purchase button for a connected system
    const purchaseButtons = screen.queryAllByText('Purchase');

    if (purchaseButtons.length > 0) {
      fireEvent.click(purchaseButtons[0]);

      // Verify success message appears immediately (no setTimeout delay in test)
      expect(
        screen.getByText(/Intelligence purchased for/)
      ).toBeInTheDocument();
    }
  });

  it('should refresh intelligence options after successful purchase', () => {
    const wrapper = createWrapper(game);

    // Spy on listAvailableIntelligence to track calls
    const listSpy = vi.spyOn(game, 'listAvailableIntelligence');

    render(<InfoBrokerPanel onClose={mockOnClose} />, { wrapper });

    // Find and click the purchase button
    const purchaseButtons = screen.queryAllByText('Purchase');

    if (purchaseButtons.length > 0) {
      const initialCallCount = listSpy.mock.calls.length;

      fireEvent.click(purchaseButtons[0]);

      // Verify that listAvailableIntelligence was called again to refresh the list
      expect(listSpy.mock.calls.length).toBeGreaterThan(initialCallCount);
    }
  });

  it('should show success message when rumor is purchased', () => {
    const wrapper = createWrapper(game);

    render(<InfoBrokerPanel onClose={mockOnClose} />, { wrapper });

    // Find and click the buy rumor button
    const buyRumorButton = screen.getByText(/Buy Rumor/);
    fireEvent.click(buyRumorButton);

    // Verify success message appears immediately
    expect(
      screen.getByText('Rumor purchased successfully')
    ).toBeInTheDocument();

    // Verify the actual rumor text appears (look for specific rumor content)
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

  it('should show error message when purchase fails', () => {
    const wrapper = createWrapper(game);

    // Set insufficient credits to trigger failure
    game.state.player.credits = 1;

    render(<InfoBrokerPanel onClose={mockOnClose} />, { wrapper });

    // Find and click the purchase button (should be disabled, but test error handling)
    const purchaseButtons = screen.queryAllByText('Purchase');

    if (purchaseButtons.length > 0) {
      // Force click even if disabled to test error handling
      fireEvent.click(purchaseButtons[0]);

      // Since button should be disabled, no error message should appear
      // But if it did fire, it would show insufficient credits
      // This test verifies the button is properly disabled for insufficient credits
      expect(purchaseButtons[0]).toBeDisabled();
    }
  });

  it('should clear validation messages when switching tabs', () => {
    const wrapper = createWrapper(game);

    render(<InfoBrokerPanel onClose={mockOnClose} />, { wrapper });

    // Switch to Market Data tab
    const marketDataTab = screen.getByText('Market Data');
    fireEvent.click(marketDataTab);

    // Switch back to Purchase Intelligence tab
    const purchaseTab = screen.getByText('Purchase Intelligence');
    fireEvent.click(purchaseTab);

    // Verify no validation messages are present after tab switch
    const validationMessages = screen.queryAllByText(/Insufficient credits/);
    expect(validationMessages).toHaveLength(0);
  });
});
