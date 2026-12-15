import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
  render as rtlRender,
  screen,
  act,
  fireEvent,
} from '@testing-library/react';
import { EVENT_NAMES } from '../../src/game/event-names.js';
import { createWrapper } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';

const showError = vi.fn();
vi.mock('../../src/context/NotificationContext.jsx', () => ({
  useNotificationContext: () => ({ showError }),
}));

import { MissionCompleteNotifier } from '../../src/features/missions/MissionCompleteNotifier.jsx';

let game;
const render = (ui) => rtlRender(ui, { wrapper: createWrapper(game) });

// What the mission manager emits after any change to the mission set
const emitMissionsChanged = () =>
  act(() => {
    game.emit(EVENT_NAMES.MISSIONS_CHANGED, { ...game.state.missions });
  });

describe('MissionCompleteNotifier MISSIONS_CHANGED reactivity', () => {
  let getCompletableMissions;

  beforeEach(() => {
    game = createRealGame();
    getCompletableMissions = vi
      .spyOn(game, 'getCompletableMissions')
      .mockReturnValue([]);
    vi.spyOn(game, 'completeMission').mockReturnValue({ success: true });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('uses unambiguous button labels for Collect Payment vs Later', () => {
    getCompletableMissions.mockReturnValue([
      { id: 'm1', title: 'Deliver Ore', grossCredits: 500 },
    ]);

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
    render(<MissionCompleteNotifier />);

    // Called once on mount
    const callsAfterMount = getCompletableMissions.mock.calls.length;
    expect(callsAfterMount).toBeGreaterThanOrEqual(1);

    emitMissionsChanged();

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
      completeMission = vi
        .spyOn(game, 'completeMission')
        .mockReturnValue({ success: true });
      getCompletableMissions.mockReturnValue([m1, m2]);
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
      render(<MissionCompleteNotifier />);
      fireEvent.click(screen.getByRole('button', { name: /collect payment/i }));
      expect(completeMission).toHaveBeenCalledWith('m1');

      // A job the queue never held, so only the re-read can put it on screen
      getCompletableMissions.mockReturnValue([
        { id: 'm3', title: 'Haul Medicine', grossCredits: 0 },
      ]);
      emitMissionsChanged();
      expect(screen.getByText('Haul Medicine')).toBeInTheDocument();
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
