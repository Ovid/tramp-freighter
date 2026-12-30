/**
 * @fileoverview Owns what all encounters share: danger zones, karma, faction
 * standing, encounter odds, and the open encounter. Each kind of encounter is
 * resolved by its own manager.
 */

import {
  DANGER_CONFIG,
  FACTION_CONFIG,
  KARMA_CONFIG,
  PIRATE_PHASE_CHOICES,
} from '@game/constants/danger.js';
import { EVENT_NAMES } from '@game/event-names.js';
import {
  boardedCosts,
  customsBurnCosts,
  evasiveEscapeCosts,
} from '@game/utils/encounter-costs.js';
import { calculateDistanceFromSol } from '@game/utils/navigation-formulas.js';
import {
  escalateEncounter,
  PIRATE_CHOICE_ALIASES,
  pirateCargoValue,
} from '@game/utils/pirate-rules.js';
import { refusal } from '@game/utils/refusal.js';
import {
  isCoreSystem,
  isIllegalMissionCargo,
  isRestrictedStack,
  restrictedGoods,
} from '@game/utils/restricted-goods.js';
import { getShipEffect } from '@game/utils/ship-effects.js';
import { assertFaction, standingChange } from '@game/utils/standing.js';
import { systemLostTo } from '@game/utils/taken-costs.js';

import { BaseManager } from './base-manager.js';

/**
 * @typedef {Object} DangerCapabilities
 *
 * @property {function(): number} getKarma
 * @property {function(number): void} setKarma
 *   Writes the value as given, unclamped
 * @property {() => {factions: import('@game/state/game-state').Factions, dangerFlags: import('@game/state/game-state').DangerFlags}} getOwnState
 * @property {() => import('@game/state/game-state').OpenEncounter|null} getOpenEncounter
 * @property {(value: import('@game/state/game-state').OpenEncounter|null) => void} setOpenEncounter
 * @property {import('@game/state/managers/combat.js').CombatManager['resolveCombatChoice']} resolveCombatChoice
 * @property {import('@game/state/managers/combat.js').CombatManager['validateCombatChoice']} validateCombatChoice
 * @property {import('@game/state/managers/combat.js').CombatManager['getCombatHullDamage']} getCombatHullDamage
 * @property {import('@game/state/managers/negotiation.js').NegotiationManager['resolveNegotiation']} resolveNegotiation
 * @property {import('@game/state/managers/inspection.js').InspectionManager['resolveInspection']} resolveInspection
 * @property {import('@game/state/managers/distress.js').DistressManager['resolveDistressCallEncounter']} resolveDistressCall
 * @property {import('@game/state/managers/mechanical-failure.js').MechanicalFailureManager['resolveMechanicalFailure']} resolveMechanicalFailure
 * @property {import('@game/state/managers/outcome.js').OutcomeManager['apply']} applyEncounterOutcome
 * @property {<T>(work: () => T) => T} undoIfThrows
 * @property {import('@game/state/managers/ship.js').ShipManager['getShipCondition']} getShipCondition
 * @property {import('@game/state/managers/ship-loss.js').ShipLossManager['beginStep']} beginLossStep
 * @property {import('@game/state/managers/ship-loss.js').ShipLossManager['loseShip']} loseShip
 *
 * @property {function(): number} getCurrentSystem
 * @property {() => import('@game/state/game-state').CargoStack[]} getShipCargo
 * @property {(key: keyof import('@game/state/game-state').Stats, delta: number) => void} updateStats
 *
 * @property {(cargo: import('@game/state/game-state').CargoStack[]) => void} updateCargo
 * @property {function(): void} checkAchievements
 * @property {function(): void} markDirty
 * @property {import('@game/state/managers/event-system.js').EmitFn} emit
 * @property {import('@game/state/game-state').StarSystem[]} starData
 */

/**
 * Events that change what getChoiceRisks reads. A new read there needs its
 * event here, or a shown warning goes stale.
 */
