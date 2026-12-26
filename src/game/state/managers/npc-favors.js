/**
 * @fileoverview What NPCs do for the player beyond talk and prices: loans,
 * stored cargo, and Father Okonkwo's gift. Tips and discounts are in npc.js,
 * and Cole's debt is in debt.js.
 */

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
import { totalUnits } from '@game/utils/cargo-space.js';
import { getLoanStatus } from '@game/utils/npc-loans.js';
import { keyedTierName, npcName } from '@game/utils/npc-text.js';
import { reasonOf, refusal } from '@game/utils/refusal.js';
import {
  buildEncounterSeed,
  pickRandomFrom,
  SeededRandom,
} from '@game/utils/seeded-random.js';
import { formatCredits } from '@game/utils/string-utils.js';
import { t } from '@i18n/index.js';

import { BaseManager } from './base-manager.js';

/** @typedef {import('./npc.js').NPCManager} NPCManager */
/** @typedef {import('@game/state/game-state').CargoStack} CargoStack */
/** @typedef {import('@game/state/game-state').NPCState} NPCState */
/** @typedef {{stackIndex: number, qty: number}} CargoSelection */

/**
 * @typedef {Object} NPCFavorsCapabilities
 *
 * @property {() => Record<string, NPCState>} getOwnState
 *   Returns: state.npcs, of which this manager writes only loanAmount, loanDay,
 *   lastFavorDay, and storedCargo
 *
 * @property {function(): number} getDaysElapsed
 * @property {function(): string} getGameSeed
 * @property {function(): number} getCredits
 * @property {() => CargoStack[]} getShipCargo
 * @property {function(): number} getCargoRemaining
 * @property {NPCManager['getNPCState']} getNPCState
 * @property {NPCManager['getNPCRep']} getNPCRep
 * @property {NPCManager['getRepTier']} getRepTier
 * @property {NPCManager['notHereReason']} notHereReason
 *
 * @property {(npcId: string) => void} ensureNPCState
 *   Creates the record of an NPC the player has not met
 * @property {NPCManager['modifyRepRaw']} modifyRepRaw
 * @property {NPCManager['recordInteraction']} recordInteraction
 *   Also announces the change to the record and schedules a save
 * @property {function(number): void} updateCredits
 * @property {(cargo: CargoStack[]) => void} updateCargo
 * @property {(cargoArray: CargoStack[], sourceStack: Omit<CargoStack, 'qty'>, qty: number) => void} addToCargoArray
 * @property {function(): void} markDirty
 * @property {import('@game/state/game-state').StarSystem[]} starData
 */

// Looked up by tier id; a tier missing from the table gives nothing
/** @type {Record<string, Array<{qty: number, chance: number}>|undefined>} */
const OKONKWO_EXTRA_ODDS = OKONKWO_GIFT_CONFIG.EXTRA_ODDS;

const TIERS_LOW_TO_HIGH = Object.values(REPUTATION_TIERS).sort(
  (a, b) => a.min - b.min
);

/** @extends {BaseManager<NPCFavorsCapabilities>} */
export class NPCFavorsManager extends BaseManager {
  /**
   * Returns the NPC's stored record to write to, created if there is none.
   * Throws for an unknown NPC.
   *
   * @param {string} npcId
   * @returns {NPCState}
   */
  _record(npcId) {
    this.capabilities.ensureNPCState(npcId);
    return /** @type {NPCState} */ (this.capabilities.getOwnState()[npcId]);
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

    const rep = this.capabilities.getNPCRep(FATHER_OKONKWO.id);
    const tier = this.capabilities.getRepTier(rep);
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
   * @returns {{ available: boolean, reason: string|null, daysRemaining?: number }}
   *   daysRemaining only when the cooldown is what refuses
   */
  canRequestFavor(npcId, favorType) {
    getNPCData(npcId);

    const notHere = this.capabilities.notHereReason(npcId);
    if (notHere) return { available: false, ...notHere };

    if (!this.capabilities.getOwnState()[npcId]) {
      return {
        available: false,
        ...refusal('game.npc.notMet'),
      };
    }

    const npcState = this.capabilities.getNPCState(npcId);

    if (favorType === 'loan') {
      if (npcState.rep < REPUTATION_BOUNDS.TRUSTED_MIN) {
        const repTier = this.capabilities.getRepTier(npcState.rep);
        return {
          available: false,
          ...refusal('game.npc.requiresTrusted', {
            tier: keyedTierName(repTier),
          }),
        };
      }
    } else if (favorType === 'storage') {
      if (npcState.rep < REPUTATION_BOUNDS.FRIENDLY_MIN) {
        const repTier = this.capabilities.getRepTier(npcState.rep);
        return {
          available: false,
          ...refusal('game.npc.requiresFriendly', {
            tier: keyedTierName(repTier),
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
      reason: null,
    };
  }
  /**
   * Lends the player EMERGENCY_LOAN_AMOUNT credits if canRequestFavor allows
   * it. Raises the NPC's reputation and starts the shared favor cooldown.
   *
   * @param {string} npcId
   * @returns {{ success: boolean, message?: string, reason?: string|null }}
   */
  requestLoan(npcId) {
    const availability = this.canRequestFavor(npcId, 'loan');
    if (!availability.available) {
      return {
        success: false,
        ...reasonOf(availability),
      };
    }

    const npcState = this._record(npcId);
    const daysElapsed = this.capabilities.getDaysElapsed();

    this.capabilities.updateCredits(
      this.capabilities.getCredits() + NPC_BENEFITS_CONFIG.EMERGENCY_LOAN_AMOUNT
    );

    npcState.loanAmount = NPC_BENEFITS_CONFIG.EMERGENCY_LOAN_AMOUNT;
    npcState.loanDay = daysElapsed;

    npcState.lastFavorDay = daysElapsed;

    // Raw, since the bonus is fixed and must not be scaled by trust
    this.capabilities.modifyRepRaw(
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
    getNPCData(npcId);

    const notHere = this.capabilities.notHereReason(npcId);
    if (notHere) return { success: false, ...notHere };

    const npcState = this._record(npcId);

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

    this.capabilities.recordInteraction(npcId);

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
      const tierId = this.capabilities.getRepTier(oldRep).id;
      // By id: a capability hands back a view, never the table's own object
      const tierIndex = TIERS_LOW_TO_HIGH.findIndex(({ id }) => id === tierId);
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

      this.capabilities.modifyRepRaw(npcId, newRep - oldRep, 'loan default');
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
   * @returns {{ success: boolean, stored: number, message?: string, reason?: string|null }}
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

    const npcState = this._record(npcId);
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

    npcState.lastFavorDay = this.capabilities.getDaysElapsed();
    this.capabilities.recordInteraction(npcId);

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

    const notHere = this.capabilities.notHereReason(npcId);
    if (notHere) return { success: false, retrieved: 0, ...notHere };

    const npcState = this._record(npcId);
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

    this.capabilities.recordInteraction(npcId);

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
