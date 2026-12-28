/**
 * @fileoverview The jump animation: its timing, its camera moves, and the
 * input lock that holds while it plays.
 */

import * as THREE from 'three';

import { MS_PER_SECOND } from '@game/constants/game.js';
import { ANIMATION_CONFIG } from '@game/render-config.js';
import { devWarn } from '@game/utils/dev-logger.js';
import { calculateDistanceBetween } from '@game/utils/navigation-formulas.js';
import { SeededRandom } from '@game/utils/seeded-random.js';

import { JumpEffects } from './jump-effects.js';

/** @internal */
export class AnimationTimingCalculator {
  /**
   * Returns the travel time in seconds. It grows linearly with distance from
   * MIN_DISTANCE to MAX_DISTANCE, and is flat outside them.
   *
   * @param {number} distanceLY
   * @returns {number}
   */
  static calculateTravelDuration(distanceLY) {
    const {
      MIN_TRAVEL_DURATION,
      MAX_TRAVEL_DURATION,
      MIN_DISTANCE,
      MAX_DISTANCE,
    } = ANIMATION_CONFIG;

    const clampedDistance = Math.max(
      MIN_DISTANCE,
      Math.min(distanceLY, MAX_DISTANCE)
    );

    const t = (clampedDistance - MIN_DISTANCE) / (MAX_DISTANCE - MIN_DISTANCE);

    return (
      MIN_TRAVEL_DURATION + (MAX_TRAVEL_DURATION - MIN_TRAVEL_DURATION) * t
    );
  }

  /** @returns {number} Seconds */
  static calculateZoomDuration() {
    return ANIMATION_CONFIG.ZOOM_DURATION;
  }

  /**
   * Returns the seconds the zoom-in, travel, and zoom-out take together.
   *
   * @param {number} distanceLY
   * @returns {number}
   */
  static calculateTotalDuration(distanceLY) {
    const zoomIn = this.calculateZoomDuration();
    const travel = this.calculateTravelDuration(distanceLY);
    const zoomOut = this.calculateZoomDuration();
    return zoomIn + travel + zoomOut;
  }
}

/**
 * Returns how much of the lane the ship covers on a jump that loses it, as a
 * fraction. The same jump on the same day always gives the same answer.
 *
 * @param {number} originSystemId
 * @param {number} destinationSystemId
 * @param {number} gameDay
 * @returns {number}
 */
export function jumpReach(originSystemId, destinationSystemId, gameDay) {
  const { MIN_LOSS_REACH, MAX_LOSS_REACH } = ANIMATION_CONFIG;
  return new SeededRandom(
    `loss_${gameDay}_${originSystemId}_${destinationSystemId}`
  ).nextFloat(MIN_LOSS_REACH, MAX_LOSS_REACH);
}

class EasingFunctions {
  /**
   * @param {number} t - 0 to 1
   * @returns {number} 0 to 1, slow at both ends
   */
  static easeInOutCubic(t) {
    // eslint-disable-next-line no-magic-numbers -- textbook curve, not tuning values
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }
}

/** Turns the camera controls off while a jump animates. */
class InputLockManager {
  /** @param {import('three/examples/jsm/controls/OrbitControls.js').OrbitControls} controls */
  constructor(controls) {
    this.controls = controls;
    this.isLocked = false;
    /** @type {boolean|null} */
    this.originalControlsEnabled = null;
  }

  lock() {
    if (this.isLocked) return;

    this.isLocked = true;
    this.originalControlsEnabled = this.controls.enabled;
    this.controls.enabled = false;
  }

  /** Puts the controls back as lock() found them, which may be disabled. */
  unlock() {
    if (!this.isLocked) return;

    this.isLocked = false;
    if (this.originalControlsEnabled !== null) {
      this.controls.enabled = this.originalControlsEnabled;
    }
  }

  isInputLocked() {
    return this.isLocked;
  }
}

/**
 * Plays a jump: the camera's zooms, the ship's travel, and the input lock
 * around them.
 */