export const ENCOUNTER_RISK_EVENTS = Object.freeze([
  EVENT_NAMES.ENCOUNTER_CHANGED,
  EVENT_NAMES.SHIP_CONDITION_CHANGED,
  EVENT_NAMES.QUIRKS_CHANGED,
  EVENT_NAMES.UPGRADES_CHANGED,
  EVENT_NAMES.CARGO_CHANGED,
  EVENT_NAMES.KARMA_CHANGED,
]);

/**
 * `destroys` could lose the ship at once, or for a fight, to Return Fire even
 * when it succeeds. `leads_to_loss` could lose it on the combat screen: for a
 * fight, to a failed Return Fire; for a failed escape, when no choice there is
 * sure to spare it.
 * @typedef {'destroys' | 'leads_to_loss'} ChoiceRisk
 */

/**
 * Which risk the player took. Of the encounters that aren't pirates, only
 * running from customs can lose the ship.
 *
 * @param {import('@game/state/game-state').EncounterData} data
 * @param {string} choice
 * @returns {import('@game/state/game-state').LossCause}
 */
function lossCause(data, choice) {
  if (data.type !== 'pirate') return 'flee_customs';
  return choice === 'flee' || choice === PIRATE_CHOICE_ALIASES.flee
    ? 'flee_pirates'
    : 'fight_pirates';
}

/** @extends {BaseManager<DangerCapabilities>} */
export class DangerManager extends BaseManager {
  /**
   * Returns a system's danger zone. A system listed in DANGER_CONFIG.ZONES keeps
   * its zone at any distance; an unlisted or unknown one is contested unless it
   * lies beyond the dangerous threshold.
   *
   * @param {number} systemId
   * @returns {import('@game/state/game-state').DangerZone}
   */
  getDangerZone(systemId) {
    const { ZONES } = DANGER_CONFIG;

    if (ZONES.safe.systems.includes(systemId)) {
      return 'safe';
    }

    if (ZONES.contested.systems.includes(systemId)) {
      return 'contested';
    }

    const system = this.capabilities.starData.find((s) => s.id === systemId);
    if (system) {
      const distance = calculateDistanceFromSol(system);
      if (distance > ZONES.dangerous.distanceThreshold) {
        return 'dangerous';
      }
    }

    return 'contested';
  }

  /** @returns {number} Within KARMA_CONFIG's bounds */
  getKarma() {
    return this.capabilities.getKarma();
  }

  /** @param {number} value - Clamped to KARMA_CONFIG's bounds */
  setKarma(value) {
    const newKarma = Math.max(
      KARMA_CONFIG.MIN,
      Math.min(KARMA_CONFIG.MAX, value)
    );
    this.capabilities.setKarma(newKarma);
    this.log(`Karma set to ${newKarma}`);
    this.capabilities.emit(EVENT_NAMES.KARMA_CHANGED, newKarma);
    this.capabilities.markDirty();
  }

  /**
   * Returns the change applied, smaller than `amount` at a bound. A positive
   * `amount` counts as a charitable act, even at the bound.
   *
   * @param {number} amount
   * @param {string} reason - For the log
   * @returns {number}
   */
  modifyKarma(amount, reason) {
    const currentKarma = this.capabilities.getKarma();
    const applied = standingChange(currentKarma, amount, KARMA_CONFIG);
    const newKarma = currentKarma + applied;
    this.capabilities.setKarma(newKarma);
    if (amount > 0) {
      this.capabilities.updateStats('charitableActs', 1);
    }
    this.log(
      `Karma changed by ${amount} (${reason}): ${currentKarma} -> ${newKarma}`
    );
    this.capabilities.emit(EVENT_NAMES.KARMA_CHANGED, newKarma);
    this.capabilities.checkAchievements();
    this.capabilities.markDirty();
    return applied;
  }

