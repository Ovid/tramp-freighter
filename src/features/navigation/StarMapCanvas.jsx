/**
 * @fileoverview Mounts the Three.js star map and connects it to the game and
 * to React. The drawing itself is in @game/engine/.
 */

import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import * as THREE from 'three';

import { withJumpSound } from '@/sound/jump-sound.js';
import { useGame } from '@context/GameContext';
import { MS_PER_SECOND } from '@game/constants/game.js';
import { JumpAnimationSystem } from '@game/engine/game-animation';
import { createStarSelection } from '@game/engine/interaction';
import {
  initScene,
  onWindowResize,
  toggleBoundary,
  zoomIn,
  zoomOut,
} from '@game/engine/scene';
import {
  isDrag,
  minPickRadiusFor,
  pickStar,
  pxToSpriteScale,
  resolveAutoRotationSpeed,
  rotationAngle,
} from '@game/engine/starmap-math';
import {
  relabelStars,
  resetStarCaches,
  setLabelRegionTints,
  updateLabels,
  updateStarSizes,
} from '@game/engine/stars';
import { updateConnectionColors } from '@game/engine/wormholes';
import { EVENT_NAMES } from '@game/event-names.js';
import { VISUAL_CONFIG } from '@game/render-config.js';
import { useInGameEvent } from '@hooks/useGameEvent';
import { useLocale, useT } from '@hooks/useLocale.js';
import { useReducedMotion } from '@hooks/useMediaQuery';
import { useStarData } from '@hooks/useStarData';

import { CameraControls } from './CameraControls';
import { RegionLegend } from './RegionLegend';

import styles from './StarMapCanvas.module.css';

// Reusable Three.js objects for keyboard rotation (avoid per-keypress allocation)
const _keyboardOffset = new THREE.Vector3();
const _keyboardSpherical = new THREE.Spherical();

/**
 * StarMapCanvas component wraps the Three.js starmap rendering.
 *
 * This component initializes the Three.js scene once on mount and properly
 * cleans up resources on unmount. The scene initialization happens in a
 * useEffect with an empty dependency array to ensure it only runs once.
 *
 * CRITICAL: The Three.js scene must initialize only once per mount.
 * Re-initialization on re-render would cause performance issues and memory leaks.
 *
 * React Migration Spec: Requirements 14.1, 14.2, 14.3, 14.4, 14.5, 31.1, 31.2, 31.3, 31.4, 31.5, 43.1, 43.2
 */
/**
 * @typedef {Object} StarMapCanvasProps
 * @property {(systemId: number) => void} [onSystemSelected]
 * @property {() => void} [onSystemDeselected]
 * @property {(methods: import('@context/StarmapContext.jsx').StarmapApi) => void} [onStarmapMethodsReady]
 * @property {() => void} [onTutorialReplayed]
 * @property {() => void} [onOpenMatrix]
 * @property {boolean} [hidden] - Covered by the docked screen: not shown, and no frames drawn
 * @property {boolean} [paused] - Covered by the code viewer: no frames drawn,
 *   but its controls stay, because focus returns to one of them
 */
/** @typedef {import('three').Material & {map?: import('three').Texture|null}} DisposableMaterial */
/**
 * @typedef {Omit<ReturnType<typeof initScene>, 'starfield'|'wormholes'> & {
 *   animationSystem: JumpAnimationSystem,
 *   selection: ReturnType<typeof createStarSelection>}} StarmapScene
 */

/**
 * Whether a jump is animating. It moves the camera itself, so nothing else may.
 * @param {StarmapScene|null} scene - null before setup and after teardown
 */
const isInputLocked = (scene) =>
  scene?.animationSystem.inputLockManager.isInputLocked() ?? false;

