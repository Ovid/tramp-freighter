/**
 * Hold-space rule shared by the game and the cargo displays, so the HUD,
 * the manifest and the trade limits can never count the hold differently.
 */

/**
 * @param {ReadonlyArray<{qty: number}>|null|undefined} cargo
 * @returns {number} Units taken by trade goods
 */
export function tradeCargoUsed(cargo) {
  return (cargo ?? []).reduce((total, stack) => total + stack.qty, 0);
}

/**
 * @param {Pick<import('@game/state/game-state').Mission, 'type'> & {requirements?: {cargoSpace?: number}}} mission
 * @returns {number} Units a single passenger mission takes
 */
export function passengerSpace(mission) {
  return mission.type === 'passenger'
    ? mission.requirements?.cargoSpace || 0
    : 0;
}

/**
 * @param {ReadonlyArray<Parameters<typeof passengerSpace>[0]>|null|undefined} activeMissions
 * @returns {number} Units taken by all active passenger missions
 */
export function passengerCargoUsed(activeMissions) {
  return (activeMissions ?? []).reduce(
    (total, m) => total + passengerSpace(m),
    0
  );
}

/**
 * Whether the pirates' share of the trade goods comes to at least one
 * unit. Job cargo never pays tribute, and a share rounded down to nothing
 * pays nothing, so either case leaves the pirates demanding credits.
 *
 * @param {ReadonlyArray<{qty: number, missionId?: string}>|null|undefined} cargo
 * @param {number} percent - The share of each stack the pirates would take
 * @returns {boolean}
 */
export function hasTradeCargo(cargo, percent) {
  return (cargo ?? []).some(
    (stack) => !stack.missionId && percentLossUnits(stack.qty, percent) > 0
  );
}

/**
 * Units a percentage loss takes from one stack. Rounds down, so a share
 * smaller than one unit takes nothing. Integer math, so 29% of 100 is 29.
 *
 * @param {number} qty
 * @param {number} percent
 * @returns {number}
 */
export function percentLossUnits(qty, percent) {
  return Math.floor((qty * percent) / 100);
}

/**
 * What the hold cost to fill: Σ qty × buyPrice. A stack with no recorded buy
 * price counts as 0, so one bad stack never turns the total into NaN.
 *
 * @param {ReadonlyArray<{qty?: number, buyPrice?: number}>|null|undefined} cargo
 * @returns {number}
 */
export function cargoValue(cargo) {
  return (cargo ?? []).reduce(
    (total, stack) => total + (stack.qty || 0) * (stack.buyPrice || 0),
    0
  );
}
