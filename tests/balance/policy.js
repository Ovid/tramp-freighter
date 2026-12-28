/**
 * The survival policy every balance bot shares, so a difference between
 * bots comes from their business, not from how they handle trouble.
 */
import {
  INSPECTION_CONFIG,
  PIRATE_PHASE_CHOICES,
} from '@game/constants/danger.js';
import { NEW_GAME_DEFAULTS } from '@game/constants/game.js';
import { COLE_DEBT_CONFIG } from '@game/constants/npcs.js';
import { REPAIR_CONFIG } from '@game/constants/ship.js';

/** @typedef {import('@game/state/game-coordinator.js').GameCoordinator} Game */
/** @typedef {(entry: string) => void} Log */
/** @typedef {{ log: Log, coleDraws: number, memory: import('./price-memory.js').PriceMemory }} Ctx */

/**
 * Logs `what` when the game refused it, so a run shows why it stalled
 *
 * @param {Log} log
 * @param {string} what
 * @param {{ success: boolean, reason?: string|null }} result
 * @returns {boolean} Whether the game did it
 */
export function done(log, what, result) {
  if (!result.success) log(`refused ${what}: ${result.reason}`);
  return result.success;
}

/** Every threshold the bots use, in one place */
export const POLICY = {
  /** A system below this percentage is repaired; the others are left alone */
  REPAIR_BELOW: 60,
  /** Repairs stop here: wear costs the same per point whenever it is mended,
   * so mending to full only ties up trading money early */
  REPAIR_TO: 70,
  /** A career with no sale and no completed mission this long has stalled */
  IDLE_STALL_DAYS: 60,
  /** The same option against every pirate */
  PIRATE_CHOICE: 'surrender',
  /** An engine failure's first repair option, in mechanical-failure.js */
  MECHANICAL_CHOICE: 'emergency_restart',
  /** Choices before resolveOpenEvents gives up instead of hanging */
  MAX_RESOLVE_STEPS: 50,
  /** Fuel kept aboard, in multiples of the dearest jump from here */
  FUEL_JUMPS: 2,
  /** A critical system is lifted this far above the critical line first */
  CRITICAL_MARGIN: 5,
  /** Credits the courier keeps before paying Cole: with less, any setback
   * forces a draw, and each draw's heat raises the lien on all its pay */
  COURIER_RESERVE: 10000,
  /** Credits the trading bots keep for cargo before paying Cole or upgrading */
  TRADING_CAPITAL: 10000,
  /** Credits kept back from a cargo customs may seize, so a captain who is
   * caught pays the fine and starts again with a new captain's stake */
  SMUGGLING_RESERVE:
    INSPECTION_CONFIG.COOPERATE.RESTRICTED_FINE +
    NEW_GAME_DEFAULTS.STARTING_CREDITS,
  /** The mixed bot heads straight for a job with less spare time than this */
  DEADLINE_SLACK_DAYS: 3,
  /** Paid to Cole before each checkpoint when nothing else is spare */
  CHECKPOINT_TOKEN: 100,
  /** Upgrades the trading bots buy, in order */
  UPGRADES: ['expanded_hold', 'efficient_drive'],
};

/**
 * The options tried, in order, for the open encounter; the rest of each list
 * is the fallback when the game refuses the first.
 *
 * @param {import('@game/state/game-state').OpenEncounter} open
 * @returns {readonly string[]}
 */
function choicesFor(open) {
  const data = open.encounter;
  switch (data.type) {
    case 'inspection':
      return ['cooperate', 'bribe', 'flee'];
    case 'distress_call':
      return ['respond', 'ignore'];
    case 'mechanical_failure':
      return [
        ...(data.encounter.luckyNegated ? ['lucky'] : []),
        POLICY.MECHANICAL_CHOICE,
        'jury_rig',
        'call_for_help',
      ];
    case 'pirate': {
      const first = {
        initial: POLICY.PIRATE_CHOICE,
        combat: 'evasive',
        negotiation: 'accept_demand',
      }[open.phase];
      return [first, ...PIRATE_PHASE_CHOICES[open.phase]];
    }
  }
}

/**
 * Answers every open encounter and narrative until none is left: encounters
 * that move to another phase are answered again, narrative chains followed
 * by their first choice. Throws if the game refuses every choice, a narrative
 * has none, or events are still open after POLICY.MAX_RESOLVE_STEPS.
 *
 * @param {Game} game
 * @param {Log} log
 */
export function resolveOpenEvents(game, log) {
  for (let step = 0; step < POLICY.MAX_RESOLVE_STEPS; step++) {
    const open = game.getOpenEncounter();
    if (open) {
      const choices = choicesFor(open);
      const taken = choices.find((choice) => {
        const result = game.chooseEncounterOption(choice);
        if ('refused' in result) {
          log(`refused ${open.encounter.type} ${choice}: ${result.reason}`);
          return false;
        }
        return true;
      });
      if (!taken) {
        throw new Error(`Every choice refused for ${open.encounter.type}`);
      }
      continue;
    }
    const narrative = game.getCurrentNarrative();
    if (!narrative) return;
    const choice = narrative.content.choices?.[0];
    if (!choice) throw new Error(`Narrative ${narrative.id} has no choice`);
    game.resolveNarrativeChoice(narrative, choice);
  }
  throw new Error('resolveOpenEvents did not finish');
}

/**
 * @param {Game} game
 * @returns {number[]} Neighbours of the current system
 */
function neighbours(game) {
  return game.getConnectedSystems(game.getCurrentSystem().id);
}

