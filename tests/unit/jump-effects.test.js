// @vitest-environment jsdom
import { describe, it, expect, beforeEach } from 'vitest';
import * as THREE from 'three';
import { JumpEffects } from '../../src/game/engine/jump-effects';
import { createWormholeLines } from '../../src/game/engine/wormholes';
import { LABEL_CONFIG } from '../../src/game/render-config';

const ORIGIN = new THREE.Vector3(0, 0, 0);
const DESTINATION = new THREE.Vector3(100, 0, 0);
const HEAD = new THREE.Vector3(0, 0, 0);
const TAIL = new THREE.Vector3(-1, 0, 0);

let scene;
let camera;
let effects;

/** Where a streak's bright end or faded tip is drawn, along the lane. */
const drawnX = (streak, point) => point.clone().applyMatrix4(streak.matrix).x;

beforeEach(() => {
  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera();
  camera.position.set(50, 0, 150);
  effects = new JumpEffects(scene);
  effects.start(ORIGIN, DESTINATION, camera);
});

describe('the ship in flight', () => {
  it('trails light behind it, back no further than the star it left', () => {
    effects.updateTravel(0.05, 0.1);
    expect(effects.ship.visible).toBe(true);
    expect(effects.ship.position.x).toBeCloseTo(5);
    expect(drawnX(effects.trail, HEAD)).toBeCloseTo(5);
    expect(drawnX(effects.trail, TAIL)).toBeCloseTo(0);

    effects.updateTravel(0.8, 1.6);
    expect(drawnX(effects.trail, HEAD)).toBeCloseTo(80);
    expect(drawnX(effects.trail, TAIL)).toBeGreaterThan(0);
    expect(drawnX(effects.trail, TAIL)).toBeLessThan(80);
  });

  it('lights the wormhole ahead, no further than the star it is bound for', () => {
    effects.updateTravel(0.5, 1);
    expect(drawnX(effects.laneAhead, HEAD)).toBeCloseTo(50);
    expect(drawnX(effects.laneAhead, TAIL)).toBeGreaterThan(50);

    effects.updateTravel(0.95, 1.9);
    expect(drawnX(effects.laneAhead, TAIL)).toBeCloseTo(100);
  });
});

// The light lies exactly along the lane's own line, so depth can't order them
it('draws its light over the lane and under the names', () => {
  const star = (id, position) => ({ data: { id, r: 1 }, position });
  const [{ line }] = createWormholeLines(
    scene,
    [[0, 1]],
    [star(0, ORIGIN), star(1, DESTINATION)]
  );
  for (const { renderOrder, material } of effects.objects) {
    expect(renderOrder).toBeGreaterThan(line.renderOrder);
    expect(renderOrder).toBeLessThan(LABEL_CONFIG.renderOrder);
    expect(material.depthTest).toBe(false);
  }
});

describe('leaving a star', () => {
  it('flashes at the star it leaves, and is over early in the flight', () => {
    effects.updateTravel(0.05, 0.05);
    expect(effects.flash.visible).toBe(true);
    expect(effects.flash.position.x).toBe(0);
    const early = effects.flash.material.opacity;

    effects.updateTravel(0.2, 0.2);
    expect(effects.flash.material.opacity).toBeLessThan(early);

    effects.updateTravel(0.6, 0.6);
    expect(effects.flash.visible).toBe(false);
  });
});

describe('reaching a star', () => {
  beforeEach(() => effects.updateTravel(1, 2));

  it('opens a ring at the star, and draws nothing once it has faded', () => {
    effects.updateArrival(0.1);
    expect(effects.ship.visible).toBe(false);
    expect(effects.ring.visible).toBe(true);
    expect(effects.ring.position.x).toBe(100);
    const early = effects.ring.scale.x;

    effects.updateArrival(0.4);
    expect(effects.ring.scale.x).toBeGreaterThan(early);

    effects.updateArrival(1);
    expect(effects.objects.filter((o) => o.visible)).toEqual([]);
  });

  it('draws the trail in after the ship', () => {
    effects.updateArrival(0.1);
    const early = drawnX(effects.trail, TAIL);
    expect(early).toBeLessThan(100);

    effects.updateArrival(0.4);
    expect(drawnX(effects.trail, TAIL)).toBeGreaterThan(early);
  });

  it('opens a smaller ring on a phone, in step with its narrower screen', () => {
    effects.updateArrival(0.4);
    const wide = effects.ring.scale.x;

    camera.aspect = 0.5;
    effects.start(ORIGIN, DESTINATION, camera);
    effects.updateArrival(0.4);
    expect(effects.ring.scale.x).toBeCloseTo(wide / 2);
  });
});
