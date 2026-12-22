import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import {
  render,
  screen,
  fireEvent,
  waitFor,
  within,
} from '@testing-library/react';
import App from '@/App.jsx';
import { GameProvider } from '@context/GameContext.jsx';
import { CameraControls } from '@features/navigation/CameraControls.jsx';
import { EVENT_NAMES } from '@game/event-names.js';
import { t } from '@i18n/index.js';
import { createRealGame } from '../test-utils.js';
import { createWrapper } from '../react-test-utils.jsx';

// Each case checks what a UI write left in the game, not which method the
// component called, so it holds however the component reaches the game.

const noopStarmap = {
  selectStarById: () => {},
  deselectStar: () => {},
};

describe('UI writes reach the game', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.spyOn(console, 'log').mockImplementation(() => {});
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    // jsdom has no WebGL, so the starmap's boundary reports its failure
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it('new game, naming, dock and undock change the game', async () => {
    const game = createRealGame();
    const undocked = vi.fn();
    game.subscribe(EVENT_NAMES.UNDOCKED, undocked);

    render(
      <GameProvider game={game}>
        <App />
      </GameProvider>
    );

    fireEvent.click(screen.getByText('New Game'));
    const dialog = await screen.findByRole('dialog');
    fireEvent.change(dialog.querySelector('.ship-name-input'), {
      target: { value: 'Persephone' },
    });
    fireEvent.click(within(dialog).getByText('Confirm'));
    expect(game.getShip().name).toBe('Persephone');

    fireEvent.click(await screen.findByLabelText('Close modal'));
    const system = game.getCurrentSystem().id;
    expect(game.getState().world.narrativeEvents.dockedSystems).not.toContain(
      system
    );

    fireEvent.click(await screen.findByText('Dock'));
    await screen.findByText('Trade');
    expect(game.getState().world.narrativeEvents.dockedSystems).toContain(
      system
    );

    fireEvent.click(screen.getByText(t('station.menu.undock')));
    expect(undocked).toHaveBeenCalledWith({ systemId: system });
  });

  it('the settings panel stores rotation speed and jump warnings', async () => {
    const game = createRealGame();
    const { container } = render(
      <CameraControls
        cameraState={{ boundaryVisible: true, regionsVisible: false }}
        onZoomIn={() => {}}
        onZoomOut={() => {}}
        onToggleBoundary={() => {}}
        onToggleRegions={() => {}}
      />,
      { wrapper: createWrapper(game, { starmap: noopStarmap }) }
    );

    fireEvent.click(container.querySelector('.camera-controls-toggle'));
    await waitFor(() =>
      expect(container.querySelector('.settings-panel')).toBeTruthy()
    );

    fireEvent.change(screen.getByLabelText('Star Rotation'), {
      target: { value: '6' },
    });
    expect(game.getPreference('autoRotationSpeed')).toBe(6);

    const warnings = game.getPreference('jumpWarningsEnabled');
    fireEvent.click(
      screen.getByLabelText(t('navigation.cameraControls.jumpWarnings'))
    );
    expect(game.getPreference('jumpWarningsEnabled')).toBe(!warnings);
  });
});
