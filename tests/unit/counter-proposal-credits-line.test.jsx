import { describe, it, expect, afterEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import { NegotiationPanel } from '@features/danger/NegotiationPanel.jsx';
import { PirateEncounterPanel } from '@features/danger/PirateEncounterPanel.jsx';
import { createWrapper } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';

const encounter = {
  id: 'p',
  type: 'pirate',
  systemId: 0,
  threatLevel: 'moderate',
};

// With no trade cargo a won counter-proposal asks for the full reduced
// demand, and a purse short of it gets the kidnap/damage resolution
function shortPurseGame() {
  const game = createRealGame();
  game.state.ship.cargo = [];
  game.state.player.credits = 300;
  return game;
}

/** The can't-pay line inside the option that shows the counter demand */
function counterOptionShows(cantPayText, counterText) {
  return screen
    .getAllByText(cantPayText)
    .some((el) => el.closest('button')?.textContent.includes(counterText));
}

describe('counter-proposal credits line', () => {
  afterEach(cleanup);

  it("PirateEncounterPanel shows the reduced demand and what can't paying costs", () => {
    render(<PirateEncounterPanel encounter={encounter} onChoice={() => {}} />, {
      wrapper: createWrapper(shortPurseGame()),
    });
    expect(
      counterOptionShows(
        "If you can't pay: pirates may kidnap a passenger or damage the ship",
        'Success: Reduced credit demand (₡750)'
      )
    ).toBe(true);
  });

  it("NegotiationPanel shows the reduced demand and what can't paying costs", () => {
    render(<NegotiationPanel encounter={encounter} onChoice={() => {}} />, {
      wrapper: createWrapper(shortPurseGame()),
    });
    expect(
      counterOptionShows(
        'Pirates may kidnap a passenger or damage the ship',
        'Reduced credit demand (₡750)'
      )
    ).toBe(true);
  });
});