/**
 * Whether the game allows the jump and the ship would survive it
 *
 * @param {Game} game
 * @param {number} to
 */
export function canJump(game, to) {
  const { valid, forecast } = game.previewJump(to);
  return valid && !forecast?.fatal;
}

/** @param {Game} game */
function canLeave(game) {
  return neighbours(game).some((to) => canJump(game, to));
}

/**
 * @param {Game} game
 * @returns {number} Fuel units to hold before leaving
 */
function fuelTarget(game) {
  const dearest = Math.max(
    ...neighbours(game).map((to) => game.previewJump(to).fuelCost)
  );
  return Math.min(game.getFuelCapacity(), dearest * POLICY.FUEL_JUMPS);
}

/** @param {Game} game */
function refuelToTarget(game) {
  const want = Math.ceil(fuelTarget(game) - game.getShip().fuel);
  const amount = Math.min(want, Math.floor(game.getMaxRefuel()));
  if (amount > 0) game.refuel(amount);
}

/**
 * Repairs each system below `below` toward `target`, worst first, as far as
 * the credits go: a full repair can cost more than a struggling ship has.
 *
 * @param {Game} game
 * @param {number} below
 * @param {number} target
 */
function repairUpTo(game, below, target) {
  const ship = game.getShip();
  const worn = REPAIR_CONFIG.SYSTEMS.filter(
    (system) => ship[system] < below
  ).sort((a, b) => ship[a] - ship[b]);
  for (const system of worn) {
    const condition = game.getShip()[system];
    const perPoint = game.getRepairCost(system, 1, condition);
    const amount = Math.min(
      target - condition,
      Math.floor(game.getPlayer().credits / perPoint)
    );
    if (amount > 0) game.repairShipSystem(system, amount);
  }
}

/**
 * Credits to fill the tank to its target and mend every worn system here
 *
 * @param {Game} game
 */
export function upkeep(game) {
  const ship = game.getShip();
  const fuel =
    Math.max(0, fuelTarget(game) - ship.fuel) *
    game.getFuelPrice(game.getCurrentSystem().id);
  const repairs = REPAIR_CONFIG.SYSTEMS.filter(
    (system) => ship[system] < POLICY.REPAIR_BELOW
  ).reduce(
    (sum, system) =>
      sum +
      game.getRepairCost(system, POLICY.REPAIR_TO - ship[system], ship[system]),
    0
  );
  return Math.ceil(fuel + repairs);
}

/** @param {Game} game */
function mend(game) {
  // A critical system wears far faster on every jump, so it comes before fuel
  const critical = REPAIR_CONFIG.CRITICAL_SYSTEM_THRESHOLD;
  repairUpTo(game, critical + 1, critical + POLICY.CRITICAL_MARGIN);
  refuelToTarget(game);
  repairUpTo(game, POLICY.REPAIR_BELOW, POLICY.REPAIR_TO);
}

/**
 * Refuels and repairs at a station so the ship can leave, drawing from Cole
 * only when it otherwise could not. Survival outranks any bot's reserve.
 * In orbit it only checks whether the ship can leave.
 *
 * @param {Game} game
 * @param {Ctx} ctx
 * @returns {'ok'|'stranded'}
 */
export function survive(game, ctx) {
  if (!game.isDocked()) return canLeave(game) ? 'ok' : 'stranded';
  mend(game);
  if (canLeave(game)) return 'ok';

  const { maxDraw } = game.getDebtInfo();
  const amount = Math.min(
    maxDraw,
    Math.max(COLE_DEBT_CONFIG.MIN_DRAW, upkeep(game) - game.getPlayer().credits)
  );
  const drawn = game.borrowFromCole(amount);
  if (!drawn.success) {
    ctx.log(`refused Cole draw ${amount}: ${drawn.reason}`);
    return 'stranded';
  }
  ctx.coleDraws++;
  ctx.log(`drew ${amount} from Cole`);
  mend(game);
  return canLeave(game) ? 'ok' : 'stranded';
}

/**
 * Pays Cole whatever is above `reserve` and this station's upkeep. Inside the
 * early-repayment window, whose fee a sensible captain waits out, it pays
 * only the checkpoint token, and that only when nothing is paid since the
 * last checkpoint.
 *
 * @param {Game} game
 * @param {number} reserve
 * @param {Log} log
 */
export function payCole(game, reserve, log) {
  const { debt, earlyRepaymentFeeRate, paidSinceCheckpoint } =
    game.getDebtInfo();
  if (debt <= 0) return;
  const afterUpkeep = game.getPlayer().credits - upkeep(game);
  // Any payment counts at a checkpoint, and missing one raises the lien, so
  // the token comes out of trading money when nothing else is spare
  const token = paidSinceCheckpoint
    ? 0
    : Math.min(POLICY.CHECKPOINT_TOKEN, afterUpkeep);
  const spare =
    earlyRepaymentFeeRate > 0 ? token : Math.max(afterUpkeep - reserve, token);
  if (spare <= 0) return;
  const amount = Math.min(debt, spare);
  done(log, `Cole payment ${amount}`, game.makeDebtPayment(amount));
}

/**
 * Credits, plus cargo at this market's sale price, minus debt. Job cargo and
 * goods with no market here count as 0.
 *
 * @param {Game} game
 */
export function netWorth(game) {
  const cargo = game
    .getShip()
    .cargo.reduce(
      (sum, stack) =>
        sum +
        (stack.missionId ? 0 : (game.getStackSalePrice(stack) ?? 0)) *
          stack.qty,
      0
    );
  return game.getPlayer().credits + cargo - game.getDebtInfo().debt;
}
