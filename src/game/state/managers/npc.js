/**
 * @fileoverview Owns the player's dealings with each NPC: reputation, tips,
 * discounts, loans, gifts, and stored cargo.
 */

import { ENDGAME_CONFIG } from '@game/constants/narrative.js';
import {
  NPC_BENEFITS_CONFIG,
  OKONKWO_GIFT_CONFIG,
  REPUTATION_BOUNDS,
  REPUTATION_TIERS,
} from '@game/constants/npcs.js';
import {
  ALL_NPCS,
  FATHER_OKONKWO,
  formsOfAddress,
  getNPCData,
} from '@game/data/npc-data.js';
import { EVENT_NAMES } from '@game/event-names.js';
import { getNPCsAtSystem } from '@game/game-npcs.js';
import { readOnlyView } from '@game/state/read-only-view.js';
import { getLoanStatus } from '@game/utils/npc-loans.js';
import { npcName, npcTipCount, tierName } from '@game/utils/npc-text.js';
import { reasonOf, refusal } from '@game/utils/refusal.js';
import {
  buildEncounterSeed,
  pickRandomFrom,
  SeededRandom,
  withGameSeed,
} from '@game/utils/seeded-random.js';
import { getShipEffect } from '@game/utils/ship-effects.js';
import { formatCredits } from '@game/utils/string-utils.js';
import { t } from '@i18n/index.js';

import { BaseManager } from './base-manager.js';

/**
 * @typedef {Object} NPCCapabilities
 *
 * @property {() => Record<string, import('@game/state/game-state').NPCState>} getOwnState
 *   Returns: state.npcs (mutable reference)
 *
 * @property {function(): number} getDaysElapsed
 * @property {function(): string} getGameSeed
 * @property {function(): number} getCredits
 * @property {() => import('@game/state/game-state').CargoStack[]} getShipCargo
 * @property {() => string[]} getShipQuirks
 * @property {() => string[]} getShipUpgrades
 *   With getShipQuirks, scales reputation gains (npcRepGain)
 * @property {function(): number} getCargoRemaining
 * @property {function(): number} getCurrentSystem
 * @property {() => Record<string, boolean>} getNarrativeFlags
 *   With getCurrentSystem, says which NPCs are at the player's station
 *
 * @property {function(number): void} updateCredits
 * @property {(cargo: import('@game/state/game-state').CargoStack[]) => void} updateCargo
 * @property {(cargoArray: import('@game/state/game-state').CargoStack[], sourceStack: Omit<import('@game/state/game-state').CargoStack, 'qty'>, qty: number) => void} addToCargoArray
 * @property {function(): void} checkAchievements
 * @property {function(): void} markDirty
 * @property {import('@game/state/managers/event-system.js').EmitFn} emit
 * @property {import('@game/state/game-state').StarSystem[]} starData
 */

/**
 * Events that change what getNPCRep, getNPCsHere and getBestServiceDiscount
 * read: NPC records and location. The narrative flags that reveal hidden
 * NPCs have no event; they are set on arrival or in dialogue, never while a
 * station panel is open.
 */
export const NPC_DISPLAY_EVENTS = Object.freeze([
  EVENT_NAMES.NPCS_CHANGED,
  EVENT_NAMES.LOCATION_CHANGED,
]);

/** @typedef {import('@game/state/game-state').CargoStack} CargoStack */
/** @typedef {import('@game/state/game-state').NPCState} NPCState */
/** @typedef {import('@game/state/game-state').ReputationTier} ReputationTier */
/** @typedef {{stackIndex: number, qty: number}} CargoSelection */

// Looked up by tier name; tiers missing from a table give nothing
/** @type {Record<string, number|undefined>} */
const TIER_DISCOUNTS = NPC_BENEFITS_CONFIG.TIER_DISCOUNTS;
/** @type {Record<string, Array<{qty: number, chance: number}>|undefined>} */
const OKONKWO_EXTRA_ODDS = OKONKWO_GIFT_CONFIG.EXTRA_ODDS;

const TIERS_LOW_TO_HIGH = Object.values(REPUTATION_TIERS).sort(
  (a, b) => a.min - b.min
);

/** @param {CargoStack[]} stacks */
function totalUnits(stacks) {
  return stacks.reduce((total, stack) => total + stack.qty, 0);
}

/**
 * @param {number} rep
 * @returns {number}
 */
const clampRep = (rep) =>
  Math.max(REPUTATION_BOUNDS.MIN, Math.min(REPUTATION_BOUNDS.MAX, rep));

/**
 * NPCManager - Manages NPC reputation, benefits, loans, and storage
 *
 * Handles all NPC-related operations including:
 * - Reputation tracking and tier classification
 * - NPC benefits (tips, discounts, favors)
 * - Loan system with defaults and penalties
 * - Cargo storage with NPCs
 * - Free repair services
 *
 * @extends {BaseManager<NPCCapabilities>}
 */
