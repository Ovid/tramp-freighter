import { describe, it, expect } from 'vitest';
import { NavigationSystem } from '@game/game-navigation.js';

// A small map whose links differ from the game's, so an answer that came
// from the game's own wormhole graph shows up as wrong here.
const STARS = [
  { id: 0, name: 'Hub', x: 0, y: 0, z: 0, type: 'G2V', st: 1 },
  { id: 1, name: 'Spoke', x: 10, y: 0, z: 0, type: 'G2V', st: 1 },
  { id: 2, name: 'Side', x: 0, y: 10, z: 0, type: 'M4V', st: 0 },
  { id: 3, name: 'Far', x: 20, y: 0, z: 0, type: 'M6V', st: 0 },
  { id: 4, name: 'Lost', x: 0, y: 0, z: 30, type: 'M6V', st: 0 },
];
const LINKS = [
  [0, 1],
  [0, 2],
  [1, 3],
];

describe('NavigationSystem routes through the wormholes it was given', () => {
  const nav = new NavigationSystem(STARS, LINKS);
  const days = (a, b) =>
    nav.calculateJumpTime(nav.calculateDistanceBetween(STARS[a], STARS[b]));

  it('routes Hub to Far through Spoke', () => {
    expect(nav.getRouteIndicator(0, 3)).toEqual({
      hops: 2,
      totalDays: days(0, 1) + days(1, 3),
    });
  });

  it('gives no route to a system with no wormholes', () => {
    expect(nav.getRouteIndicator(0, 4)).toBeNull();
  });
});
