import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { InfoBrokerPanel } from '../../src/features/info-broker/InfoBrokerPanel.jsx';
import { createWrapper } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';

describe('the info broker panel', () => {
  let game;

  beforeEach(() => {
    game = createRealGame();
    render(<InfoBrokerPanel onClose={() => {}} />, {
      wrapper: createWrapper(game),
    });
  });

  const message = () =>
    document.querySelector('#info-broker-validation-message');

  // The buttons turn off with the credits, so the panel meets a refusal only
  // when the money goes without an event to say so
  it.each([
    ['a rumor', () => screen.getByText(/Buy Rumor/)],
    ['prices', () => screen.getAllByText('Purchase')[0]],
  ])('says why the game refused to sell %s', (_what, button) => {
    game.state.player.credits = 0;
    const known = JSON.stringify(game.getState().world.priceKnowledge);

    fireEvent.click(button());

    expect(message()).toHaveTextContent(/insufficient credits/i);
    expect(message()).toHaveClass('error');
    expect(document.querySelector('#rumor-text')).toBeNull();
    expect(JSON.stringify(game.getState().world.priceKnowledge)).toBe(known);
    expect(game.getState().player.credits).toBe(0);
  });

  it.each(['ArrowRight', 'ArrowLeft'])(
    '%s moves to the other tab, and takes the focus along',
    (key) => {
      const purchase = screen.getByRole('tab', { name: /Purchase/ });
      const marketData = screen.getByRole('tab', { name: 'Market Data' });
      purchase.focus();

      fireEvent.keyDown(purchase, { key });
      expect(marketData).toHaveFocus();
      expect(marketData).toHaveAttribute('aria-selected', 'true');
      expect(document.querySelector('#market-data-list')).toBeInTheDocument();

      fireEvent.keyDown(marketData, { key });
      expect(purchase).toHaveFocus();
      expect(purchase).toHaveAttribute('aria-selected', 'true');
      expect(document.querySelector('#market-data-list')).toBeNull();
    }
  );
});