export class NPCManager extends BaseManager {
  /**
   * Validate NPC ID and get NPC data
   *
   * Public method for validating NPC IDs and retrieving NPC data.
   * Used by other managers that need to work with NPC data.
   *
   * @param {string} npcId - NPC identifier
   * @returns {import('@game/state/game-state').NPCDefinition}
   * @throws {Error} If NPC ID is not found
   */
  validateAndGetNPCData(npcId) {
    return getNPCData(npcId);
  }

  /**
   * Get reputation tier classification for a reputation value
   *
   * Classifies reputation into named tiers based on numeric ranges.
   * Each tier has a name and min/max bounds for display purposes.
   *
   * @param {number} rep - Reputation value (-100 to 100)
   * @returns {ReputationTier}
   */
  getRepTier(rep) {
    for (const tier of Object.values(REPUTATION_TIERS)) {
      if (rep >= tier.min && rep <= tier.max) {
        return tier;
      }
    }

    // This should never happen with valid reputation values
    throw new Error(`Invalid reputation value: ${rep}`);
  }

  /**
   * Returns the NPC's stored record, creating one with their initial values
   * (and scheduling a save) if the player has not met them. For callers about
   * to write to it.
   *
   * @param {string} npcId - NPC identifier
   * @returns {NPCState}
   */
  ensureNPCState(npcId) {
    const npcs = this.capabilities.getOwnState();
    if (!npcs[npcId]) {
      npcs[npcId] = this._defaultNPCState(this.validateAndGetNPCData(npcId));
      this.capabilities.markDirty();
    }
    return npcs[npcId];
  }

  /**
   * Returns the NPC's stored record, or an unstored one with their initial
   * values when the player has not met them. Writes nothing.
   * Throws for an unknown NPC.
   *
   * The unstored record is read-only: a write to it would be lost without a
   * sound, so it throws instead. Write through ensureNPCState.
   *
   * @param {string} npcId - NPC identifier
   * @returns {NPCState}
   */
  getNPCState(npcId) {
    const npcData = this.validateAndGetNPCData(npcId);
    return (
      this.getStoredNPCState(npcId) ??
      readOnlyView(this._defaultNPCState(npcData))
    );
  }

  /**
   * @param {{ initialRep: number }} npcData
   * @returns {NPCState}
   */
  _defaultNPCState(npcData) {
    return {
      rep: npcData.initialRep,
      lastInteraction: this.capabilities.getDaysElapsed(),
      flags: [],
      interactions: 0,
      lastTipDay: null,
      lastFavorDay: null,
      loanAmount: null,
      loanDay: null,
      storedCargo: [],
      lastFreeRepairDay: null,
    };
  }

  /**
   * Read an NPC's reputation without creating their record.
   *
   * Safe to call during render, unlike ensureNPCState, which writes a default
   * record and schedules a save.
   *
   * @param {string} npcId - NPC identifier
   * @returns {number} Stored reputation, or the NPC's initial reputation
   */
  getNPCRep(npcId) {
    const npcData = this.validateAndGetNPCData(npcId);
    const stored = this.getStoredNPCState(npcId);
    return stored ? stored.rep : npcData.initialRep;
  }

  /**
   * Reset an NPC's interaction count so count-gated dialogue starts over.
   *
   * @param {string} npcId - NPC identifier
   */
  resetInteractions(npcId) {
    this.ensureNPCState(npcId).interactions = 0;
    this.npcsChanged();
  }

  /**
   * Counts one interaction with the NPC, dated today.
   *
   * @param {string} npcId - NPC identifier
   */
  recordInteraction(npcId) {
    const npcState = this.ensureNPCState(npcId);
    npcState.lastInteraction = this.capabilities.getDaysElapsed();
    npcState.interactions += 1;
    this.npcsChanged();
  }

  /**
   * Dates the NPC's free repair today and counts it as an interaction.
   *
   * @param {string} npcId - NPC identifier
   */
  recordFreeRepair(npcId) {
    this.ensureNPCState(npcId).lastFreeRepairDay =
      this.capabilities.getDaysElapsed();
    this.recordInteraction(npcId);
  }

  /**
   * Adds each of `flags` the NPC does not already have. Reports a change
   * only when one was added.
   *
   * @param {string} npcId - NPC identifier
   * @param {string[]} flags - Story flags
   */
  addFlags(npcId, flags) {
    const npcState = this.ensureNPCState(npcId);
    const added = [...new Set(flags)].filter(
      (flag) => !npcState.flags.includes(flag)
    );
    if (added.length === 0) return;
    npcState.flags.push(...added);
    this.npcsChanged();
  }

