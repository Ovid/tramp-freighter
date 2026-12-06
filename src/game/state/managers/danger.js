import {
  ALPHA_CENTAURI_SYSTEM_ID,
  DANGER_CONFIG,
  EVENT_NAMES,
  FACTION_CONFIG,
  KARMA_CONFIG,
  MISSION_CARGO_TYPES,
  PIRATE_PHASE_CHOICES,
  RESTRICTED_GOODS_CONFIG,
  SOL_SYSTEM_ID,
} from '@game/constants.js';
import {
  escalateEncounter,
  pirateCargoValue,
  standingChange,
} from '@game/utils/danger-utils.js';
import { calculateDistanceFromSol } from '@game/utils/navigation-formulas.js';
import { getShipEffect } from '@game/utils/ship-effects.js';

import { BaseManager } from './base-manager.js';

/**
 * DangerManager - Handles danger zone classification and shared encounter state
 *
 * Danger zones classify star systems based on pirate activity and law enforcement:
 * - Safe: Core systems with strong law enforcement presence
 * - Contested: Systems with mixed control and moderate risk
 * - Dangerous: Frontier systems with high pirate activity
 *
 * This manager retains shared state (karma, faction reputation, danger zones)
 * used by the focused encounter managers: CombatManager, NegotiationManager,
 * InspectionManager, DistressManager, MechanicalFailureManager.
 *
 * Feature: danger-system
 * Validates: Requirements 1.1, 1.2, 1.10, 1.11, 1.12, 8.3, 9.1, 9.2, 9.3
 *
 * @extends {BaseManager<import('@game/state/capabilities.js').DangerCapabilities>}
 */
export class DangerManager extends BaseManager {
  /**
   * Get the danger zone classification for a star system
   *
   * Classification priority:
   * 1. Check if system is explicitly listed as safe
   * 2. Check if system is explicitly listed as contested
   * 3. Check if system is beyond distance threshold (dangerous)
   * 4. Default to contested for unlisted systems within threshold
   *
   * @param {number} systemId - The star system ID to classify
   * @returns {import('@game/state/game-state').DangerZone} Zone type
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

  // ========================================================================
  // KARMA SYSTEM
  // ========================================================================

  /**
   * Get the current karma value
   *
   * @returns {number} Current karma value, clamped to range [-100, 100]
   */
  getKarma() {
    return this.capabilities.getKarma();
  }

  /**
   * Set karma to a specific value with automatic clamping
   *
   * @param {number} value - Target karma value
   */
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
   * Modify karma by a given amount with automatic clamping
   *
   * @param {number} amount - Amount to add (positive) or subtract (negative)
   * @param {string} reason - Description of why karma changed
   * @returns {number} The change applied, smaller than `amount` at a bound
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

  // ========================================================================
  // PIRATE ENCOUNTER SYSTEM
  // ========================================================================

  /**
   * Calculate the probability of a pirate encounter for a given system
   *
   * @param {number} systemId - The destination system ID
   * @param {import('@game/state/game-state').EncounterOddsState} gameState - Current game state for modifier calculations
   * @returns {number} Probability of pirate encounter (0.0 to 1.0)
   */
  calculatePirateEncounterChance(systemId, gameState) {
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
    } else if (holdValue >= LOW_VALUE_THRESHOLD) {
      probability *= LOW_VALUE_MULTIPLIER;
    }

    if (gameState.ship.engine < POOR_CONDITION_THRESHOLD) {
      probability *= POOR_CONDITION_MULTIPLIER;
    }

    probability *= getShipEffect(
      'pirateEncounterChance',
      gameState.ship.quirks,
      gameState.ship.upgrades
    );

    const outlawRep = gameState.player.factions.outlaws;
    const authorityRep = gameState.player.factions.authorities;

    const outlawModifier =
      1 + (outlawRep / 100) * OUTLAW_PIRATE_REDUCTION_SCALE;
    probability *= outlawModifier;

    const authorityModifier =
      1 + (authorityRep / 100) * AUTHORITY_PIRATE_REDUCTION_SCALE;
    probability *= authorityModifier;

    if (this.hasIllegalMissionCargo(gameState.ship.cargo)) {
      probability *= ILLEGAL_CARGO_PIRATE_MULTIPLIER;
    }

