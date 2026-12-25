/**
 * @fileoverview Shortest routes through the wormhole network, counted in
 * jumps.
 */

import { SOL_SYSTEM_ID } from '@game/constants/game.js';
import { NAVIGATION_CONFIG } from '@game/constants/navigation.js';
import {
  calculateBaseJumpTime,
  calculateDistanceBetween,
} from '@game/utils/navigation-formulas.js';

/**
 * @typedef {object} WormholeGraph
 * @property {Map<number, Set<number>>} adjacencyMap
 * @property {Map<string, {hops: number, path: number[]}>} shortestPaths - By
 *   "fromId-toId"; a path includes both ends. A pair with no route, or of one
 *   system with itself, has no entry
 * @property {Map<number, import('@game/state/game-state').StarSystem>} starByIdMap
 */

/**
 * The systems one jump from each system. A wormhole works both ways.
 *
 * @param {import('@game/state/game-state').Wormhole[]} wormholeData
 */
function buildAdjacencyMap(wormholeData) {
  /** @type {Map<number, Set<number>>} */
  const map = new Map();
  /** @param {number} id */
  const neighbours = (id) => {
    let set = map.get(id);
    if (!set) {
      set = new Set();
      map.set(id, set);
    }
    return set;
  };

  for (const [a, b] of wormholeData) {
    neighbours(a).add(b);
    neighbours(b).add(a);
  }

  return map;
}

/**
 * The shortest path between every pair of connected systems.
 *
 * @param {Map<number, Set<number>>} adjMap
 * @returns {WormholeGraph['shortestPaths']}
 */
function buildShortestPaths(adjMap) {
  /** @type {WormholeGraph['shortestPaths']} */
  const paths = new Map();
  const nodes = Array.from(adjMap.keys());

  for (const source of nodes) {
    /** @type {Map<number, {hops: number, parent: number|null}>} */
    const visited = new Map();
    visited.set(source, { hops: 0, parent: null });
    const queue = [source];

    // Every queued node was visited first, so looking one up can't miss
    for (
      let current = queue.shift();
      current !== undefined;
      current = queue.shift()
    ) {
      const currentHops = /** @type {{hops: number}} */ (visited.get(current))
        .hops;
      const neighbors = adjMap.get(current);

      if (!neighbors) continue;

      for (const neighbor of neighbors) {
        if (!visited.has(neighbor)) {
          visited.set(neighbor, { hops: currentHops + 1, parent: current });
          queue.push(neighbor);
        }
      }
    }

    for (const [dest, info] of visited) {
      if (dest === source) continue;

      const path = [];
      /** @type {number|null} */
      let node = dest;
      while (node !== null) {
        path.push(node);
        node = /** @type {{parent: number|null}} */ (visited.get(node)).parent;
      }
      path.reverse();

      paths.set(`${source}-${dest}`, { hops: info.hops, path });
    }
  }

  return paths;
}

/**
 * Total days to travel `path`. A hop to or from a star with no data counts as
 * MIN_JUMP_DAYS.
 *
 * @param {WormholeGraph['starByIdMap']} starByIdMap
 * @param {number[]} path
 */
function calculatePathTravelDays(starByIdMap, path) {
  let totalDays = 0;
  for (let i = 0; i < path.length - 1; i++) {
    // Both indexes are inside the path, as the loop bound keeps i + 1 there
    const from = starByIdMap.get(/** @type {number} */ (path[i]));
    const to = starByIdMap.get(/** @type {number} */ (path[i + 1]));
    if (from && to) {
      totalDays += calculateBaseJumpTime(calculateDistanceBetween(from, to));
    } else {
      totalDays += NAVIGATION_CONFIG.MIN_JUMP_DAYS;
    }
  }
  return totalDays;
}

/**
 * Lookups over one star map's wormholes. The graph is built on first use,
 * so a map that is never queried costs nothing.
 *
 * @param {import('@game/state/game-state').StarSystem[]} starData
 * @param {import('@game/state/game-state').Wormhole[]} wormholeData
 */