  /**
   * Returns true and records `key` if the NPC has not paid out the rep gain
   * it names; returns false if it already has.
   *
   * @param {string} npcId - NPC identifier
   * @param {string} key - Names one rep-gaining dialogue choice
   * @returns {boolean}
   */
  claimRepGain(npcId, key) {
    const npcState = this.ensureNPCState(npcId);
    npcState.repGainsClaimed ||= [];
    if (npcState.repGainsClaimed.includes(key)) return false;
    npcState.repGainsClaimed.push(key);
    this.npcsChanged();
    return true;
  }

  /** Announces a change to NPC records and schedules a save. */
  npcsChanged() {
    this.capabilities.emit(EVENT_NAMES.NPCS_CHANGED, {
      ...this.capabilities.getOwnState(),
    });
    this.capabilities.markDirty();
  }

  /**
   * Read an NPC's stored record without creating one.
   *
   * @param {string} npcId - NPC identifier
   * @returns {NPCState|null} The stored record, or null if the NPC has none yet
   */
  getStoredNPCState(npcId) {
    return this.capabilities.getOwnState()[npcId] ?? null;
  }

  /**
   * Modify NPC reputation with trust modifier and quirk support
   *
   * Applies reputation change with NPC personality trust modifier and
   * smooth_talker quirk bonus, then delegates to modifyRepRaw for
   * clamping, interaction tracking, achievements, and UI updates.
   *
   * @param {string} npcId - NPC identifier
   * @param {number} amount - Base reputation change amount
   * @param {string} reason - Reason for reputation change (for logging)
   */
  modifyRep(npcId, amount, reason) {
    this.modifyRepRaw(npcId, this.scaledRepAmount(npcId, amount), reason);
  }

  /**
   * What modifyRep would change the NPC's reputation by now: the scaled
   * amount, rounded and stopped at the bounds as modifyRepRaw does.
   *
   * @param {string} npcId - NPC identifier
   * @param {number} amount - Base reputation change amount
   * @returns {number}
   */
  previewRepChange(npcId, amount) {
    const rep = this.getNPCRep(npcId);
    return (
      clampRep(Math.round(rep + this.scaledRepAmount(npcId, amount))) - rep
    );
  }

  /**
   * A rise is scaled by the NPC's trust and the ship's npcRepGain; a drop is
   * not.
   *
   * @param {string} npcId - NPC identifier
   * @param {number} amount - Base reputation change amount
   * @returns {number}
   */
  scaledRepAmount(npcId, amount) {
    const npcData = this.validateAndGetNPCData(npcId);
    if (amount <= 0) return amount;
    return (
      amount *
      npcData.personality.trust *
      getShipEffect(
        'npcRepGain',
        this.capabilities.getShipQuirks(),
        this.capabilities.getShipUpgrades()
      )
    );
  }

  /**
   * Modify NPC reputation without trust/quirk modifiers
   *
   * Applies an exact reputation change with all gameplay side-effects
   * (interaction tracking, achievements, UI updates) but no personality
   * or quirk modifiers. Used for system-granted rewards (quests, missions)
   * where the reward value should be deterministic.
   *
   * @param {string} npcId - NPC identifier
   * @param {number} amount - Exact reputation change amount
   * @param {string} reason - Reason for reputation change (for logging)
   */
  modifyRepRaw(npcId, amount, reason) {
    this.validateAndGetNPCData(npcId);
    const npcState = this.ensureNPCState(npcId);

    const oldRep = npcState.rep;
    const newRep = clampRep(Math.round(oldRep + amount));

    if (
      oldRep + amount < REPUTATION_BOUNDS.MIN ||
      oldRep + amount > REPUTATION_BOUNDS.MAX
    ) {
      this.log(
        `Reputation clamped for ${npcId}: ${oldRep + amount} -> ${newRep}`
      );
    }

    npcState.rep = newRep;
    npcState.lastInteraction = this.capabilities.getDaysElapsed();
    npcState.interactions += 1;

    this.log(
      `Reputation change for ${npcId}: ${amount} (${reason}) -> ${newRep}`
    );
    this.capabilities.checkAchievements();
    this.npcsChanged();
  }

  /**
   * Set NPC reputation to an exact value (dev tool)
   *
   * Bypasses trust multiplier and does not update interaction tracking.
   * Used by dev admin panel for testing tier-gated behaviors.
   *
   * @param {string} npcId - NPC identifier
   * @param {number} value - Target reputation value (-100 to 100)
   */
  setNpcRep(npcId, value) {
    this.validateAndGetNPCData(npcId);
    const npcState = this.ensureNPCState(npcId);
    npcState.rep = Math.round(
      Math.max(REPUTATION_BOUNDS.MIN, Math.min(REPUTATION_BOUNDS.MAX, value))
    );
    this.npcsChanged();
  }

