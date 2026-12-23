/**
 * Game Animation System
 *
 * Provides animation infrastructure for jump sequences and other visual effects.
 * Includes timing calculations, easing functions, and input management.
 */

import * as THREE from 'three';

import { MS_PER_SECOND } from '@game/constants/game.js';
import { ANIMATION_CONFIG } from '@game/render-config.js';
import { devWarn } from '@game/utils/dev-logger.js';
import { calculateDistanceBetween } from '@game/utils/navigation-formulas.js';

import { JumpEffects } from './jump-effects.js';

/**
 * Animation timing calculator
 *
 * Calculates appropriate animation durations based on distance and configuration.
 * Ensures animations feel appropriate for the game's pacing.
 * @internal
 */
export class AnimationTimingCalculator {
  /**
   * Calculate travel duration based on distance
   *
   * Uses linear interpolation between min and max durations based on distance.
   * Short jumps use minimum duration to ensure visibility.
   * Long jumps use maximum duration to prevent tedium.
   *
   * @param {number} distanceLY
   * @returns {number} Duration in seconds
   */
  static calculateTravelDuration(distanceLY) {
    const {
      MIN_TRAVEL_DURATION,
      MAX_TRAVEL_DURATION,
      MIN_DISTANCE,
      MAX_DISTANCE,
    } = ANIMATION_CONFIG;

    // Clamp to prevent negative durations and ensure animations don't exceed tedium threshold
    const clampedDistance = Math.max(
      MIN_DISTANCE,
      Math.min(distanceLY, MAX_DISTANCE)
    );

    // Linear scaling creates natural feel where longer jumps take proportionally longer
    const t = (clampedDistance - MIN_DISTANCE) / (MAX_DISTANCE - MIN_DISTANCE);

    return (
      MIN_TRAVEL_DURATION + (MAX_TRAVEL_DURATION - MIN_TRAVEL_DURATION) * t
    );
  }

  /**
   * Calculate zoom transition duration
   *
   * Fixed duration for all camera transitions to maintain consistent feel.
   *
   * @returns {number} Duration in seconds
   */
  static calculateZoomDuration() {
    return ANIMATION_CONFIG.ZOOM_DURATION;
  }

  /**
   * Calculate total animation duration
   *
   * Includes zoom-in, travel, and zoom-out phases.
   * Total duration is calibrated to be between 3-5 seconds for good pacing.
   *
   * @param {number} distanceLY
   * @returns {number} Total duration in seconds
   */
  static calculateTotalDuration(distanceLY) {
    const zoomIn = this.calculateZoomDuration();
    const travel = this.calculateTravelDuration(distanceLY);
    const zoomOut = this.calculateZoomDuration();
    return zoomIn + travel + zoomOut;
  }
}

/**
 * Easing functions for smooth animations
 *
 * Provides mathematical functions for interpolating values with different
 * acceleration/deceleration curves.
 */
class EasingFunctions {
  /**
   * Ease-in-out cubic easing
   *
   * Provides smooth acceleration at the start and deceleration at the end.
   * Creates a polished, cinematic feel for camera transitions.
   *
   * Mathematical formula:
   * - First half (t < 0.5): accelerate using 4t³
   * - Second half (t ≥ 0.5): decelerate using 1 - (-2t + 2)³ / 2
   *
   * @param {number} t - Progress value between 0 and 1
   * @returns {number} Eased value between 0 and 1
   */
  static easeInOutCubic(t) {
    // eslint-disable-next-line no-magic-numbers -- textbook curve, not tuning values
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }
}

/**
 * Input lock manager
 *
 * Manages disabling and re-enabling player input during animations.
 * Prevents accidental actions while animations are playing.
 */
class InputLockManager {
  /**
   * Create input lock manager
   *
   * @param {import('three/examples/jsm/controls/OrbitControls.js').OrbitControls} controls - Three.js OrbitControls instance
   */
  constructor(controls) {
    this.controls = controls;
    this.isLocked = false;
    /** @type {boolean|null} */
    this.originalControlsEnabled = null;
  }

  /**
   * Disable all player input controls
   *
   * Stores original control state for restoration and disables
   * camera controls to prevent interaction during animations.
   */
  lock() {
    if (this.isLocked) return;

    this.isLocked = true;
    this.originalControlsEnabled = this.controls.enabled;
    this.controls.enabled = false;
  }

  /**
   * Re-enable all player input controls
   *
   * Restores controls to their original state before locking.
   */
  unlock() {
    if (!this.isLocked) return;

    this.isLocked = false;
    if (this.originalControlsEnabled !== null) {
      this.controls.enabled = this.originalControlsEnabled;
    }
  }

