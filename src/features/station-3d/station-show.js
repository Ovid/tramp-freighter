/**
 * @fileoverview Runs one visit's 3D station: starts it, draws it only while it
 * can be seen, and gives up on it when something goes wrong. The painting
 * shows whenever the model doesn't.
 */

import { loadRenderer, stationFileUrl } from './station-files.js';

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
 */
export function showStation({
  stage,
  frame,
  systemId,
  shape,
  isReducedMotion,
  onShowing,
}) {
  /** @type {import('./station-scene.js').StationScene | null} */
  let scene = null;
  let ready = false;
  let ended = false;
  let visible = true;
  let drawing = false;
  let currentShape = shape;

  function update() {
    const draw = ready && visible && !document.hidden;
    if (draw !== drawing) {
      drawing = draw;
      scene?.setDrawing(draw);
    }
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
    scene?.dispose();
  }

  /** @param {unknown} error */
  function giveUp(error) {
    if (ended) return;
    console.error('The painting is back in place of the 3D station:', error);
    dispose();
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

  async function start() {
    const { createStationScene } = await loadRenderer();
    if (ended) return;
    scene = createStationScene({
      fileUrl: stationFileUrl,
      isReducedMotion,
      onFailed: giveUp,
      shape: currentShape,
    });
    stage.append(scene.canvas);
    resize();
    if (await scene.load(systemId)) setReady(true);
  }

  document.addEventListener('visibilitychange', update);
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