  /**
   * Check if NPC can provide a tip
   *
   * Validates reputation tier (>= Warm), tip availability, and cooldown period.
   * Returns availability status and reason if unavailable.
   *
   * @param {string} npcId - NPC identifier
   * @returns {{ available: boolean, reason: string | null }}
   */
  canGetTip(npcId) {
    this.validateAndGetNPCData(npcId);

    const npcState = this.getNPCState(npcId);

    // Check reputation tier >= Warm (rep >= WARM_MIN)
    const repTier = this.getRepTier(npcState.rep);
    if (npcState.rep < REPUTATION_BOUNDS.WARM_MIN) {
      return {
        available: false,
        ...refusal('game.npc.requiresWarm', { tier: tierName(repTier) }),
      };
    }

    // Check NPC has non-empty tips array
    if (npcTipCount(npcId) === 0) {
      return {
        available: false,
        ...refusal('game.npc.noTips'),
      };
    }

    // Check tip cooldown (7 days since lastTipDay)
    if (npcState.lastTipDay !== null) {
      const daysSinceLastTip =
        this.capabilities.getDaysElapsed() - npcState.lastTipDay;
      if (daysSinceLastTip < NPC_BENEFITS_CONFIG.TIP_COOLDOWN_DAYS) {
        const daysRemaining =
          NPC_BENEFITS_CONFIG.TIP_COOLDOWN_DAYS - daysSinceLastTip;
        return {
          available: false,
          ...refusal('game.npc.tipCooldown', { days: daysRemaining }),
        };
      }
    }

    return {
      available: true,
      reason: null,
    };
  }

  /**
   * Get a random tip from NPC's tip pool
   *
   * Returns null if canGetTip() returns false. Otherwise, selects a random tip
   * from the NPC's tips array and updates lastTipDay to current game day.
   * Returns the tip's index, not its text: two tips may read alike in one
   * language, and the retold dialogue keeps the index.
   *
   * @param {string} npcId - NPC identifier
   * @returns {number | null} Index into npcTips(npcId), or null if unavailable
   */
  takeTip(npcId) {
    // Check if tip is available
    const availability = this.canGetTip(npcId);
    if (!availability.available) {
      return null;
    }

    // Validation already done in canGetTip
    const npcState = this.ensureNPCState(npcId);

    // Seeded by game, NPC and day, so the same day's tip doesn't change on
    // reload but differs between games
    const daysElapsed = this.capabilities.getDaysElapsed();
    const rng = new SeededRandom(
      withGameSeed(
        this.capabilities.getGameSeed(),
        `tip-${npcId}-${daysElapsed}`
      )
    );
    const selectedTip = rng.nextInt(0, npcTipCount(npcId) - 1);

    // Update lastTipDay to current game day
    npcState.lastTipDay = daysElapsed;

    this.npcsChanged();

    return selectedTip;
  }
  /**
   * Get service discount based on NPC relationship
   *
   * Checks if any NPC at the current system provides a discount for the specified
   * service type. Returns the discount percentage and source NPC name if available.
   * Only NPCs whose discountService matches the serviceType can provide discounts.
   *
   * @param {string} npcId - NPC identifier
   * @param {string} serviceType - Service type (e.g., 'repair', 'refuel', 'intel', 'docking', 'trade', 'debt', 'medical')
   * @returns {{ discount: number, npcName: string | null }}
   */
  getServiceDiscount(npcId, serviceType) {
    // Validate NPC ID and get NPC data
    const npcData = this.validateAndGetNPCData(npcId);

    // Check if NPC's discountService matches serviceType
    if (!npcData.discountService || npcData.discountService !== serviceType) {
      return {
        discount: 0,
        npcName: null,
      };
    }

    // Panels call this during render, so read without creating a record
    const repTier = this.getRepTier(this.getNPCRep(npcId));

    // Get discount percentage based on tier
    const discountPercentage = TIER_DISCOUNTS[repTier.id] || 0;

    return {
      discount: discountPercentage,
      npcName: discountPercentage > 0 ? npcName(npcId) : null,
    };
  }

  /**
   * The NPCs at the player's station. A hidden NPC is listed only once their
   * narrative flag reveals them.
   *
   * @returns {import('@game/state/game-state').NPCDefinition[]}
   */
  getNPCsHere() {
    return getNPCsAtSystem(
      this.capabilities.getCurrentSystem(),
      this.capabilities.getNarrativeFlags()
    );
  }

  /** @returns {readonly import('@game/state/game-state').NPCDefinition[]} */
  getAllNPCs() {
    return ALL_NPCS;
  }

