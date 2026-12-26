import { describe, it, expect, afterEach, vi } from 'vitest';
import { render, screen, cleanup, fireEvent } from '@testing-library/react';
import { ALPHA_CENTAURI_SYSTEM_ID } from '@game/constants/game.js';
import { CameraControls } from '@features/navigation/CameraControls.jsx';
import { StationMenu } from '@features/station/StationMenu.jsx';
import { createWrapper, noopStarmap } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';

// Leaving the station is a named action, so a stray click beside the menu must
// not throw the player back into orbit.
describe('Station screen', () => {
  afterEach(() => {
    cleanup();
  });

  const renderStation = (props = {}, game = createRealGame()) =>
    render(
      <StationMenu onOpenPanel={() => {}} onUndock={() => {}} {...props} />,
      { wrapper: createWrapper(game) }
    );

  it('undocks from a labelled button and not from a click outside', () => {
    const onUndock = vi.fn();
    renderStation({ onUndock });

    fireEvent.mouseDown(document.body);
    fireEvent.click(document.body);
    expect(onUndock).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: 'Undock' }));
    expect(onUndock).toHaveBeenCalledTimes(1);
  });

  // The docked screen is the background here, not another panel beside it
  it.each([
    [
      'a click on the station',
      () => fireEvent.mouseDown(screen.getByText('Services')),
    ],
    ['Escape', () => fireEvent.keyDown(document.body, { key: 'Escape' })],
  ])('%s closes the settings popover', (_name, dismiss) => {
    render(
      <>
        <StationMenu onOpenPanel={() => {}} onUndock={() => {}} />
        <CameraControls
          cameraState={{ boundaryVisible: false, regionsVisible: false }}
          onZoomIn={() => {}}
          onZoomOut={() => {}}
          onToggleBoundary={() => {}}
          onToggleRegions={() => {}}
          overStation
        />
      </>,
      { wrapper: createWrapper(createRealGame(), { starmap: noopStarmap }) }
    );
    fireEvent.click(screen.getByRole('button', { name: 'Toggle settings' }));
    expect(screen.getByLabelText('Regions')).toBeTruthy();

    dismiss();
    expect(screen.queryByLabelText('Regions')).toBeNull();
  });

  // Routes opens the map from the dock, so a second button beside Undock would
  // only look like another way to leave
  it('offers Undock as the only way out', () => {
    renderStation();

    expect(screen.getByRole('button', { name: 'Undock' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Star map' })).toBeNull();
  });

  it('shows every service with a thumbnail of its own', () => {
    renderStation();

    const thumbs = [
      'Job Board',
      'Trade',
      'Refuel',
      'Repairs',
      'Info Broker',
      'Upgrades',
      'Finance',
      'Cargo Manifest',
      'Ship Status',
    ].map((name) =>
      screen
        .getByRole('button', { name })
        .querySelector('img')
        ?.getAttribute('src')
    );
    expect(thumbs).toEqual(
      [
        'jobs',
        'trade',
        'refuel',
        'repair',
        'info_broker',
        'upgrades',
        'finance',
        'cargo',
        'ship_status',
      ].map((id) => `/portraits/scene/service_${id}.webp`)
    );
    expect(screen.getByRole('heading', { name: 'Services' })).toBeTruthy();
  });

  // A banner crop would cut the station to a strip
  it('shows the station art whole, not as a banner', () => {
    const { container } = renderStation();
    const art = container.querySelector('img.station-art');
    expect(art?.getAttribute('src')).toBe('/portraits/scene/station_0.webp');
    expect(container.querySelector('img.scene-banner')).toBeNull();
  });

  it("shows the current system's own station", () => {
    const game = createRealGame();
    game.state.player.currentSystem = ALPHA_CENTAURI_SYSTEM_ID;
    const { container } = renderStation({}, game);
    expect(
      container.querySelector('img.station-art')?.getAttribute('src')
    ).toBe(`/portraits/scene/station_${ALPHA_CENTAURI_SYSTEM_ID}.webp`);
  });
});
