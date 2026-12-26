/**
 * @fileoverview Who the player knows and how well: each NPC's reputation,
 * presence at a station, tips, and service discounts. What an NPC lends, stores,
 * or gives is in npc-favors.js.
 */

import { ENDGAME_CONFIG } from '@game/constants/narrative.js';
import {
  NPC_BENEFITS_CONFIG,
  REPUTATION_BOUNDS,
  REPUTATION_TIERS,
} from '@game/constants/npcs.js';
import { ALL_NPCS, getNPCData } from '@game/data/npc-data.js';
import { EVENT_NAMES } from '@game/event-names.js';
import { getNPCsAtSystem } from '@game/game-npcs.js';
import { readOnlyView } from '@game/state/read-only-view.js';
import {
  keyedNpcName,
  keyedTierName,
  npcName,
  npcTipCount,
} from '@game/utils/npc-text.js';
import { refusal } from '@game/utils/refusal.js';
import { SeededRandom, withGameSeed } from '@game/utils/seeded-random.js';
import { getShipEffect } from '@game/utils/ship-effects.js';

import { BaseManager } from './base-manager.js';

/**
 * @typedef {Object} NPCCapabilities
 *
 * @property {() => Record<string, import('@game/state/game-state').NPCState>} getOwnState
 *   Returns: state.npcs (mutable reference)
 *
 * @property {function(): number} getDaysElapsed
 * @property {function(): string} getGameSeed
 * @property {() => string[]} getShipQuirks
 * @property {() => string[]} getShipUpgrades
 *   With getShipQuirks, scales reputation gains (npcRepGain)
 * @property {function(): number} getCurrentSystem
 * @property {() => Record<string, boolean>} getNarrativeFlags
 *   With getCurrentSystem, says which NPCs are at the player's station
 *
 * @property {function(): void} checkAchievements
 * @property {function(): void} markDirty
 * @property {import('@game/state/managers/event-system.js').EmitFn} emit
 */

/**
 * Events that change what getNPCRep, getNPCsHere, and getBestServiceDiscount
 * read. The narrative flags that reveal hidden NPCs have no event; they are set
 * on arrival or in dialogue, never while a station panel is open.
 */
export const NPC_DISPLAY_EVENTS = Object.freeze([
  EVENT_NAMES.NPCS_CHANGED,
  EVENT_NAMES.LOCATION_CHANGED,
]);

/** @typedef {import('@game/state/game-state').NPCState} NPCState */
/** @typedef {import('@game/state/game-state').ReputationTier} ReputationTier */

// Looked up by tier id; tiers missing from a table give nothing
/** @type {Record<string, number|undefined>} */
const TIER_DISCOUNTS = NPC_BENEFITS_CONFIG.TIER_DISCOUNTS;

/**
 * @param {number} rep
 * @returns {number}
 */
const clampRep = (rep) =>
  Math.max(REPUTATION_BOUNDS.MIN, Math.min(REPUTATION_BOUNDS.MAX, rep));

/** @extends {BaseManager<NPCCapabilities>} */
export class NPCManager extends BaseManager {
  /**
   * @param {string} npcId
   * @returns {import('@game/state/game-state').NPCDefinition}
   * @throws {Error} If no NPC has this id
   */
  validateAndGetNPCData(npcId) {
    return getNPCData(npcId);
  }

  /**
   * Returns the tier `rep` falls in. Throws if it is out of bounds, or a
   * fraction that falls between two tiers.
   *
   * @param {number} rep
   * @returns {ReputationTier}
   */
  getRepTier(rep) {
    for (const tier of Object.values(REPUTATION_TIERS)) {
      if (rep >= tier.min && rep <= tier.max) {
        return tier;
      }
    }

    throw new Error(`Invalid reputation value: ${rep}`);
  }

  /** Returns the records of the NPCs the player has met, by NPC id. */
  getNpcs() {
    return this.capabilities.getOwnState();
  }

  /**
   * Returns the NPC's stored record, creating one with their initial values
   * (and scheduling a save) if the player has not met them. For callers about
   * to write to it. Throws for an unknown NPC.
   *
   * @param {string} npcId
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
   * @param {string} npcId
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
   * Returns the NPC's reputation, or their initial one when the player has not
   * met them. Safe to call during render: it writes nothing, unlike
   * ensureNPCState.
   *
   * @param {string} npcId
   * @returns {number}
   */
  getNPCRep(npcId) {
    const npcData = this.validateAndGetNPCData(npcId);
    const stored = this.getStoredNPCState(npcId);
    return stored ? stored.rep : npcData.initialRep;
  }

  /**
   * Resets the NPC's interaction count, so count-gated dialogue starts over.
   *
   * @param {string} npcId
   */
  resetInteractions(npcId) {
    this.ensureNPCState(npcId).interactions = 0;
    this.npcsChanged();
  }

  /**
   * Counts one interaction with the NPC, dated today.
   *
   * @param {string} npcId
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
   * @param {string} npcId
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
   * @param {string} npcId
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
   * @param {string} npcId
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
   * Returns the NPC's stored record, or null if they have none yet.
   *
   * @param {string} npcId
   * @returns {NPCState|null}
   */
  getStoredNPCState(npcId) {
    return this.capabilities.getOwnState()[npcId] ?? null;
  }