  /**
   * The colony's NPCs as they stand once the credits have rolled, for the
   * post-credits station, which shows them wherever the save left the player.
   *
   * @returns {import('@game/state/game-state').NPCDefinition[]}
   */
  getPostCreditsNPCs() {
    // The real flags keep reveals other than post_credits, which this view
    // assumes whatever the save says
    return getNPCsAtSystem(ENDGAME_CONFIG.DELTA_PAVONIS_ID, {
      ...this.capabilities.getNarrativeFlags(),
      post_credits: true,
    });
  }

  /**
   * Returns why the NPC can't serve the player, or null when they are at the
   * player's station. A hidden NPC is there only once their flag reveals them.
   *
   * @param {string} npcId - NPC identifier
   * @returns {import('@game/utils/refusal.js').RefusalReason|null} The refusal reason, or null when the NPC is here
   */
  notHereReason(npcId) {
    const here = this.getNPCsHere().some((npc) => npc.id === npcId);
    return here
      ? null
      : refusal('game.npc.notHere', {
          name: npcName(npcId),
        });
  }

  /**
   * The largest discount any NPC present at a station gives for a service.
   * Hidden NPCs count only once their narrative flag has revealed them.
   *
   * @param {number} systemId - Station system
   * @param {string} serviceType - 'refuel', 'repair' or 'intel'
   * @param {Record<string, boolean>} narrativeFlags - Flags that reveal hidden NPCs
   * @returns {{discount: number, npcName: string|null}}
   */
  getBestServiceDiscount(systemId, serviceType, narrativeFlags) {
    return getNPCsAtSystem(systemId, narrativeFlags)
      .map((npc) => this.getServiceDiscount(npc.id, serviceType))
      .reduce(
        (best, current) => (current.discount > best.discount ? current : best),
        { discount: 0, npcName: null }
      );
  }

  /**
   * Father Okonkwo's arrival gift of medicine. It's charity, so reputation
   * doesn't change. Seeded by day and system, so reloading can't reroll it.
   *
   * @param {number} systemId - Arrival system
   * @returns {{qty: number, line: string}|null} null when he gives nothing
   *   and has nothing to say
   */
  giveOkonkwoGift(systemId) {
    if (systemId !== FATHER_OKONKWO.system) return null;

    const rep = this.getNPCRep(FATHER_OKONKWO.id);
    const tier = this.getRepTier(rep);
    const extraOdds = OKONKWO_EXTRA_ODDS[tier.id];
    if (!extraOdds) return null;

    const day = this.capabilities.getDaysElapsed();
    const rng = new SeededRandom(
      buildEncounterSeed(
        day,
        systemId,
        'okonkwo_gift',
        this.capabilities.getGameSeed()
      )
    );
    const roll = rng.next();
    let size = 1;
    let threshold = 0;
    for (const { qty, chance } of extraOdds) {
      threshold += chance;
      if (roll < threshold) {
        size = qty;
        break;
      }
    }
    // Clamped: a cargo-shrinking upgrade can leave the hold over capacity
    const qty = Math.max(
      0,
      Math.min(size, this.capabilities.getCargoRemaining())
    );

    const { GAVE, GAVE_EXTRA, NO_ROOM } = OKONKWO_GIFT_CONFIG.LINES;
    let lines = GAVE;
    if (qty === 0) lines = NO_ROOM;
    else if (qty > 1) lines = GAVE_EXTRA;
    // Outside a conversation, so nothing else supplies the form of address
    const { register } = formsOfAddress(FATHER_OKONKWO, rep);
    const line = t(
      pickRandomFrom(lines, () => rng.next()),
      { register }
    );

    if (qty > 0) {
      const cargo = this.capabilities.getShipCargo().map((s) => ({ ...s }));
      const system = this.capabilities.starData.find((s) => s.id === systemId);
      if (!system) throw new Error(`Unknown system: ${systemId}`);
      this.capabilities.addToCargoArray(
        cargo,
        {
          good: 'medicine',
          buyPrice: 0,
          buySystem: systemId,
          buyDate: day,
        },
        qty
      );
      this.capabilities.updateCargo(cargo);
      this.capabilities.markDirty();
    }
    return { qty, line };
  }