export class JumpAnimationSystem {
  /**
   * @param {THREE.Scene} scene
   * @param {THREE.PerspectiveCamera} camera
   * @param {import('three/examples/jsm/controls/OrbitControls.js').OrbitControls} controls
   * @param {import('@game/state/game-state').StarSystem[]} starData
   * @param {() => boolean} prefersReducedMotion - Returns the live OS reduce-motion setting
   * @param {() => void} onUnexpectedError - Tells the player a jump animation failed
   */
  constructor(
    scene,
    camera,
    controls,
    starData,
    prefersReducedMotion,
    onUnexpectedError
  ) {
    this.scene = scene;
    this.onUnexpectedError = onUnexpectedError;
    this.camera = camera;
    this.controls = controls;
    this.starData = starData;
    this.prefersReducedMotion = prefersReducedMotion;
    this.isAnimating = false;

    this.effects = new JumpEffects(scene);

    this.inputLockManager = new InputLockManager(controls);

    this.originalCameraState = null;

    // Every vector here is reused, so that no animation frame allocates
    this._tempVec1 = new THREE.Vector3();
    this._tempVec2 = new THREE.Vector3();
    this._tempVec3 = new THREE.Vector3();
    this._tempVec4 = new THREE.Vector3();

    // Not temp vectors: refitting the side view mid-transition overwrites those
    this._transitionStartPosition = new THREE.Vector3();
    this._transitionStartLookAt = new THREE.Vector3();

    this._sideViewPosition = new THREE.Vector3();
    this._sideViewLookAt = new THREE.Vector3();

    this._storedCameraPosition = new THREE.Vector3();
    this._storedCameraTarget = new THREE.Vector3();

    this._driftAxis = new THREE.Vector3(0, 1, 0);
    this._driftStart = new THREE.Vector3();
    // The screen shape the side view was last worked out for
    this._framedAspect = camera.aspect;
  }

  /**
   * Returns a camera placement beside the lane, level with its midpoint and far
   * enough back to show both stars. The vectors returned are this object's own,
   * and the next call overwrites them.
   *
   * @param {THREE.Vector3} originPos
   * @param {THREE.Vector3} destPos
   * @param {number} mapDistance - Distance between the stars in map units
   * @returns {{ position: THREE.Vector3, lookAt: THREE.Vector3 }}
   */
  calculateSideViewPosition(originPos, destPos, mapDistance) {
    this._tempVec1.addVectors(originPos, destPos).divideScalar(2);

    this._tempVec2.subVectors(destPos, originPos).normalize();

    this._tempVec3.set(0, 1, 0).crossVectors(this._tempVec2, this._tempVec3);

    // A lane parallel to the up vector gives a zero cross product
    if (this._tempVec3.lengthSq() < ANIMATION_CONFIG.VECTOR_EPSILON) {
      this._tempVec3.set(0, 0, 1).crossVectors(this._tempVec2, this._tempVec3);
    }

    this._tempVec3.normalize();

    this._framedAspect = this.camera.aspect;

    const baseDistance =
      mapDistance * ANIMATION_CONFIG.SIDE_VIEW_DISTANCE_MULTIPLIER;
    // The camera is level with the lane's midpoint, so only the lane's
    // horizontal run takes up screen width
    const laneWidth = Math.hypot(
      destPos.x - originPos.x,
      destPos.z - originPos.z
    );
    const viewWidthPerUnit =
      2 *
      Math.tan(THREE.MathUtils.degToRad(this.camera.fov) / 2) *
      this.camera.aspect;
    const cameraDistance = Math.max(
      baseDistance,
      ANIMATION_CONFIG.MIN_SIDE_VIEW_DISTANCE,
      laneWidth / (viewWidthPerUnit * ANIMATION_CONFIG.SIDE_VIEW_MAX_LANE_WIDTH)
    );

    this._tempVec4
      .copy(this._tempVec1)
      .addScaledVector(this._tempVec3, cameraDistance);

    this._sideViewPosition.copy(this._tempVec4);
    this._sideViewLookAt.copy(this._tempVec1);

    return {
      position: this._sideViewPosition,
      lookAt: this._sideViewLookAt,
    };
  }

  /**
   * Returns whether the screen has changed shape since the side view was last
   * worked out, as when a phone is turned mid-jump. If it has, updates in place
   * the vectors calculateSideViewPosition returned.
   *
   * @param {THREE.Vector3} originPos
   * @param {THREE.Vector3} destPos
   * @returns {boolean}
   */
  _refitSideView(originPos, destPos) {
    if (this.camera.aspect === this._framedAspect) return false;
    this.calculateSideViewPosition(
      originPos,
      destPos,
      originPos.distanceTo(destPos)
    );
    return true;
  }

  _storeCameraState() {
    this._storedCameraPosition.copy(this.camera.position);
    this._storedCameraTarget.copy(this.controls.target);
    this.originalCameraState = {
      position: this._storedCameraPosition,
      target: this._storedCameraTarget,
    };
  }

  /** Does nothing if no camera state is stored. */
  _restoreCameraState() {
    if (this.originalCameraState) {
      this.camera.position.copy(this.originalCameraState.position);
      this.controls.target.copy(this.originalCameraState.target);
      this.controls.update();
      this.originalCameraState = null;
    }
  }

