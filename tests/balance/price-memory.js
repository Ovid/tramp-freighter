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
    // Copied, so a later change to the caller's prices can't rewrite what was
    // seen
    record: (systemId, day, prices) =>
      seen.set(systemId, { day, prices: { ...prices } }),
    get: (systemId) => seen.get(systemId),
    visited: () => [...seen.keys()].sort((a, b) => a - b),
  };
}

/**
 * Prices with a market event's effect taken out. A captain sees that an
 * event is on but not when it ends, so treats its prices as passing. The
 * game prices an evented good at one galaxy-wide event price, so its
 * steady price here can't be read back out of it: the price remembered
 * before the event stands, and a good with none is left out.
 *
 * @param {Readonly<Prices>} prices
 * @param {{ modifiers: Readonly<Record<string, number>> }|null|undefined} event
 * @param {Readonly<Prices>} [before] - Prices remembered here before
 * @returns {Prices}
 */
export function steadyPrices(prices, event, before = {}) {
  return Object.fromEntries(
    Object.entries(prices).flatMap(([good, price]) => {
      const evented = (event?.modifiers[good] ?? 1) !== 1;
      if (!evented) return [[good, price]];
      const old = before[good];
      return old === undefined ? [] : [[good, old]];
    })
  );
}