  /**
   * Check if NPC can grant a specific favor
   *
   * Validates that the NPC meets all requirements for granting a favor:
   * 1. NPC is at the player's station
   * 2. NPC has been met (has state entry)
   * 3. Reputation tier meets requirement (Trusted for loan, Friendly for storage)
   * 4. Favor cooldown has passed (30 days since lastFavorDay)
   * 5. No outstanding loan for loan requests
   * 6. Storage is not full (storage requests)
   *
   * @param {string} npcId - NPC identifier
   * @param {string} favorType - 'loan' or 'storage'
   * @returns {{ available: boolean, reason: string, daysRemaining?: number }}
   */
  canRequestFavor(npcId, favorType) {
    // Validate NPC ID
    this.validateAndGetNPCData(npcId);

    const notHere = this.notHereReason(npcId);
    if (notHere) return { available: false, ...notHere };

    // Check if NPC has been met (has state entry)
    const npcs = this.capabilities.getOwnState();
    if (!npcs[npcId]) {
      return {
        available: false,
        ...refusal('game.npc.notMet'),
      };
    }

    const npcState = this.getNPCState(npcId);

    // Check reputation tier requirements
    if (favorType === 'loan') {
      // Loan requires Trusted tier (rep >= 60)
      if (npcState.rep < REPUTATION_BOUNDS.TRUSTED_MIN) {
        const repTier = this.getRepTier(npcState.rep);
        return {
          available: false,
          ...refusal('game.npc.requiresTrusted', { tier: tierName(repTier) }),
        };
      }
    } else if (favorType === 'storage') {
      // Storage requires Friendly tier (rep >= 30)
      if (npcState.rep < REPUTATION_BOUNDS.FRIENDLY_MIN) {
        const repTier = this.getRepTier(npcState.rep);
        return {
          available: false,
          ...refusal('game.npc.requiresFriendly', {
            tier: tierName(repTier),
          }),
        };
      }
      // >= because older saves can already hold more than the cap
      const storedUnits = totalUnits(npcState.storedCargo ?? []);
      if (storedUnits >= NPC_BENEFITS_CONFIG.CARGO_STORAGE_LIMIT) {
        return { available: false, ...refusal('game.npc.storageFull') };
      }
    } else {
      return {
        available: false,
        ...refusal('game.npc.unknownFavor', { favor: favorType }),
      };
    }

    // Check favor cooldown (30 days since lastFavorDay)
    if (npcState.lastFavorDay !== null) {
      const daysSinceLastFavor =
        this.capabilities.getDaysElapsed() - npcState.lastFavorDay;
      if (daysSinceLastFavor < NPC_BENEFITS_CONFIG.FAVOR_COOLDOWN_DAYS) {
        const daysRemaining =
          NPC_BENEFITS_CONFIG.FAVOR_COOLDOWN_DAYS - daysSinceLastFavor;
        return {
          available: false,
          ...refusal('game.npc.favorCooldown', { days: daysRemaining }),
          daysRemaining: daysRemaining,
        };
      }
    }

    // Check no outstanding loan for loan requests
    if (favorType === 'loan' && npcState.loanAmount !== null) {
      return {
        available: false,
        ...refusal('game.npc.loanOutstanding'),
      };
    }

    return {
      available: true,
      reason: '',
    };
  }
  /**
   * Request emergency loan from NPC
   *
   * Validates loan request with canRequestFavor, then grants EMERGENCY_LOAN_AMOUNT credits to player,
   * records loan details, increases NPC reputation by 5, and sets favor cooldown.
   *
   * @param {string} npcId - NPC identifier
   * @returns {{ success: boolean, message?: string, reason?: string }}
   */
  requestLoan(npcId) {
    // Validate with canRequestFavor
    const availability = this.canRequestFavor(npcId, 'loan');
    if (!availability.available) {
      return {
        success: false,
        ...reasonOf(availability),
      };
    }

    // Get NPC state (validation already done in canRequestFavor)
    const npcState = this.ensureNPCState(npcId);
    const daysElapsed = this.capabilities.getDaysElapsed();

    this.capabilities.updateCredits(
      this.capabilities.getCredits() + NPC_BENEFITS_CONFIG.EMERGENCY_LOAN_AMOUNT
    );

    npcState.loanAmount = NPC_BENEFITS_CONFIG.EMERGENCY_LOAN_AMOUNT;
    npcState.loanDay = daysElapsed;

    npcState.lastFavorDay = daysElapsed;

    // Raw: the bonus is fixed, so the trust personality modifier must not scale it
    this.modifyRepRaw(
      npcId,
      NPC_BENEFITS_CONFIG.LOAN_ACCEPTANCE_REP_BONUS,
      'emergency loan accepted'
    );

    return {
      success: true,
      message: t('game.npc.loanReceived', {
        amount: formatCredits(NPC_BENEFITS_CONFIG.EMERGENCY_LOAN_AMOUNT),
      }),
    };
  }