function createWormholeGraph(starData, wormholeData) {
  /** @type {WormholeGraph|null} */
  let graph = null;

  /** @returns {WormholeGraph} */
  function getGraph() {
    if (graph === null) {
      const adjacencyMap = buildAdjacencyMap(wormholeData);
      graph = {
        adjacencyMap,
        shortestPaths: buildShortestPaths(adjacencyMap),
        starByIdMap: new Map(starData.map((s) => [s.id, s])),
      };
    }
    return graph;
  }

  /**
   * Ids of the systems one jump away.
   *
   * @param {number} systemId
   * @returns {number[]}
   */
  function connectedSystems(systemId) {
    const { adjacencyMap } = getGraph();
    const neighbors = adjacencyMap.get(systemId);
    return neighbors ? Array.from(neighbors) : [];
  }

  /**
   * The shortest path, both ends included, or null if there is none.
   *
   * @param {number} fromId
   * @param {number} toId
   * @returns {{ hops: number, path: number[] } | null}
   */
  function shortestPath(fromId, toId) {
    const { shortestPaths } = getGraph();

    if (fromId === toId) return { hops: 0, path: [fromId] };

    const cached = shortestPaths.get(`${fromId}-${toId}`);
    if (!cached) return null;

    return { hops: cached.hops, path: [...cached.path] };
  }

  /**
   * The other systems within `maxHops` jumps, sorted by hopCount, then systemId.
   *
   * @param {number} systemId
   * @param {number} maxHops
   * @returns {{ systemId: number, hopCount: number, travelDays: number }[]}
   */
  function reachableSystems(systemId, maxHops) {
    const { adjacencyMap, shortestPaths } = getGraph();

    if (maxHops <= 0) return [];
    if (!adjacencyMap.has(systemId)) return [];

    /** @type {{ systemId: number, hopCount: number, travelDays: number }[]} */
    const result = [];

    const prefix = `${systemId}-`;
    for (const [key, value] of shortestPaths) {
      if (!key.startsWith(prefix)) continue;
      if (value.hops <= maxHops) {
        const destId = value.path.at(-1);
        if (destId === undefined) throw new Error(`Empty path for ${key}`);
        const travelDays = calculatePathTravelDays(
          getGraph().starByIdMap,
          value.path
        );
        result.push({ systemId: destId, hopCount: value.hops, travelDays });
      }
    }

    result.sort((a, b) => a.hopCount - b.hopCount || a.systemId - b.systemId);

    return result;
  }

  return {
    getConnectedSystems: connectedSystems,
    getShortestPath: shortestPath,
    getReachableSystems: reachableSystems,
  };
}

/** @typedef {ReturnType<typeof createWormholeGraph>} WormholeGraphApi */

// One graph per star map, so every caller of the same map shares one
// all-pairs path table. Keyed by array identity: the maps are never mutated.
/** @type {WeakMap<object, WeakMap<object, WormholeGraphApi>>} */
const graphCache = new WeakMap();

/**
 * The graph over these stars and wormholes, built once per pair of arrays.
 *
 * @param {import('@game/state/game-state').StarSystem[]} starData
 * @param {import('@game/state/game-state').Wormhole[]} wormholeData
 * @returns {WormholeGraphApi}
 */
export function getWormholeGraph(starData, wormholeData) {
  let byStars = graphCache.get(wormholeData);
  if (!byStars) {
    byStars = new WeakMap();
    graphCache.set(wormholeData, byStars);
  }
  let graph = byStars.get(starData);
  if (!graph) {
    graph = createWormholeGraph(starData, wormholeData);
    byStars.set(starData, graph);
  }
  return graph;
}

/**
 * Whether the player can jump to the system: it has a route from Sol, as
 * gameplay targets (rumors, events) require. A lane alone is not enough, since
 * some link only stars cut off from Sol. See paad/adrs/0002-gameplay-targets-wormhole-connected-systems.md.
 *
 * @param {number} systemId
 * @param {import('@game/state/game-state').StarSystem[]} starData
 * @param {import('@game/state/game-state').Wormhole[]} wormholeData
 */
export function isWormholeConnected(systemId, starData, wormholeData) {
  return (
    getWormholeGraph(starData, wormholeData).getShortestPath(
      SOL_SYSTEM_ID,
      systemId
    ) !== null
  );
}
