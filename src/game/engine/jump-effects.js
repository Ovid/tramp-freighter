/** @fileoverview The light effects of a jump. */

import * as THREE from 'three';

import {
  JUMP_EFFECTS_CONFIG,
  VECTOR3_COMPONENTS,
} from '@game/render-config.js';

import { createStarTexture } from './stars.js';

/** @typedef {THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>} Streak */

/**
 * @param {THREE.Texture} texture
 * @param {number} color
 * @returns {THREE.Sprite} a hidden glow that adds its light to what is behind it
 */
function createGlow(texture, color) {
  const glow = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: texture,
      color,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthTest: false,
      depthWrite: false,
      fog: false,
    })
  );
  glow.visible = false;
  return glow;
}

/**
 * @param {number} color
 * @returns {Streak} a hidden sliver of light, bright at its head (the origin)
 *   and faded out at its tail, one unit back along -X
 */
function createStreak(color) {
  const geometry = new THREE.BufferGeometry();
  // Two triangles, each the tail, one edge of the head, and the head's centre
  // prettier-ignore
  const positions = [
    -1, 0, 0,
    0, 1, 0,
    0, 0, 0,
    -1, 0, 0,
    0, -1, 0,
    0, 0, 0,
  ];
  // Additive blending draws black as nothing, so only the head's centre is lit
  // prettier-ignore
  const colors = [
    0, 0, 0,
    0, 0, 0,
    1, 1, 1,
    0, 0, 0,
    0, 0, 0,
    1, 1, 1,
  ];
  geometry.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(positions, VECTOR3_COMPONENTS)
  );
  geometry.setAttribute(
    'color',
    new THREE.Float32BufferAttribute(colors, VECTOR3_COMPONENTS)
  );

  const streak = new THREE.Mesh(
    geometry,
    new THREE.MeshBasicMaterial({
      color,
      vertexColors: true,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthTest: false,
      depthWrite: false,
      side: THREE.DoubleSide,
      // Fog would tint the black edges, and additive blending would show it
      fog: false,
    })
  );
  streak.matrixAutoUpdate = false;
  streak.visible = false;
  return streak;
}

/**
 * The light a jump throws along its lane. Purely visual: the caller owns the
 * clock and the camera, and says how far the ship has got.
 */
export class JumpEffects {
  /** @param {THREE.Scene} scene */
  constructor(scene) {
    this.scene = scene;
    this.glowTexture = createStarTexture();

    this.ship = createGlow(
      this.glowTexture,
      JUMP_EFFECTS_CONFIG.SHIP_CORE_COLOR
    );
    this.halo = createGlow(
      this.glowTexture,
      JUMP_EFFECTS_CONFIG.SHIP_HALO_COLOR
    );
    this.flash = createGlow(this.glowTexture, JUMP_EFFECTS_CONFIG.FLASH_COLOR);
    this.ring = createGlow(
      createStarTexture(JUMP_EFFECTS_CONFIG.RING_STOPS),
      JUMP_EFFECTS_CONFIG.RING_COLOR
    );
    this.trail = createStreak(JUMP_EFFECTS_CONFIG.TRAIL_COLOR);
    this.laneAhead = createStreak(JUMP_EFFECTS_CONFIG.LANE_LIGHT_COLOR);
    this.laneBehind = createStreak(JUMP_EFFECTS_CONFIG.LANE_LIGHT_COLOR);

    this.objects = [
      this.ship,
      this.halo,
      this.trail,
      this.laneAhead,
      this.laneBehind,
      this.flash,
      this.ring,
    ];
    // The light lies along the lane's own line, so without a set order three.js
    // may draw the line on top
    for (const object of this.objects) {
      object.renderOrder = JUMP_EFFECTS_CONFIG.RENDER_ORDER;
    }
    this.scene.add(...this.objects);

    this._origin = new THREE.Vector3();
    this._destination = new THREE.Vector3();
    this._direction = new THREE.Vector3();
    this._laneLength = 0;
    this._travelled = 0;
    this._scale = 1;
    /** @type {THREE.PerspectiveCamera|null} */
    this._camera = null;

    // Reused every frame
    this._axisX = new THREE.Vector3();
    this._axisY = new THREE.Vector3();
    this._axisZ = new THREE.Vector3();
  }

  /**
   * Set up a jump. Call it once the camera has settled on its side view, whose
   * distance from the lane sets the size of everything, and again if that
   * distance changes.
   *
   * @param {THREE.Vector3} origin
   * @param {THREE.Vector3} destination
   * @param {THREE.PerspectiveCamera} camera
   */
  start(origin, destination, camera) {
    this._origin.copy(origin);
    this._destination.copy(destination);
    this._direction.subVectors(destination, origin);
    this._laneLength = this._direction.length();
    this._direction.normalize();
    this._camera = camera;

    this._axisX.addVectors(origin, destination).divideScalar(2);
    this._scale =
      camera.position.distanceTo(this._axisX) /
      JUMP_EFFECTS_CONFIG.REFERENCE_DISTANCE;
    this.ship.scale.setScalar(this._scale * JUMP_EFFECTS_CONFIG.SHIP_CORE_SIZE);
    this.halo.scale.setScalar(this._scale * JUMP_EFFECTS_CONFIG.SHIP_HALO_SIZE);
  }