export const StarMapCanvas = forwardRef(
  function StarMapCanvas(/** @type {StarMapCanvasProps} */ props, ref) {
    const containerRef = useRef(/** @type {HTMLDivElement|null} */ (null));
    const sceneRef = useRef(/** @type {StarmapScene|null} */ (null));
    // The scene is built once, so its handlers read callbacks through this
    const propsRef = useRef(props);
    useLayoutEffect(() => {
      propsRef.current = props;
    });
    const game = useGame();
    const t = useT();
    const locale = useLocale();
    const starData = useStarData();
    const [boundaryVisible, setBoundaryVisible] = useState(true);
    // Rethrows a frame's error during render so the ErrorBoundary catches it
    const [, setFrameError] = useState(null);

    // Subscribe to fuel changes to update wormhole connection colors
    const fuel = useInGameEvent(EVENT_NAMES.FUEL_CHANGED);
    const currentSystem = useInGameEvent(EVENT_NAMES.LOCATION_CHANGED);
    // The scene reads the location once at setup; later moves go through the
    // indicator effect below, so a jump never rebuilds the scene
    const currentSystemRef = useRef(currentSystem);
    useLayoutEffect(() => {
      currentSystemRef.current = currentSystem;
    }, [currentSystem]);
    // Engine wear, quirks and upgrades all change what a jump costs
    const shipCondition = useInGameEvent(EVENT_NAMES.SHIP_CONDITION_CHANGED);
    const quirks = useInGameEvent(EVENT_NAMES.QUIRKS_CHANGED);
    const upgrades = useInGameEvent(EVENT_NAMES.UPGRADES_CHANGED);
    const preferences = useInGameEvent(EVENT_NAMES.PREFERENCES_CHANGED);
    const { regionsVisible } = preferences;
    // The scene is built once, so its first colouring reads this through a ref
    const regionsVisibleRef = useRef(regionsVisible);
    useLayoutEffect(() => {
      regionsVisibleRef.current = regionsVisible;
    }, [regionsVisible]);
    // The animation loop is set up once, so it reads the latest preference via a ref
    const autoRotationPrefRef = useRef(preferences.autoRotationSpeed);
    useLayoutEffect(() => {
      autoRotationPrefRef.current = preferences.autoRotationSpeed;
    }, [preferences]);
    // Same live OS setting the rotation slider shows, so the two never disagree
    const reducedMotion = useReducedMotion();
    const reducedMotionRef = useRef(reducedMotion);
    useLayoutEffect(() => {
      reducedMotionRef.current = reducedMotion;
    }, [reducedMotion]);

    // Starmap interaction methods for context
    const starmapMethods = useRef(
      /** @type {{selectStarById: ((systemId: number) => void)|null, deselectStar: (() => void)|null}} */ ({
        selectStarById: null,
        deselectStar: null,
      })
    );

    // Expose imperative methods to parent component
    useImperativeHandle(
      ref,
      () => ({
        /** @param {number} systemId */
        selectStarById: (systemId) => {
          if (starmapMethods.current.selectStarById) {
            starmapMethods.current.selectStarById(systemId);
          }
        },
        deselectStar: () => {
          if (starmapMethods.current.deselectStar) {
            starmapMethods.current.deselectStar();
          }
        },
      }),
      []
    );

    // Update wormhole connection colors whenever the jump cost, fuel, or the
    // Regions view changes
    useEffect(() => {
      if (sceneRef.current) {
        updateConnectionColors(game, regionsVisible);
      }
    }, [
      fuel,
      currentSystem,
      shipCondition,
      quirks,
      upgrades,
      regionsVisible,
      game,
    ]);

    useEffect(() => {
      if (sceneRef.current) {
        setLabelRegionTints(sceneRef.current.stars, regionsVisible);
      }
    }, [regionsVisible]);

    // Labels are canvas textures drawn once; a language switch redraws them
    useEffect(() => {
      if (sceneRef.current) relabelStars(sceneRef.current.stars);
    }, [locale]);

    // Update current system indicator when system changes
    useEffect(() => {
      if (sceneRef.current && sceneRef.current.stars) {
        sceneRef.current.selection.updateCurrentSystemIndicator(
          sceneRef.current.scene,
          sceneRef.current.camera,
          sceneRef.current.stars,
          currentSystem
        );
      }
    }, [currentSystem]);

    useEffect(() => {
      // Guard: Don't initialize if container not ready or already initialized
      if (!containerRef.current || sceneRef.current) {
        return;
      }
      const container = containerRef.current;

      /** @type {number|null|undefined} */
      let animationFrameId;

      // Dies with this mount, so a remount never sees the old scene's stars
      const selection = createStarSelection();

      // Initialize Three.js scene once; a throw here reaches the ErrorBoundary
      const sceneComponents = initScene(game.starData, game.wormholeData);
      const { scene, camera, renderer, controls, lights, stars } =
        sceneComponents;

      // Listeners the teardown removes; set during setup
      /** @type {((event: MouseEvent) => void)|null} */
      let handleCanvasClick = null;
      /** @type {((event: PointerEvent) => void)|null} */
      let handlePointerDown = null;
      /** @type {(() => void)|null} */
      let handleResize = null;
      // App keeps the star methods published below after the map is gone
      let disposed = false;

      const teardown = () => {
        disposed = true;

        // Cancel animation frame
        if (animationFrameId) {
          cancelAnimationFrame(animationFrameId);
        }

        // Remove resize listener
        if (handleResize) window.removeEventListener('resize', handleResize);

        // Remove click listeners
        if (
          renderer &&
          renderer.domElement &&
          handleCanvasClick &&
          handlePointerDown
        ) {
          renderer.domElement.removeEventListener('click', handleCanvasClick);
          renderer.domElement.removeEventListener(
            'pointerdown',
            handlePointerDown
          );
        }

        // No scene left to play a jump in
        game.setJumpAnimator(null);

        // Dispose of Three.js resources
        if (renderer) {
          // Remove renderer DOM element
          if (
            container &&
            renderer.domElement &&
            container.contains(renderer.domElement)
          ) {
            container.removeChild(renderer.domElement);
          }

          // Dispose renderer
          renderer.dispose();
        }

        // Dispose scene children (geometries, materials, textures)
        if (scene) {
          scene.traverse((node) => {
            // Meshes, lines, points and sprites carry these; other nodes have neither
            const object =
              /** @type {import('three').Object3D & {geometry?: import('three').BufferGeometry, material?: DisposableMaterial|DisposableMaterial[]}} */ (
                node
              );
            if (object.geometry) {
              object.geometry.dispose();
            }
            if (object.material) {
              // Dispose material textures first
              if (Array.isArray(object.material)) {
                object.material.forEach((material) => {
                  if (material.map) material.map.dispose();
                  material.dispose();
                });
              } else {
                if (object.material.map) object.material.map.dispose();
                object.material.dispose();
              }
            }
          });
        }
        // The traverse disposed the shared star resources; drop them so the
        // next star map builds its own
        resetStarCaches();

        // Clear scene reference
        sceneRef.current = null;
      };

      // A throwing effect hands React no cleanup, so a failed setup undoes
      // whatever it had done before rethrowing to the ErrorBoundary
      try {
        // The renderer fills the window (scene.js onWindowResize), so its height is
        // window.innerHeight. unitsPerPx turns CSS px into sprite scale.
        let unitsPerPx = pxToSpriteScale(1, camera.fov, window.innerHeight);
        // Reused every frame for label decluttering
        const viewport = {
          width: window.innerWidth,
          height: window.innerHeight,
        };
        /** @type {Array<import('@game/engine/stars.js').StarObject|null>} */
        const pinnedStars = [null, null];

        // Append renderer to container
        container.appendChild(renderer.domElement);

        // Set up star selection (only if stars exist)
        if (stars && stars.length > 0) {
          /** @type {{x: number, y: number, pointerType: string}|null} */
          let pointerDownAt = null;
          handlePointerDown = (event) => {
            pointerDownAt = {
              x: event.clientX,
              y: event.clientY,
              pointerType: event.pointerType,
            };
          };

          // Handle star clicks
          handleCanvasClick = (event) => {
            if (isInputLocked(sceneRef.current)) return;
            if (isDrag(pointerDownAt, { x: event.clientX, y: event.clientY })) {
              return;
            }
            // Screen space, not a raycast: labels don't block clicks and
            // distant stars keep a usable target size
            const rect = renderer.domElement.getBoundingClientRect();
            const clickedStar = pickStar({
              x: event.clientX - rect.left,
              y: event.clientY - rect.top,
              width: rect.width,
              height: rect.height,
              camera,
              stars,
              minRadiusPx: minPickRadiusFor(pointerDownAt?.pointerType),
            });

            if (clickedStar) {
              selection.selectStar(clickedStar, scene, camera);
              propsRef.current.onSystemSelected?.(clickedStar.data.id);
            } else {
              // Clicked empty space - deselect and close the system panel
              selection.deselectStar();
              propsRef.current.onSystemDeselected?.();
            }
          };

          renderer.domElement.addEventListener(
            'pointerdown',
            handlePointerDown
          );
          renderer.domElement.addEventListener('click', handleCanvasClick);
        }

        // Initialize animation system
        const animationSystem = new JumpAnimationSystem(
          scene,
          camera,
          controls,
          starData,
          () => reducedMotionRef.current,
          () => game.reportUnexpectedError()
        );

        // The game decides when a jump runs; the scene only plays it
        game.setJumpAnimator((fromSystemId, toSystemId, onNearEnd) =>
          withJumpSound(
            animationSystem.secondsToArrival(fromSystemId, toSystemId),
            () =>
              animationSystem.playJumpAnimation(
                fromSystemId,
                toSystemId,
                onNearEnd
              )
          )
        );

        // Store scene components for cleanup
        sceneRef.current = {
          scene,
          camera,
          renderer,
          controls,
          lights,
          animationSystem,
          sectorBoundary: sceneComponents.sectorBoundary,
          stars,
          selection,
        };
        // The colour effect ran before this scene existed, so colour now
        updateConnectionColors(game, regionsVisibleRef.current);
        setLabelRegionTints(stars, regionsVisibleRef.current);

        // Set up starmap interaction methods for context
        /** @param {number} systemId */
        const selectStarById = (systemId) => {
          if (disposed || isInputLocked(sceneRef.current)) return;
          const star = stars.find((s) => s.data.id === systemId);
          if (star) {
            selection.selectStar(star, scene, camera);
            if (propsRef.current.onSystemSelected) {
              propsRef.current.onSystemSelected(systemId);
            }
          }
        };

        const deselectStarMethod = () => {
          if (disposed) return;
          selection.deselectStar();
          if (propsRef.current.onSystemDeselected) {
            propsRef.current.onSystemDeselected();
          }
        };

        // Update ref methods for imperative handle and context
        starmapMethods.current = {
          selectStarById,
          deselectStar: deselectStarMethod,
        };

        // Notify parent that starmap methods are ready
        if (propsRef.current.onStarmapMethodsReady) {
          propsRef.current.onStarmapMethodsReady({
            selectStarById,
            deselectStar: deselectStarMethod,
          });
        }

        // Initialize current system indicator
        selection.updateCurrentSystemIndicator(
          scene,
          camera,
          stars,
          currentSystemRef.current
        );

        // Temp vector for auto-rotation (reused to avoid allocation)
        const _tempOffset = new THREE.Vector3();

        let lastFrameTime = Date.now() / MS_PER_SECOND;

        // Animation loop - runs outside React render cycle. The next frame is
        // scheduled only after this one succeeds: a throw would otherwise repeat
        // every frame, and rAF errors never reach the ErrorBoundary on their own.
        function animate() {
          try {
            if (propsRef.current.hidden || propsRef.current.paused) {
              // Nothing to draw; keep the clock so rotation doesn't leap on return
              lastFrameTime = Date.now() / MS_PER_SECOND;
            } else {
              renderFrame();
            }
          } catch (error) {
            animationFrameId = null;
            setFrameError(() => {
              throw error;
            });
            return;
          }
          animationFrameId = requestAnimationFrame(animate);
        }

        function renderFrame() {
          // Get current time for animations
          const currentTime = Date.now() / MS_PER_SECOND;
          const dt = currentTime - lastFrameTime;
          lastFrameTime = currentTime;
          const speed = resolveAutoRotationSpeed(
            autoRotationPrefRef.current,
            reducedMotionRef.current
          );

          if (
            speed > 0 &&
            controls &&
            controls.target &&
            !isInputLocked(sceneRef.current)
          ) {
            // Degrees per second times frame time, so speed is the same at any frame rate
            const rotationSpeed = rotationAngle(speed, dt);

            // Get current camera position relative to target
            _tempOffset.copy(camera.position).sub(controls.target);

            // Apply rotation around Y-axis (vertical axis)
            const cosAngle = Math.cos(rotationSpeed);
            const sinAngle = Math.sin(rotationSpeed);

            const newX = _tempOffset.x * cosAngle - _tempOffset.z * sinAngle;
            const newZ = _tempOffset.x * sinAngle + _tempOffset.z * cosAngle;

            _tempOffset.x = newX;
            _tempOffset.z = newZ;

            // Update camera position
            camera.position.copy(controls.target).add(_tempOffset);
          }

          // These labels win declutter over the rest. The selected star comes
          // first: the current system has its marker, and the player asked for this one
          pinnedStars[0] = selection.getSelectedStar();
          pinnedStars[1] = selection.getCurrentSystemStar();
          updateStarSizes(stars, camera, unitsPerPx);
          updateLabels(stars, camera, unitsPerPx, viewport, pinnedStars, dt);

          // Update selection ring animations (static in reduced-motion mode)
          selection.updateSelectionRingAnimations(
            currentTime,
            reducedMotionRef.current,
            unitsPerPx
          );

          // Ensure current system indicator is always visible
          const currentIndicator = selection.getCurrentSystemIndicator();
          if (currentIndicator && !currentIndicator.visible) {
            currentIndicator.visible = true;
          }

          // Update controls (damping)
          if (controls) {
            controls.update();
          }

          // Render scene
          renderer.render(scene, camera);
        }

        // Start animation loop
        animate();

        // Handle window resize
        handleResize = () => {
          onWindowResize(camera, renderer);
          unitsPerPx = pxToSpriteScale(1, camera.fov, window.innerHeight);
          viewport.width = window.innerWidth;
          viewport.height = window.innerHeight;
        };
        window.addEventListener('resize', handleResize);
      } catch (error) {
        teardown();
        throw error;
      }

      return teardown;
      // Both come from the one game instance, so the scene still builds once
    }, [game, starData]);

    // Camera control handlers
    const handleZoomIn = () => {
      if (sceneRef.current && !isInputLocked(sceneRef.current)) {
        zoomIn(sceneRef.current.camera, sceneRef.current.controls);
      }
    };

    const handleZoomOut = () => {
      if (sceneRef.current && !isInputLocked(sceneRef.current)) {
        zoomOut(sceneRef.current.camera, sceneRef.current.controls);
      }
    };

    const handleToggleBoundary = () => {
      if (sceneRef.current) {
        const newVisibility = toggleBoundary(sceneRef.current.sectorBoundary);
        setBoundaryVisible(newVisibility);
      }
    };

    const handleToggleRegions = () => {
      game.setPreference('regionsVisible', !regionsVisible);
    };

    // Keyboard camera controls: arrow keys rotate, +/- zoom
    const handleKeyDown = useCallback(
      (/** @type {import('react').KeyboardEvent} */ event) => {
        if (!sceneRef.current) return;
        const { camera, controls } = sceneRef.current;
        const locked = isInputLocked(sceneRef.current);

        const step =
          VISUAL_CONFIG.keyboardRotationStep * THREE.MathUtils.DEG2RAD;

        switch (event.key) {
          case 'ArrowLeft':
          case 'ArrowRight':
          case 'ArrowUp':
          case 'ArrowDown': {
            event.preventDefault();
            if (locked) break;
            const offset = _keyboardOffset.subVectors(
              camera.position,
              controls.target
            );
            const spherical = _keyboardSpherical.setFromVector3(offset);

            if (event.key === 'ArrowLeft') {
              spherical.theta -= step;
            } else if (event.key === 'ArrowRight') {
              spherical.theta += step;
            } else if (event.key === 'ArrowUp') {
              spherical.phi = Math.max(
                VISUAL_CONFIG.keyboardPolarMargin,
                spherical.phi - step
              );
            } else if (event.key === 'ArrowDown') {
              spherical.phi = Math.min(
                Math.PI - VISUAL_CONFIG.keyboardPolarMargin,
                spherical.phi + step
              );
            }

            offset.setFromSpherical(spherical);
            camera.position.copy(controls.target).add(offset);
            controls.update();
            break;
          }
          case '+':
          case '=':
            event.preventDefault();
            if (!locked) zoomIn(camera, controls);
            break;
          case '-':
          case '_':
            event.preventDefault();
            if (!locked) zoomOut(camera, controls);
            break;
        }
      },
      []
    );

    return (
      <>
        {/* A keyboard-driven 3D widget: role="application" hands it the keys */}
        {/* eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions */}
        <div
          ref={containerRef}
          className={styles.starmapContainer}
          data-starmap
          hidden={props.hidden}
          // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
          tabIndex={0}
          role="application"
          aria-label={t('navigation.starMap.label')}
          onKeyDown={handleKeyDown}
        />
        {regionsVisible && !props.hidden && <RegionLegend />}
        {/* Kept while the map is hidden too: settings, achievements and the
            language choice live here. A phone's docked screen has no room for
            them, so there they are on the map, which Routes opens; Routes
            doesn't uncover the map at the colony, so there a phone goes
            without them. */}
        <CameraControls
          cameraState={{ boundaryVisible, regionsVisible }}
          onZoomIn={handleZoomIn}
          onZoomOut={handleZoomOut}
          onToggleBoundary={handleToggleBoundary}
          onToggleRegions={handleToggleRegions}
          onTutorialReplayed={props.onTutorialReplayed}
          onOpenMatrix={props.onOpenMatrix}
          overStation={props.hidden}
        />
      </>
    );
  }
);
