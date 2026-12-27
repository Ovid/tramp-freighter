import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import App from '../../src/App.jsx';
import { GameCoordinator } from '@game/state/game-coordinator.js';
import { STAR_DATA } from '../../src/game/data/star-data.js';
import { WORMHOLE_DATA } from '../../src/game/data/wormhole-data.js';
import { createWrapper } from '../react-test-utils.jsx';

// Mock the scene module to avoid WebGL errors in jsdom
vi.mock('../../src/game/engine/scene', async (importOriginal) => {
  const THREE = await import('three');
  const mockRenderer = {
    domElement: document.createElement('canvas'),
    setSize: vi.fn(),
    setPixelRatio: vi.fn(),
    render: vi.fn(),
    dispose: vi.fn(),
  };

  const mockControls = {
    update: vi.fn(),
  };

  const mockScene = {
    background: null,
    fog: null,
    add: vi.fn(),
    traverse: vi.fn(),
  };

  const mockCamera = new THREE.PerspectiveCamera();

  const mockLights = {
    ambientLight: {},
    directionalLight: {
      position: { set: vi.fn().mockReturnThis(), normalize: vi.fn() },
    },
  };

  const mockStars = [
    {
      data: { id: 1 },
      position: { x: 0, y: 0, z: 0 },
      sprite: {
        material: { color: { setHex: vi.fn() } },
        scale: { set: vi.fn() },
      },
      originalColor: 0xffffff,
      visualProperties: { radius: 1 },
    },
  ];

  return {
    ...(await importOriginal()),
    initScene: vi.fn(() => ({
      scene: mockScene,
      camera: mockCamera,
      renderer: mockRenderer,
      controls: mockControls,
      lights: mockLights,
      stars: mockStars,
      sectorBoundary: { visible: true },
    })),
    onWindowResize: vi.fn(),
    zoomIn: vi.fn(),
    zoomOut: vi.fn(),
    toggleBoundary: vi.fn(() => true),
  };
});

beforeEach(() => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  vi.spyOn(console, 'warn').mockImplementation(() => {});
});

afterEach(() => {
  vi.restoreAllMocks();
});

/**
 * Feature: react-migration, Property 26: ORBIT mode displays starmap and HUD
 * Validates: Requirements 9.2
 */
describe('Property: ORBIT mode displays starmap and HUD', () => {
  it('should display starmap and HUD in ORBIT mode', () => {
    localStorage.clear();

    const game = new GameCoordinator(STAR_DATA, WORMHOLE_DATA);
    // Not initialized: App starts the game

    const wrapper = createWrapper(game);

    const { container } = render(<App />, { wrapper });

    const newGameButton = screen.getByText('New Game');
    fireEvent.click(newGameButton);

    fireEvent.click(screen.getByText('Serendipity'));
    const confirmButton = screen.getByText('Confirm');
    fireEvent.click(confirmButton);

    const skipTutorial = screen.getByText('Skip tutorial');
    fireEvent.click(skipTutorial);

    const starmapContainer = container.querySelector('.starmap-container');
    expect(starmapContainer).toBeTruthy();

    const hud = container.querySelector('#game-hud');
    expect(hud).toBeTruthy();

    const stationMenu = container.querySelector('#station-interface');
    expect(stationMenu).toBeFalsy();

    const panelContainer = container.querySelector('#trade-panel');
    expect(panelContainer).toBeFalsy();
  });
});

/**
 * Feature: react-migration, Property 27: STATION mode displays station menu
 * Validates: Requirements 9.3
 */
describe('Property: STATION mode displays station menu', () => {
  it('should display station menu when docked', () => {
    localStorage.clear();

    const game = new GameCoordinator(STAR_DATA, WORMHOLE_DATA);

    const wrapper = createWrapper(game);

    const { container } = render(<App />, { wrapper });

    const newGameButton = screen.getByText('New Game');
    fireEvent.click(newGameButton);

    fireEvent.click(screen.getByText('Serendipity'));
    const confirmButton = screen.getByText('Confirm');
    fireEvent.click(confirmButton);

    const skipTutorial = screen.getByText('Skip tutorial');
    fireEvent.click(skipTutorial);

    const dockButton = screen.getByText('Dock');
    fireEvent.click(dockButton);

    const stationMenu = container.querySelector('#station-interface');
    expect(stationMenu).toBeTruthy();

    const starmapContainer = container.querySelector('.starmap-container');
    expect(starmapContainer).toBeTruthy();

    const hud = container.querySelector('#game-hud');
    expect(hud).toBeTruthy();

    const panelContainer = container.querySelector('#trade-panel');
    expect(panelContainer).toBeFalsy();
  });
});

