import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import {
  act,
  render,
  screen,
  fireEvent,
  waitFor,
} from '@testing-library/react';
import App from '../../src/App';
import { GameCoordinator } from '@game/state/game-coordinator.js';
import { STAR_DATA } from '../../src/game/data/star-data';
import { WORMHOLE_DATA } from '../../src/game/data/wormhole-data';
import { GameProvider } from '../../src/context/GameContext';

// The docked screen covers the window, star map included. A jump is planned on the map, so the player can look at it without
// undocking; "looking at the map" is interface state and ends with the dock.
// A new game, naming, and a first dock: slow under the coverage run
const SLOW_TEST_MS = 30_000;

describe('Star map while docked', () => {
  let game;

  beforeEach(() => {
    localStorage.clear();
    game = new GameCoordinator(STAR_DATA, WORMHOLE_DATA);
    vi.spyOn(console, 'log').mockImplementation(() => {});
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  async function dock() {
    game.initNewGame();
    render(
      <GameProvider game={game}>
        <App />
      </GameProvider>
    );
    fireEvent.click(screen.getByText('New Game'));
    fireEvent.click(await screen.findByText('Confirm'));
    fireEvent.click(await screen.findByLabelText('Close modal'));
    fireEvent.click(await screen.findByText('Dock'));
    await screen.findByRole('button', { name: 'Undock' });
    // The first dock's story panel hides the station from assistive
    // technology, and so from role queries, until it is dismissed
    fireEvent.click(await screen.findByText('Time to get to work.'));
  }

  it(
    'shows the map without undocking, and comes back',
    async () => {
      await dock();

      fireEvent.click(screen.getByRole('button', { name: 'Star map' }));
      const back = await screen.findByRole('button', {
        name: 'Back to station',
      });
      expect(document.getElementById('station-interface')).toBeNull();
      expect(game.getPlayer().docked).toBe(true);

      fireEvent.click(back);
      await screen.findByRole('button', { name: 'Undock' });
      expect(
        screen.queryByRole('button', { name: 'Back to station' })
      ).toBeNull();
    },
    SLOW_TEST_MS
  );

  // A jump from the map undocks the ship without passing through the
  // station's Undock button
  it(
    'the next dock shows the station, not the map',
    async () => {
      await dock();
      fireEvent.click(screen.getByRole('button', { name: 'Star map' }));
      await screen.findByRole('button', { name: 'Back to station' });

      act(() => {
        game.undock();
      });
      expect(
        screen.queryByRole('button', { name: 'Back to station' })
      ).toBeNull();

      fireEvent.click(screen.getByText('Dock'));
      await screen.findByRole('button', { name: 'Undock' });
    },
    SLOW_TEST_MS
  );

  // The docked screen covers the map, so the system panel has nowhere to
  // show: the button would do nothing and leave a selection behind
  it(
    'System Info opens the map with the system panel',
    async () => {
      await dock();

      fireEvent.click(screen.getByText('System Info'));
      await screen.findByRole('button', { name: 'Back to station' });
      expect(screen.getByText('Spectral Class:')).toBeInTheDocument();
    },
    SLOW_TEST_MS
  );

  // The focused button leaves the page both ways, which would drop a
  // keyboard or screen-reader user at the top of the document
  it(
    'moves focus to the map, and back to the station name',
    async () => {
      await dock();

      fireEvent.click(screen.getByRole('button', { name: 'Star map' }));
      await waitFor(() =>
        expect(document.activeElement).toBe(
          document.getElementById('main-content')
        )
      );

      fireEvent.click(screen.getByRole('button', { name: 'Back to station' }));
      await waitFor(() =>
        expect(document.activeElement).toBe(
          document.querySelector('#station-interface h2')
        )
      );
    },
    SLOW_TEST_MS
  );
});