  /**
   * @param {number} systemId - The destination
   * @param {import('@game/state/game-state').EncounterOddsState} gameState
   * @returns {number} 0 to 1
   */
  calculatePirateEncounterChance(systemId, gameState) {
    return this.pirateEncounterOdds(systemId, gameState).chance;
  }

  /**
   * Returns the pirate encounter probability and the multipliers that produced
   * it, from one pass, so a preview naming the factors can't disagree with the
   * odds.
   *
   * @param {number} systemId - The destination
   * @param {import('@game/state/game-state').EncounterOddsState} gameState
   * @returns {{chance: number, factors: import('@game/state/game-state').PirateOddsFactor[]}}
   */
  pirateEncounterOdds(systemId, gameState) {
    /** @type {import('@game/state/game-state').PirateOddsFactor[]} */
    const factors = [];
    const zone = this.getDangerZone(systemId);

    const {
      ZONES,
      CARGO_VALUE_MODIFIERS: {
        HIGH_VALUE_THRESHOLD,
        HIGH_VALUE_MULTIPLIER,
        LOW_VALUE_THRESHOLD,
        LOW_VALUE_MULTIPLIER,
      },
      ENGINE_CONDITION_MODIFIER: {
        POOR_CONDITION_THRESHOLD,
        POOR_CONDITION_MULTIPLIER,
      },
      ILLEGAL_CARGO_PIRATE_MULTIPLIER,
      FACTION_REPUTATION_SCALES: {
        OUTLAW_PIRATE_REDUCTION_SCALE,
        AUTHORITY_PIRATE_REDUCTION_SCALE,
      },
    } = DANGER_CONFIG;

    let probability = ZONES[zone].pirateChance;

    const holdValue = pirateCargoValue(
      gameState.ship.cargo,
      gameState.missions.active
    );

    if (holdValue >= HIGH_VALUE_THRESHOLD) {
      probability *= HIGH_VALUE_MULTIPLIER;
      factors.push('cargo');
    } else if (holdValue >= LOW_VALUE_THRESHOLD) {
      probability *= LOW_VALUE_MULTIPLIER;
      factors.push('cargo');
    }

    if (gameState.ship.engine < POOR_CONDITION_THRESHOLD) {
      probability *= POOR_CONDITION_MULTIPLIER;
      factors.push('engine');
    }

    const shipEffect = getShipEffect(
      'pirateEncounterChance',
      gameState.ship.quirks,
      gameState.ship.upgrades
    );
    probability *= shipEffect;
    // The panel words 'ship' as lowering the odds, and no ship effect raises them
    if (shipEffect < 1) factors.push('ship');

    const outlawRep = gameState.player.factions.outlaws;
    const authorityRep = gameState.player.factions.authorities;

    const outlawModifier =
      1 + (outlawRep / FACTION_CONFIG.MAX) * OUTLAW_PIRATE_REDUCTION_SCALE;
    probability *= outlawModifier;
    if (outlawRep > 0) factors.push('outlawsGood');
    if (outlawRep < 0) factors.push('outlawsPoor');

    const authorityModifier =
      1 +
      (authorityRep / FACTION_CONFIG.MAX) * AUTHORITY_PIRATE_REDUCTION_SCALE;
    probability *= authorityModifier;
    if (authorityRep > 0) factors.push('authoritiesGood');
    if (authorityRep < 0) factors.push('authoritiesPoor');

    if (this.hasIllegalMissionCargo(gameState.ship.cargo)) {
      probability *= ILLEGAL_CARGO_PIRATE_MULTIPLIER;
      factors.push('illegalCargo');
    }

    return { chance: Math.max(0, Math.min(1, probability)), factors };
  }