  /**
   * Moves the camera to a new position and look-at point, easing in and out.
   * Rejects if a frame throws.
   *
   * @param {THREE.Vector3} targetPosition - Read every frame
   * @param {THREE.Vector3} targetLookAt - Read every frame
   * @param {number} duration - Seconds
   * @param {Object} [hooks]
   * @param {() => void} [hooks.beforeFrame] - Called every frame before the camera
   *   is placed, so it can still move the target
   * @param {(elapsed: number) => void} [hooks.onFrame] - Called every frame once the
   *   camera is placed, with the seconds since the transition began
   * @returns {Promise<void>}
   */
  animateCameraTransition(
    targetPosition,
    targetLookAt,
    duration,
    { beforeFrame, onFrame } = {}
  ) {
    return new Promise((resolve, reject) => {
      const startPosition = this._transitionStartPosition.copy(
        this.camera.position
      );
      const startLookAt = this._transitionStartLookAt.copy(
        this.controls.target
      );

      const currentPosition = this._tempVec3;
      const currentLookAt = this._tempVec4;

      const startTime = performance.now();

      const animateCameraFrame = () => {
        try {
          const elapsed = (performance.now() - startTime) / MS_PER_SECOND;
          const progress = Math.min(elapsed / duration, 1.0);

          const easedProgress = EasingFunctions.easeInOutCubic(progress);

          beforeFrame?.();

          currentPosition
            .copy(startPosition)
            .lerp(targetPosition, easedProgress);
          this.camera.position.copy(currentPosition);

          currentLookAt.copy(startLookAt).lerp(targetLookAt, easedProgress);
          this.controls.target.copy(currentLookAt);

          this.controls.update();
          onFrame?.(elapsed);

          if (progress < 1.0) {
            requestAnimationFrame(animateCameraFrame);
          } else {
            resolve();
          }
        } catch (error) {
          // Without this a throw leaves the phase pending and finally never runs
          reject(error);
        }
      };

      requestAnimationFrame(animateCameraFrame);
    });
  }

  /**
   * Flies the ship along the lane at constant speed while the camera drifts.
   * Rejects if a frame throws.
   *
   * @param {THREE.Vector3} originPos
   * @param {THREE.Vector3} destPos
   * @param {number} duration - Seconds
   * @param {(() => void)|null} onNearEnd - Called once, when the encounter reveal
   *   threshold is reached
   * @param {number} [reach] - Fraction of the lane flown before the ship is lost
   * @returns {Promise<void>}
   */
  animateShipTravel(originPos, destPos, duration, onNearEnd = null, reach = 1) {
    this.effects.start(originPos, destPos, this.camera);
    this._driftStart.subVectors(this.camera.position, this.controls.target);
    return new Promise((resolve, reject) => {
      let nearEndFired = false;

      const startTime = performance.now();

      const animateShipFrame = () => {
        try {
          const elapsed = (performance.now() - startTime) / MS_PER_SECOND;
          const progress = Math.min(elapsed / duration, reach);

          if (
            !nearEndFired &&
            onNearEnd &&
            progress >= ANIMATION_CONFIG.ENCOUNTER_REVEAL_PROGRESS
          ) {
            nearEndFired = true;
            onNearEnd();
          }

          if (this._refitSideView(originPos, destPos)) {
            this._driftStart.subVectors(
              this._sideViewPosition,
              this._sideViewLookAt
            );
            this.camera.position.copy(this._sideViewPosition);
            this.effects.start(originPos, destPos, this.camera);
          }

          // Eased, because the zooms either side start and end at rest
          this.camera.position
            .copy(this._driftStart)
            .applyAxisAngle(
              this._driftAxis,
              ANIMATION_CONFIG.TRAVEL_DRIFT_ANGLE *
                EasingFunctions.easeInOutCubic(progress / reach)
            )
            .add(this.controls.target);
          this.controls.update();

          // Not eased: the ship's speed is constant
          this.effects.updateTravel(progress, elapsed);

          if (progress < reach) {
            requestAnimationFrame(animateShipFrame);
          } else {
            resolve();
          }
        } catch (error) {
          reject(error);
        }
      };

      requestAnimationFrame(animateShipFrame);
    });
  }

  /** Ends a failed jump: camera back, effects hidden, and input unlocked. */
  _cleanup() {
    this._restoreCameraState();

    this.effects.hide();

    this.inputLockManager.unlock();

    this.isAnimating = false;
  }