  /**
   * Check if input is currently locked
   *
   * @returns {boolean} True if input is locked
   */
  isInputLocked() {
    return this.isLocked;
  }
}

/**
 * Jump animation system
 *
 * Orchestrates the complete jump animation sequence including camera transitions,
 * ship indicator movement, and input locking.
 */
export class JumpAnimationSystem {
  /**
   * Create jump animation system
   *
   * @param {THREE.Scene} scene - Three.js scene
   * @param {THREE.PerspectiveCamera} camera - Three.js camera
   * @param {import('three/examples/jsm/controls/OrbitControls.js').OrbitControls} controls - Three.js OrbitControls instance
   * @param {import('@game/state/game-state').StarSystem[]} starData - Array of star system data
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

    // Create input lock manager
    this.inputLockManager = new InputLockManager(controls);

    // Store original camera state for restoration
    this.originalCameraState = null;

    // Reusable Vector3 objects for calculations to avoid allocations in hot paths
    this._tempVec1 = new THREE.Vector3();
    this._tempVec2 = new THREE.Vector3();
    this._tempVec3 = new THREE.Vector3();
    this._tempVec4 = new THREE.Vector3();

    // Not temp vectors: refitting the side view mid-transition overwrites those
    this._transitionStartPosition = new THREE.Vector3();
    this._transitionStartLookAt = new THREE.Vector3();

    // Reusable objects for side view calculation results
    this._sideViewPosition = new THREE.Vector3();
    this._sideViewLookAt = new THREE.Vector3();

    // Pre-allocated vectors for camera state storage
    this._storedCameraPosition = new THREE.Vector3();
    this._storedCameraTarget = new THREE.Vector3();

    // Travel drift
    this._driftAxis = new THREE.Vector3(0, 1, 0);
    this._driftStart = new THREE.Vector3();
    // The screen shape the side view was last worked out for
    this._framedAspect = camera.aspect;
  }

  /**
   * Calculate side view camera position perpendicular to jump path
   *
   * Positions the camera to provide a cinematic side view of both stars.
   * The camera is placed perpendicular to the line between origin and destination,
   * at a distance that frames both stars comfortably in view.
   *
   * Uses cross product with up vector to find perpendicular direction.
   * Applies minimum distance constraint to prevent camera clipping for very close stars.
   *
   * PERFORMANCE NOTE: This method reuses pre-allocated Vector3 objects to avoid
   * allocations during jump animations. The returned objects are instance properties
   * that persist across jumps, eliminating garbage collection pressure.
   *
   * @param {THREE.Vector3} originPos - Origin star position
   * @param {THREE.Vector3} destPos - Destination star position
   * @param {number} mapDistance - Distance between the stars in map units
   * @returns {{ position: THREE.Vector3, lookAt: THREE.Vector3 }}
   */
  calculateSideViewPosition(originPos, destPos, mapDistance) {
    // Position camera to look at midpoint for balanced framing of both stars
    this._tempVec1.addVectors(originPos, destPos).divideScalar(2);

    // Need normalized direction to calculate perpendicular vector via cross product
    this._tempVec2.subVectors(destPos, originPos).normalize();

    // Cross product with up vector gives perpendicular direction for side view
    this._tempVec3.set(0, 1, 0).crossVectors(this._tempVec2, this._tempVec3);

    // Parallel vectors produce zero cross product - use forward vector as fallback
    if (this._tempVec3.lengthSq() < ANIMATION_CONFIG.VECTOR_EPSILON) {
      this._tempVec3.set(0, 0, 1).crossVectors(this._tempVec2, this._tempVec3);
    }

    this._tempVec3.normalize();

    this._framedAspect = this.camera.aspect;

    // Calculate camera distance from midpoint
    // Use multiplier to ensure both stars are comfortably in view
    // Apply minimum distance constraint for very close stars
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

    // Position camera perpendicular to jump path at calculated distance
    this._tempVec4
      .copy(this._tempVec1)
      .addScaledVector(this._tempVec3, cameraDistance);

    // Store results in reusable objects to avoid allocations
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

  /**
   * Store current camera state for later restoration
   *
   * Should be called once at the start of a jump animation sequence.
   * Captures the camera position and look-at target before any transitions.
   */
  _storeCameraState() {
    this._storedCameraPosition.copy(this.camera.position);
    this._storedCameraTarget.copy(this.controls.target);
    this.originalCameraState = {
      position: this._storedCameraPosition,
      target: this._storedCameraTarget,
    };
  }

  /**
   * Restore camera to original state
   *
   * Should be called once at the end of a jump animation sequence.
   * Returns the camera to its position before the animation started.
   */
  _restoreCameraState() {
    if (this.originalCameraState) {
      this.camera.position.copy(this.originalCameraState.position);
      this.controls.target.copy(this.originalCameraState.target);
      this.controls.update();
      this.originalCameraState = null;
    }
  }

  /**
   * Animate camera transition with easing
   *
   * Smoothly transitions the camera from its current position to a target position
   * and look-at point using easeInOutCubic easing for a polished, cinematic feel.
   *
   * Uses requestAnimationFrame for smooth 60fps animation without blocking the main thread.
   *
   * PERFORMANCE CRITICAL: This method runs inside requestAnimationFrame (60fps).
   * All Vector3 objects are pre-allocated and reused to avoid garbage collection
   * pressure. NEVER allocate objects inside this animation loop.
   *
   * @param {THREE.Vector3} targetPosition - Target camera position, read every frame
   * @param {THREE.Vector3} targetLookAt - Target camera look-at point, read every frame
   * @param {number} duration - Animation duration in seconds
   * @param {Object} [hooks]
   * @param {() => void} [hooks.beforeFrame] - Called every frame before the camera
   *   is placed, so it can still move the target
   * @param {(elapsed: number) => void} [hooks.onFrame] - Called every frame once the
   *   camera is placed, with the seconds since the transition began
   * @returns {Promise<void>} Resolves when transition completes
   */
  animateCameraTransition(
    targetPosition,
    targetLookAt,
    duration,
    { beforeFrame, onFrame } = {}
  ) {
    return new Promise((resolve, reject) => {
      // Store start state for interpolation
      const startPosition = this._transitionStartPosition.copy(
        this.camera.position
      );
      const startLookAt = this._transitionStartLookAt.copy(
        this.controls.target
      );

      // Pre-allocate vectors for interpolation (reused each frame)
      const currentPosition = this._tempVec3;
      const currentLookAt = this._tempVec4;

      const startTime = performance.now();

      const animateCameraFrame = () => {
        try {
          const elapsed = (performance.now() - startTime) / MS_PER_SECOND;
          const progress = Math.min(elapsed / duration, 1.0);

          // Apply easing function for smooth acceleration/deceleration
          const easedProgress = EasingFunctions.easeInOutCubic(progress);

          beforeFrame?.();

          // Interpolate camera position using reusable vectors
          currentPosition
            .copy(startPosition)
            .lerp(targetPosition, easedProgress);
          this.camera.position.copy(currentPosition);

          // Interpolate camera look-at target using reusable vectors
          currentLookAt.copy(startLookAt).lerp(targetLookAt, easedProgress);
          this.controls.target.copy(currentLookAt);

          // Update controls to apply new target
          this.controls.update();
          onFrame?.(elapsed);

          // Continue animation or resolve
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

      // Start animation
      requestAnimationFrame(animateCameraFrame);
    });
  }

  /**
   * Animate ship indicator traveling between stars
   *
   * Displays the ship indicator at the origin star and animates it traveling
   * to the destination star using linear interpolation (constant velocity).
   * Uses requestAnimationFrame for smooth 60fps animation.
   *
   * PERFORMANCE CRITICAL: This method runs inside requestAnimationFrame (60fps).
   * All Vector3 objects are pre-allocated and reused via this._tempVec1 to avoid
   * garbage collection pressure. NEVER allocate objects inside this animation loop.
   *
   * @param {THREE.Vector3} originPos - Origin star position
   * @param {THREE.Vector3} destPos - Destination star position
   * @param {number} duration - Travel time in seconds
   * @param {(() => void)|null} onNearEnd - Optional callback invoked once when travel
   *   progress reaches the configured encounter reveal threshold
   * @returns {Promise<void>} Resolves when travel animation completes
   */
  animateShipTravel(originPos, destPos, duration, onNearEnd = null) {
    this.effects.start(originPos, destPos, this.camera);
    this._driftStart.subVectors(this.camera.position, this.controls.target);
    return new Promise((resolve, reject) => {
      // Track whether onNearEnd has been fired (fire only once)
      let nearEndFired = false;

      const startTime = performance.now();

      const animateShipFrame = () => {
        try {
          const elapsed = (performance.now() - startTime) / MS_PER_SECOND;
          const progress = Math.min(elapsed / duration, 1.0);

          // Fire near-end callback once when travel reaches encounter reveal threshold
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
                EasingFunctions.easeInOutCubic(progress)
            )
            .add(this.controls.target);
          this.controls.update();

          // Not eased: the ship travels at constant speed
          this.effects.updateTravel(progress, elapsed);

          // Continue animation or resolve
          if (progress < 1.0) {
            requestAnimationFrame(animateShipFrame);
          } else {
            resolve();
          }
        } catch (error) {
          // Without this a throw leaves the phase pending and finally never runs
          reject(error);
        }
      };

      // Start animation
      requestAnimationFrame(animateShipFrame);
    });
  }

  /**
   * Clean up animation state and restore controls
   *
   * Restores camera position, hides ship indicator, and unlocks controls.
   * Called on error to ensure the game remains in a valid state.
   */
  _cleanup() {
    // Restore camera to original position
    this._restoreCameraState();

    this.effects.hide();

    // Unlock controls
    this.inputLockManager.unlock();

    // Reset animation flag
    this.isAnimating = false;
  }

  /**
   * Load both stars' positions into the jump vectors, and time the travel
   * between them. Only safe to call while no jump is animating, since the
   * animation reads the vectors until it ends.
   *
   * @param {number} originSystemId
   * @param {number} destinationSystemId
   * @returns {{origin: THREE.Vector3, destination: THREE.Vector3,
   *   mapDistance: number, travelDuration: number}|null} `travelDuration` is
   *   in seconds; null for an unknown star
   */
  _loadJumpPath(originSystemId, destinationSystemId) {
    const originSystem = this.starData.find((s) => s.id === originSystemId);
    const destinationSystem = this.starData.find(
      (s) => s.id === destinationSystemId
    );
    if (!originSystem || !destinationSystem) return null;

    // Dedicated vectors: they persist throughout the animation sequence and are
    // passed to async methods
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
   * @returns {number|null} seconds from the start of the animation until the
   *   ship arrives, or null when no animation will play
   */
  secondsToArrival(originSystemId, destinationSystemId) {
    if (this.isAnimating || this.prefersReducedMotion()) return null;
    const path = this._loadJumpPath(originSystemId, destinationSystemId);
    if (!path) return null;
    return (
      AnimationTimingCalculator.calculateZoomDuration() + path.travelDuration
    );
  }

  /**
   * Play the complete jump animation sequence
   *
   * Orchestrates the full animation: lock input → zoom to side view → animate ship travel →
   * zoom back to original view → unlock input. Ensures controls are always restored even
   * if errors occur during animation.
   *
   * Handles edge cases like very close stars (< 1 LY) and very distant stars (> 15 LY).
   *
   * Game state (fuel, location, time) should already be updated before calling this method.
   * This ensures progress is saved even if the animation is interrupted.
   *
   * @param {number} originSystemId - Origin star system ID
   * @param {number} destinationSystemId - Destination star system ID
   * @param {(() => void)|null} onTravelNearEnd - Optional callback invoked once when
   *   ship travel progress reaches the encounter reveal threshold
   * @returns {Promise<void>} Resolves when animation completes
   */
  async playJumpAnimation(
    originSystemId,
    destinationSystemId,
    onTravelNearEnd = null
  ) {
    // Prevent overlapping animations
    if (this.isAnimating) {
      devWarn('Animation already in progress, ignoring request');
      return;
    }

    // The zoom/pan sequence is a vestibular trigger. Game state has already
    // moved, so skipping it only needs the encounter reveal to still fire.
    if (this.prefersReducedMotion()) {
      onTravelNearEnd?.();
      return;
    }

    this.isAnimating = true;

    // Named in the one log line below, so a failure says where it happened
    let phase = 'setup';
    try {
      const path = this._loadJumpPath(originSystemId, destinationSystemId);
      if (!path) {
        throw new Error(
          `Invalid system IDs: origin=${originSystemId}, destination=${destinationSystemId}`
        );
      }
      const { origin, destination, mapDistance, travelDuration } = path;

      // Store original camera state before any transitions
      this._storeCameraState();

      // Lock input controls to prevent interaction during animation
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
        onTravelNearEnd
      );

      phase = 'zoom-out';
      if (this.originalCameraState) {
        const zoomDuration = AnimationTimingCalculator.calculateZoomDuration();
        await this.animateCameraTransition(
          this.originalCameraState.position,
          this.originalCameraState.target,
          zoomDuration,
          { onFrame: (elapsed) => this.effects.updateArrival(elapsed) }
        );
      }

      // Restore camera state
      this._restoreCameraState();
    } catch (error) {
      console.error(`Jump animation error during ${phase}:`, error);
      // Otherwise the player just sees the animation skip, with no reason
      this.onUnexpectedError();

      // Clean up animation state
      this._cleanup();
    } finally {
      // Always unlock controls and reset state, even if animation fails
      this.inputLockManager.unlock();
      this.isAnimating = false;
    }
  }

  /** Free the GPU memory the jump's effects hold. */
  dispose() {
    this.effects.dispose();
  }
}