  /**
   * @param {number} systemId - The destination
   * @param {import('@game/state/game-state').EncounterOddsState} gameState
   * @returns {number} 0 to 1
   */
  calculateInspectionChance(systemId, gameState) {
    const zone = this.getDangerZone(systemId);

    const {
      ZONES,
      CORE_SYSTEMS_INSPECTION_MULTIPLIER,
      RESTRICTED_GOODS_INSPECTION_INCREASE,
      FACTION_REPUTATION_SCALES: { AUTHORITY_INSPECTION_REDUCTION_SCALE },
    } = DANGER_CONFIG;

    let probability = ZONES[zone].inspectionChance;

    if (isCoreSystem(systemId)) {
      probability *= CORE_SYSTEMS_INSPECTION_MULTIPLIER;
    }

    const restrictedGoodsCount = this.countRestrictedGoods(
      gameState.ship.cargo,
      zone,
      systemId
    );

    const restrictedModifier =
      1 + restrictedGoodsCount * RESTRICTED_GOODS_INSPECTION_INCREASE;
    probability *= restrictedModifier;

    const authorityRep = gameState.player.factions.authorities;

    const factionModifier =
      1 +
      (authorityRep / FACTION_CONFIG.MAX) *
        AUTHORITY_INSPECTION_REDUCTION_SCALE;
    probability *= factionModifier;

    return Math.max(0, Math.min(1, probability));
  }

  /**
   * @param {import('@game/state/game-state').CargoStack[]} [cargo] - Defaults to
   *   the ship's cargo
   * @returns {boolean}
   */
  hasIllegalMissionCargo(cargo = this.capabilities.getShipCargo()) {
    return cargo.some(isIllegalMissionCargo);
  }

  /**
   * Returns how many goods in `cargo` customs would seize in `zone` at
   * `systemId`, counting a good once however many stacks it fills.
   *
   * @param {import('@game/state/game-state').CargoStack[]} cargo
   * @param {import('@game/state/game-state').DangerZone} zone
   * @param {number} [systemId] - Omitted, no core-system restriction applies
   * @returns {number}
   */
  countRestrictedGoods(cargo, zone, systemId) {
    return restrictedGoods(cargo, zone, systemId).length;
  }

  /**
   * Removes from the hold every stack customs seizes at the current system. It
   * takes no system or zone because it runs only at the moment of confiscation.
   */
  removeRestrictedCargo() {
    const systemId = this.capabilities.getCurrentSystem();
    const zone = this.getDangerZone(systemId);
    const cargo = this.capabilities.getShipCargo();
    this.capabilities.updateCargo(
      cargo.filter((item) => !isRestrictedStack(item, zone, systemId))
    );
  }

  /**
   * Adds one to the count `flagName`, ignoring an unknown one, and checks
   * achievements.
   *
   * @param {keyof import('@game/state/game-state').DangerFlags} flagName
   */
  incrementDangerFlag(flagName) {
    const dangerFlags = this.capabilities.getOwnState().dangerFlags;
    if (dangerFlags && typeof dangerFlags[flagName] === 'number') {
      dangerFlags[flagName]++;
    }
    this.capabilities.checkAchievements();
    this.capabilities.markDirty();
  }

  getFactions() {
    return this.capabilities.getOwnState().factions;
  }

  /**
   * @param {string} faction
   * @returns {number} Within FACTION_CONFIG's bounds
   * @throws {Error} If `faction` names none
   */
  getFactionRep(faction) {
    assertFaction(faction);

    return this.capabilities.getOwnState().factions[faction];
  }

  /**
   * @param {string} faction
   * @param {number} value - Clamped to FACTION_CONFIG's bounds
   * @throws {Error} If `faction` names none
   */
  setFactionRep(faction, value) {
    assertFaction(faction);

    const newRep = Math.max(
      FACTION_CONFIG.MIN,
      Math.min(FACTION_CONFIG.MAX, value)
    );

    this.capabilities.getOwnState().factions[faction] = newRep;

    this.log(`${faction} reputation set to ${newRep}`);
    this.capabilities.emit(EVENT_NAMES.FACTION_REP_CHANGED, {
      ...this.capabilities.getOwnState().factions,
    });
    this.capabilities.markDirty();
  }

