import { describe, it, expect, afterEach, vi } from 'vitest';
import { creditText } from '../credit-text.js';
import { render, cleanup } from '@testing-library/react';
import { GameProvider } from '../../src/context/GameContext.jsx';
import { CombatPanel } from '../../src/features/danger/CombatPanel.jsx';
import { PirateEncounterPanel } from '../../src/features/danger/PirateEncounterPanel.jsx';
import { COMBAT_CONFIG } from '../../src/game/constants/danger.js';
import { SHIP_CONFIG } from '../../src/game/constants/ship.js';
import { createRealGame } from '../test-utils.js';

// Resolution passes every hull cost through the hull modifiers, so the
// outcome text must show the modified figure, not the configured base
const { EVASIVE, RETURN_FIRE, DISTRESS_CALL } = COMBAT_CONFIG;
const reinforced = (base) =>
  Math.max(
    1,
    Math.round(
      base * SHIP_CONFIG.UPGRADES.reinforced_hull.effects.combatHullDamage
    )
  );

// A new game rolls random quirks, and leaky_seals would add damage
function reinforcedShip() {
  const game = createRealGame();
  game.state.ship.upgrades = ['reinforced_hull'];
  game.state.ship.quirks = [];
  return game;
}

function outcomeText(container) {
  return Array.from(container.querySelectorAll('.outcome-text')).map((el) =>
    el.textContent.replace(/\s+/g, ' ').trim()
  );
}

describe('Combat hull damage display', () => {
  afterEach(cleanup);

  it('CombatPanel shows hull damage after the reinforced hull reduction', () => {
    const game = reinforcedShip();

    const { container } = render(
      <GameProvider game={game}>
        <CombatPanel
          combat={{ id: 'pirate_test', type: 'pirate', systemId: 0 }}
          onChoice={vi.fn()}
        />
      </GameProvider>
    );
    const text = outcomeText(container);

    expect(text).toContain(
      `Take hull damage (-${reinforced(EVASIVE.FAILURE_HULL_DAMAGE)}%)`
    );
    expect(text).toContain(
      `Drive off enemy, -${reinforced(RETURN_FIRE.SUCCESS_HULL_DAMAGE)}% hull, +${RETURN_FIRE.SUCCESS_OUTLAW_REP} outlaw reputation`
    );
    expect(text).toContain(
      `Heavy damage (-${reinforced(RETURN_FIRE.FAILURE_HULL_DAMAGE)}% hull), lose the hold's cargo and ${creditText(RETURN_FIRE.FAILURE_CREDITS_LOSS)}`
    );
    expect(text).toContain(
      `No response, take hull damage (-${reinforced(DISTRESS_CALL.FAILURE_HULL_DAMAGE)}%)`
    );
  });

  it('PirateEncounterPanel shows hull damage after the reinforced hull reduction', () => {
    const game = reinforcedShip();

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
      `Success: Minor hull damage (-${reinforced(RETURN_FIRE.SUCCESS_HULL_DAMAGE)}%), drive off pirates, +${RETURN_FIRE.SUCCESS_OUTLAW_REP} outlaw reputation`
    );
    expect(text).toContain(
      `Failure: Heavy hull damage (-${reinforced(RETURN_FIRE.FAILURE_HULL_DAMAGE)}%), lose the hold's cargo and ₡${RETURN_FIRE.FAILURE_CREDITS_LOSS.toLocaleString('en')}`
    );
    expect(text).toContain(
      `Failure: Hull damage (-${reinforced(EVASIVE.FAILURE_HULL_DAMAGE)}%), and you are still engaged`
    );
  });
});
