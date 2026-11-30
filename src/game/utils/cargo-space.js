/**
 * Hold-space rule shared by the game and the cargo displays, so the HUD,
 * the manifest and the trade limits can never count the hold differently.
 */

/** @returns {number} Units taken by trade goods */
export function tradeCargoUsed(cargo) {
  return (cargo ?? []).reduce((total, stack) => total + stack.qty, 0);
}

/** @returns {number} Units a single passenger mission takes */
export function passengerSpace(mission) {
  return mission.type === 'passenger'
    ? mission.requirements?.cargoSpace || 0
    : 0;
}

/** @returns {number} Units taken by all active passenger missions */
export function passengerCargoUsed(activeMissions) {
  return (activeMissions ?? []).reduce(
    (total, m) => total + passengerSpace(m),
    0
  );
}

/** @returns {boolean} Whether any trade goods are aboard to pay tribute with */
export function hasTradeCargo(cargo) {
  return (cargo ?? []).some((stack) => stack.qty > 0);
}