/**
 * Feature: react-migration, Property 28: PANEL mode displays active panel
 * Validates: Requirements 9.4
 */
describe('Property: Active panel displays alongside station menu', () => {
  it('should display active panel alongside station menu when opened', () => {
    localStorage.clear();

    const game = new GameCoordinator(STAR_DATA, WORMHOLE_DATA);

    const wrapper = createWrapper(game);

    const { container } = render(<App />, { wrapper });

    const newGameButton = screen.getByText('New Game');
    fireEvent.click(newGameButton);

    fireEvent.click(screen.getByText('Serendipity'));
    const confirmButton = screen.getByText('Confirm');
    fireEvent.click(confirmButton);

    const skipTutorial = screen.getByText('Skip tutorial');
    fireEvent.click(skipTutorial);

    const dockButton = screen.getByText('Dock');
    fireEvent.click(dockButton);

    const openPanelButton = screen.getByText('Trade');
    fireEvent.click(openPanelButton);

    const panelContainer = container.querySelector('#trade-panel');
    expect(panelContainer).toBeTruthy();

    expect(panelContainer.textContent).toContain('Trade -');

    const starmapContainer = container.querySelector('.starmap-container');
    expect(starmapContainer).toBeTruthy();

    const hud = container.querySelector('#game-hud');
    expect(hud).toBeTruthy();

    const stationMenu = container.querySelector('#station-interface');
    expect(stationMenu).toBeTruthy();
  });
});

/**
 * Feature: react-migration, Property 29: View mode changes update visibility
 * Validates: Requirements 9.5, 25.1, 25.2, 25.3, 25.4
 */
describe('Property: View mode changes update visibility', () => {
  it('should update visibility when transitioning between view modes', () => {
    localStorage.clear();

    const game = new GameCoordinator(STAR_DATA, WORMHOLE_DATA);

    const wrapper = createWrapper(game);

    const { container } = render(<App />, { wrapper });

    const newGameButton = screen.getByText('New Game');
    fireEvent.click(newGameButton);

    fireEvent.click(screen.getByText('Serendipity'));
    const confirmButton = screen.getByText('Confirm');
    fireEvent.click(confirmButton);

    const skipTutorial = screen.getByText('Skip tutorial');
    fireEvent.click(skipTutorial);

    let stationMenu = container.querySelector('#station-interface');
    let panelContainer = container.querySelector('#trade-panel');
    expect(stationMenu).toBeFalsy();
    expect(panelContainer).toBeFalsy();

    const dockButton = screen.getByText('Dock');
    fireEvent.click(dockButton);

    stationMenu = container.querySelector('#station-interface');
    panelContainer = container.querySelector('#trade-panel');
    expect(stationMenu).toBeTruthy();
    expect(panelContainer).toBeFalsy();

    const openPanelButton = screen.getByText('Trade');
    fireEvent.click(openPanelButton);

    stationMenu = container.querySelector('#station-interface');
    panelContainer = container.querySelector('#trade-panel');
    expect(stationMenu).toBeTruthy();
    expect(panelContainer).toBeTruthy();

    const closePanelButtons = screen.getAllByText('×');
    const closePanelButton = closePanelButtons.find((btn) =>
      btn.closest('#trade-panel')
    );
    fireEvent.click(closePanelButton);

    stationMenu = container.querySelector('#station-interface');
    panelContainer = container.querySelector('#trade-panel');
    expect(stationMenu).toBeTruthy();
    expect(panelContainer).toBeFalsy();

    const stationCloseBtn = [
      ...container.querySelectorAll('#station-interface button'),
    ].find((b) => b.textContent === 'Undock');
    fireEvent.click(stationCloseBtn);

    stationMenu = container.querySelector('#station-interface');
    panelContainer = container.querySelector('#trade-panel');
    expect(stationMenu).toBeFalsy();
    expect(panelContainer).toBeFalsy();
  });
});
