/**
 * @fileoverview Draws the lanes between stars, coloured by whether the ship
 * has the fuel to jump along them.
 */

import * as THREE from 'three';

import { NAVIGATION_CONFIG } from '@game/constants/navigation.js';
import { VECTOR3_COMPONENTS, VISUAL_CONFIG } from '@game/render-config.js';
import { devLog } from '@game/utils/dev-logger.js';

import { laneTint } from './region-tint.js';

/**
 * @typedef {object} WormholeConnection
 * @property {number} systemId1
 * @property {number} systemId2
 * @property {THREE.LineSegments<THREE.BufferGeometry, THREE.LineBasicMaterial>} line
 * @property {import('./stars.js').StarObject} star1
 * @property {import('./stars.js').StarObject} star2
 */

// The live star map's connections, recoloured as fuel and location change
/** @type {WormholeConnection[]} */
const wormholeConnections = [];

/**
 * Determine connection color state based on fuel availability
 * Pure function for testability
 *
 * @param {number} currentFuel - Current fuel in units
 * @param {number} fuelCost - Fuel cost for the jump
 * @returns {'insufficient'|'warning'|'sufficient'} Color state
 * @internal
 */
export function determineConnectionColor(currentFuel, fuelCost) {
  if (currentFuel < fuelCost) {
    return 'insufficient';
  }
  return currentFuel - fuelCost <= NAVIGATION_CONFIG.FUEL_WARNING_REMAINING
    ? 'warning'
    : 'sufficient';
}

/**
 * Create wormhole connection lines with dynamic fuel-based coloring
 * @param {THREE.Scene} scene - The scene to add lines to
 * @param {import('@game/state/game-state').Wormhole[]} connections - Array of wormhole connections
 * @param {import('./stars.js').StarObject[]} starObjects - Array of star objects
 * @returns {WormholeConnection[]} Array of wormhole connection data
 */
export function createWormholeLines(scene, connections, starObjects) {
  // Each star map mount builds a new scene; entries from an earlier one point
  // at disposed lines and would be recoloured forever.
  wormholeConnections.length = 0;

  const starMap = new Map();
  starObjects.forEach((star) => {
    starMap.set(star.data.id, star);
  });

  let validConnections = 0;
  let invalidConnections = 0;

  connections.forEach((connection) => {
    if (!Array.isArray(connection) || connection.length !== 2) {
      console.warn('Invalid wormhole connection format:', connection);
      invalidConnections++;
      return;
    }

    const [id1, id2] = connection;
    const star1 = starMap.get(id1);
    const star2 = starMap.get(id2);

    if (!star1) {
      console.warn(
        `Wormhole connection references non-existent star ID: ${id1}`
      );
      invalidConnections++;
      return;
    }

    if (!star2) {
      console.warn(
        `Wormhole connection references non-existent star ID: ${id2}`
      );
      invalidConnections++;
      return;
    }

    // Only create visual lines for reachable connections
    if (star1.data.r === 1 && star2.data.r === 1) {
      // Create individual line geometry for each connection
      const positions = new Float32Array([
        star1.position.x,
        star1.position.y,
        star1.position.z,
        star2.position.x,
        star2.position.y,
        star2.position.z,
      ]);

      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute(
        'position',
        new THREE.BufferAttribute(positions, VECTOR3_COMPONENTS)
      );

      const material = new THREE.LineBasicMaterial({
        color: VISUAL_CONFIG.connectionColors.default,
        linewidth: 2,
        transparent: true,
        opacity: VISUAL_CONFIG.connectionOpacity.default,
      });

      const line = new THREE.LineSegments(geometry, material);
      scene.add(line);

      // Store connection data for fuel-based coloring
      wormholeConnections.push({
        systemId1: id1,
        systemId2: id2,
        line: line,
        star1: star1,
        star2: star2,
      });

      validConnections++;
    }
  });

  devLog(`Created ${validConnections} wormhole connections`);
  if (invalidConnections > 0) {
    console.warn(`Skipped ${invalidConnections} invalid wormhole connections`);
  }

  return wormholeConnections;
}

const DEFAULT_LANE_STYLE = {
  color: VISUAL_CONFIG.connectionColors.default,
  opacity: VISUAL_CONFIG.connectionOpacity.default,
};

/**
 * @param {WormholeConnection} conn
 * @returns {{ color: number, opacity: number }}
 */
function regionLaneStyle(conn) {
  const color = laneTint(conn.star1.data, conn.star2.data);
  return color === undefined
    ? VISUAL_CONFIG.regionNeutralLane
    : { color, opacity: VISUAL_CONFIG.connectionOpacity.default };
}

/**
 * Update wormhole connection colors based on current fuel availability
 *
 * Color coding provides visual feedback for jump feasibility:
 * - Green: sufficient fuel with comfortable margin
 * - Yellow: 20 fuel or less remaining after the jump (player should refuel soon)
 * - Red: the game would refuse the jump (not enough fuel, or a critically
 *   damaged ship)
 *
 * Colours come from the game's own jump preview, so engine wear, quirks,
 * upgrades and damage colour the line exactly as the jump will be judged.
 *
 * @param {Pick<import('@game/state/game-coordinator.js').GameCoordinator, 'previewJump'|'getCurrentSystem'|'getShip'>|null|undefined} game - The game coordinator
 * @param {boolean} [regionsView] - Tint the lanes away from the current star by region
 */
export function updateConnectionColors(game, regionsView = false) {
  if (!game?.previewJump) {
    return;
  }

  const currentSystemId = game.getCurrentSystem().id;
  const currentFuel = game.getShip().fuel;

  wormholeConnections.forEach((conn) => {
    if (
      conn.systemId1 !== currentSystemId &&
      conn.systemId2 !== currentSystemId
    ) {
      const { color, opacity } = regionsView
        ? regionLaneStyle(conn)
        : DEFAULT_LANE_STYLE;
      conn.line.material.color.setHex(color);
      conn.line.material.opacity = opacity;
      return;
    }

    const otherId =
      conn.systemId1 === currentSystemId ? conn.systemId2 : conn.systemId1;
    const { fuelCost, valid, code } = game.previewJump(otherId);
    // An open encounter blocks every jump only until it closes, and closing
    // it doesn't recolour the lanes; previewJump sets this code only on a
    // jump that is otherwise valid
    const colorState =
      valid || code === 'encounter_open'
        ? determineConnectionColor(currentFuel, fuelCost)
        : 'insufficient';
    conn.line.material.color.setHex(VISUAL_CONFIG.connectionColors[colorState]);
    conn.line.material.opacity = VISUAL_CONFIG.connectionOpacity.active;
  });
}
