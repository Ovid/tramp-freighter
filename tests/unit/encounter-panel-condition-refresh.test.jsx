import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, cleanup, act } from '@testing-library/react';
import { GameProvider } from '../../src/context/GameContext.jsx';
import { CombatPanel } from '../../src/features/danger/CombatPanel.jsx';
import { PirateEncounterPanel } from '../../src/features/danger/PirateEncounterPanel.jsx';
import { MechanicalFailurePanel } from '../../src/features/danger/MechanicalFailurePanel.jsx';
import { DistressCallPanel } from '../../src/features/danger/DistressCallPanel.jsx';
import { NegotiationPanel } from '../../src/features/danger/NegotiationPanel.jsx';
import { toPercent } from '../../src/game/utils/string-utils.js';
import { createRealGame } from '../test-utils.js';

/**
 * Encounter panels show the ship's current condition, so a condition change
 * while a panel is open must reach it.
 *
 * Feature: danger-system, encounter panel condition display
 */

const HULL = 37;
const ENGINE = 38;
const LIFE_SUPPORT = 39;

const noop = () => {};

const PANELS = [
  {
    name: 'CombatPanel',
    shows: [HULL, ENGINE, LIFE_SUPPORT],
    element: <CombatPanel combat={{}} onChoice={noop} onClose={noop} />,
  },
  {
    name: 'PirateEncounterPanel',
    shows: [HULL, ENGINE, LIFE_SUPPORT],
    element: (
      <PirateEncounterPanel
        encounter={{
          id: 'pirate_test',
          type: 'pirate',
          systemId: 0,
          threatLevel: 'moderate',
        }}
        onChoice={noop}
        onClose={noop}
      />
    ),
  },
  {
    name: 'MechanicalFailurePanel',
    shows: [HULL, ENGINE, LIFE_SUPPORT],
    element: (
      <MechanicalFailurePanel
        failure={{ type: 'engine_failure', severity: 'major' }}
        onChoice={noop}
        onClose={noop}
      />
    ),
  },
  {
    name: 'DistressCallPanel',
    shows: [LIFE_SUPPORT],
    element: (
      <DistressCallPanel
        distressCall={{ description: 'Help!', type: 'stranded' }}
        onChoice={noop}
        onClose={noop}
      />
    ),
  },
];

describe('Encounter panel condition refresh', () => {
  beforeEach(() => {
    vi.stubGlobal('localStorage', {
      getItem: vi.fn(() => null),
      setItem: vi.fn(),
      removeItem: vi.fn(),
      clear: vi.fn(),
    });
    vi.spyOn(console, 'log').mockImplementation(() => {});
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it.each(PANELS)(
    '$name shows a ship condition change made while it is open',
    ({ element, shows }) => {
      const game = createRealGame();
      const { container } = render(
        <GameProvider game={game}>{element}</GameProvider>
      );

      act(() => game.updateShipCondition(HULL, ENGINE, LIFE_SUPPORT));

      for (const value of shows) {
        expect(container.textContent).toContain(`${value}%`);
      }
    }
  );
});

const PIRATE = {
  id: 'pirate_test',
  type: 'pirate',
  systemId: 0,
  threatLevel: 'moderate',
};

// Karma shifts the odds, so a karma change while a panel is open must reach
// the odds it shows
const ODDS_PANELS = [
  {
    name: 'CombatPanel',
    element: <CombatPanel combat={PIRATE} onChoice={noop} onClose={noop} />,
    odds: (game) => game.getCombatOdds(PIRATE).evasive.finalChance,
  },
  {
    name: 'PirateEncounterPanel',
    element: (
      <PirateEncounterPanel encounter={PIRATE} onChoice={noop} onClose={noop} />
    ),
    odds: (game) => game.getCombatOdds(PIRATE).evasive.finalChance,
  },
  {
    name: 'NegotiationPanel',
    element: (
      <NegotiationPanel encounter={PIRATE} onChoice={noop} onClose={noop} />
    ),
    odds: (game) => game.getNegotiationOdds().counterProposal.finalChance,
  },
];

describe('Encounter panel odds refresh', () => {
  beforeEach(() => {
    vi.stubGlobal('localStorage', {
      getItem: vi.fn(() => null),
      setItem: vi.fn(),
      removeItem: vi.fn(),
      clear: vi.fn(),
    });
    vi.spyOn(console, 'log').mockImplementation(() => {});
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it.each(ODDS_PANELS)(
    '$name shows odds that follow a karma change made while it is open',
    ({ element, odds }) => {
      const game = createRealGame();
      game.setKarma(0);
      const { container } = render(
        <GameProvider game={game}>{element}</GameProvider>
      );
      const before = toPercent(odds(game));

      act(() => game.setKarma(100));

      const after = toPercent(odds(game));
      expect(after).not.toBe(before);
      expect(container.textContent).toContain(`${after}%`);
    }
  );
});
