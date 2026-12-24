/**
 * The courier: lives on legal board jobs alone, never trades, never
 * upgrades. Its career shows what missions are worth by themselves.
 */
import {
  MISSION_CARGO_TYPES,
  MISSION_CONFIG,
} from '@game/constants/missions.js';
import { STAR_DATA } from '@game/data/star-data.js';
import { WORMHOLE_DATA } from '@game/data/wormhole-data.js';
import { getWormholeGraph } from '@game/utils/wormhole-graph.js';
import {
  hasStation,
  jobNet,
  nextHop,
  sellAll,
  travelDays,
} from '../planning.js';
import { done, payCole, POLICY } from '../policy.js';

/** @typedef {import('../policy.js').Game} Game */
/** @typedef {import('@game/state/game-state').Mission} Mission */

/** @type {readonly string[]} */
const LEGAL = MISSION_CARGO_TYPES.legal;

/**
 * @param {number} from
 * @param {number} to
 * @returns {number[]} Systems on the shortest route, both ends included
 */
function route(from, to) {
  return (
    getWormholeGraph(STAR_DATA, WORMHOLE_DATA).getShortestPath(from, to)
      ?.path ?? []
  );
}

/**
 * Whether the job is legal and the ship can reach it from here in time
 *
 * @param {Game} game
 * @param {Mission} job
 */
function isFeasibleLegal(game, job) {
  const good = job.missionCargo?.good;
  const legal =
    job.type === 'passenger' || (good !== undefined && LEGAL.includes(good));
  const days = travelDays(
    game.getCurrentSystem().id,
    job.requirements.destination
  );
  return legal && days <= (job.requirements.deadline ?? Infinity);
}

/**
 * Whether two jobs share a trip from here: the same destination, or one
 * lies on the route to the other
 *
 * @param {Game} game
 * @param {Mission} a
 * @param {Mission} b
 */
export function onOneRoute(game, a, b) {
  const here = game.getCurrentSystem().id;
  const to = a.requirements.destination;
  const theirs = b.requirements.destination;
  return (
    theirs === to ||
    route(here, theirs).includes(to) ||
    route(here, to).includes(theirs)
  );
}

/**
 * Whether `job` shares a trip with any job already taken
 *
 * @param {Game} game
 * @param {Mission} job
 */
export function stacksWith(game, job) {
  return game
    .getActiveMissions()
    .some((active) => onOneRoute(game, job, active));
}

/**
 * Jobs that stack first, then the best paid; ties by id
 *
 * @param {Game} game
 * @param {readonly Mission[]} jobs
 * @returns {Mission[]}
 */
export function rankJobs(game, jobs) {
  const stacks = new Map(jobs.map((job) => [job.id, stacksWith(game, job)]));
  return [...jobs].sort(
    (a, b) =>
      Number(stacks.get(b.id)) - Number(stacks.get(a.id)) ||
      jobNet(game, b) - jobNet(game, a) ||
      a.id.localeCompare(b.id)
  );
}

/**
 * Delivers what it can, then takes the best jobs `accept` allows until the
 * slots are full.
 *
 * @param {Game} game
 * @param {(job: Mission) => boolean} accept
 * @param {import('../policy.js').Log} log
 */
export function doMissions(game, accept, log) {
  for (const job of game.getCompletableMissions()) {
    done(log, `complete ${job.id}`, game.completeMission(job.id));
  }
  const board = game.refreshMissionBoard();
  for (;;) {
    if (game.getActiveMissions().length >= MISSION_CONFIG.MAX_ACTIVE) return;
    const open = board.filter(
      (job) =>
        game.validateAcceptMission(job.id).valid &&
        isFeasibleLegal(game, job) &&
        // Jobs in two directions make one of them late
        game
          .getActiveMissions()
          .every((taken) => onOneRoute(game, job, taken)) &&
        accept(job)
    );
    const best = rankJobs(game, open)[0];
    if (!best) return;
    // A refused job stays open and ranks first again, so carrying on would
    // loop forever
    if (!done(log, `accept ${best.id}`, game.acceptMission(best.id))) return;
  }
}

/**
 * Next hop toward the job due soonest, or null with no job
 *
 * @param {Game} game
 * @returns {number|null}
 */
function towardDueJob(game) {
  const due = [...game.getActiveMissions()].sort(
    (a, b) => (a.deadlineDay ?? Infinity) - (b.deadlineDay ?? Infinity)
  )[0];
  return due ? nextHop(game, due.requirements.destination) : null;
}

/**
 * The day each board the courier has found closed to it opens again. The
 * game shows a ban only at the banned station, so this is what a captain
 * remembers after docking there.
 *
 * @type {WeakMap<import('../policy.js').Ctx, Map<number, number>>}
 */
const bans = new WeakMap();

/**
 * @param {Game} game
 * @param {import('../policy.js').Ctx} ctx
 */
function noteBan(game, ctx) {
  const days = game.getBoardBanDaysRemaining();
  if (days <= 0) return;
  const known = bans.get(ctx) ?? new Map();
  known.set(
    game.getCurrentSystem().id,
    Math.floor(game.getDaysElapsed()) + days
  );
  bans.set(ctx, known);
}

/**
 * The nearest neighbour with a station whose board it doesn't know to be
 * closed, lowest id on a tie; failing that, one whose board is closed, then any
 * neighbour
 *
 * @param {Game} game
 * @param {import('../policy.js').Ctx} ctx
 * @returns {number}
 */
function nearestStation(game, ctx) {
  const today = Math.floor(game.getDaysElapsed());
  const open = (/** @type {number} */ to) =>
    (bans.get(ctx)?.get(to) ?? 0) <= today;
  const options = game
    .getConnectedSystems(game.getCurrentSystem().id)
    .map((to) => ({ to, days: game.previewJump(to).jumpTime }))
    .sort((a, b) => a.days - b.days || a.to - b.to);
  const best =
    options.find(({ to }) => hasStation(to) && open(to)) ??
    options.find(({ to }) => hasStation(to)) ??
    options[0];
  if (!best) throw new Error('No neighbour to jump to');
  return best.to;
}

/** @type {import('../harness.js').Bot} */
export const courier = {
  name: 'courier',
  stationBusiness(game, ctx) {
    noteBan(game, ctx);
    sellAll(game, ctx.log);
    doMissions(game, () => true, ctx.log);
    payCole(game, POLICY.COURIER_RESERVE, ctx.log);
  },
  chooseDestination(game, ctx) {
    return towardDueJob(game) ?? nearestStation(game, ctx);
  },
};
