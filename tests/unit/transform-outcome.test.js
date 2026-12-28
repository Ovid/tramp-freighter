import { describe, it, expect } from 'vitest';
import { transformOutcomeForDisplay } from '../../src/hooks/encounter-outcome-display';

describe('transformOutcomeForDisplay', () => {
  it('should map success, encounterType, and choiceMade', () => {
    const raw = {
      success: true,
      costs: {},
      rewards: {},
      description: 'You escaped.',
      descriptionKey: 'game.combat.evasive.success',
      descriptionParams: {},
    };

    const result = transformOutcomeForDisplay(raw, 'pirate', 'flee');

    expect(result.success).toBe(true);
    expect(result.encounterType).toBe('pirate');
    expect(result.choiceMade).toBe('flee');
    expect(result.explanation).toBe(
      'Successfully evaded the pirates using evasive maneuvers.'
    );
  });

  it('should convert costs to negative resourceChanges', () => {
    const raw = {
      success: false,
      costs: { hull: 20, fuel: 15, credits: 500 },
      rewards: {},
      description: 'Took damage.',
      descriptionKey: 'game.combat.evasive.success',
      descriptionParams: {},
    };

    const result = transformOutcomeForDisplay(raw, 'pirate', 'fight');

    expect(result.resourceChanges.hull).toBe(-20);
    expect(result.resourceChanges.fuel).toBe(-15);
    expect(result.resourceChanges.credits).toBe(-500);
  });

  // A fine bigger than the player's credits takes what they have and puts
  // the rest on the debt, so the panel must not claim the whole fine was paid.
  it('splits an unaffordable fine into credits paid and debt added', () => {
    const raw = {
      success: true,
      costs: { credits: 1000, isFine: true },
      rewards: {},
      description: 'There will be a fine.',
      descriptionKey: 'game.combat.evasive.success',
      descriptionParams: {},
    };

    const result = transformOutcomeForDisplay(raw, 'inspection', 'cooperate', {
      fineAddedToDebt: 645,
    });

    expect(result.resourceChanges.credits).toBe(-355);
    expect(result.resourceChanges.debt).toBe(645);
  });

  // With no credits at all the whole fine goes onto the debt, so there must
  // be no "Credits: +0" row beside the debt row.
  it('shows no credits row when the whole fine went onto the debt', () => {
    const raw = {
      success: true,
      costs: { credits: 1000, isFine: true },
      rewards: {},
      description: 'There will be a fine.',
      descriptionKey: 'game.combat.evasive.success',
      descriptionParams: {},
    };

    const result = transformOutcomeForDisplay(raw, 'inspection', 'cooperate', {
      creditsPaid: 0,
      fineAddedToDebt: 1000,
    });

    expect(result.resourceChanges).not.toHaveProperty('credits');
    expect(result.resourceChanges.debt).toBe(1000);
  });

  // A non-fine cost the player can't cover takes only what they have.
  it('shows the credits actually paid, not the full cost', () => {
    const raw = {
      success: true,
      costs: { credits: 75 },
      rewards: {},
      description: 'The pirates take what you have.',
      descriptionKey: 'game.combat.evasive.success',
      descriptionParams: {},
    };

    const result = transformOutcomeForDisplay(raw, 'pirate', 'counter', {
      creditsPaid: 40,
    });

    expect(result.resourceChanges.credits).toBe(-40);
  });

  it('shows the fuel and condition actually taken, not the full cost', () => {
    const raw = {
      success: true,
      costs: { fuel: 15, hull: 10, engine: 5, lifeSupport: 7 },
      rewards: {},
      description: 'Escaped.',
      descriptionKey: 'game.combat.evasive.success',
      descriptionParams: {},
    };

    const result = transformOutcomeForDisplay(raw, 'pirate', 'evasive', {
      resourcesTaken: { fuel: 8, hull: 4, engine: 5, lifeSupport: 0 },
    });

    expect(result.resourceChanges).toEqual({ fuel: -8, hull: -4, engine: -5 });
  });

  // Losing a job's cargo fails the job on the spot; without a line here it would
  // vanish from the HUD with no word to the player.
  it('lists jobs that failed because their cargo was taken', () => {
    const raw = {
      success: true,
      costs: { restrictedGoodsConfiscated: true },
      rewards: {},
      description: 'Restricted goods.',
      descriptionKey: 'game.combat.evasive.success',
      descriptionParams: {},
    };

    const result = transformOutcomeForDisplay(raw, 'inspection', 'cooperate', {
      failedJobs: [
        {
          type: 'delivery',
          missionCargo: { good: 'prohibited_tech', quantity: 5 },
          requirements: { destination: 15 },
          factionRep: { traders: -2 },
        },
      ],
    });

    expect(result.consequences.additionalEffects).toContain(
      'Job failed, its cargo gone — Cargo Run: Prohibited Tech to Ross 128 (-2 Traders reputation)'
    );
  });

  it("lists a failed Cole favor's cost to Cole's reputation and heat", () => {
    const raw = {
      success: false,
      costs: { cargoLoss: true },
      rewards: {},
      description: 'Boarded.',
      descriptionKey: 'game.combat.evasive.success',
      descriptionParams: {},
    };

    const result = transformOutcomeForDisplay(raw, 'pirate', 'return_fire', {
      failedJobs: [
        {
          type: 'delivery',
          source: 'cole',
          templateId: 'cole_courier',
          missionCargo: { good: 'sealed_package', quantity: 1 },
          requirements: { destination: 4 },
          factionRep: {},
          cole: { rep: -5, heat: 15 },
        },
      ],
    });

    expect(result.consequences.additionalEffects).toContain(
      'Job failed, its cargo gone — Sealed Package (-5 Cole reputation, +15 heat)'
    );
  });

  it('says a kidnapped Cole passenger was taken, not that cargo was lost', () => {
    const raw = {
      success: false,
      costs: { kidnappedPassengerId: 'cole_job' },
      rewards: {},
      description: 'Taken.',
      descriptionKey: 'game.combat.evasive.success',
      descriptionParams: {},
    };

    const result = transformOutcomeForDisplay(raw, 'pirate', 'accept_demand', {
      failedJobs: [
        {
          type: 'passenger',
          source: 'cole',
          templateId: 'cole_passenger',
          requirements: { destination: 4 },
          factionRep: {},
          cole: { rep: -5, heat: 15 },
          kidnapped: true,
        },
      ],
    });

    expect(result.consequences.additionalEffects).toEqual([
      expect.stringMatching(
        /^Job failed, its passenger taken — .+ \(-5 Cole reputation, \+15 heat\)$/
      ),
    ]);
  });

  it('should convert credit rewards to positive resourceChanges', () => {
    const raw = {
      success: true,
      costs: {},
      rewards: { credits: 500 },
      description: 'Rewarded.',
      descriptionKey: 'game.combat.evasive.success',
      descriptionParams: {},
    };

    const result = transformOutcomeForDisplay(raw, 'distress_call', 'respond');

    expect(result.resourceChanges.credits).toBe(500);
  });

  it('should combine credit costs and rewards', () => {
    const raw = {
      success: true,
      costs: { credits: 200 },
      rewards: { credits: 500 },
      description: 'Net gain.',
      descriptionKey: 'game.combat.evasive.success',
      descriptionParams: {},
    };

    const result = transformOutcomeForDisplay(raw, 'distress_call', 'respond');

    expect(result.resourceChanges.credits).toBe(300);
  });

  it('should extract karma into karmaChanges array', () => {
    const raw = {
      success: true,
      costs: {},
      rewards: { karma: 1 },
      description: 'Good deed.',
      descriptionKey: 'game.combat.evasive.success',
      descriptionParams: {},
    };

    const result = transformOutcomeForDisplay(raw, 'distress_call', 'respond');

    expect(result.karmaChanges).toEqual([{ amount: 1 }]);
  });

  it('should extract negative karma into karmaChanges array', () => {
    const raw = {
      success: true,
      costs: {},
      rewards: { karma: -3 },
      description: 'Bad deed.',
      descriptionKey: 'game.combat.evasive.success',
      descriptionParams: {},
    };

    const result = transformOutcomeForDisplay(raw, 'distress_call', 'loot');

    expect(result.karmaChanges).toEqual([{ amount: -3 }]);
  });

  it('should extract factionRep into reputationChanges array', () => {
    const raw = {
      success: true,
      costs: {},
      rewards: {
        factionRep: {
          civilians: 10,
          outlaws: -5,
        },
      },
      description: 'Helped.',
      descriptionKey: 'game.combat.evasive.success',
      descriptionParams: {},
    };

    const result = transformOutcomeForDisplay(raw, 'distress_call', 'respond');

    expect(result.reputationChanges).toEqual([
      { faction: 'civilians', amount: 10 },
      { faction: 'outlaws', amount: -5 },
    ]);
  });

  it('shows the karma and reputation actually applied, not what was asked', () => {
    const raw = {
      success: true,
      costs: {},
      rewards: { karma: 5, factionRep: { authorities: -10, civilians: 3 } },
      description: 'Fled.',
      descriptionKey: 'game.combat.evasive.success',
      descriptionParams: {},
    };

    const result = transformOutcomeForDisplay(raw, 'inspection', 'flee', {
      karmaApplied: 2,
      factionRepApplied: { authorities: 0, civilians: 3 },
    });

    expect(result.karmaChanges).toEqual([{ amount: 2 }]);
    // Already at the floor: a change of nothing is not reported
    expect(result.reputationChanges).toEqual([
      { faction: 'civilians', amount: 3 },
    ]);
  });

  it('should return empty arrays/objects when no karma or factionRep', () => {
    const raw = {
      success: true,
      costs: {},
      rewards: {},
      description: 'Nothing special.',
      descriptionKey: 'game.combat.evasive.success',
      descriptionParams: {},
    };

    const result = transformOutcomeForDisplay(raw, 'pirate', 'surrender');

    expect(result.karmaChanges).toEqual([]);
    expect(result.reputationChanges).toEqual([]);
  });

  it('should handle cargoLoss cost', () => {
    const raw = {
      success: false,
      costs: { cargoLoss: true },
      rewards: {},
      description: 'Lost all cargo.',
      descriptionKey: 'game.combat.evasive.success',
      descriptionParams: {},
    };

    const result = transformOutcomeForDisplay(raw, 'pirate', 'fight');

    expect(result.resourceChanges.cargo).toBe(-100);
  });

  it('should handle cargoPercent cost', () => {
    const raw = {
      success: true,
      costs: { cargoPercent: 50 },
      rewards: {},
      description: 'Lost half cargo.',
      descriptionKey: 'game.combat.evasive.success',
      descriptionParams: {},
    };

    const result = transformOutcomeForDisplay(raw, 'pirate', 'flee');

    expect(result.resourceChanges.cargo).toBe(-50);
  });

  it('should handle days cost', () => {
    const raw = {
      success: true,
      costs: { days: 2 },
      rewards: {},
      description: 'Delayed.',
      descriptionKey: 'game.combat.evasive.success',
      descriptionParams: {},
    };

    const result = transformOutcomeForDisplay(raw, 'distress_call', 'respond');

    expect(result.resourceChanges.days).toBe(2);
  });

  it('states the escalation the counter-proposal promised', () => {
    const raw = {
      success: false,
      escalate: true,
      costs: {},
      rewards: {},
      description: "The pirates don't take kindly to your offer.",
      descriptionKey: 'game.negotiation.counterFailed',
      descriptionParams: {},
    };

    const result = transformOutcomeForDisplay(
      raw,
      'negotiation',
      'counter_proposal',
      { threatLevel: 'moderate' }
    );

    expect(result.consequences.additionalEffects).toEqual([
      'Crew escalates to Strong (−10% combat odds)',
    ]);
  });

  it('does not claim a Dangerous crew grew more aggressive', () => {
    const raw = {
      success: false,
      escalate: true,
      costs: {},
      rewards: {},
      description: "The pirates don't take kindly to your offer.",
      descriptionKey: 'game.negotiation.counterFailed',
      descriptionParams: {},
    };

    const result = transformOutcomeForDisplay(
      raw,
      'negotiation',
      'counter_proposal',
      { threatLevel: 'dangerous' }
    );

    expect(result.consequences.additionalEffects).toEqual([
      'Combat, no change in odds',
    ]);
  });

  it('should show restricted goods confiscated in additionalEffects', () => {
    const raw = {
      success: true,
      costs: { credits: 250, restrictedGoodsConfiscated: true },
      rewards: { factionRep: { authorities: -5 } },
      description: 'The inspector confiscated restricted goods.',
      descriptionKey: 'game.combat.evasive.success',
      descriptionParams: {},
    };

    const result = transformOutcomeForDisplay(
      raw,
      'customs_inspection',
      'cooperate'
    );

    expect(result.consequences.additionalEffects).toBeDefined();
    expect(result.consequences.additionalEffects.length).toBeGreaterThan(0);
    expect(result.consequences.additionalEffects[0]).toMatch(/restricted/i);
    expect(result.consequences.additionalEffects[0]).toMatch(/confiscated/i);
  });

  it('should show hidden cargo confiscated in additionalEffects', () => {
    const raw = {
      success: true,
      costs: { credits: 500, hiddenCargoConfiscated: true },
      rewards: { factionRep: { authorities: -10 } },
      description: 'They found the hidden compartment.',
      descriptionKey: 'game.combat.evasive.success',
      descriptionParams: {},
    };

    const result = transformOutcomeForDisplay(
      raw,
      'customs_inspection',
      'cooperate'
    );

    expect(result.consequences.additionalEffects).toBeDefined();
    expect(result.consequences.additionalEffects.length).toBeGreaterThan(0);
    expect(result.consequences.additionalEffects[0]).toMatch(/hidden cargo/i);
    expect(result.consequences.additionalEffects[0]).toMatch(/confiscated/i);
  });

  it('should not have additionalEffects when escalate is absent', () => {
    const raw = {
      success: true,
      costs: {},
      rewards: {},
      description: 'Resolved peacefully.',
      descriptionKey: 'game.combat.evasive.success',
      descriptionParams: {},
    };

    const result = transformOutcomeForDisplay(raw, 'pirate', 'surrender');

    expect(result.consequences.additionalEffects).toBeUndefined();
  });
});