  /**
   * Repay outstanding loan to NPC
   *
   * Validates that the NPC is at the player's station, the player has
   * sufficient credits and the NPC has an outstanding loan,
   * then deducts EMERGENCY_LOAN_AMOUNT credits from player and clears the loan record.
   *
   * @param {string} npcId - NPC identifier
   * @returns {{ success: boolean, message?: string, reason?: string }}
   */
  repayLoan(npcId) {
    // Validate NPC ID
    this.validateAndGetNPCData(npcId);

    const notHere = this.notHereReason(npcId);
    if (notHere) return { success: false, ...notHere };

    // Get NPC state
    const npcState = this.ensureNPCState(npcId);

    // Check if NPC has an outstanding loan
    if (npcState.loanAmount === null) {
      return {
        success: false,
        ...refusal('game.npc.noLoan'),
      };
    }

    // Check player has sufficient credits
    if (
      this.capabilities.getCredits() < NPC_BENEFITS_CONFIG.EMERGENCY_LOAN_AMOUNT
    ) {
      return {
        success: false,
        ...refusal('game.npc.insufficientCredits'),
      };
    }

    this.capabilities.updateCredits(
      this.capabilities.getCredits() - NPC_BENEFITS_CONFIG.EMERGENCY_LOAN_AMOUNT
    );

    // Clear loanAmount and loanDay
    npcState.loanAmount = null;
    npcState.loanDay = null;

    // Update interaction tracking
    npcState.lastInteraction = this.capabilities.getDaysElapsed();
    npcState.interactions += 1;

    this.npcsChanged();

    return {
      success: true,
      message: t('game.npc.loanRepaid', {
        amount: formatCredits(NPC_BENEFITS_CONFIG.EMERGENCY_LOAN_AMOUNT),
      }),
    };
  }

  /**
   * Check for loan defaults and apply penalties
   *
   * Called automatically on day advance in updateTime(). For each NPC with an
   * outstanding loan where daysSinceLoan > 30, reduces reputation by one tier
   * (approximately 20-30 points depending on current tier) and clears the loan record.
   *
   * Requirements: 3.16, 3.17
   */
  checkLoanDefaults() {
    const currentDay = this.capabilities.getDaysElapsed();
    const npcs = this.capabilities.getOwnState();

    // Iterate through all NPCs with state
    for (const [npcId, npcState] of Object.entries(npcs)) {
      if (!getLoanStatus(npcState, currentDay)?.defaulted) continue;
      // Saves keep state for NPCs since removed from the game; modifyRepRaw
      // would throw for them and abort the day advance. The loan still ends,
      // so it is not re-checked every day for the rest of the save.
      if (!ALL_NPCS.some((npc) => npc.id === npcId)) {
        npcState.loanAmount = null;
        npcState.loanDay = null;
        this.capabilities.markDirty();
        continue;
      }

      const oldRep = npcState.rep;
      const tierIndex = TIERS_LOW_TO_HIGH.indexOf(this.getRepTier(oldRep));
      // A default drops the NPC to the top of the next tier down; Hostile
      // has no tier below, so it takes a flat penalty instead
      const lowerTier = tierIndex > 0 ? TIERS_LOW_TO_HIGH[tierIndex - 1] : null;
      const newRep = lowerTier
        ? lowerTier.max
        : Math.max(
            oldRep -
              NPC_BENEFITS_CONFIG.LOAN_DEFAULT_TIER_PENALTY *
                NPC_BENEFITS_CONFIG.LOAN_DEFAULT_HOSTILE_MULTIPLIER,
            REPUTATION_BOUNDS.MIN
          );

      npcState.loanAmount = null;
      npcState.loanDay = null;

      this.modifyRepRaw(npcId, newRep - oldRep, 'loan default');
    }
  }
  /**
   * Check picker selections against the stacks they index into.
   * Runs every check before anything changes, so nothing is half-applied.
   *
   * @param {CargoSelection[]} selections
   * @param {CargoStack[]} source - Stacks the selections index into
   * @param {boolean} rejectMissionCargo
   * @returns {{ total: number, reason?: undefined } | { reason: string, total?: undefined }}
   */
  _checkSelections(selections, source, rejectMissionCargo) {
    if (!Array.isArray(selections) || selections.length === 0) {
      return { ...refusal('game.npc.nothingSelected') };
    }
    // Integer check first: 0 and '0' differ in a Set but name the same slot
    const seen = new Set();
    let total = 0;
    for (const selection of selections) {
      const { stackIndex, qty } = selection ?? {};
      if (!Number.isInteger(stackIndex) || stackIndex < 0) {
        return { ...refusal('game.npc.invalidStack') };
      }
      if (seen.has(stackIndex)) {
        return { ...refusal('game.npc.stackTwice') };
      }
      seen.add(stackIndex);
      if (!Number.isInteger(qty) || qty <= 0) {
        return { ...refusal('game.npc.badQuantity') };
      }
      const stack = source[stackIndex];
      if (!stack) {
        return { ...refusal('game.npc.invalidStack') };
      }
      if (rejectMissionCargo && stack.missionId) {
        return { ...refusal('game.npc.jobCargo') };
      }
      if (qty > stack.qty) {
        return { ...refusal('game.npc.notEnoughInStack') };
      }
      total += qty;
    }
    return { total };
  }

