/**
 * The survival policy every balance bot shares, so a difference between
 * bots comes from their business, not from how they handle trouble.
 */
import { PIRATE_PHASE_CHOICES } from '@game/constants/danger.js';
import { COLE_DEBT_CONFIG } from '@game/constants/npcs.js';

/** @typedef {import('@game/state/game-coordinator.js').GameCoordinator} Game */
/** @typedef {(entry: string) => void} Log */
/** @typedef {{ log: Log, coleDraws: number, memory: import('./price-memory.js').PriceMemory }} Ctx */

/** Every threshold the bots use, in one place */
export const POLICY = {
  /** Repair everything when any system falls below this percentage */
  REPAIR_BELOW: 60,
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
 * that move to another phase are answered again, narrative chains followed.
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

/** @param {Game} game */
function canLeave(game) {
  return neighbours(game).some((to) => game.previewJump(to).valid);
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

/** @param {Game} game */
function repairIfWorn(game) {
  const { hull, engine, lifeSupport } = game.getShip();
  if (Math.min(hull, engine, lifeSupport) >= POLICY.REPAIR_BELOW) return;
  if (game.getRepairAllCost() <= game.getPlayer().credits) game.repairAll();
}

/**
 * Credits short of a full tank and a full repair here
 *
 * @param {Game} game
 */
function shortfall(game) {
  const fuel = Math.max(0, fuelTarget(game) - game.getShip().fuel);
  const cost =
    fuel * game.getFuelPrice(game.getCurrentSystem().id) +
    game.getRepairAllCost();
  return Math.ceil(cost - game.getPlayer().credits);
}

/**
 * Refuels and repairs at a station so the ship can leave, drawing from Cole
 * only when it otherwise could not. Survival outranks any bot's reserve.
 *
 * @param {Game} game
 * @param {Ctx} ctx
 * @returns {'ok'|'stranded'}
 */
export function survive(game, ctx) {
  if (!game.isDocked()) return canLeave(game) ? 'ok' : 'stranded';
  refuelToTarget(game);
  repairIfWorn(game);
  if (canLeave(game)) return 'ok';

  const { maxDraw } = game.getDebtInfo();
  const amount = Math.min(
    maxDraw,
    Math.max(COLE_DEBT_CONFIG.MIN_DRAW, shortfall(game))
  );
  const drawn = game.borrowFromCole(amount);
  if (!drawn.success) {
    ctx.log(`refused Cole draw ${amount}: ${drawn.reason}`);
    return 'stranded';
  }
  ctx.coleDraws++;
  ctx.log(`drew ${amount} from Cole`);
  refuelToTarget(game);
  if (game.getRepairAllCost() <= game.getPlayer().credits) game.repairAll();
  return canLeave(game) ? 'ok' : 'stranded';
}

/**
 * Credits, plus cargo at this market's sale price, minus debt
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
