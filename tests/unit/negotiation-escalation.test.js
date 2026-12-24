import { describe, it, expect, beforeEach } from 'vitest';
import { COMBAT_CONFIG } from '../../src/game/constants/danger.js';
import { createRealGame } from '../test-utils.js';

describe('Negotiation Escalation (#68/73)', () => {
  let gsm;

  beforeEach(() => {
    gsm = createRealGame();
  });

  it('should return escalate: true when counter-proposal fails', () => {
    const encounter = { demandPercent: 20, threatLevel: 0.5 };
    // Above the base chance, so negotiation fails
    const result = gsm.negotiationManager.resolveCounterProposal(
      encounter,
      gsm.state,
      0.99
    );
    expect(result.success).toBe(false);
    expect(result.escalate).toBe(true);
  });

  it('should NOT return escalate when counter-proposal succeeds', () => {
    const state = gsm.state;
    state.ship.cargo = [{ good: 'grain', qty: 10, buyPrice: 10 }];
    const encounter = { demandPercent: 20, threatLevel: 0.5 };
    // Below the base chance, so negotiation succeeds
    const result = gsm.negotiationManager.resolveCounterProposal(
      encounter,
      gsm.state,
      0.01
    );
    expect(result.success).toBe(true);
    expect(result.escalate).toBeUndefined();
  });

  it('an escalated crew lowers the combat chance', () => {
    const state = gsm.state;
    state.ship.quirks = [];
    state.ship.upgrades = [];
    state.player.karma = 0;

    const baseEncounter = { demandPercent: 20, threatLevel: 'moderate' };
    const escalatedEncounter = {
      demandPercent: 20,
      threatLevel: 'strong',
    };

    // Between the escalated chance and the base chance
    const rngNearBoundary = COMBAT_CONFIG.EVASIVE.BASE_CHANCE - 0.05;

    const baseResult = gsm.combatManager.resolveEvasiveManeuvers(
      baseEncounter,
      gsm.state,
      rngNearBoundary
    );
    const escalatedResult = gsm.combatManager.resolveEvasiveManeuvers(
      escalatedEncounter,
      gsm.state,
      rngNearBoundary
    );

    expect(baseResult.success).toBe(true);
    expect(escalatedResult.success).toBe(false);
  });
});
