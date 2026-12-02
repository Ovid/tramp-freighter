import { describe, it, expect, vi } from 'vitest';
import * as THREE from 'three';
import { zoomIn, zoomOut } from '@game/engine/scene.js';

const START_DISTANCE = 100;

function setup({ minDistance = 1, maxDistance = 1000 } = {}) {
  const camera = new THREE.PerspectiveCamera();
  camera.position.set(0, 0, START_DISTANCE);
  const controls = {
    target: new THREE.Vector3(),
    minDistance,
    maxDistance,
    update: vi.fn(),
  };
  const distance = () => camera.position.distanceTo(controls.target);
  return { camera, controls, distance };
}

describe('starmap zoom buttons', () => {
  it('zoom in moves the camera toward the target', () => {
    const { camera, controls, distance } = setup();
    zoomIn(camera, controls);
    expect(distance()).toBeLessThan(START_DISTANCE);
    expect(controls.update).toHaveBeenCalled();
  });

  it('zoom out moves the camera away from the target', () => {
    const { camera, controls, distance } = setup();
    zoomOut(camera, controls);
    expect(distance()).toBeGreaterThan(START_DISTANCE);
  });

  it('zoom in and out by one step are symmetric from the same distance', () => {
    const a = setup();
    const b = setup();
    zoomIn(a.camera, a.controls);
    zoomOut(b.camera, b.controls);
    expect(START_DISTANCE - a.distance()).toBeCloseTo(
      b.distance() - START_DISTANCE
    );
  });

  it('does not zoom in past the near limit', () => {
    const { camera, controls, distance } = setup({
      minDistance: START_DISTANCE - 1,
    });
    zoomIn(camera, controls);
    expect(distance()).toBe(START_DISTANCE);
    expect(controls.update).not.toHaveBeenCalled();
  });

  it('does not zoom out past the far limit', () => {
    const { camera, controls, distance } = setup({
      maxDistance: START_DISTANCE + 1,
    });
    zoomOut(camera, controls);
    expect(distance()).toBe(START_DISTANCE);
  });

  it('a camera beyond the far limit can still zoom in', () => {
    const { camera, controls, distance } = setup({
      maxDistance: START_DISTANCE / 2,
    });
    zoomIn(camera, controls);
    expect(distance()).toBeLessThan(START_DISTANCE);
  });

  it('does nothing without controls', () => {
    const { camera } = setup();
    zoomIn(camera, null);
    zoomOut(camera, null);
    expect(camera.position.z).toBe(START_DISTANCE);
  });
});
