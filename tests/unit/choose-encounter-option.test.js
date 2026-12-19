import { describe, it, expect, vi } from 'vitest';
import { createTestGame } from '../test-utils.js';

/**
 * Feature: open encounter, chooseEncounterOption (design §2)
 */
const PIRATE = {
  type: 'pirate',
  encounter: {
    id: 'p1',
    type: 'pirate',
    systemId: 0,
    threatLevel: 'moderate',
  },
};

const INSPECTION = {
  type: 'inspection',
  encounter: { id: 'i1', type: 'inspection', systemId: 0, severity: 'routine' },
};
const FAILURE = {
  type: 'mechanical_failure',
  encounter: {
    id: 'f1',
    type: 'engine_failure',
    systemId: 0,
    severity: 10,
    luckyNegated: false,
  },
};
const DISTRESS = {
  type: 'distress_call',
  encounter: {
    id: 'd1',
    type: 'civilian_distress',
    description: '',
    options: ['respond', 'ignore', 'loot'],
  },
};
const FAIL = {
  success: false,
  description: 'caught',
  costs: { hull: 10 },
  rewards: {},
};
const WIN = { success: true, description: 'won', costs: {}, rewards: {} };

function gameWith(data = PIRATE) {
  const game = createTestGame();
  game.startEncounter(data);
  return game;
}

