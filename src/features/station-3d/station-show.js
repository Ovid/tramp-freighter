/**
 * @fileoverview Runs one visit's 3D station: starts it, draws it only while it
 * can be seen, and gives up on it when something goes wrong, which leaves the
 * painting.
 */

import { rejectIfStalled } from '@/download.js';
import { MS_PER_SECOND } from '@game/constants/game.js';
import { STATION_3D_CONFIG } from '@game/render-config.js';

import { clearMarker, crashedLastTime, setMarker } from './crash-marker.js';
import { getStations3d } from './station-3d-setting.js';
import { loadRenderer, stationFileUrl } from './station-files.js';

const { slow: SLOW } = STATION_3D_CONFIG;
const STEPS = /** @type {Partial<import('./station-scene.js').Quality>[]} */ (
  SLOW.steps
);

// How many of the steps this device has needed, until the game is reloaded.
// One more than there are means that it can't draw the models.
let stepsTaken = 0;

/**
 * Tells when frames have come too slowly for a while.
 * @param {() => void} onSlow
 */
function createFrameWatch(onSlow) {
  /** @type {number | null} */
  let from = null;
  /** @type {number | null} */
  let last = null;
  let lastGapLong = false;
  let frames = 0;
  return {
    /** For a pause in the drawing, which is not a slow frame */
    reset() {
      from = null;
      last = null;
      lastGapLong = false;
    },

    /** @param {number} now */
    frame(now) {
      const long = last !== null && now - last > SLOW.measureMs;
      last = now;
      if (long) {
        // Once, the computer slept, which doesn't always hide the page first.
        // Twice running, the device is that slow, and no measurement would
        // ever finish.
        from = null;
        if (lastGapLong) onSlow();
        lastGapLong = !lastGapLong;
        return;
      }
      lastGapLong = false;
      from ??= now + SLOW.ignoreMs;
      if (now < from) {
        frames = 0;
        return;
      }
      frames += 1;
      const elapsed = now - from;
      if (elapsed < SLOW.measureMs) return;
      const fps = (frames * MS_PER_SECOND) / elapsed;
      from = now;
      frames = 0;
      if (fps < SLOW.minFps) onSlow();
    },
  };
}

/**
 * @param {object} options
 * @param {HTMLElement} options.stage - Holds the canvas
 * @param {HTMLElement} options.frame - The painting's place, which the shot is
 *   framed for
 * @param {number} options.systemId
 * @param {import('./station-framing.js').FrameShape} options.shape
 * @param {() => boolean} options.isReducedMotion
 * @param {(showing: boolean) => void} options.onShowing - The model can be
 *   shown in place of the painting, or can't be any more
 * @param {() => void} [options.onGone] - No model is coming, so the painting is
 *   all there is
 */
export function showStation({
  stage,
  frame,
  systemId,
  shape,
  isReducedMotion,
  onShowing,
  onGone,
}) {
  /** @type {import('./station-scene.js').StationScene | null} */
  let scene = null;
  let ready = false;
  let ended = false;
  let visible = true;
  let drawing = false;
  // From here on, the graphics driver can take the tab down with it
  let started = false;
  let currentShape = shape;

  const watch = createFrameWatch(() => {
    stepDown().catch(giveUp);
  });

  function update() {
    const draw = ready && visible && !document.hidden;
    if (draw !== drawing) {
      drawing = draw;
      watch.reset();
      scene?.setDrawing(draw);
    }
    // Compiling is work for the graphics card, too
    const working = started && !ended && !document.hidden && !ready;
    if (draw || working) setMarker();
    else clearMarker();
  }

  /** @param {boolean} next */
  function setReady(next) {
    ready = next;
    onShowing(next);
    update();
  }

  function dispose() {
    if (ended) return;
    ended = true;
    setReady(false);
    document.removeEventListener('visibilitychange', update);
    window.removeEventListener('pagehide', clearMarker);
    scene?.dispose();
  }

  function goWithout() {
    dispose();
    onGone?.();
  }

  /** @param {unknown} error */
  function giveUp(error) {
    if (ended) return;
    console.error('The painting is back in place of the 3D station:', error);
    goWithout();
  }

  function resize() {
    const canvas = stage.getBoundingClientRect();
    const square = frame.getBoundingClientRect();
    scene?.resize({
      width: canvas.width,
      height: canvas.height,
      square: {
        left: square.left - canvas.left,
        top: square.top - canvas.top,
        side: square.width,
      },
    });
  }

  /** Gives up the next thing that costs a lot to draw. */
  async function stepDown() {
    const step = STEPS[stepsTaken];
    stepsTaken += 1;
    if (!step) {
      console.warn('This device is too slow for 3D stations');
      goWithout();
      return;
    }
    // Drawing has to stop while every lit shader compiles again
    const compiles = 'shadows' in step;
    if (compiles) setReady(false);
    const done = await scene?.setQuality(step);
    if (compiles && done) setReady(true);
    watch.reset();
  }

  async function start() {
    if (stepsTaken > STEPS.length) return goWithout();
    // A setting that is on in spite of the crash is the player's new choice
    if ((await crashedLastTime()) && !getStations3d()) return goWithout();
    const { createStationScene, FULL_QUALITY } = await rejectIfStalled(
      loadRenderer(),
      STATION_3D_CONFIG.downloadTimeoutMs
    );
    if (ended) return;
    started = true;
    update();
    scene = createStationScene({
      fileUrl: stationFileUrl,
      isReducedMotion,
      onFailed: giveUp,
      onFrame: watch.frame,
      quality: Object.assign({}, FULL_QUALITY, ...STEPS.slice(0, stepsTaken)),
      shape: currentShape,
    });
    stage.append(scene.canvas);
    resize();
    if (await scene.load(systemId)) setReady(true);
  }

  document.addEventListener('visibilitychange', update);
  // Not every browser hides a page before it closes it
  window.addEventListener('pagehide', clearMarker);
  start().catch(giveUp);

  return {
    resize,
    dispose,

    /** @param {boolean} next - Whether the player can see the stage */
    setVisible(next) {
      visible = next;
      update();
    },

    /** @param {import('./station-framing.js').FrameShape} next */
    setShape(next) {
      currentShape = next;
      scene?.setShape(next);
      resize();
    },
  };
}
