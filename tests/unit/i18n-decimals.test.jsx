import { act, cleanup, render, screen } from '@testing-library/react';
import { starName } from '@game/utils/display-names.js';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { GameProvider } from '@context/GameContext.jsx';
import { StarmapProvider } from '@context/StarmapContext.jsx';
import { STAR_DATA } from '@game/data/star-data.js';
import { calculateDistanceFromSol } from '@game/utils/navigation-formulas.js';
import { LOCALES, setLocale, t } from '@i18n/index.js';

import { LocationDisplay } from '@features/hud/LocationDisplay.jsx';
import { SystemPanel } from '@features/navigation/SystemPanel.jsx';
import { ShipStatusPanel } from '@features/ship-status/ShipStatusPanel.jsx';
import { StationMenu } from '@features/station/StationMenu.jsx';

import { createWrapper, noopStarmap } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';

// French writes a decimal comma and puts a space before % and the unit
const barnards = STAR_DATA.find((s) => starName(s.id) === "Barnard's Star");
const frenchDistance = new Intl.NumberFormat('fr', {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
}).format(calculateDistanceFromSol(barnards));

describe('star rotation speed read aloud', () => {
  it.each([
    ['es', '0,5 grados por segundo'],
    ['fr', '0,5 degré par seconde'],
  ])('has a decimal comma in %s', (lang, expected) => {
    setLocale(lang);
    expect(t('navigation.rotationSpeed.valueText', { value: 0.5 })).toBe(
      expected
    );
  });
});

describe('decimals in French', () => {
  let game;

  beforeEach(() => {
    game = createRealGame();
    act(() => game.updateLocation(barnards.id));
    setLocale('fr');
  });

  afterEach(cleanup);

  it('has a decimal comma to check', () => {
    expect(frenchDistance).toMatch(/^\d+,\d$/);
  });

  it('HUD distance', () => {
    render(
      <GameProvider game={game}>
        <LocationDisplay />
      </GameProvider>
    );
    expect(document.getElementById('hud-distance').textContent).toBe(
      `${frenchDistance}\u00a0al`
    );
  });

  it('station distance', () => {
    render(<StationMenu onOpenPanel={() => {}} onUndock={() => {}} />, {
      wrapper: createWrapper(game),
    });
    // getByText turns the no-break space into a plain one
    expect(screen.getByText(`${frenchDistance} al`)).toBeInTheDocument();
  });

  it('ship condition percent', () => {
    render(<ShipStatusPanel onClose={() => {}} />, {
      wrapper: createWrapper(game),
    });
    expect(screen.getAllByText('100 %').length).toBeGreaterThan(0);
  });
});

// The panel marks the unit with <abbr>, so it can't use the HUD's message
describe('system panel distances', () => {
  afterEach(cleanup);

  it.each(Object.keys(LOCALES))('are written as in the HUD in %s', (lang) => {
    const game = createRealGame();
    const distance = calculateDistanceFromSol(barnards);
    setLocale(lang);
    // Seen from Sol, the jump distance is the distance from Sol
    const { container } = render(
      <GameProvider game={game}>
        <StarmapProvider value={noopStarmap}>
          <SystemPanel
            viewingSystemId={barnards.id}
            onClose={() => {}}
            onJumpStart={() => {}}
            onJumpComplete={() => {}}
          />
        </StarmapProvider>
      </GameProvider>
    );
    const shown = [...container.querySelectorAll('abbr')].map(
      (unit) => unit.parentElement.textContent
    );
    const expected = t('nav.distanceLy', { distance });
    expect(shown).toEqual([expected, expected]);
  });
});
