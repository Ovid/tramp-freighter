import { NAVIGATION_CONFIG } from '@game/constants.js';
import { STAR_DATA } from '@game/data/star-data.js';
import { WORMHOLE_DATA } from '@game/data/wormhole-data.js';
import {
  calculateBaseJumpTime,
  calculateDistanceBetween,
} from '@game/utils/navigation-formulas.js';

/**
 * @typedef {object} WormholeGraph
 * @property {Map<number, Set<number>>} adjacencyMap
 * @property {Map<string, {hops: number, path: number[]}>} shortestPaths
 * @property {Map<number, string>} starNameMap
 * @property {Map<number, import('@game/state/game-state').StarSystem>} starByIdMap
 */

/**
 * Build a Map<systemId, Set<systemId>> from the wormhole pair array.
 * Each pair is bidirectional.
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
 * Build a Map<systemId, string> for fast name lookups.
 *
 * @param {import('@game/state/game-state').StarSystem[]} starData
 */
function buildStarNameMap(starData) {
  /** @type {Map<number, string>} */
  const map = new Map();
  for (const star of starData) {
    map.set(star.id, star.name);
  }
  return map;
}

/**
 * BFS from every node that appears in the adjacency map.
 * Stores shortest paths between all reachable pairs.
 *
 * Returns Map<"fromId-toId", { hops, path }>
 * where path is an array of system IDs from source to destination.
 *
 * @param {Map<number, Set<number>>} adjMap
 * @returns {WormholeGraph['shortestPaths']}
 */
function buildShortestPaths(adjMap) {
  /** @type {WormholeGraph['shortestPaths']} */
  const paths = new Map();
  const nodes = Array.from(adjMap.keys());

  for (const source of nodes) {
    // BFS from source
    /** @type {Map<number, {hops: number, parent: number|null}>} */
    const visited = new Map();
    visited.set(source, { hops: 0, parent: null });
    const queue = [source];

    // Every queued node was visited first, so the lookups below can't miss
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

    // Reconstruct paths from source to every visited node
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
 * Calculate total travel days along a path of system IDs.
 * Falls back to MIN_JUMP_DAYS per hop if star coordinate data is missing.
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
        starNameMap: buildStarNameMap(starData),
        starByIdMap: new Map(starData.map((s) => [s.id, s])),
      };
    }
    return graph;
  }

  /**
   * Get all systems directly connected to a given system via wormholes.
   *
   * @param {number} systemId - System ID to look up
   * @returns {number[]} Array of connected system IDs
   */
  function connectedSystems(systemId) {
    const { adjacencyMap } = getGraph();
    const neighbors = adjacencyMap.get(systemId);
    return neighbors ? Array.from(neighbors) : [];
  }

  /**
   * Get the shortest path between two systems.
   *
   * @param {number} fromId - Origin system ID
   * @param {number} toId - Destination system ID
   * @returns {{ hops: number, path: number[], systemNames: string[] } | null}
   *   null if no path exists between the systems
   */
  function shortestPath(fromId, toId) {
    const { starNameMap, shortestPaths } = getGraph();

    // Same system — zero-hop path
    if (fromId === toId) {
      const name = starNameMap.get(fromId) || `System ${fromId}`;
      return { hops: 0, path: [fromId], systemNames: [name] };
    }

    const key = `${fromId}-${toId}`;
    const cached = shortestPaths.get(key);
    if (!cached) return null;

    const systemNames = cached.path.map(
      (id) => starNameMap.get(id) || `System ${id}`
    );

    return { hops: cached.hops, path: [...cached.path], systemNames };
  }

  /**
   * Get all systems reachable from a given system within maxHops jumps.
   * Uses the pre-computed shortest paths rather than re-running BFS.
   *
   * @param {number} systemId - Origin system ID
   * @param {number} maxHops - Maximum number of jumps
   * @returns {{ systemId: number, hopCount: number, travelDays: number }[]}
   *   Array sorted by hopCount ascending, then systemId ascending
   */
  function reachableSystems(systemId, maxHops) {
    const { adjacencyMap, shortestPaths } = getGraph();

    if (maxHops <= 0) return [];
    if (!adjacencyMap.has(systemId)) return [];

    /** @type {{ systemId: number, hopCount: number, travelDays: number }[]} */
    const result = [];

    // Scan all pre-computed paths from this source
    const prefix = `${systemId}-`;
    for (const [key, value] of shortestPaths) {
      // Keys are "fromId-toId" — only consider paths from our source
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

    // Sort by hopCount ascending, then systemId ascending for stability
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
let graphCache = new WeakMap();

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

// The game's own map, for code that is not handed one
function getDefaultGraph() {
  return getWormholeGraph(STAR_DATA, WORMHOLE_DATA);
}

/**
 * Systems one wormhole from `systemId` on the game's map.
 *
 * @param {number} systemId
 * @returns {number[]}
 */
export function getConnectedSystems(systemId) {
  return getDefaultGraph().getConnectedSystems(systemId);
}

/**
 * Shortest path on the game's map; see createWormholeGraph.
 *
 * @param {number} fromId
 * @param {number} toId
 * @returns {{ hops: number, path: number[], systemNames: string[] } | null}
 */
export function getShortestPath(fromId, toId) {
  return getDefaultGraph().getShortestPath(fromId, toId);
}

/**
 * Systems within `maxHops` on the game's map; see createWormholeGraph.
 *
 * @param {number} systemId
 * @param {number} maxHops
 * @returns {{ systemId: number, hopCount: number, travelDays: number }[]}
 */
export function getReachableSystems(systemId, maxHops) {
  return getDefaultGraph().getReachableSystems(systemId, maxHops);
}

/**
 * Reset the cache — only for testing purposes.
 * Allows tests to re-initialize with mocked data.
 */
export function _resetCacheForTesting() {
  graphCache = new WeakMap();
}

/**
 * Gameplay targets (rumors, events) must be reachable by lane.
 * See paad/adrs/0002-gameplay-targets-wormhole-connected-systems.md.
 */
/** @param {number} systemId */
export function isWormholeConnected(systemId) {
  return getConnectedSystems(systemId).length > 0;
}
