import { describe, it, expect } from 'vitest';
import { NavigationSystem } from '@game/game-navigation.js';
import { STAR_DATA } from '@game/data/star-data.js';
import { WORMHOLE_DATA } from '@game/data/wormhole-data.js';
import { getWormholeGraph } from '@game/utils/wormhole-graph.js';
import {
  generateMissionBoard,
  getReachableSystems,
} from '@game/mission-generator.js';
import { MISSION_CONFIG } from '@game/constants/missions.js';

const STARS = [
  { id: 0, name: 'Sol', x: 0, y: 0, z: 0, type: 'G2V', st: 1 },
  { id: 2, name: 'Barnard', x: 0, y: 10, z: 0, type: 'M4V', st: 0 },
  { id: 5, name: 'Wolf 359', x: 0, y: 0, z: 10, type: 'M6V', st: 0 },
];

// One all-pairs path table per star map, whoever asks for it.
describe('shared wormhole graph', () => {
  it('gives NavigationSystem the same graph as the rest of the game', () => {
    const nav = new NavigationSystem(STAR_DATA, WORMHOLE_DATA);
    expect(nav.graph).toBe(getWormholeGraph(STAR_DATA, WORMHOLE_DATA));
  });

  it('builds a separate graph for a different map', () => {
    expect(getWormholeGraph(STARS, [[0, 2]])).not.toBe(
      getWormholeGraph(STAR_DATA, WORMHOLE_DATA)
    );
  });
});

// Custom maps must take the same path as the game's map: reachable systems
// in hop then id order, and duplicate wormhole pairs counted once.
describe('mission generator on a custom map', () => {
  it('orders reachable systems by hop count, then id', () => {
    const wormholes = [
      [0, 5],
      [0, 2],
    ];
    expect(
      getReachableSystems(0, wormholes, 1, STARS).map((r) => r.systemId)
    ).toEqual([2, 5]);
  });

  it('sizes the board by distinct neighbours', () => {
    const once = [[0, 2]];
    const repeated = Array.from({ length: MISSION_CONFIG.BOARD_SIZE }, () => [
      0, 2,
    ]);
    const rng = () => 0.5;
    expect(generateMissionBoard(0, STARS, repeated, 'safe', rng)).toHaveLength(
      generateMissionBoard(0, STARS, once, 'safe', rng).length
    );
  });
});