describe('chooseEncounterOption', () => {
  it('is refused when no encounter is open', () => {
    const result = createTestGame().chooseEncounterOption('fight');
    expect(result).toEqual({
      refused: true,
      reason: expect.any(String),
      reasonKey: 'game.danger.noEncounter',
      reasonParams: {},
    });
    expect(result.reason).toMatch(/no encounter/i);
  });

  it('fight in the initial phase enters combat and costs nothing', () => {
    const game = gameWith();
    const hull = game.getShip().hull;
    expect(game.chooseEncounterOption('fight')).toEqual({ kind: 'phase' });
    expect(game.getOpenEncounter().phase).toBe('combat');
    expect(game.getShip().hull).toBe(hull);
  });

  it('negotiate in the initial phase enters negotiation', () => {
    const game = gameWith();
    expect(game.chooseEncounterOption('negotiate')).toEqual({ kind: 'phase' });
    expect(game.getOpenEncounter().phase).toBe('negotiation');
  });

  it('negotiate is refused once a counter-proposal has escalated it', () => {
    const game = gameWith();
    game.dangerManager.escalateOpenEncounter();
    expect(game.chooseEncounterOption('negotiate')).toMatchObject({
      refused: true,
    });
    expect(game.getOpenEncounter().phase).toBe('initial');
  });

  it.each([
    ['counter_proposal', 'initial'],
    ['fight', 'combat'],
    ['return_fire', 'negotiation'],
  ])('refuses %s in the %s phase and changes nothing', (choice, phase) => {
    const game = gameWith();
    if (phase !== 'initial') game.dangerManager.setEncounterPhase(phase);
    // Every write replaces the object, so the same one means none happened
    const before = game.getOpenEncounter();
    const resolve = vi.spyOn(game.combatManager, 'resolveCombatChoice');
    const negotiate = vi.spyOn(game.negotiationManager, 'resolveNegotiation');

    expect(game.chooseEncounterOption(choice)).toMatchObject({
      refused: true,
    });
    expect(game.getOpenEncounter()).toBe(before);
    expect(resolve).not.toHaveBeenCalled();
    expect(negotiate).not.toHaveBeenCalled();
  });

  it('a failed flee costs hull and leaves the player in combat', () => {
    const game = gameWith();
    const hull = game.getShip().hull;
    const resolve = vi
      .spyOn(game.combatManager, 'resolveCombatChoice')
      .mockReturnValue(FAIL);

    const result = game.chooseEncounterOption('flee');

    expect(result).toMatchObject({ kind: 'continued', outcome: FAIL });
    expect(resolve).toHaveBeenCalledWith(
      PIRATE.encounter,
      'evasive',
      'initial'
    );
    expect(game.getShip().hull).toBe(hull - 10);
    expect(game.getOpenEncounter().phase).toBe('combat');
  });

  it('a successful flee resolves and closes the encounter', () => {
    const game = gameWith();
    vi.spyOn(game.combatManager, 'resolveCombatChoice').mockReturnValue(WIN);

    expect(game.chooseEncounterOption('flee')).toMatchObject({
      kind: 'resolved',
      outcome: WIN,
      encounter: PIRATE,
    });
    expect(game.getOpenEncounter()).toBeNull();
  });

  it('a failed counter-proposal escalates the pirate and applies nothing', () => {
    const game = gameWith();
    game.chooseEncounterOption('negotiate');
    const escalation = { escalate: true, success: false, description: 'x' };
    vi.spyOn(game.negotiationManager, 'resolveNegotiation').mockReturnValue(
      escalation
    );
    const apply = vi.spyOn(game.outcomeManager, 'apply');

    const result = game.chooseEncounterOption('counter_proposal');

    expect(result).toMatchObject({ kind: 'escalated', outcome: escalation });
    // The outcome screen shows the pirate the player negotiated with
    expect(result.encounter.encounter.threatLevel).toBe('moderate');
    expect(game.getOpenEncounter()).toMatchObject({
      phase: 'initial',
      escalated: true,
      encounter: { encounter: { threatLevel: 'strong' } },
    });
    expect(apply).not.toHaveBeenCalled();
  });

  it.each(['combat', 'negotiation'])(
    'flee from %s is evasive manoeuvres and resolves',
    (phase) => {
      const game = gameWith();
      game.dangerManager.setEncounterPhase(phase);
      const resolve = vi
        .spyOn(game.combatManager, 'resolveCombatChoice')
        .mockReturnValue(FAIL);

      expect(game.chooseEncounterOption('flee')).toMatchObject({
        kind: 'resolved',
      });
      expect(resolve).toHaveBeenCalledWith(PIRATE.encounter, 'evasive', phase);
      expect(game.getOpenEncounter()).toBeNull();
    }
  );

  it('a combat choice resolves through the combat resolver', () => {
    const game = gameWith();
    game.dangerManager.setEncounterPhase('combat');
    const resolve = vi
      .spyOn(game.combatManager, 'resolveCombatChoice')
      .mockReturnValue(WIN);

    expect(game.chooseEncounterOption('return_fire')).toMatchObject({
      kind: 'resolved',
    });
    expect(resolve).toHaveBeenCalledWith(
      PIRATE.encounter,
      'return_fire',
      'combat'
    );
    expect(game.getOpenEncounter()).toBeNull();
  });

  it('a refused combat choice leaves the encounter open in combat', () => {
    const game = gameWith();
    game.dangerManager.setEncounterPhase('combat');
    vi.spyOn(game.combatManager, 'resolveCombatChoice').mockReturnValue({
      refused: true,
      reason: 'no',
    });

    expect(game.chooseEncounterOption('return_fire')).toEqual({
      refused: true,
      reason: 'no',
    });
    expect(game.getOpenEncounter().phase).toBe('combat');
  });

  it('surrender accepts the demand and resolves', () => {
    const game = gameWith();
    const negotiate = vi
      .spyOn(game.negotiationManager, 'resolveNegotiation')
      .mockReturnValue(WIN);

    expect(game.chooseEncounterOption('surrender')).toMatchObject({
      kind: 'resolved',
    });
    expect(negotiate).toHaveBeenCalledWith(PIRATE.encounter, 'accept_demand');
    expect(game.getOpenEncounter()).toBeNull();
  });

  it('an inspection choice resolves through the inspection resolver', () => {
    const game = gameWith(INSPECTION);
    const resolve = vi
      .spyOn(game.inspectionManager, 'resolveInspection')
      .mockReturnValue(WIN);

    expect(game.chooseEncounterOption('cooperate')).toMatchObject({
      kind: 'resolved',
      encounter: { type: 'inspection' },
    });
    expect(resolve).toHaveBeenCalledWith('cooperate');
    expect(game.getOpenEncounter()).toBeNull();
  });

  it('a mechanical failure resolves with its failure type', () => {
    const game = gameWith(FAILURE);
    const resolve = vi
      .spyOn(game.mechanicalFailureManager, 'resolveMechanicalFailure')
      .mockReturnValue(WIN);

    expect(game.chooseEncounterOption('acknowledge')).toMatchObject({
      kind: 'resolved',
    });
    expect(resolve).toHaveBeenCalledWith('engine_failure', 'acknowledge');
    expect(game.getOpenEncounter()).toBeNull();
  });

  it('a distress call resolves with the call', () => {
    const game = gameWith(DISTRESS);
    const resolve = vi
      .spyOn(game.distressManager, 'resolveDistressCallEncounter')
      .mockReturnValue(WIN);

    expect(game.chooseEncounterOption('ignore')).toMatchObject({
      kind: 'resolved',
    });
    expect(resolve).toHaveBeenCalledWith(DISTRESS.encounter, 'ignore');
    expect(game.getOpenEncounter()).toBeNull();
  });

  // Another type's choice once threw, and the throw closed the encounter
  // at no cost
  it.each([
    ['an inspection', INSPECTION, 'loot'],
    ['an engine failure', FAILURE, 'acknowledge'],
    ['a distress call', DISTRESS, 'bribe'],
  ])(
    "%s refuses another type's choice and stays open",
    (_name, data, choice) => {
      const game = gameWith(data);

      expect(game.chooseEncounterOption(choice)).toMatchObject({
        refused: true,
      });
      expect(game.getOpenEncounter()).not.toBeNull();
    }
  );

  it('a resolver that throws closes the encounter and rethrows', () => {
    const game = gameWith(INSPECTION);
    vi.spyOn(game.inspectionManager, 'resolveInspection').mockImplementation(
      () => {
        throw new Error('boom');
      }
    );

    expect(() => game.chooseEncounterOption('cooperate')).toThrow('boom');
    expect(game.getOpenEncounter()).toBeNull();
  });

  it('an outcome that fails to apply closes the encounter and rethrows', () => {
    const game = gameWith(INSPECTION);
    vi.spyOn(game.inspectionManager, 'resolveInspection').mockReturnValue(WIN);
    vi.spyOn(game.outcomeManager, 'apply').mockImplementation(() => {
      throw new Error('apply failed');
    });

    expect(() => game.chooseEncounterOption('cooperate')).toThrow(
      'apply failed'
    );
    expect(game.getOpenEncounter()).toBeNull();
  });
});