  /**
   * Returns the change applied, smaller than `amount` at a bound.
   *
   * @param {string} faction
   * @param {number} amount
   * @param {string} reason - For the log
   * @returns {number}
   * @throws {Error} If `faction` names none
   */
  modifyFactionRep(faction, amount, reason) {
    assertFaction(faction);

    const currentRep = this.capabilities.getOwnState().factions[faction];
    const applied = standingChange(currentRep, amount, FACTION_CONFIG);
    const newRep = currentRep + applied;

    this.capabilities.getOwnState().factions[faction] = newRep;

    this.log(
      `${faction} reputation changed by ${amount} (${reason}): ${currentRep} -> ${newRep}`
    );

    this.capabilities.emit(EVENT_NAMES.FACTION_REP_CHANGED, {
      ...this.capabilities.getOwnState().factions,
    });
    this.capabilities.markDirty();
    return applied;
  }

  /** @returns {import('@game/state/game-state').OpenEncounter|null} */
  getOpenEncounter() {
    return this.capabilities.getOpenEncounter();
  }

  /**
   * Opens an encounter in its initial phase. Throws if one is already open, as
   * the second would replace it unseen.
   *
   * @param {import('@game/state/game-state').EncounterData} data
   */
  openEncounter(data) {
    if (this.getOpenEncounter()) {
      throw new Error('An encounter is already open');
    }
    this._writeOpenEncounter({
      encounter: data,
      phase: 'initial',
      escalated: false,
    });
  }

  closeEncounter() {
    this._writeOpenEncounter(null);
  }

  /**
   * Throws if no encounter is open.
   *
   * @param {import('@game/state/game-state').EncounterPhase} phase
   */
  setEncounterPhase(phase) {
    const open = this._requireOpenEncounter();
    this._writeOpenEncounter({ ...open, phase });
  }

  /**
   * After a failed counter-proposal, strengthens the crew, ends talking, and
   * returns the player to the first screen. Throws unless a pirate encounter is
   * open.
   */
  escalateOpenEncounter() {
    const open = this._requireOpenEncounter();
    if (open.encounter.type !== 'pirate') {
      throw new Error('Only a pirate encounter escalates');
    }
    this._writeOpenEncounter({
      encounter: {
        ...open.encounter,
        encounter: escalateEncounter(open.encounter.encounter),
      },
      phase: 'initial',
      escalated: true,
    });
  }

  /**
   * The open encounter's choices that could lose the ship in its present
   * condition, whether they succeed or fail. The rest are left out. The
   * lucky_ship quirk may save the ship from one of these, unannounced.
   *
   * @returns {Record<string, ChoiceRisk>}
   */
  getChoiceRisks() {
    const open = this.getOpenEncounter();
    if (!open || open.phase === 'negotiation') return {};
    const have = this.capabilities.getShipCondition();
    if (open.encounter.type === 'inspection') {
      return systemLostTo(customsBurnCosts(), have) ? { flee: 'destroys' } : {};
    }
    if (open.encounter.type !== 'pirate') return {};
    if (open.phase === 'combat') return this._combatRisks(have);

    /** @type {Record<string, ChoiceRisk>} */
    const risks = {};
    const { evasive, returnFire } = this.capabilities.getCombatHullDamage();
    // Even with cargo to dump: the card shows what Return Fire would take
    if (systemLostTo({ hull: returnFire.success }, have)) {
      risks.fight = 'destroys';
    } else if (this._combatRisks(have).return_fire) {
      risks.fight = 'leads_to_loss';
    }
    if (this._combatRisks(have)[PIRATE_CHOICE_ALIASES.flee]) {
      risks.flee = 'destroys';
    } else if (
      this._mayDieInCombat({ ...have, hull: have.hull - evasive.failure })
    ) {
      risks.flee = 'leads_to_loss';
    }
    return risks;
  }

