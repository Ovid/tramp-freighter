import { describe, it, expect, beforeEach } from 'vitest';
import { starName } from '@game/utils/display-names.js';
import { render, screen, cleanup, act } from '@testing-library/react';
import { StationMenu } from '../../src/features/station/StationMenu.jsx';
import { LocationDisplay } from '../../src/features/hud/LocationDisplay.jsx';
import { GameProvider } from '../../src/context/GameContext.jsx';
import { STAR_DATA } from '../../src/game/data/star-data.js';
import { calculateDistanceFromSol } from '../../src/game/utils/navigation-formulas.js';
import { createRealGame } from '../test-utils.js';

// Both components look the current system up by id, so these pin the name
// and distance they show for a system other than Sol.
describe('Current system name and distance', () => {
  let game;
  const barnards = STAR_DATA.find((s) => starName(s.id) === "Barnard's Star");
  const expectedDistance = `${calculateDistanceFromSol(barnards).toFixed(1)}\u00a0LY`;

  beforeEach(() => {
    cleanup();
    game = createRealGame();
    act(() => {
      game.updateLocation(barnards.id);
    });
  });

  it('HUD shows the system name and its distance from Sol', () => {
    render(
      <GameProvider game={game}>
        <LocationDisplay />
      </GameProvider>
    );

    expect(document.getElementById('hud-system').textContent).toBe(
      "Barnard's Star"
    );
    expect(document.getElementById('hud-distance').textContent).toBe(
      expectedDistance
    );
  });

  it('HUD follows the player to a new system', () => {
    render(
      <GameProvider game={game}>
        <LocationDisplay />
      </GameProvider>
    );

    act(() => {
      game.updateLocation(0);
    });

    expect(document.getElementById('hud-system').textContent).toBe('Sol');
    expect(document.getElementById('hud-distance').textContent).toBe(
      '0.0\u00a0LY'
    );
  });

  it('station menu heads with the station name and shows its distance', () => {
    render(
      <GameProvider game={game}>
        <StationMenu onOpenPanel={() => {}} onUndock={() => {}} />
      </GameProvider>
    );

    expect(
      screen.getByRole('heading', { name: "Barnard's Star Station" })
    ).toBeInTheDocument();
    // The default normalizer turns the no-break space into a plain one
    expect(
      screen.getByText(expectedDistance, { normalizer: (text) => text })
    ).toBeInTheDocument();
  });
});
