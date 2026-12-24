import { describe, it, expect, afterEach, vi } from 'vitest';
import { render, cleanup } from '@testing-library/react';
import { GameProvider } from '../../src/context/GameContext.jsx';
import { PirateEncounterPanel } from '../../src/features/danger/PirateEncounterPanel.jsx';
import { COMBAT_CONFIG } from '../../src/game/constants/danger.js';
import { createRealGame } from '../test-utils.js';

// Fight only opens combat, so its card previews return fire, one of the choices
// there; Flee resolves as evasive maneuvers. Each card must show that choice's
// numbers. The config is changed here so text that only happens to match the
// shipped numbers fails.
const CHANGED = {
  RETURN_FIRE: {
    SUCCESS_HULL_DAMAGE: 11,
    SUCCESS_OUTLAW_REP: 6,
    FAILURE_HULL_DAMAGE: 31,
    FAILURE_CREDITS_LOSS: 501,
  },
  EVASIVE: {
    SUCCESS_FUEL_COST: 16,
    SUCCESS_ENGINE_COST: 6,
    FAILURE_HULL_DAMAGE: 21,
  },
};

describe('PirateEncounterPanel outcome text', () => {
  const original = {
    RETURN_FIRE: { ...COMBAT_CONFIG.RETURN_FIRE },
    EVASIVE: { ...COMBAT_CONFIG.EVASIVE },
  };

  afterEach(() => {
    Object.assign(COMBAT_CONFIG.RETURN_FIRE, original.RETURN_FIRE);
    Object.assign(COMBAT_CONFIG.EVASIVE, original.EVASIVE);
    cleanup();
  });

  it('shows the fight and flee consequences the combat config applies', () => {
    Object.assign(COMBAT_CONFIG.RETURN_FIRE, CHANGED.RETURN_FIRE);
    Object.assign(COMBAT_CONFIG.EVASIVE, CHANGED.EVASIVE);
    // A new game rolls random quirks, and leaky_seals would add hull damage
    const game = createRealGame();
    game.state.ship.quirks = [];
    game.state.ship.upgrades = [];

    const { container } = render(
      <GameProvider game={game}>
        <PirateEncounterPanel
          encounter={{
            id: 'pirate_test',
            type: 'pirate',
            systemId: 0,
            threatLevel: 'moderate',
          }}
          onChoice={vi.fn()}
        />
      </GameProvider>
    );
    const text = Array.from(container.querySelectorAll('.consequence')).map(
      (el) => el.textContent
    );

    expect(text).toContain(
      'Success: Minor hull damage (-11%), drive off pirates, +6 outlaw reputation'
    );
    expect(text).toContain(
      "Failure: Heavy hull damage (-31%), lose the hold's cargo and ₡501"
    );
    expect(text).toContain(
      'Success: Escape safely, -16 fuel, -6% engine condition'
    );
    // A failed flee leaves the player in combat with the same pirates
    expect(text).toContain(
      'Failure: Hull damage (-21%), and you are still engaged'
    );
  });
});
