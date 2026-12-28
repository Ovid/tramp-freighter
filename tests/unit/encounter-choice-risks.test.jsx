import { act, render, screen } from '@testing-library/react';
import fc from 'fast-check';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { CombatPanel } from '@features/danger/CombatPanel.jsx';
import { DistressCallPanel } from '@features/danger/DistressCallPanel.jsx';
import { InspectionPanel } from '@features/danger/InspectionPanel.jsx';
import { NegotiationPanel } from '@features/danger/NegotiationPanel.jsx';
import { PirateEncounterPanel } from '@features/danger/PirateEncounterPanel.jsx';
import { PIRATE_PHASE_CHOICES } from '@game/constants/danger.js';
import { SHIP_CONFIG } from '@game/constants/ship.js';

import { createWrapper } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';

const ENCOUNTERS = {
  pirate: { id: 'p', type: 'pirate', systemId: 0, threatLevel: 'moderate' },
  inspection: { id: 'i', type: 'inspection', systemId: 0, severity: 'routine' },
};
const GRAIN = [
  { good: 'grain', qty: 10, buyPrice: 1, buySystem: 0, buyDate: 0 },
];

function gameIn({
  type = 'pirate',
  phase = 'initial',
  hull = 100,
  engine = 100,
  lifeSupport = 100,
  cargo = GRAIN,
  quirks = [],
  upgrades = [],
  seed = 'risks',
}) {
  const game = createRealGame({ seed });
  Object.assign(game.state.ship, { cargo, quirks, upgrades });
  game.updateShipCondition(hull, engine, lifeSupport);
  game.undock();
  game.startEncounter({ type, encounter: ENCOUNTERS[type] });
  if (phase !== 'initial') game.dangerManager.setEncounterPhase(phase);
  return game;
}
const risks = (setup) => gameIn(setup).getChoiceRisks();

beforeEach(() => {
  localStorage.clear();
  vi.spyOn(console, 'log').mockImplementation(() => {});
});

afterEach(() => {
  vi.restoreAllMocks();
  localStorage.clear();
});

describe('getChoiceRisks', () => {
  it('names the fight choices whose failure would destroy the ship', () => {
    expect(risks({ phase: 'combat', hull: 25 })).toEqual({
      return_fire: 'destroys',
      distress_call: 'destroys',
    });
  });

  it('counts what a success costs too', () => {
    expect(risks({ phase: 'combat', engine: 5 })).toEqual({
      evasive: 'destroys',
    });
  });

  it('uses the damage this ship would take', () => {
    expect(
      risks({ phase: 'combat', hull: 25, upgrades: ['reinforced_hull'] })
    ).toEqual({});
  });

  it('covers running from customs', () => {
    expect(risks({ type: 'inspection', hull: 5 })).toEqual({
      flee: 'destroys',
    });
    expect(risks({ type: 'inspection', hull: 6 })).toEqual({});
  });

  it('warns of a fight that Return Fire could lose, even with cargo to dump', () => {
    for (const cargo of [[], GRAIN]) {
      expect(risks({ hull: 30, cargo })).toMatchObject({
        fight: 'leads_to_loss',
      });
      expect(risks({ hull: 31, cargo })).not.toHaveProperty('fight');
    }
  });

  it('does not imply that a won fight is safe when it is not', () => {
    expect(risks({ hull: 10 })).toMatchObject({ fight: 'destroys' });
    expect(risks({ hull: 11 })).toMatchObject({ fight: 'leads_to_loss' });
  });

  it('warns when a failed flee would leave no sure way out', () => {
    expect(risks({ hull: 40, cargo: [] })).toEqual({ flee: 'leads_to_loss' });
    expect(risks({ hull: 40 })).toEqual({});
  });

  it('has nothing to say while negotiating, or with no encounter', () => {
    expect(risks({ phase: 'negotiation', hull: 1 })).toEqual({});
    expect(createRealGame().getChoiceRisks()).toEqual({});
  });

  /**
   * Validates: docs/superpowers/specs/2026-12-28-ship-loss-design.md#in-an-encounter
   */
  it('marks every choice that can lose the ship', () => {
    let lost = 0;
    const percent = fc.integer({ min: 1, max: 40 });
    fc.assert(
      fc.property(
        fc.record({
          hull: percent,
          engine: percent,
          lifeSupport: percent,
          quirks: fc.subarray(Object.keys(SHIP_CONFIG.QUIRKS)),
          upgrades: fc.subarray(Object.keys(SHIP_CONFIG.UPGRADES)),
          seed: fc.string(),
        }),
        fc.constantFrom(
          ...Object.entries(PIRATE_PHASE_CHOICES).flatMap(([phase, choices]) =>
            choices.map((choice) => ({ type: 'pirate', phase, choice }))
          ),
          ...['cooperate', 'bribe', 'flee'].map((choice) => ({
            type: 'inspection',
            choice,
          }))
        ),
        (ship, { choice, ...where }) => {
          const game = gameIn({ ...ship, ...where });
          const risk = game.getChoiceRisks()[choice];
          const result = game.chooseEncounterOption(choice);
          if (result.kind !== 'lost') return;
          lost++;
          expect(risk).toBe('destroys');
        }
      ),
      { numRuns: 300 }
    );
    expect(lost).toBeGreaterThan(5);
  });
});

