import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from '@testing-library/react';
import { StarMapCanvas } from '../../src/features/navigation/StarMapCanvas';
import { createWrapper, noopStarmap } from '../react-test-utils';
import { LABEL_CONFIG, VISUAL_CONFIG } from '../../src/game/render-config.js';
import { initScene } from '../../src/game/engine/scene';
import { createRealGame } from '../test-utils.js';
import * as wormholes from '../../src/game/engine/wormholes';

const SOL_ID = 0;
const OUTER_REACH_ID = 51; // L 143-23

// WebGL has no jsdom equivalent, so the scene is a stand-in; the labels are
// real sprites
vi.mock('../../src/game/engine/scene', async (importOriginal) => {
  const THREE = await import('three');
  const star = (id) => ({
    data: { id },
    position: new THREE.Vector3(),
    sprite: new THREE.Sprite(new THREE.SpriteMaterial()),
    label: new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: new THREE.CanvasTexture(document.createElement('canvas')),
      })
    ),
    originalColor: 0xffffff,
    visualProperties: { radius: 1 },
  });
  return {
    ...(await importOriginal()),
    initScene: vi.fn(() => ({
      scene: new THREE.Scene(),
      camera: new THREE.PerspectiveCamera(),
      renderer: {
        domElement: document.createElement('canvas'),
        render: vi.fn(),
        dispose: vi.fn(),
      },
      controls: { update: vi.fn() },
      lights: {},
      stars: [star(0), star(51)],
      sectorBoundary: { visible: true },
    })),
    onWindowResize: vi.fn(),
  };
});

describe('StarMapCanvas Regions toggle', () => {
  let updateSpy;

  beforeEach(() => {
    updateSpy = vi.spyOn(wormholes, 'updateConnectionColors');
  });
  afterEach(() => {
    cleanup();
    updateSpy.mockRestore();
  });

  const canvasElement = (props) => <StarMapCanvas {...props} />;
  const renderCanvas = (game = createRealGame()) =>
    render(canvasElement(), {
      wrapper: createWrapper(game, { starmap: noopStarmap }),
    });
  const legend = () => screen.queryByRole('list', { name: 'Regions' });
  const labelColor = (id) =>
    initScene.mock.results
      .at(-1)
      .value.stars.find((s) => s.data.id === id)
      .label.material.color.getHex();
  const clickRegions = () => {
    if (!screen.queryByRole('checkbox', { name: 'Regions' })) {
      fireEvent.click(screen.getByRole('button', { name: 'Toggle settings' }));
    }
    fireEvent.click(screen.getByRole('checkbox', { name: 'Regions' }));
  };

  it('opens with Regions on: labels tinted, lanes recoloured, legend shown', () => {
    renderCanvas();
    expect(labelColor(SOL_ID)).toBe(VISUAL_CONFIG.regionTints.sol_sphere);
    expect(labelColor(OUTER_REACH_ID)).toBe(LABEL_CONFIG.untinted);
    expect(updateSpy.mock.lastCall[1]).toBe(true);
    expect(legend()).toBeTruthy();
  });

  it('turning Regions off undoes the tints; on brings them back', () => {
    renderCanvas();
    clickRegions();
    expect(labelColor(SOL_ID)).toBe(LABEL_CONFIG.untinted);
    expect(updateSpy.mock.lastCall[1]).toBe(false);

    clickRegions();
    expect(labelColor(SOL_ID)).toBe(VISUAL_CONFIG.regionTints.sol_sphere);
    expect(updateSpy.mock.lastCall[1]).toBe(true);
  });

  it('stays off after the game is saved and loaded again', () => {
    const game = createRealGame();
    renderCanvas(game);
    clickRegions();
    game.saveGame();
    cleanup();

    const reloaded = createRealGame();
    reloaded.loadGame();
    renderCanvas(reloaded);
    expect(legend()).toBeNull();
    expect(labelColor(SOL_ID)).toBe(LABEL_CONFIG.untinted);
    expect(updateSpy.mock.lastCall[1]).toBe(false);
  });

  it('shows the legend only while Regions is on and the map is shown', () => {
    const { rerender } = renderCanvas();
    rerender(canvasElement({ hidden: true }));
    expect(legend()).toBeNull();
    rerender(canvasElement({ hidden: false }));
    expect(legend()).toBeTruthy();
    clickRegions();
    expect(legend()).toBeNull();
  });

  it('recolours the lanes when the player leaves the loss screen', () => {
    const game = createRealGame();
    renderCanvas(game);
    act(() => {
      game.shipLossManager.loseShip(
        { system: 'hull', cause: 'flee_customs' },
        game.shipLossManager.beginStep()
      );
    });
    expect(game.previewJump(0).code).toBe('ship_lost');
    updateSpy.mockClear();

    act(() => game.acknowledgeShipLoss());

    expect(updateSpy).toHaveBeenCalled();
  });
});
