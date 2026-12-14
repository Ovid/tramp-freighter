import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, act, fireEvent } from '@testing-library/react';

vi.mock('../../src/hooks/useGameAction', () => ({
  useGameAction: vi.fn(),
}));

vi.mock('../../src/hooks/useGameEvent.js', () => {
  const hooks = {
    useGameEvent: vi.fn(),
  };
  return { ...hooks, useInGameEvent: hooks.useGameEvent };
});

const showError = vi.fn();
vi.mock('../../src/context/NotificationContext.jsx', () => ({
  useNotificationContext: () => ({ showError }),
}));

import { useGameAction } from '../../src/hooks/useGameAction';
import { useGameEvent } from '../../src/hooks/useGameEvent.js';
import { MissionCompleteNotifier } from '../../src/features/missions/MissionCompleteNotifier.jsx';

describe('MissionCompleteNotifier MISSIONS_CHANGED reactivity', () => {
  let getCompletableMissions;

  beforeEach(() => {
    getCompletableMissions = vi.fn().mockReturnValue([]);
    useGameAction.mockReturnValue({
      completeMission: vi.fn(() => ({ success: true })),
      getCompletableMissions,
    });
    // Initial missions state
    useGameEvent.mockReturnValue({ active: [], completed: [] });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('uses unambiguous button labels for Collect Payment vs Later', () => {
    getCompletableMissions.mockReturnValue([
      { id: 'm1', title: 'Deliver Ore', grossCredits: 500 },
    ]);
    useGameAction.mockReturnValue({
      completeMission: vi.fn(() => ({ success: true })),
      getCompletableMissions,
      calculateTradeWithholding: (amount) => ({
        withheld: 0,
        playerReceives: amount,
      }),
    });

    render(<MissionCompleteNotifier />);

    expect(
      screen.getByRole('button', { name: /collect payment/i })
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /later/i })).toBeInTheDocument();
    // Old ambiguous labels should not exist
    expect(
      screen.queryByRole('button', { name: /^dismiss$/i })
    ).not.toBeInTheDocument();
  });

  // A Cole favor pays nothing, so without this line the modal names no reward
  it("names a Cole job's rep reward", () => {
    getCompletableMissions.mockReturnValue([
      {
        id: 'cole_1',
        title: 'Sealed Package',
        source: 'cole',
        grossCredits: 0,
        coleRepReward: 8,
      },
    ]);

    render(<MissionCompleteNotifier />);

    expect(screen.getByText('Unpaid. Cole rep +8')).toBeInTheDocument();
  });

  it('re-checks completable missions when MISSIONS_CHANGED fires', () => {
    const { rerender } = render(<MissionCompleteNotifier />);

    // Called once on mount
    const callsAfterMount = getCompletableMissions.mock.calls.length;
    expect(callsAfterMount).toBeGreaterThanOrEqual(1);

    // Simulate MISSIONS_CHANGED by returning a new missions reference
    useGameEvent.mockReturnValue({
      active: [{ id: 'mission-1' }],
      completed: [],
    });

    act(() => {
      rerender(<MissionCompleteNotifier />);
    });

    // Should have been called again after the missions reference changed
    expect(getCompletableMissions.mock.calls.length).toBeGreaterThan(
      callsAfterMount
    );
  });

  describe('working through the queue', () => {
    const m1 = { id: 'm1', title: 'Deliver Ore', grossCredits: 0 };
    const m2 = { id: 'm2', title: 'Carry Grain', grossCredits: 0 };
    let completeMission;

    beforeEach(() => {
      completeMission = vi.fn(() => ({ success: true }));
      getCompletableMissions.mockReturnValue([m1, m2]);
      useGameAction.mockReturnValue({
        completeMission,
        getCompletableMissions,
        calculateTradeWithholding: (amount) => ({
          withheld: 0,
          playerReceives: amount,
        }),
      });
    });

    const later = () =>
      fireEvent.click(screen.getByRole('button', { name: /later/i }));

    it('shows each completable mission in turn, then nothing', () => {
      render(<MissionCompleteNotifier />);
      expect(screen.getByText('Deliver Ore')).toBeInTheDocument();
      later();
      expect(screen.getByText('Carry Grain')).toBeInTheDocument();
      later();
      expect(screen.queryByText('Carry Grain')).not.toBeInTheDocument();
    });

    it('stays dismissed on a re-render with no missions change', () => {
      const { rerender } = render(<MissionCompleteNotifier />);
      later();
      later();
      rerender(<MissionCompleteNotifier />);
      expect(screen.queryByText('Deliver Ore')).not.toBeInTheDocument();
    });

    it('after claiming, shows what is still completable once missions change', () => {
      const { rerender } = render(<MissionCompleteNotifier />);
      fireEvent.click(screen.getByRole('button', { name: /collect payment/i }));
      expect(completeMission).toHaveBeenCalledWith('m1');

      getCompletableMissions.mockReturnValue([m2]);
      useGameEvent.mockReturnValue({ active: [m2], completed: [m1] });
      rerender(<MissionCompleteNotifier />);
      expect(screen.getByText('Carry Grain')).toBeInTheDocument();
    });

    // State can change between listing and clicking; the player must see why
    it('shows the reason and stays on the job when the claim fails', () => {
      completeMission.mockReturnValue({
        success: false,
        reason: 'Job cargo is no longer in your hold.',
      });
      render(<MissionCompleteNotifier />);
      fireEvent.click(screen.getByRole('button', { name: /collect payment/i }));
      expect(showError).toHaveBeenCalledWith(
        'Job cargo is no longer in your hold.'
      );
      expect(screen.getByText('Deliver Ore')).toBeInTheDocument();
    });
  });
});
