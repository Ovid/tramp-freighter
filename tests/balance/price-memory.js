/**
 * What a bot remembers of each market: the prices it saw when it last
 * docked there. Unlike the game's priceKnowledge, it does not follow the
 * market afterwards.
 */

/** @typedef {Record<string, number>} Prices */
/**
 * @typedef {object} PriceMemory
 * @property {(systemId: number, day: number, prices: Readonly<Prices>) => void} record
 * @property {(systemId: number) => { day: number, prices: Prices }|undefined} get
 * @property {() => number[]} visited - Systems seen, lowest id first
 */

/** @returns {PriceMemory} */
export function createPriceMemory() {
  /** @type {Map<number, { day: number, prices: Prices }>} */
  const seen = new Map();
  return {
    // Copied: the game hands out live views that would follow the market
    record: (systemId, day, prices) =>
      seen.set(systemId, { day, prices: { ...prices } }),
    get: (systemId) => seen.get(systemId),
    visited: () => [...seen.keys()].sort((a, b) => a - b),
  };
}

/**
 * Prices with a market event's effect taken out. A captain sees that an
 * event is on but not when it ends, so treats its prices as passing.
 *
 * @param {Readonly<Prices>} prices
 * @param {{ modifiers: Readonly<Record<string, number>> }|null|undefined} event
 * @returns {Prices}
 */
export function steadyPrices(prices, event) {
  return Object.fromEntries(
    Object.entries(prices).map(([good, price]) => [
      good,
      Math.round(price / (event?.modifiers[good] ?? 1)),
    ])
  );
}