  /**
   * Returns both stars' positions, their distance apart, and the travel time
   * in seconds, or null for an unknown star. Only safe to call while no jump is
   * animating, since the animation reads the returned vectors until it ends.
   *
   * @param {number} originSystemId
   * @param {number} destinationSystemId
   * @returns {{origin: THREE.Vector3, destination: THREE.Vector3,
   *   mapDistance: number, travelDuration: number}|null}
   */
  _loadJumpPath(originSystemId, destinationSystemId) {
    const originSystem = this.starData.find((s) => s.id === originSystemId);
    const destinationSystem = this.starData.find(
      (s) => s.id === destinationSystemId
    );
    if (!originSystem || !destinationSystem) return null;

    // Not temp vectors: the animation holds these across its async phases
    if (!this._jumpOriginPos) {
      this._jumpOriginPos = new THREE.Vector3();
    }
    if (!this._jumpDestPos) {
      this._jumpDestPos = new THREE.Vector3();
    }
    const origin = this._jumpOriginPos.set(
      originSystem.x,
      originSystem.y,
      originSystem.z
    );
    const destination = this._jumpDestPos.set(
      destinationSystem.x,
      destinationSystem.y,
      destinationSystem.z
    );
    return {
      origin,
      destination,
      mapDistance: origin.distanceTo(destination),
      travelDuration: AnimationTimingCalculator.calculateTravelDuration(
        calculateDistanceBetween(originSystem, destinationSystem)
      ),
    };
  }

  /**
   * @param {number} originSystemId
   * @param {number} destinationSystemId
   * @param {number} [reach] - From jumpReach, for a jump that loses the ship
   * @returns {number|null} seconds from the start of the animation until the
   *   ship arrives or is lost, or null when no animation will play
   */
  secondsToArrival(originSystemId, destinationSystemId, reach = 1) {
    if (this.isAnimating || this.prefersReducedMotion()) return null;
    const path = this._loadJumpPath(originSystemId, destinationSystemId);
    if (!path) return null;
    return (
      AnimationTimingCalculator.calculateZoomDuration() +
      path.travelDuration * reach
    );
  }

  /**
   * Plays the whole jump, and resolves when it ends. Does nothing if a jump is
   * already playing; under reduced motion it only calls `onTravelNearEnd`. A
   * failure is reported through `onUnexpectedError` and never rejects.
   *
   * Update the game state before calling this, so an interrupted animation
   * loses no progress.
   *
   * @param {number} originSystemId
   * @param {number} destinationSystemId
   * @param {(() => void)|null} onTravelNearEnd - Called once, when the ship
   *   reaches the encounter reveal threshold; never, if the animation fails or
   *   the ship is lost first
   * @param {number} [reach] - From jumpReach, for a jump that loses the ship
   * @returns {Promise<void>}
   */
  async playJumpAnimation(
    originSystemId,
    destinationSystemId,
    onTravelNearEnd = null,
    reach = 1
  ) {
    if (this.isAnimating) {
      devWarn('Animation already in progress, ignoring request');
      return;
    }

    // The zoom/pan sequence is a vestibular trigger
    if (this.prefersReducedMotion()) {
      onTravelNearEnd?.();
      return;
    }

    this.isAnimating = true;

    // Logged on failure, to say where it happened
    let phase = 'setup';
    try {
      const path = this._loadJumpPath(originSystemId, destinationSystemId);
      if (!path) {
        throw new Error(
          `Invalid system IDs: origin=${originSystemId}, destination=${destinationSystemId}`
        );
      }
      const { origin, destination, mapDistance, travelDuration } = path;

      this._storeCameraState();

      this.inputLockManager.lock();

      phase = 'zoom-in';
      const sideView = this.calculateSideViewPosition(
        origin,
        destination,
        mapDistance
      );
      const zoomInDuration = AnimationTimingCalculator.calculateZoomDuration();
      await this.animateCameraTransition(
        sideView.position,
        sideView.lookAt,
        zoomInDuration,
        { beforeFrame: () => this._refitSideView(origin, destination) }
      );

      phase = 'ship travel';
      await this.animateShipTravel(
        origin,
        destination,
        travelDuration,
        onTravelNearEnd,
        reach
      );

      phase = 'zoom-out';
      if (this.originalCameraState) {
        const zoomDuration = AnimationTimingCalculator.calculateZoomDuration();
        await this.animateCameraTransition(
          this.originalCameraState.position,
          this.originalCameraState.target,
          zoomDuration,
          {
            onFrame: (elapsed) =>
              reach < 1
                ? this.effects.updateLoss(elapsed)
                : this.effects.updateArrival(elapsed),
          }
        );
      }

      this._restoreCameraState();
    } catch (error) {
      console.error(`Jump animation error during ${phase}:`, error);
      // Otherwise the player just sees the animation skip, with no reason
      this.onUnexpectedError();

      this._cleanup();
    } finally {
      this.inputLockManager.unlock();
      this.isAnimating = false;
    }
  }

  /**
   * Frees the GPU memory the jump's effects hold. Doesn't stop a jump that is
   * playing.
   */
  dispose() {
    this.effects.dispose();
  }
}