  /**
   * Changes the NPC's reputation by `amount` as scaledRepAmount scales it, with
   * modifyRepRaw's side effects.
   *
   * @param {string} npcId
   * @param {number} amount
   * @param {string} reason - Only logged
   */
  modifyRep(npcId, amount, reason) {
    this.modifyRepRaw(npcId, this.scaledRepAmount(npcId, amount), reason);
  }

  /**
   * Returns what modifyRep would change the NPC's reputation by: the scaled
   * amount, rounded and stopped at the bounds as modifyRepRaw does.
   *
   * @param {string} npcId
   * @param {number} amount
   * @returns {number}
   */
  previewRepChange(npcId, amount) {
    const rep = this.getNPCRep(npcId);
    return (
      clampRep(Math.round(rep + this.scaledRepAmount(npcId, amount))) - rep
    );
  }

  /**
   * Returns `amount` scaled by the NPC's trust and the ship's npcRepGain if it
   * is a rise; a drop is returned as it is.
   *
   * @param {string} npcId
   * @param {number} amount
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
   * Changes the NPC's reputation by exactly `amount`, rounded and stopped at
   * the bounds, and counts as an interaction. For changes whose value must be
   * fixed, such as quest rewards; modifyRep scales a rise.
   *
   * @param {string} npcId
   * @param {number} amount
   * @param {string} reason - Only logged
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
   * Sets the NPC's reputation, rounded and stopped at the bounds, without
   * counting as an interaction. For the dev panel only.
   *
   * @param {string} npcId
   * @param {number} value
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
   * Returns whether the NPC has a tip to give, and why not. It takes Warm
   * standing or better, and a cooldown since their last tip.
   *
   * @param {string} npcId
   * @returns {{ available: boolean, reason: string | null }}
   */
  canGetTip(npcId) {
    this.validateAndGetNPCData(npcId);

    const npcState = this.getNPCState(npcId);

    const repTier = this.getRepTier(npcState.rep);
    if (npcState.rep < REPUTATION_BOUNDS.WARM_MIN) {
      return {
        available: false,
        ...refusal('game.npc.requiresWarm', { tier: keyedTierName(repTier) }),
      };
    }

    if (npcTipCount(npcId) === 0) {
      return {
        available: false,
        ...refusal('game.npc.noTips'),
      };
    }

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
   * Returns the index into npcTips(npcId) of a random tip, or null if canGetTip
   * refuses, and starts the tip cooldown. An index, not its text: two tips may
   * read alike in one language, and the retold dialogue keeps the index.
   *
   * @param {string} npcId
   * @returns {number | null}
   */
  takeTip(npcId) {
    const availability = this.canGetTip(npcId);
    if (!availability.available) {
      return null;
    }

    const npcState = this.ensureNPCState(npcId);

    // Seeded by game, NPC, and day, so the same day's tip doesn't change on
    // reload but differs between games
    const daysElapsed = this.capabilities.getDaysElapsed();
    const rng = new SeededRandom(
      withGameSeed(
        this.capabilities.getGameSeed(),
        `tip-${npcId}-${daysElapsed}`
      )
    );
    const selectedTip = rng.nextInt(0, npcTipCount(npcId) - 1);

    npcState.lastTipDay = daysElapsed;

    this.npcsChanged();

    return selectedTip;
  }
  /**
   * Returns the discount this NPC gives on a service, as a fraction, wherever
   * they are. npcName is null when there is none.
   *
   * @param {string} npcId
   * @param {string} serviceType - Compared with the NPC's discountService
   * @returns {{ discount: number, npcName: string | null }}
   */
  getServiceDiscount(npcId, serviceType) {
    const npcData = this.validateAndGetNPCData(npcId);

    if (!npcData.discountService || npcData.discountService !== serviceType) {
      return {
        discount: 0,
        npcName: null,
      };
    }

    // Panels call this during render, so read without creating a record
    const repTier = this.getRepTier(this.getNPCRep(npcId));

    const discountPercentage = TIER_DISCOUNTS[repTier.id] || 0;

    return {
      discount: discountPercentage,
      npcName: discountPercentage > 0 ? npcName(npcId) : null,
    };
  }

  /**
   * Returns the NPCs at the player's station. A hidden NPC is listed only once
   * their narrative flag reveals them.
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
   * Returns the colony's NPCs as they stand once the credits have rolled, for
   * the post-credits station, which shows them wherever the save left the
   * player.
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
   * Returns why the NPC can't serve the player, or null when getNPCsHere lists
   * them.
   *
   * @param {string} npcId
   * @returns {import('@game/utils/refusal.js').RefusalReason|null}
   */
  notHereReason(npcId) {
    const here = this.getNPCsHere().some((npc) => npc.id === npcId);
    return here
      ? null
      : refusal('game.npc.notHere', {
          name: keyedNpcName(npcId),
        });
  }

  /**
   * Returns the largest discount any NPC present at a station gives for a
   * service. Hidden NPCs count only once their narrative flag has revealed
   * them.
   *
   * @param {number} systemId
   * @param {string} serviceType
   * @param {Record<string, boolean>} narrativeFlags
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
}
