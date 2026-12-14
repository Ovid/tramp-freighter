import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { StatsSection } from '../../src/features/achievements/StatsSection';
import { creditText } from '../credit-text.js';

const CREDITS_EARNED = 1234567;
const CREDITS_WITHHELD = 98765;

vi.mock('../../src/context/GameContext.jsx', () => ({
  useGame: () => ({
    getStatsSnapshot: () => ({
      visitedCount: 0,
      jumpsCompleted: 0,
      daysElapsed: 0,
      creditsEarned: CREDITS_EARNED,
      creditsWithheld: CREDITS_WITHHELD,
      cargoHauled: 0,
      charitableActs: 0,
      dangerFlags: {},
    }),
  }),
}));

vi.mock('../../src/hooks/useGameEvent', () => {
  const hooks = {
    useGameEvents: () => {},
    useGameEvent: (eventName) =>
      ({
        karmaChanged: 0,
        factionRepChanged: { authorities: 0, outlaws: 0, civilians: 0 },
      })[eventName] ?? null,
  };
  return { ...hooks, useInGameEvent: hooks.useGameEvent };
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