    return Math.max(0, Math.min(1, probability));
  }

  // ========================================================================
  // INSPECTION SYSTEM
  // ========================================================================

  /**
   * Calculate the probability of a customs inspection for a given system
   *
   * @param {number} systemId - The destination system ID
   * @param {import('@game/state/game-state').EncounterOddsState} gameState - Current game state for modifier calculations
   * @returns {number} Probability of customs inspection (0.0 to 1.0)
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

    if (systemId === SOL_SYSTEM_ID || systemId === ALPHA_CENTAURI_SYSTEM_ID) {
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
      1 + (authorityRep / 100) * AUTHORITY_INSPECTION_REDUCTION_SCALE;
    probability *= factionModifier;

    return Math.max(0, Math.min(1, probability));
  }

  /**
   * Check if cargo contains illegal mission cargo
   *
   * @param {import('@game/state/game-state').CargoStack[]} [cargo] - Cargo to check; defaults to the ship's cargo
   * @returns {boolean} True if illegal mission cargo is present
   */
  hasIllegalMissionCargo(cargo = this.capabilities.getShipCargo()) {
    return cargo.some(
      (item) =>
        item.missionId && MISSION_CARGO_TYPES.illegal.includes(item.good)
    );
  }

  /**
   * Build the combined list of restricted goods for a given zone and system.
   *
   * @param {import('@game/state/game-state').DangerZone} zone
   * @param {number} [systemId] - Optional system ID for core system checks
   * @returns {string[]} Combined list of restricted good names
   */
  _buildRestrictedList(zone, systemId) {
    const zoneRestrictions =
      RESTRICTED_GOODS_CONFIG.ZONE_RESTRICTIONS[zone] || [];
    const coreRestrictions =
      systemId === SOL_SYSTEM_ID || systemId === ALPHA_CENTAURI_SYSTEM_ID
        ? RESTRICTED_GOODS_CONFIG.CORE_SYSTEM_RESTRICTED
        : [];
    return [...zoneRestrictions, ...coreRestrictions];
  }

  /**
   * Count the number of restricted goods in cargo for a given zone and system
   *
   * @param {import('@game/state/game-state').CargoStack[]} cargo
   * @param {import('@game/state/game-state').DangerZone} zone
   * @param {number} [systemId] - Optional system ID for core system checks
   * @returns {number} Number of restricted goods in cargo
   */
  countRestrictedGoods(cargo, zone, systemId) {
    const allRestricted = this._buildRestrictedList(zone, systemId);

    return cargo.filter((item) => {
      if (item.missionId && MISSION_CARGO_TYPES.illegal.includes(item.good))
        return true;

      return allRestricted.includes(item.good);
    }).length;
  }

  /**
   * Remove all restricted goods from the ship's cargo at the current system.
   *
   * Reads zone and systemId from state rather than accepting them as arguments
   * because this method is always called at the moment of confiscation, never
   * speculatively — so the current state is always the right source of truth.
   * Called after customs confiscation.
   */
  removeRestrictedCargo() {
    const systemId = this.capabilities.getCurrentSystem();
    const zone = this.getDangerZone(systemId);
    const cargo = this.capabilities.getShipCargo();
    const allRestricted = this._buildRestrictedList(zone, systemId);
    const newCargo = cargo.filter((item) => {
      if (item.missionId && MISSION_CARGO_TYPES.illegal.includes(item.good))
        return false;
      return !allRestricted.includes(item.good);
    });
    this.capabilities.updateCargo(newCargo);
  }

  /**
   * Increment a specific danger flag counter
   *
   * @param {keyof import('@game/state/game-state').DangerFlags} flagName
   */
  incrementDangerFlag(flagName) {
    const dangerFlags = this.capabilities.getOwnState().dangerFlags;
    if (dangerFlags && typeof dangerFlags[flagName] === 'number') {
      dangerFlags[flagName]++;
    }
    this.capabilities.checkAchievements();
  }

  // ========================================================================
  // FACTION REPUTATION SYSTEM
  // ========================================================================

  /**
   * Get the reputation value for a specific faction
   *
   * @param {string} faction - Faction name (authorities, traders, outlaws, civilians)
   * @returns {number} Current faction reputation, clamped to range [-100, 100]
   * @throws {Error} If faction name is not valid
   */
  getFactionRep(faction) {
    if (!FACTION_CONFIG.FACTIONS.includes(faction)) {
      throw new Error(
        `Invalid faction: ${faction}. Valid factions: ${FACTION_CONFIG.FACTIONS.join(', ')}`
      );
    }

    return this.capabilities.getOwnState().factions[faction];
  }

  /**
   * Set faction reputation to a specific value with automatic clamping
   *
   * @param {string} faction - Faction name (authorities, traders, outlaws, civilians)
   * @param {number} value - Target reputation value
   * @throws {Error} If faction name is not valid
   */
  setFactionRep(faction, value) {
    if (!FACTION_CONFIG.FACTIONS.includes(faction)) {
      throw new Error(
        `Invalid faction: ${faction}. Valid factions: ${FACTION_CONFIG.FACTIONS.join(', ')}`
      );
    }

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
   * Modify faction reputation by a given amount with automatic clamping
   *
   * @param {string} faction - Faction name (authorities, traders, outlaws, civilians)
   * @param {number} amount - Amount to add (positive) or subtract (negative)
   * @param {string} reason - Description of why reputation changed
   * @returns {number} The change applied, smaller than `amount` at a bound
   * @throws {Error} If faction name is not valid
   */
  modifyFactionRep(faction, amount, reason) {
    if (!FACTION_CONFIG.FACTIONS.includes(faction)) {
      throw new Error(
        `Invalid faction: ${faction}. Valid factions: ${FACTION_CONFIG.FACTIONS.join(', ')}`
      );
    }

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

  // ========================================================================
  // OPEN ENCOUNTER
  // ========================================================================

  /** @returns {import('@game/state/game-state').OpenEncounter|null} */
  getOpenEncounter() {
    return this.capabilities.getOpenEncounter();
  }

  /**
   * At most one encounter is open: a second would replace the first unseen.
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

  /** @param {import('@game/state/game-state').EncounterPhase} phase */
  setEncounterPhase(phase) {
    const open = this._requireOpenEncounter();
    this._writeOpenEncounter({ ...open, phase });
  }

  /**
   * A failed counter-proposal: the crew strengthens, talking is over and
   * the player chooses again from the first screen.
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
   * The one way a choice reaches the game: routes it by the open
   * encounter's type and phase, applies the outcome and moves the phase.
   * An encounter whose resolution throws is closed before the error goes
   * on, or it would come back broken on every reload.
   *
   * @param {string} choice
   * @returns {import('@game/state/game-state').EncounterChoiceResult}
   */
  chooseEncounterOption(choice) {
    const open = this.getOpenEncounter();
    if (!open) return { refused: true, reason: 'No encounter is open' };
    try {
      return this._routeChoice(open, choice);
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
        return this._finish(data, caps.resolveInspection(choice));
      case 'mechanical_failure':
        return this._finish(
          data,
          caps.resolveMechanicalFailure(data.encounter.type, choice)
        );
      case 'distress_call':
        return this._finish(
          data,
          caps.resolveDistressCall(data.encounter, choice)
        );
      case 'pirate':
        return this._routePirate(open, data, choice);
      default:
        // Payloads from tests and the dev panel are not type-checked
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
      return { refused: true, reason: `"${choice}" is not a choice here` };
    }
    const pirate = data.encounter;
    const caps = this.capabilities;

    if (phase === 'initial') {
      if (choice === 'fight') return this._enterPhase('combat');
      if (choice === 'negotiate') {
        if (open.escalated) {
          return { refused: true, reason: "They're done talking." };
        }
        return this._enterPhase('negotiation');
      }
      if (choice === 'surrender') {
        return this._finish(
          data,
          caps.resolveNegotiation(pirate, 'accept_demand')
        );
      }
      // flee: a failed escape leaves the player in combat, still facing them
      const outcome = caps.resolveCombatChoice(pirate, 'evasive', phase);
      if ('refused' in outcome) return outcome;
      if (outcome.success) return this._finish(data, outcome);
      const applied = caps.applyEncounterOutcome(outcome);
      this.setEncounterPhase('combat');
      return { kind: 'continued', outcome, applied, encounter: data };
    }

    if (choice === 'flee') {
      return this._finish(
        data,
        caps.resolveCombatChoice(pirate, 'evasive', phase)
      );
    }
    if (phase === 'combat') {
      return this._finish(
        data,
        caps.resolveCombatChoice(pirate, choice, phase)
      );
    }
    const outcome = caps.resolveNegotiation(pirate, choice);
    if (outcome.escalate) {
      this.escalateOpenEncounter();
      return { kind: 'escalated', outcome, encounter: data };
    }
    return this._finish(data, outcome);
  }

  /**
   * Apply a final outcome and close the encounter; a refusal changes nothing.
   *
   * @param {import('@game/state/game-state').EncounterData} data
   * @param {import('@game/state/game-state').ResolvedOutcome | import('@game/state/game-state').RefusedOutcome} outcome
   * @returns {import('@game/state/game-state').EncounterChoiceResult}
   */
  _finish(data, outcome) {
    if ('refused' in outcome) return outcome;
    const applied = this.capabilities.applyEncounterOutcome(outcome);
    this.closeEncounter();
    return { kind: 'resolved', outcome, applied, encounter: data };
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
    this.capabilities.setOpenEncounter(value);
    this.capabilities.emit(EVENT_NAMES.ENCOUNTER_CHANGED, value);
    this.capabilities.markDirty();
  }
}
