import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { StatsSection } from '../../src/features/achievements/StatsSection';
import { formatCredits } from '../../src/game/utils/string-utils.js';

const CREDITS_EARNED = 1234567;

vi.mock('../../src/context/GameContext.jsx', () => ({
  useGame: () => ({
    getStatsSnapshot: () => ({
      visitedCount: 0,
      jumpsCompleted: 0,
      daysElapsed: 0,
      creditsEarned: CREDITS_EARNED,
      cargoHauled: 0,
      charitableActs: 0,
      dangerFlags: {},
    }),
  }),
}));

vi.mock('../../src/hooks/useGameEvent', () => ({
  useGameEvent: () => null,
}));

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
      formatCredits(CREDITS_EARNED)
    );
  });
});
