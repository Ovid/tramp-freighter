import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import App from '../../src/App.jsx';
import { GameProvider } from '../../src/context/GameContext.jsx';
import { initScene } from '../../src/game/engine/scene.js';
import { createRealGame, holdJump } from '../test-utils.js';

// WebGL has no jsdom equivalent, so the scene is a stand-in
vi.mock('../../src/game/engine/scene.js', async (importOriginal) => {
  const THREE = await import('three');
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
      stars: [],
      sectorBoundary: { visible: true },
    })),
    onWindowResize: vi.fn(),
  };
});

const OPEN = 'Enter the Matrix';
const byText = (text) => screen.getByText(text, { selector: 'button' });

describe('visiting the code viewer during a game', () => {
  let game;
  let frames;
  /** Runs the frames that are waiting, as one screen refresh would. */
  const refresh = () =>
    act(() => {
      for (const callback of frames.splice(0)) callback(0);
    });
  const mapDraws = () =>
    initScene.mock.results.at(-1).value.renderer.render.mock.calls.length;

  beforeEach(async () => {
    frames = [];
    vi.stubGlobal('requestAnimationFrame', (cb) => frames.push(cb));
    vi.stubGlobal('cancelAnimationFrame', () => {});
    // Three.js reports the missing WebGL
    vi.spyOn(console, 'error').mockImplementation(() => {});
    game = createRealGame();
    render(
      <GameProvider game={game}>
        <App />
      </GameProvider>
    );
    fireEvent.click(screen.getByText('New Game'));
    fireEvent.click(await screen.findByText('Serendipity'));
    fireEvent.click(await screen.findByText('Confirm'));
    fireEvent.click(await screen.findByText('Skip tutorial'));
    fireEvent.click(screen.getByLabelText('Toggle settings'));
  });

  afterEach(() => {
    // Or its delayed save lands in the next test's storage
    game.flushSave();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  const visit = async () => {
    fireEvent.click(byText(OPEN));
    await screen.findByRole('dialog', { name: OPEN });
  };

  it('covers the game at once and holds focus while it downloads', async () => {
    fireEvent.click(byText(OPEN));
    const dialog = screen.getByRole('dialog', { name: OPEN });
    expect(dialog).toContainElement(document.activeElement);
    expect(screen.getByText('Loading the code...')).toBeInTheDocument();
  });

  it('stops the map, then resumes the same one', async () => {
    refresh();
    const before = mapDraws();
    refresh();
    expect(mapDraws()).toBeGreaterThan(before);

    await visit();
    const during = mapDraws();
    refresh();
    refresh();
    expect(mapDraws()).toBe(during);

    fireEvent.click(byText('Back to game'));
    refresh();
    expect(mapDraws()).toBeGreaterThan(during);
    expect(initScene).toHaveBeenCalledOnce();
  });

  it('leaves the game and the save as they were', async () => {
    game.saveGame();
    const saved = { ...localStorage.store };
    const state = JSON.stringify(game.getState());
    await visit();
    fireEvent.click(byText('Back to game'));
    expect(JSON.stringify(game.getState())).toBe(state);
    expect(localStorage.store).toEqual(saved);
  });

  it('returns to the open settings menu, on the button that opened it', async () => {
    await visit();
    fireEvent.mouseDown(byText('Back to game'));
    fireEvent.click(byText('Back to game'));
    expect(screen.queryByRole('dialog', { name: OPEN })).toBeNull();
    expect(screen.getByText('Antimatter')).toBeInTheDocument();
    expect(byText(OPEN)).toHaveFocus();
  });

  it('closes with Escape and leaves the settings menu open', async () => {
    await visit();
    fireEvent.keyDown(document.activeElement, { key: 'Escape' });
    expect(screen.queryByRole('dialog', { name: OPEN })).toBeNull();
    expect(screen.getByText('Antimatter')).toBeInTheDocument();
  });

  it('stays shut while a jump plays', async () => {
    act(() => {
      holdJump(game);
    });
    expect(byText(OPEN)).toBeDisabled();
  });
});
