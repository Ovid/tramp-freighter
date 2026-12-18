import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
  render as rtlRender,
  screen,
  act,
  fireEvent,
  within,
} from '@testing-library/react';
import { EVENT_NAMES } from '../../src/game/event-names.js';
import { createWrapper } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';
import { NotificationContainer } from '../../src/components/NotificationContainer.jsx';
import { NotificationProvider } from '../../src/context/NotificationContext.jsx';
import { MissionCompleteNotifier } from '../../src/features/missions/MissionCompleteNotifier.jsx';

// A job to Sol carrying the given good: its title is "Cargo Run: <Good> to Sol"
const cargoJob = (id, good, grossCredits = 0) => ({
  id,
  type: 'delivery',
  missionCargo: { good, quantity: 5 },
  requirements: { destination: 0 },
  grossCredits,
});

let game;
const render = (ui) => {
  const GameWrapper = createWrapper(game);
  return rtlRender(ui, {
    wrapper: ({ children }) => (
      <NotificationProvider>
        <NotificationContainer />
        <GameWrapper>{children}</GameWrapper>
      </NotificationProvider>
    ),
  });
};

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

  it('offers only to collect the payment', () => {
    getCompletableMissions.mockReturnValue([
      cargoJob('m1', 'registered_freight', 500),
    ]);

    render(<MissionCompleteNotifier />);

    const dialog = within(screen.getByRole('dialog'));
    expect(
      dialog.getAllByRole('button').map((button) => button.textContent)
    ).toEqual(['Collect Payment']);
  });

  // A Cole favor pays nothing, so without this line the modal names no reward
  it("names a Cole job's rep reward", () => {
    getCompletableMissions.mockReturnValue([
      {
        id: 'cole_1',
        type: 'delivery',
        source: 'cole',
        templateId: 'cole_courier',
        missionCargo: { good: 'sealed_package', quantity: 1 },
        requirements: { destination: 0 },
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
    const m1 = cargoJob('m1', 'registered_freight');
    const m2 = cargoJob('m2', 'diplomatic_pouches');
    let completeMission;

    beforeEach(() => {
      completeMission = vi
        .spyOn(game, 'completeMission')
        .mockReturnValue({ success: true });
      getCompletableMissions.mockReturnValue([m1, m2]);
    });

    const collect = () =>
      fireEvent.click(screen.getByRole('button', { name: /collect payment/i }));

    it('shows each completable mission in turn, then nothing', () => {
      render(<MissionCompleteNotifier />);
      expect(
        screen.getByText('Cargo Run: Registered Freight to Sol')
      ).toBeInTheDocument();
      collect();
      expect(
        screen.getByText('Cargo Run: Diplomatic Pouches to Sol')
      ).toBeInTheDocument();
      collect();
      expect(
        screen.queryByText('Cargo Run: Diplomatic Pouches to Sol')
      ).not.toBeInTheDocument();
    });

    // An Enter repeating from Dock, or held on Collect, would pay a job unread
    it('opens each job with focus on its title, not Collect', () => {
      render(<MissionCompleteNotifier />);
      expect(document.activeElement).toBe(
        screen.getByText('Cargo Run: Registered Freight to Sol')
      );

      collect();

      expect(document.activeElement).toBe(
        screen.getByText('Cargo Run: Diplomatic Pouches to Sol')
      );
    });

    // The second click of a double-click lands on the next job's button
    it('pays one job for a double-click', () => {
      render(<MissionCompleteNotifier />);
      const button = () =>
        screen.getByRole('button', { name: /collect payment/i });
      fireEvent.click(button(), { detail: 1 });
      fireEvent.click(button(), { detail: 2 });

      expect(completeMission).toHaveBeenCalledTimes(1);
      expect(
        screen.getByText('Cargo Run: Diplomatic Pouches to Sol')
      ).toBeInTheDocument();
    });

    it('stays dismissed on a re-render with no missions change', () => {
      const { rerender } = render(<MissionCompleteNotifier />);
      collect();
      collect();
      rerender(<MissionCompleteNotifier />);
      expect(
        screen.queryByText('Cargo Run: Registered Freight to Sol')
      ).not.toBeInTheDocument();
    });

    it('after claiming, shows what is still completable once missions change', () => {
      render(<MissionCompleteNotifier />);
      fireEvent.click(screen.getByRole('button', { name: /collect payment/i }));
      expect(completeMission).toHaveBeenCalledWith('m1');

      // A job the queue never held, so only the re-read can put it on screen
      getCompletableMissions.mockReturnValue([
        cargoJob('m3', 'scientific_samples'),
      ]);
      emitMissionsChanged();
      expect(
        screen.getByText('Cargo Run: Scientific Samples to Sol')
      ).toBeInTheDocument();
    });

    it.each([
      ['Escape', () => fireEvent.keyDown(document, { key: 'Escape' })],
      [
        'a click outside',
        () => fireEvent.click(document.querySelector('[data-modal-overlay]')),
      ],
    ])('%s collects the payment too', (_, close) => {
      render(<MissionCompleteNotifier />);
      close();
      expect(completeMission).toHaveBeenCalledWith('m1');
    });

    // State can change between listing and clicking; the player must see why,
    // and a job that can't be claimed must not trap them at the station
    it('shows the reason and moves on when the claim fails', () => {
      completeMission.mockReturnValue({
        success: false,
        reason: 'Job cargo is no longer in your hold.',
      });
      render(<MissionCompleteNotifier />);
      collect();
      expect(
        screen.getByText(/Job cargo is no longer in your hold\./)
      ).toBeInTheDocument();
      expect(
        screen.getByText('Cargo Run: Diplomatic Pouches to Sol')
      ).toBeInTheDocument();
      collect();
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
  });
});
