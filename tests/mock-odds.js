import { CombatManager } from '../src/game/state/managers/combat.js';
import { NegotiationManager } from '../src/game/state/managers/negotiation.js';

/**
 * Odds getters for a mocked GameCoordinator, backed by the real managers so
 * panels under test display the same numbers the game would.
 */
export function realOddsGetters({
  engine = 100,
  quirks = [],
  upgrades = [],
  karma = 0,
  // Something in the hold, so Dump Cargo is on unless a test empties it
  cargo = [{ good: 'grain', qty: 10, buyPrice: 100 }],
} = {}) {
  const shared = {
    getShipCargo: () => cargo,
    getKarma: () => karma,
    getShipQuirks: () => quirks,
    getShipUpgrades: () => upgrades,
    getShipEngine: () => engine,
  };
  const combat = new CombatManager(shared);
  const negotiation = new NegotiationManager(shared);
  return {
    getCombatOdds: (encounter) => combat.getCombatOdds(encounter),
    getCombatHullDamage: () => combat.getCombatHullDamage(),
    validateCombatChoice: (choice) => combat.validateCombatChoice(choice),
    getNegotiationOdds: () => negotiation.getNegotiationOdds(),
  };
}
