import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { GameProvider } from '@context/GameContext.jsx';
import { CombatPanel } from '@features/danger/CombatPanel.jsx';
import { InspectionPanel } from '@features/danger/InspectionPanel.jsx';
import { MechanicalFailurePanel } from '@features/danger/MechanicalFailurePanel.jsx';
import { PirateEncounterPanel } from '@features/danger/PirateEncounterPanel.jsx';

import { createRealGame } from '../test-utils.js';

/** A ship with less left than any combat choice costs */
function poorGame() {
  const game = createRealGame();
  // A new game rolls random quirks, which change the damage
  game.state.ship.quirks = [];
  game.state.ship.upgrades = [];
  game.updateFuel(8);
  game.updateShipCondition(4, 3, 100);
  game.updateCredits(1200);
  game.updateCargo([{ good: 'grain', qty: 10, buyPrice: 10 }]);
  return game;
}

describe('encounter previews when the ship has less than a cost', () => {
  afterEach(cleanup);

  it('CombatPanel shows what each choice would take', () => {
    const game = poorGame();
    const { container } = render(
      <GameProvider game={game}>
        <CombatPanel
          combat={{ id: 'pirate_test', type: 'pirate', systemId: 0 }}
          onChoice={vi.fn()}
        />
      </GameProvider>
    );
    const lines = Array.from(
      container.querySelectorAll('[class*="outcome"] > span:last-child')
    ).map((el) => el.textContent);

    expect(lines).toEqual([
      'Escape combat, -8 fuel, -3% engine condition',
      'Take hull damage (-4%)',
      'Drive off enemy, -4% hull, +5 outlaw reputation',
      "Heavy damage (-4% hull), lose the hold's cargo and ₡1,200",
      'Escape combat, lose 50% of cargo, no hull damage',
      'Rescue arrives, escape combat, +5 authority reputation',
      'No response, take hull damage (-4%)',
    ]);
    expect(screen.getByText('50% of cargo, 8 fuel')).toBeInTheDocument();
  });

  it('PirateEncounterPanel shows what fighting and fleeing would take', () => {
    const game = poorGame();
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

    expect(text).toEqual(
      expect.arrayContaining([
        'Success: Minor hull damage (-4%), drive off pirates, +5 outlaw reputation',
        "Failure: Heavy hull damage (-4%), lose the hold's cargo and ₡1,200",
        'Success: Escape safely, -8 fuel, -3% engine condition',
        'Failure: Hull damage (-4%), and you are still engaged',
      ])
    );
  });

  it.each([
    [
      'engine_failure',
      [
        'Engine restarted, -2% engine condition',
        'Adrift before the engine runs, +2 days delay, -2% engine condition',
        'Engine operational, +1 day delay, -2% engine condition',
        'Adrift before the engine runs, +3 days delay, -2% engine condition',
      ],
    ],
    ['hull_breach', ["-3% hull integrity, the hold's cargo lost to space"]],
  ])('MechanicalFailurePanel shows what a %s would take', (type, expected) => {
    const game = poorGame();
    const { container } = render(
      <GameProvider game={game}>
        <MechanicalFailurePanel
          failure={{
            id: 'f1',
            type,
            systemId: 0,
            severity: 3,
            luckyNegated: false,
          }}
          onChoice={vi.fn()}
        />
      </GameProvider>
    );
    const lines = Array.from(
      container.querySelectorAll('[class*="outcome"] > span:last-child')
    ).map((el) => el.textContent);

    expect(lines).toEqual(expect.arrayContaining(expected));
    if (type === 'engine_failure') {
      // The restart's and the jury-rig's wear
      expect(screen.getAllByText('-2%')).toHaveLength(2);
    }
  });

  it("InspectionPanel shows what a flee's burn would take", () => {
    const game = poorGame();
    game.updateFuel(2);
    game.updateShipCondition(1, 3, 100);
    render(
      <GameProvider game={game}>
        <InspectionPanel
          inspection={{
            id: 'i1',
            type: 'inspection',
            systemId: 0,
            severity: 'routine',
          }}
          onChoice={vi.fn()}
        />
      </GameProvider>
    );

    expect(screen.getByText('-2 fuel, -1% hull')).toBeInTheDocument();
  });
});