  /**
   * Build new source and target arrays from the original indices.
   * Never splice while walking the selections: removing an earlier stack
   * would shift the indices of later ones.
   *
   * @param {CargoSelection[]} selections - Already checked by _checkSelections
   * @param {CargoStack[]} source
   * @param {CargoStack[]} target
   */
  _moveSelections(selections, source, target) {
    const taken = new Map(selections.map((s) => [s.stackIndex, s.qty]));
    /** @type {CargoStack[]} */
    const newSource = [];
    source.forEach((stack, index) => {
      const left = stack.qty - (taken.get(index) ?? 0);
      if (left > 0) newSource.push({ ...stack, qty: left });
    });
    const newTarget = target.map((stack) => ({ ...stack }));
    for (const { stackIndex, qty } of selections) {
      const stack = source[stackIndex];
      if (!stack) throw new Error(`No cargo stack at index ${stackIndex}`);
      this.capabilities.addToCargoArray(newTarget, stack, qty);
    }
    return { newSource, newTarget };
  }

  /**
   * Store player-selected cargo with an NPC
   *
   * Mission cargo is refused, and the NPC never holds more than
   * CARGO_STORAGE_LIMIT units in total. Sets the shared favor cooldown.
   *
   * @param {string} npcId - NPC identifier
   * @param {Array<{stackIndex: number, qty: number}>} selections - Indexes into ship cargo
   * @returns {{ success: boolean, stored: number, message?: string, reason?: string }}
   */
  storeCargo(npcId, selections) {
    if (!npcId || typeof npcId !== 'string') {
      throw new Error(
        'Invalid npcId: storeCargo requires a valid NPC identifier'
      );
    }

    const availability = this.canRequestFavor(npcId, 'storage');
    if (!availability.available) {
      return { success: false, stored: 0, ...reasonOf(availability) };
    }

    const npcState = this.ensureNPCState(npcId);
    const storedCargo = npcState.storedCargo ?? [];
    const shipCargo = this.capabilities.getShipCargo();

    const check = this._checkSelections(selections, shipCargo, true);
    if (check.reason !== undefined) {
      return { success: false, stored: 0, ...reasonOf(check) };
    }

    const room =
      NPC_BENEFITS_CONFIG.CARGO_STORAGE_LIMIT - totalUnits(storedCargo);
    if (check.total > room) {
      return {
        success: false,
        stored: 0,
        ...refusal('game.npc.storageLeft', { count: room }),
      };
    }

    const { newSource, newTarget } = this._moveSelections(
      selections,
      shipCargo,
      storedCargo
    );
    // The cargo write can refuse the hold, so it goes before storage changes
    this.capabilities.updateCargo(newSource);
    npcState.storedCargo = newTarget;

    const daysElapsed = this.capabilities.getDaysElapsed();
    npcState.lastFavorDay = daysElapsed;
    npcState.lastInteraction = daysElapsed;
    npcState.interactions += 1;

    this.npcsChanged();

    return {
      success: true,
      stored: check.total,
      message: t('game.npc.stored', {
        count: check.total,
        name: npcName(npcId),
      }),
    };
  }

  /**
   * Retrieve player-selected cargo from an NPC
   *
   * Refused unless the NPC is at the player's station, and limited by free
   * hold space, which already counts passengers. Getting your own cargo back is not a favor, so no cooldown.
   *
   * @param {string} npcId - NPC identifier
   * @param {Array<{stackIndex: number, qty: number}>} selections - Indexes into storedCargo
   * @returns {{ success: boolean, retrieved: number, message?: string, reason?: string }}
   */
  retrieveCargo(npcId, selections) {
    if (!npcId || typeof npcId !== 'string') {
      throw new Error(
        'Invalid npcId: retrieveCargo requires a valid NPC identifier'
      );
    }

    const notHere = this.notHereReason(npcId);
    if (notHere) return { success: false, retrieved: 0, ...notHere };

    const npcState = this.ensureNPCState(npcId);
    const storedCargo = npcState.storedCargo ?? [];

    const check = this._checkSelections(selections, storedCargo, false);
    if (check.reason !== undefined) {
      return { success: false, retrieved: 0, ...reasonOf(check) };
    }

    if (check.total > this.capabilities.getCargoRemaining()) {
      return {
        success: false,
        retrieved: 0,
        ...refusal('game.npc.noCargoSpace'),
      };
    }

    const { newSource, newTarget } = this._moveSelections(
      selections,
      storedCargo,
      this.capabilities.getShipCargo()
    );
    // The cargo write can refuse the hold, so it goes before storage changes
    this.capabilities.updateCargo(newTarget);
    npcState.storedCargo = newSource;

    npcState.lastInteraction = this.capabilities.getDaysElapsed();
    npcState.interactions += 1;

    this.npcsChanged();

    return {
      success: true,
      retrieved: check.total,
      message: t('game.npc.retrieved', {
        count: check.total,
        name: npcName(npcId),
      }),
    };
  }
}
