import { describe, it, expect, afterEach } from 'vitest';
import { render, screen, cleanup, fireEvent } from '@testing-library/react';
import { StationMenu } from '@features/station/StationMenu.jsx';
import { createWrapper } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';

// A missed deadline is reported only here, so this is where the player
// learns which job board the failure closed
describe('Job Failed notice and the board ban', () => {
  afterEach(() => {
    cleanup();
  });

  /**
   * @param {number|null|undefined} bannedFrom
   * @param {number} [fee]
   */
  const renderNotice = (bannedFrom, fee) => {
    const game = createRealGame();
    game.state.missions.pendingFailureNotices.push({
      id: 'late_001',
      type: 'delivery',
      missionCargo: { good: 'registered_freight', quantity: 5 },
      requirements: { destination: 7 },
      bannedFrom,
      fee,
    });
    render(<StationMenu onOpenPanel={() => {}} onUndock={() => {}} />, {
      wrapper: createWrapper(game),
    });
  };

  it('names the station that will offer no work, and for how long', () => {
    renderNotice(1);

    expect(
      screen.getByText("Alpha Centauri won't offer you work for 30 days.")
    ).toBeInTheDocument();
    expect(screen.queryByText(/won't be working with you/)).toBeNull();
  });

  it('names the fee the missed deadline charged', () => {
    renderNotice(1, 321);

    expect(
      screen.getByText(/You paid a ₡321 contract-breaking fee\./)
    ).toBeInTheDocument();
  });

  it('mentions no fee when none was charged', () => {
    renderNotice(1, 0);

    expect(screen.queryByText(/fee/)).toBeNull();
  });

  // Cole's jobs ban no board, and older saves' notices never recorded one
  it.each([null, undefined])(
    'claims no ban when the notice names no station (%s)',
    (bannedFrom) => {
      renderNotice(bannedFrom);

      expect(screen.getByText('Job Failed')).toBeInTheDocument();
      expect(screen.queryByText(/offer you work/)).toBeNull();
    }
  );
});

describe('Job Failed notice for lost cargo', () => {
  afterEach(() => {
    cleanup();
  });

  it('says the cargo was lost instead of blaming the deadline', () => {
    const game = createRealGame();
    game.state.missions.pendingFailureNotices.push({
      id: 'lost_001',
      type: 'delivery',
      missionCargo: { good: 'registered_freight', quantity: 5 },
      requirements: { destination: 7 },
      bannedFrom: 1,
      cargoLost: true,
    });
    render(<StationMenu onOpenPanel={() => {}} onUndock={() => {}} />, {
      wrapper: createWrapper(game),
    });

    expect(screen.getByText(/its cargo was lost\./)).toBeInTheDocument();
    expect(screen.queryByText(/in time|deadline/)).toBeNull();
  });
});

describe('Job Failed notice for a kidnapped passenger', () => {
  afterEach(() => {
    cleanup();
  });

  it('says pirates took the passenger, and which board closed', () => {
    const game = createRealGame();
    game.state.missions.pendingFailureNotices.push({
      id: 'taken_001',
      type: 'passenger',
      passenger: { type: 'wealthy', name: 'Ada' },
      requirements: { destination: 7 },
      bannedFrom: 1,
      kidnapped: true,
    });
    render(<StationMenu onOpenPanel={() => {}} onUndock={() => {}} />, {
      wrapper: createWrapper(game),
    });

    expect(
      screen.getByText(/ — pirates took your passenger\.$/)
    ).toBeInTheDocument();
    expect(
      screen.getByText("Alpha Centauri won't offer you work for 30 days.")
    ).toBeInTheDocument();
    expect(screen.queryByText(/in time|cargo was lost/)).toBeNull();
  });
});

describe('Several Job Failed notices', () => {
  afterEach(() => {
    cleanup();
  });

  // A quick second Enter on the close button would dismiss the next one unread
  it('opens each with focus on its text, not the close button', () => {
    const game = createRealGame();
    for (const [id, name] of [
      ['taken_001', 'Ada'],
      ['taken_002', 'Bo'],
    ]) {
      game.state.missions.pendingFailureNotices.push({
        id,
        type: 'passenger',
        passenger: { type: 'wealthy', name },
        requirements: { destination: 7 },
        kidnapped: true,
      });
    }
    render(<StationMenu onOpenPanel={() => {}} onUndock={() => {}} />, {
      wrapper: createWrapper(game),
    });
    const text = () => screen.getByText(/pirates took your passenger/);
    expect(text()).toHaveFocus();

    fireEvent.click(screen.getByRole('button', { name: /close modal/i }));

    expect(game.state.missions.pendingFailureNotices).toHaveLength(1);
    expect(text()).toHaveFocus();
  });
});
