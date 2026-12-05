import { describe, it, expect, afterEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import { StationMenu } from '@features/station/StationMenu.jsx';
import { createWrapper } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';

// A missed deadline is reported only here, so this is where the player
// learns which job board the failure closed
describe('Job Failed notice and the board ban', () => {
  afterEach(() => {
    cleanup();
  });

  /** @param {number|null|undefined} bannedFrom */
  const renderNotice = (bannedFrom) => {
    const game = createRealGame();
    game.state.missions.pendingFailureNotices.push({
      id: 'late_001',
      title: 'Cargo Run: parts to Sirius',
      destination: 'Sirius',
      bannedFrom,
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
