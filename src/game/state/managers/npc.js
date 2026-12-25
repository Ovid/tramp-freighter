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
 * Events that change what getNPCRep, getNPCsHere, and getBestServiceDiscount
 * read. The narrative flags that reveal hidden NPCs have no event; they are set
 * on arrival or in dialogue, never while a station panel is open.
 */
export const NPC_DISPLAY_EVENTS = Object.freeze([
  EVENT_NAMES.NPCS_CHANGED,
  EVENT_NAMES.LOCATION_CHANGED,
]);

/** @typedef {import('@game/state/game-state').CargoStack} CargoStack */
/** @typedef {import('@game/state/game-state').NPCState} NPCState */
/** @typedef {import('@game/state/game-state').ReputationTier} ReputationTier */
/** @typedef {{stackIndex: number, qty: number}} CargoSelection */

// Looked up by tier id; tiers missing from a table give nothing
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
        ...refusal('game.npc.requiresWarm', { tier: tierName(repTier) }),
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
          name: npcName(npcId),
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

  /**
   * Returns Father Okonkwo's arrival gift of medicine after stowing it, or null
   * when he gives nothing and has nothing to say. It's charity, so reputation
   * doesn't change. Seeded by day and system, so reloading can't reroll it.
   *
   * @param {number} systemId - Arrival system
   * @returns {{qty: number, line: string}|null} qty is 0 when the hold has no
   *   room for the gift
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
   * Returns whether the NPC would grant a favor, and why not. They must be at
   * the player's station and already met. A loan takes Trusted standing and no
   * loan outstanding; storage takes Friendly standing and room left. Both share
   * one cooldown.
   *
   * @param {string} npcId
   * @param {string} favorType - 'loan' or 'storage'
   * @returns {{ available: boolean, reason: string, daysRemaining?: number }}
   *   daysRemaining only when the cooldown is what refuses
   */
  canRequestFavor(npcId, favorType) {
    this.validateAndGetNPCData(npcId);

    const notHere = this.notHereReason(npcId);
    if (notHere) return { available: false, ...notHere };

    const npcs = this.capabilities.getOwnState();
    if (!npcs[npcId]) {
      return {
        available: false,
        ...refusal('game.npc.notMet'),
      };
    }

    const npcState = this.getNPCState(npcId);

    if (favorType === 'loan') {
      if (npcState.rep < REPUTATION_BOUNDS.TRUSTED_MIN) {
        const repTier = this.getRepTier(npcState.rep);
        return {
          available: false,
          ...refusal('game.npc.requiresTrusted', { tier: tierName(repTier) }),
        };
      }
    } else if (favorType === 'storage') {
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
   * Lends the player EMERGENCY_LOAN_AMOUNT credits if canRequestFavor allows
   * it. Raises the NPC's reputation and starts the shared favor cooldown.
   *
   * @param {string} npcId
   * @returns {{ success: boolean, message?: string, reason?: string }}
   */
  requestLoan(npcId) {
    const availability = this.canRequestFavor(npcId, 'loan');
    if (!availability.available) {
      return {
        success: false,
        ...reasonOf(availability),
      };
    }

    const npcState = this.ensureNPCState(npcId);
    const daysElapsed = this.capabilities.getDaysElapsed();

    this.capabilities.updateCredits(
      this.capabilities.getCredits() + NPC_BENEFITS_CONFIG.EMERGENCY_LOAN_AMOUNT
    );

    npcState.loanAmount = NPC_BENEFITS_CONFIG.EMERGENCY_LOAN_AMOUNT;
    npcState.loanDay = daysElapsed;

    npcState.lastFavorDay = daysElapsed;

    // Raw, since the bonus is fixed and must not be scaled by trust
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
   * Repays the NPC's loan in full; part payment is not taken. Refused unless
   * the NPC is at the player's station.
   *
   * @param {string} npcId
   * @returns {{ success: boolean, message?: string, reason?: string }}
   */
  repayLoan(npcId) {
    this.validateAndGetNPCData(npcId);

    const notHere = this.notHereReason(npcId);
    if (notHere) return { success: false, ...notHere };

    const npcState = this.ensureNPCState(npcId);

    if (npcState.loanAmount === null) {
      return {
        success: false,
        ...refusal('game.npc.noLoan'),
      };
    }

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

    npcState.loanAmount = null;
    npcState.loanDay = null;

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
   * Ends every loan past its deadline and drops the lender's reputation to the
   * top of the next tier down. Hostile has no tier below, so it takes a flat
   * penalty instead.
   */
  checkLoanDefaults() {
    const currentDay = this.capabilities.getDaysElapsed();
    const npcs = this.capabilities.getOwnState();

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
   * Returns the units selected in all, or why the selections are refused. Runs
   * every check before anything changes, so nothing is half-applied.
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
   * Returns new source and target arrays, built from the original indices.
   * Never splice while walking the selections: removing an earlier stack would
   * shift the indices of later ones.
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
   * Moves the selected ship cargo into the NPC's storage, and starts the shared
   * favor cooldown. Mission cargo is refused, and so is anything past
   * CARGO_STORAGE_LIMIT units in total. Throws if `npcId` is empty or unknown.
   *
   * @param {string} npcId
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
   * Moves the selected cargo from the NPC's storage to the hold. Refused unless
   * the NPC is at the player's station, and limited by free hold space, which
   * already counts passengers. Getting your own cargo back is not a favor, so
   * no cooldown. Throws if `npcId` is empty.
   *
   * @param {string} npcId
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