  /**
   * @param {import('@game/state/game-state').ShipCondition} have
   * @returns {Record<string, ChoiceRisk>} The combat choices that could
   *   destroy a ship in that condition
   */
  _combatRisks(have) {
    const { evasive, returnFire, distressCall } =
      this.capabilities.getCombatHullDamage();
    /** @type {Record<string, Parameters<typeof systemLostTo>[0][]>} */
    const costs = {
      evasive: [evasiveEscapeCosts(), { hull: evasive.failure }],
      return_fire: [
        { hull: returnFire.success },
        boardedCosts(returnFire.failure),
      ],
      distress_call: [{ hull: distressCall.failure }],
    };
    /** @type {Record<string, ChoiceRisk>} */
    const risks = {};
    for (const [choice, results] of Object.entries(costs)) {
      if (results.some((cost) => systemLostTo(cost, have))) {
        risks[choice] = 'destroys';
      }
    }
    return risks;
  }

  /**
   * Whether combat offers a ship in that condition no choice that is sure to
   * spare it.
   *
   * @param {import('@game/state/game-state').ShipCondition} have
   */
  _mayDieInCombat(have) {
    const risks = this._combatRisks(have);
    return PIRATE_PHASE_CHOICES.combat.every(
      (choice) =>
        risks[choice] || !this.capabilities.validateCombatChoice(choice).valid
    );
  }

  /**
   * Returns what the choice did, or a refusal, after applying its outcome and
   * moving the phase. If resolving it throws, its costs are undone and the
   * encounter is closed before the error goes on, or it would come back broken
   * on every reload.
   *
   * @param {string} choice
   * @returns {import('@game/state/game-state').EncounterChoiceResult}
   */
  chooseEncounterOption(choice) {
    const open = this.getOpenEncounter();
    if (!open) return { refused: true, ...refusal('game.danger.noEncounter') };
    try {
      return this.capabilities.undoIfThrows(() =>
        this._routeChoice(open, choice)
      );
    } catch (error) {
      this.closeEncounter();
      throw error;
    }
  }

  /**
   * @param {import('@game/state/game-state').OpenEncounter} open
   * @param {string} choice
   * @returns {import('@game/state/game-state').EncounterChoiceResult}
   */
  _routeChoice(open, choice) {
    const data = open.encounter;
    const caps = this.capabilities;
    switch (data.type) {
      case 'inspection':
        return this._finish(data, choice, caps.resolveInspection(choice));
      case 'mechanical_failure':
        return this._finish(
          data,
          choice,
          caps.resolveMechanicalFailure(
            data.encounter.type,
            choice,
            data.encounter.luckyNegated
          )
        );
      case 'distress_call':
        return this._finish(
          data,
          choice,
          caps.resolveDistressCall(data.encounter, choice)
        );
      case 'pirate':
        return this._routePirate(open, data, choice);
      default:
        // tsc rules this out in the game, but tests are not type-checked
        throw new Error(
          `Unknown encounter type: ${/** @type {{type: unknown}} */ (data).type}`
        );
    }
  }

