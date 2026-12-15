import { describe, it, expect, beforeEach } from 'vitest';
import { render as rtlRender, screen } from '@testing-library/react';
import { StatsSection } from '../../src/features/achievements/StatsSection';
import { creditText } from '../credit-text.js';
import { createWrapper } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';

const CREDITS_EARNED = 1234567;
const CREDITS_WITHHELD = 98765;

let game;
const render = (ui) => rtlRender(ui, { wrapper: createWrapper(game) });

beforeEach(() => {
  game = createRealGame();
  game.state.stats.creditsEarned = CREDITS_EARNED;
  game.state.stats.creditsWithheld = CREDITS_WITHHELD;
});

describe('StatsSection headings', () => {
  it('labels the counters section "Ship\'s Log"', () => {
    render(<StatsSection />);
    expect(screen.getByText("Ship's Log")).toBeInTheDocument();
  });
});

// The Epilogue shows the same stat as a credit amount; at the x10 scale a
// bare seven-digit number is hard to read.
describe('StatsSection credits earned', () => {
  it('formats the amount as credits', () => {
    render(<StatsSection />);
    const label = screen.getByText('Credits Earned');
    expect(label.nextElementSibling).toHaveTextContent(
      creditText(CREDITS_EARNED)
    );
  });
});

// Cole's lien cut never reduces the debt, so players can't see it anywhere else.
describe('StatsSection credits withheld', () => {
  it("shows Cole's cut as credits", () => {
    render(<StatsSection />);
    const label = screen.getByText('Withheld by Cole');
    expect(label.nextElementSibling).toHaveTextContent(
      creditText(CREDITS_WITHHELD)
    );
  });
});