// The choice alone can't name the result scene: some buttons resolve as another
// choice, and some results differ only in their costs.
describe('transformOutcomeForDisplay outcomeKey', () => {
  const raw = (success, costs = {}) => ({
    success,
    costs,
    rewards: {},
    description: '',
    descriptionKey: 'game.combat.evasive.success',
    descriptionParams: {},
  });

  it.each([
    ['pirate', 'flee', raw(true), 'pirate_escaped'],
    ['pirate', 'evasive', raw(true), 'pirate_escaped'],
    ['pirate', 'evasive', raw(false, { hull: 20 }), 'pirate_hit'],
    ['pirate', 'return_fire', raw(true, { hull: 10 }), 'pirate_drove_off'],
    [
      'pirate',
      'return_fire',
      raw(false, { cargoLoss: true }),
      'pirate_boarded',
    ],
    ['pirate', 'dump_cargo', raw(true), 'pirate_dump_cargo'],
    ['pirate', 'distress_call', raw(true), 'pirate_patrol'],
    ['pirate', 'distress_call', raw(false, { hull: 25 }), 'pirate_hit'],
    [
      'pirate',
      'accept_demand',
      raw(true, { cargoPercent: 20 }),
      'pirate_tribute',
    ],
    ['pirate', 'surrender', raw(true, { credits: 300 }), 'pirate_tribute'],
    ['pirate', 'counter_proposal', raw(true), 'pirate_tribute'],
    ['pirate', 'counter_proposal', raw(false), null],
    [
      'pirate',
      'accept_demand',
      raw(false, { kidnappedPassengerId: 'm1' }),
      'pirate_passenger_taken',
    ],
    ['pirate', 'surrender', raw(false, { engine: 15 }), 'pirate_hit'],
    ['pirate', 'medicine_claim', raw(true), null],
    ['inspection', 'cooperate', raw(true, { isFine: false }), null],
    [
      'inspection',
      'cooperate',
      raw(true, { isFine: true }),
      'inspection_fined',
    ],
    ['inspection', 'bribe', raw(true), 'inspection_bribe'],
    ['inspection', 'bribe', raw(false, { isFine: true }), 'inspection_fined'],
    ['inspection', 'flee', raw(true), 'inspection_flee'],
    ['inspection', 'flee', raw(false, { isFine: true }), 'inspection_fined'],
    ['distress_call', 'respond', raw(true), 'distress_rescued'],
    ['distress_call', 'ignore', raw(false), 'distress_ignored'],
    ['distress_call', 'loot', raw(true), 'distress_looted'],
  ])('%s %s gives %s', (type, choice, outcome, key) => {
    expect(transformOutcomeForDisplay(outcome, type, choice).outcomeKey).toBe(
      key
    );
  });
});