  /**
   * @param {import('@game/state/game-state').OpenEncounter} open
   * @param {Extract<import('@game/state/game-state').EncounterData, {type: 'pirate'}>} data
   * @param {string} choice
   * @returns {import('@game/state/game-state').EncounterChoiceResult}
   */
  _routePirate(open, data, choice) {
    const { phase } = open;
    if (!PIRATE_PHASE_CHOICES[phase].includes(choice)) {
      return {
        refused: true,
        ...refusal('game.danger.notAChoice', { choice }),
      };
    }
    const pirate = data.encounter;
    const caps = this.capabilities;

    if (phase === 'initial') {
      if (choice === 'fight') return this._enterPhase('combat');
      if (choice === 'negotiate') {
        if (open.escalated) {
          return { refused: true, ...refusal('game.danger.doneTalking') };
        }
        return this._enterPhase('negotiation');
      }
      if (choice === 'surrender') {
        return this._finish(
          data,
          choice,
          caps.resolveNegotiation(pirate, PIRATE_CHOICE_ALIASES.surrender)
        );
      }
      // The one choice left is flee
      const outcome = caps.resolveCombatChoice(
        pirate,
        PIRATE_CHOICE_ALIASES.flee,
        phase
      );
      if ('refused' in outcome) return outcome;
      if (outcome.success) return this._finish(data, choice, outcome);
      const { applied, loss } = this._applyOrLose(data, choice, outcome);
      if (loss) return { kind: 'lost', loss };
      // Saved with the encounter, so a reload mid-combat still shows why
      // combat started and counts the flee's damage in the final outcome
      this._writeOpenEncounter({
        ...this._requireOpenEncounter(),
        phase: 'combat',
        fleeFailed: { hullDamage: applied.resourcesTaken.hull ?? 0 },
      });
      return { kind: 'continued', outcome, applied, encounter: data };
    }

    if (phase === 'combat') {
      return this._finish(
        data,
        choice,
        caps.resolveCombatChoice(pirate, choice, phase)
      );
    }
    const outcome = caps.resolveNegotiation(pirate, choice);
    if (outcome.escalate) {
      this.escalateOpenEncounter();
      return { kind: 'escalated', outcome, encounter: data };
    }
    return this._finish(data, choice, outcome);
  }

  /**
   * Applies a final outcome and closes the encounter; a refusal changes nothing.
   *
   * @param {import('@game/state/game-state').EncounterData} data
   * @param {string} choice
   * @param {import('@game/state/game-state').ResolvedOutcome | import('@game/state/game-state').RefusedOutcome} outcome
   * @returns {import('@game/state/game-state').EncounterChoiceResult}
   */
  _finish(data, choice, outcome) {
    if ('refused' in outcome) return outcome;
    const { applied, loss } = this._applyOrLose(data, choice, outcome);
    this.closeEncounter();
    return loss
      ? { kind: 'lost', loss }
      : { kind: 'resolved', outcome, applied, encounter: data };
  }

  /**
   * Applies an outcome, and loses the ship if its damage destroys a system.
   *
   * @param {import('@game/state/game-state').EncounterData} data
   * @param {string} choice
   * @param {import('@game/state/game-state').ResolvedOutcome} outcome
   * @returns {{applied: import('@game/state/game-state').AppliedOutcome, loss: import('@game/state/game-state').ShipLoss|null}}
   */
  _applyOrLose(data, choice, outcome) {
    const caps = this.capabilities;
    const step = caps.beginLossStep();
    const system = systemLostTo(outcome.costs ?? {}, caps.getShipCondition());
    const applied = caps.applyEncounterOutcome(outcome);
    const loss = system
      ? caps.loseShip({ system, cause: lossCause(data, choice) }, step)
      : null;
    return { applied, loss };
  }

  /** @param {import('@game/state/game-state').EncounterPhase} phase */
  _enterPhase(phase) {
    this.setEncounterPhase(phase);
    return /** @type {const} */ ({ kind: 'phase' });
  }

  /** @returns {import('@game/state/game-state').OpenEncounter} */
  _requireOpenEncounter() {
    const open = this.getOpenEncounter();
    if (!open) throw new Error('No encounter is open');
    return open;
  }

  /**
   * Every write is a new object, so useGameEvent sees the change.
   *
   * @param {import('@game/state/game-state').OpenEncounter|null} value
   */
  _writeOpenEncounter(value) {
    // Callers build the record from read-only views, which would make later
    // writes throw. Encounters are saved as JSON, so a JSON copy loses nothing.
    const plain = value && JSON.parse(JSON.stringify(value));
    this.capabilities.setOpenEncounter(plain);
    this.capabilities.emit(EVENT_NAMES.ENCOUNTER_CHANGED, plain);
    this.capabilities.markDirty();
  }
}