describe('the encounter panels', () => {
  const show = (game, ui) => render(ui, { wrapper: createWrapper(game) });
  const cardOf = (name) =>
    screen
      .getAllByRole('button')
      .find((button) => button.textContent.startsWith(name));
  const DESTROYS = 'Could destroy your ship';
  const LEADS = 'If this fails, you may not survive the fight';

  it('mark the deadly fight choices, and follow the hull', () => {
    const game = gameIn({ phase: 'combat', hull: 25 });
    show(game, <CombatPanel combat={ENCOUNTERS.pirate} onChoice={() => {}} />);
    expect(cardOf('Return Fire')).toHaveTextContent(DESTROYS);
    expect(cardOf('Evasive')).not.toHaveTextContent(DESTROYS);
    expect(cardOf('Dump Cargo')).not.toHaveTextContent(DESTROYS);

    act(() => game.updateShipCondition(20, 100, 100));
    expect(cardOf('Evasive')).toHaveTextContent(DESTROYS);
  });

  it('mark Fight and Flee on the first pirate screen', () => {
    const game = gameIn({ hull: 40, cargo: [] });
    show(
      game,
      <PirateEncounterPanel encounter={ENCOUNTERS.pirate} onChoice={() => {}} />
    );
    expect(cardOf('Flee')).toHaveTextContent(LEADS);
    expect(cardOf('Fight')).not.toHaveTextContent(LEADS);

    act(() => game.updateShipCondition(20, 100, 100));
    expect(cardOf('Flee')).toHaveTextContent(DESTROYS);
    expect(cardOf('Fight')).toHaveTextContent(LEADS);
  });

  it('mark running from customs', () => {
    const game = gameIn({ type: 'inspection', hull: 5 });
    show(
      game,
      <InspectionPanel inspection={ENCOUNTERS.inspection} onChoice={() => {}} />
    );
    expect(cardOf('Flee')).toHaveTextContent(DESTROYS);
    expect(cardOf('Cooperate')).not.toHaveTextContent(DESTROYS);
  });

  it('offer no way to leave pirates that hides the risk', () => {
    for (const ui of [
      <PirateEncounterPanel
        key="p"
        encounter={ENCOUNTERS.pirate}
        onChoice={() => {}}
      />,
      <CombatPanel key="c" combat={ENCOUNTERS.pirate} onChoice={() => {}} />,
      <NegotiationPanel
        key="n"
        encounter={ENCOUNTERS.pirate}
        onChoice={() => {}}
      />,
    ]) {
      const { unmount } = show(gameIn({}), ui);
      expect(screen.queryByText('×')).toBeNull();
      unmount();
    }
    show(
      createRealGame(),
      <DistressCallPanel
        distressCall={{ type: 'stranded' }}
        onChoice={() => {}}
      />
    );
    expect(screen.getByText('×')).toBeInTheDocument();
  });
});

describe('flee', () => {
  it.each(['combat', 'negotiation'])('is refused in %s', (phase) => {
    const game = gameIn({ phase });
    expect(game.chooseEncounterOption('flee')).toMatchObject({ refused: true });
    expect(game.getOpenEncounter().phase).toBe(phase);
  });
});