  /**
   * @param {number} progress - Fraction of the lane travelled
   * @param {number} elapsed - Seconds since the ship left
   */
  updateTravel(progress, elapsed) {
    this._travelled = progress;
    this.ship.position.lerpVectors(this._origin, this._destination, progress);
    this.halo.position.copy(this.ship.position);
    this.ship.visible = true;
    this.halo.visible = true;

    this._layWake(
      Math.min(progress, JUMP_EFFECTS_CONFIG.TRAIL_LENGTH),
      Math.min(progress, JUMP_EFFECTS_CONFIG.LANE_BEHIND_LENGTH)
    );
    this._layStreak(
      this.laneAhead,
      Math.min(1 - progress, JUMP_EFFECTS_CONFIG.LANE_AHEAD_LENGTH),
      JUMP_EFFECTS_CONFIG.LANE_LIGHT_HALF_WIDTH
    );
    this._drawBurst(
      this.flash,
      this._origin,
      elapsed / JUMP_EFFECTS_CONFIG.DEPARTURE_DURATION,
      JUMP_EFFECTS_CONFIG.FLASH_SIZE
    );
  }

  /**
   * Draw the ring opening at the destination while the ship's wake runs into
   * it. Leaves nothing visible once ARRIVAL_DURATION has passed.
   *
   * @param {number} elapsed - Seconds since the ship arrived
   */
  updateArrival(elapsed) {
    this.ship.position.copy(this._destination);
    this._drawBurst(
      this.ring,
      this._destination,
      this._runWakeIn(elapsed),
      JUMP_EFFECTS_CONFIG.RING_SIZE
    );
  }

  /**
   * Put the ship's lights out where it is, while its wake runs into that point.
   * Leaves nothing visible once ARRIVAL_DURATION has passed.
   *
   * @param {number} elapsed - Seconds since the ship was lost
   */
  updateLoss(elapsed) {
    this._runWakeIn(elapsed);
  }

  /**
   * @param {number} elapsed - Seconds since the flight ended
   * @returns {number} Fraction of ARRIVAL_DURATION gone, at most 1
   */
  _runWakeIn(elapsed) {
    const progress = Math.min(
      elapsed / JUMP_EFFECTS_CONFIG.ARRIVAL_DURATION,
      1
    );
    this.ship.visible = false;
    this.halo.visible = false;
    this.laneAhead.visible = false;
    this.flash.visible = false;

    const remaining = 1 - progress;
    // A ship lost early has a wake shorter than the full length
    this._layWake(
      Math.min(this._travelled, remaining * JUMP_EFFECTS_CONFIG.TRAIL_LENGTH),
      Math.min(
        this._travelled,
        remaining * JUMP_EFFECTS_CONFIG.LANE_BEHIND_LENGTH
      )
    );
    return progress;
  }

  /**
   * @param {number} trailLength - Fraction of the lane
   * @param {number} laneLength - Fraction of the lane still lit behind the ship
   */
  _layWake(trailLength, laneLength) {
    this._layStreak(
      this.trail,
      -trailLength,
      JUMP_EFFECTS_CONFIG.TRAIL_HALF_WIDTH
    );
    this._layStreak(
      this.laneBehind,
      -laneLength,
      JUMP_EFFECTS_CONFIG.LANE_LIGHT_HALF_WIDTH
    );
  }

  /**
   * Draw a burst of light that starts bright, then swells and fades.
   *
   * @param {THREE.Sprite} burst
   * @param {THREE.Vector3} position
   * @param {number} progress - Fraction of the burst gone; hidden from 1
   * @param {number} size - Full width, in map units seen from the reference
   *   distance
   */
  _drawBurst(burst, position, progress, size) {
    burst.visible = progress < 1;
    if (!burst.visible || !this._camera) return;
    const remaining = 1 - progress;
    burst.position.copy(position);
    // Eased out: fast at first, like a shock wave losing speed
    const swell = 1 - remaining * remaining;
    // Bursts are wide enough to run off a screen narrower than it is tall. Read
    // every frame, because a phone can be turned mid-jump
    const fit = Math.min(this._camera.aspect, 1);
    burst.scale.setScalar(size * this._scale * fit * swell);
    burst.material.opacity = remaining;
  }

  /**
   * Lay a streak along the lane with its head at the ship, turned to face the
   * camera.
   *
   * @param {Streak} streak
   * @param {number} reach - Fraction of the lane the tail lies from the ship:
   *   negative behind it, positive ahead
   * @param {number} halfWidth - Map units seen from the reference distance
   */
  _layStreak(streak, reach, halfWidth) {
    const length = Math.abs(reach) * this._laneLength;
    streak.visible = length > 0;
    if (!streak.visible || !this._camera) return;

    // The tail is at -X, so X points from the tail to the head
    this._axisX.copy(this._direction).multiplyScalar(-Math.sign(reach));
    this._axisZ.subVectors(this._camera.position, this.ship.position);
    this._axisY.crossVectors(this._axisZ, this._axisX).normalize();
    this._axisZ.crossVectors(this._axisX, this._axisY);

    this._axisX.multiplyScalar(length);
    this._axisY.multiplyScalar(halfWidth * this._scale);
    streak.matrix
      .makeBasis(this._axisX, this._axisY, this._axisZ)
      .setPosition(this.ship.position);
    streak.matrixWorldNeedsUpdate = true;
  }

  hide() {
    for (const object of this.objects) object.visible = false;
  }

  /** Take the lights out of the scene and free their GPU memory. */
  dispose() {
    for (const object of this.objects) {
      object.geometry.dispose();
      object.material.map?.dispose();
      object.material.dispose();
    }
    this.scene.remove(...this.objects);
  }
}
