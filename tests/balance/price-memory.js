/**
 * What a bot remembers of each market: the prices it saw when it last
 * docked there. Unlike the game's priceKnowledge, it does not follow the
 * market afterwards.
 */

/** @typedef {Record<string, number>} Prices */
/**
 * @typedef {object} PriceMemory
 * @property {(systemId: number, day: number, prices: Readonly<Prices>) => void} record
 * @property {(systemId: number) => { day: number, prices: Prices, spikes?: string[] }|undefined} get -
 *   spikes: the goods priced by a market event, known only withSpikes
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

/**
 * The memory of a captain who also reads Market Data: at each station already
 * visited, a good under a market event shows its live price. Every other price
 * stays as last seen, so a bot with this memory differs from one without it
 * only in what it knows of events. When an event ends is not shown, as a
 * captain without the sensor upgrade can't see it.
 *
 * @param {import('./policy.js').Game} game
 * @param {PriceMemory} memory
 * @returns {PriceMemory}
 */
export function withSpikes(game, memory) {
  return {
    ...memory,
    get(systemId) {
      const entry = memory.get(systemId);
      const live = game.getPriceKnowledge()[systemId]?.prices;
      const event = game.getActiveEventForSystem(systemId);
      if (!entry || !live || !event) return entry;
      const prices = { ...entry.prices };
      const spikes = [];
      for (const [good, modifier] of Object.entries(event.modifiers)) {
        const price = live[good];
        if (modifier === 1 || price === undefined) continue;
        prices[good] = price;
        spikes.push(good);
      }
      return { ...entry, prices, spikes };
    },
  };
}
