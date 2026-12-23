import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import App from '@/App.jsx';
import { GameProvider } from '@context/GameContext.jsx';
import { NotificationProvider } from '@context/NotificationContext.jsx';
import { createRealGame, holdJump } from '../test-utils.js';

// WebGL has no jsdom equivalent, so the scene is a stand-in with real sprites
vi.mock('@game/engine/scene', async (importOriginal) => {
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
      stars: [star(0), star(1)],
      sectorBoundary: { visible: true },
    })),
    onWindowResize: vi.fn(),
  };
});

// A new game takes its seed from the clock. With this one, the jump to Alpha
// Centauri rolls no encounter.
const QUIET_JUMP_SEED = 1797786538025;

// A new game and naming before each case: slow under the coverage run
vi.setConfig({ testTimeout: 30_000 });

describe('the tutorial box', () => {
  let game;

  const box = () => screen.queryByRole('region', { name: 'First run' });
  const inBox = () => within(box());
  const step = () => game.getPreference('tutorialStep');
  const goTo = (id) => act(() => game.setPreference('tutorialStep', id));

  function renderApp() {
    render(
      <GameProvider game={game}>
        <NotificationProvider>
          <App />
        </NotificationProvider>
      </GameProvider>
    );
  }

  const shrinkButton = () =>
    inBox().queryByRole('button', { name: 'Shrink the tutorial' });

  async function startGame() {
    renderApp();
    const clock = vi.spyOn(Date, 'now').mockReturnValue(QUIET_JUMP_SEED);
    fireEvent.click(screen.getByText('New Game'));
    clock.mockRestore();
    fireEvent.click(await screen.findByText('Confirm'));
    // The map lets the player in once the naming dialog is gone
    await screen.findByRole('region', { name: 'First run' });
  }

  // The first dock's story panel hides the rest from role queries until it
  // is dismissed
  async function dock() {
    act(() => {
      game.dock();
    });
    fireEvent.click(await screen.findByText('Time to get to work.'));
  }

  beforeEach(() => {
    localStorage.clear();
    vi.spyOn(console, 'log').mockImplementation(() => {});
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    game = createRealGame();
  });

  afterEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it('naming the ship shows the first step, and no briefing', async () => {
    await startGame();
    expect(box()).toBeInTheDocument();
    expect(inBox().getByText('1 of 7')).toBeInTheDocument();
    expect(
      inBox().getByText(/Every trade starts at a station/)
    ).toHaveTextContent('Press Dock to go aboard.');
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('skipping removes the box, says where the buttons are, and keeps focus', async () => {
    await startGame();
    const skip = inBox().getByRole('button', { name: 'Skip tutorial' });
    skip.focus();
    fireEvent.click(skip);

    expect(box()).toBeNull();
    expect(step()).toBeNull();
    expect(
      screen.getByText(/The gear button opens settings, where you can replay/)
    ).toBeInTheDocument();
    expect(document.activeElement).toBe(
      document.getElementById('main-content')
    );
  });

  it.each([
    ['at the station', dock],
    [
      'over a system panel',
      () => {
        fireEvent.click(screen.getByRole('button', { name: 'Expand HUD' }));
        fireEvent.click(screen.getByText('System Info', { ignore: 'strong' }));
        fireEvent.click(
          inBox().getByRole('button', { name: 'Show the tutorial' })
        );
      },
    ],
  ])(
    'skipping on a phone %s says the buttons are on the map',
    async (_where, go) => {
      vi.spyOn(window, 'matchMedia').mockImplementation((query) => ({
        matches: query.includes('max-width'),
        addEventListener: () => {},
        removeEventListener: () => {},
      }));
      await startGame();
      await go();
      fireEvent.click(inBox().getByRole('button', { name: 'Skip tutorial' }));

      expect(
        screen.getByText(/Achievements and settings are on the star map/)
      ).toBeInTheDocument();
    }
  );

  it('the next button keeps focus as it becomes Done, which ends it', async () => {
    await startGame();
    const next = inBox().getByRole('button', { name: 'Next step' });
    next.focus();
    fireEvent.click(next);
    expect(inBox().getByText('2 of 7')).toBeInTheDocument();
    expect(document.activeElement).toBe(next);

    goTo('sell');
    fireEvent.click(next);
    expect(next).toHaveTextContent('Done');
    expect(document.activeElement).toBe(next);
    expect(inBox().queryByText('Skip tutorial')).toBeNull();

    fireEvent.click(next);
    expect(box()).toBeNull();
    expect(document.activeElement).toBe(
      document.getElementById('main-content')
    );
  });

  it('hides while a jump plays out', async () => {
    await startGame();
    goTo('sell');
    let finish = async () => {};
    act(() => {
      finish = holdJump(game);
    });
    expect(game.getOpenEncounter()).toBeNull();
    expect(box()).toBeNull();

    await act(async () => {
      await finish();
    });
    expect(inBox().getByText('6 of 7')).toBeInTheDocument();
  });

  it('opening Finance completes its step', async () => {
    await startGame();
    await dock();
    expect(inBox().getByText('2 of 7')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Finance' }));
    expect(inBox().getByText('3 of 7')).toBeInTheDocument();
  });

  it('a system panel already open completes pick as soon as it is reached', async () => {
    await startGame();
    goTo('buy');
    fireEvent.click(screen.getByText('System Info', { ignore: 'strong' }));
    fireEvent.click(screen.getByRole('button', { name: /Alpha Centauri/ }));
    expect(
      screen.getByRole('heading', { name: 'Alpha Centauri' })
    ).toBeInTheDocument();

    fireEvent.click(inBox().getByRole('button', { name: 'Next step' }));
    expect(step()).toBe('jump');
    expect(inBox().getByText(/If the panel says/)).toBeInTheDocument();
  });

  it('hides through an encounter and its outcome', async () => {
    await startGame();
    goTo('sell');
    act(() => {
      game.startEncounter({
        type: 'pirate',
        encounter: { id: 'pirate_test', type: 'pirate', threatLevel: 'weak' },
      });
    });
    expect(await screen.findByText('Pirate Encounter')).toBeInTheDocument();
    expect(box()).toBeNull();

    fireEvent.click(screen.getByText('Surrender'));
    fireEvent.click(screen.getByText('Confirm Surrender'));
    const carryOn = await screen.findByText('Continue');
    expect(box()).toBeNull();

    fireEvent.click(carryOn);
    expect(inBox().getByText('6 of 7')).toBeInTheDocument();
  });

  it('stays shrunk through an encounter', async () => {
    await startGame();
    goTo('sell');
    fireEvent.click(shrinkButton());
    act(() => {
      game.startEncounter({
        type: 'pirate',
        encounter: { id: 'pirate_test', type: 'pirate', threatLevel: 'weak' },
      });
    });
    fireEvent.click(await screen.findByText('Surrender'));
    fireEvent.click(screen.getByText('Confirm Surrender'));
    fireEvent.click(await screen.findByText('Continue'));
    expect(shrinkButton()).toBeNull();
    expect(box()).toBeInTheDocument();
  });

  it('a save made docked resumes in orbit, where the text says to dock', async () => {
    game.initNewGame();
    game.dock();
    goTo('buy');
    game.saveGame();
    game = createRealGame();
    renderApp();
    fireEvent.click(screen.getByText('Continue Game'));
    await screen.findByRole('region', { name: 'First run' });
    expect(inBox().getByText('3 of 7')).toBeInTheDocument();
    expect(
      inBox().getByText(/to go aboard the station first/)
    ).toBeInTheDocument();
  });

  it('a click on the box closes nothing', async () => {
    await startGame();
    await dock();
    fireEvent.click(screen.getByRole('button', { name: 'Trade' }));
    fireEvent.click(screen.getByRole('button', { name: 'Toggle settings' }));
    fireEvent.mouseDown(inBox().getByText('First run'));
    expect(document.getElementById('trade-panel')).not.toBeNull();
    expect(
      screen.getByRole('combobox', { name: 'Find star system' })
    ).toBeInTheDocument();
  });

  it('Escape in the box closes the station panel, not the tutorial', async () => {
    await startGame();
    await dock();
    fireEvent.click(screen.getByRole('button', { name: 'Trade' }));
    inBox().getByRole('button', { name: 'Skip tutorial' }).focus();
    fireEvent.keyDown(document.activeElement, { key: 'Escape' });
    expect(document.getElementById('trade-panel')).toBeNull();
    expect(box()).toBeInTheDocument();
    expect(step()).toBe('finance');
  });

  it('shrinks to its title line and back', async () => {
    await startGame();
    fireEvent.click(
      inBox().getByRole('button', { name: 'Shrink the tutorial' })
    );
    expect(inBox().getByText('1 of 7')).toBeInTheDocument();
    expect(inBox().queryByText(/Every trade starts/)).toBeNull();
    expect(
      inBox()
        .getAllByRole('button')
        .map((button) => button.textContent)
    ).toEqual(['+', 'Skip tutorial']);

    fireEvent.click(inBox().getByRole('button', { name: 'Show the tutorial' }));
    expect(inBox().getByText(/Every trade starts/)).toBeInTheDocument();
  });

  // The box starts shrunk where there is no room for it
  it('can be skipped in one press while shrunk, until the last step', async () => {
    await startGame();
    fireEvent.click(shrinkButton());
    goTo('wrap_up');
    expect(inBox().getAllByRole('button')).toHaveLength(1);
    goTo('sell');
    fireEvent.click(inBox().getByRole('button', { name: 'Skip tutorial' }));
    expect(box()).toBeNull();
    expect(step()).toBeNull();
  });

  // At step 1 the step doesn't change, so nothing else would
  it('Replay tutorial opens a shrunk box', async () => {
    await startGame();
    fireEvent.click(shrinkButton());
    fireEvent.click(screen.getByRole('button', { name: 'Toggle settings' }));
    fireEvent.click(screen.getByRole('button', { name: 'Replay tutorial' }));
    expect(inBox().getByText(/Every trade starts/)).toBeInTheDocument();
  });

  // A live region is announced when its text changes, not when it arrives
  // with text already in it
  it('announces each step from a region already on the page', async () => {
    renderApp();
    const region = document.querySelector('[data-tutorial-announcer]');
    expect(region).toHaveAttribute('aria-live', 'polite');
    expect(region).toBeEmptyDOMElement();

    fireEvent.click(screen.getByText('New Game'));
    fireEvent.click(await screen.findByText('Confirm'));
    await screen.findByRole('region', { name: 'First run' });
    expect(region).toHaveTextContent('1 of 7');
    expect(region).toHaveTextContent('Press Dock to go aboard.');
    expect(box().querySelector('[aria-live]')).toBeNull();

    // The words are what a shrunk box leaves out
    fireEvent.click(shrinkButton());
    act(() => {
      game.advanceTutorial();
    });
    expect(region).toHaveTextContent('2 of 7');
    expect(region).toHaveTextContent('to see what you owe Marcus Cole');
  });

  it('announces the step a jump completed once the box is back', async () => {
    await startGame();
    const region = document.querySelector('[data-tutorial-announcer]');
    goTo('jump');
    let finish = async () => {};
    act(() => {
      finish = holdJump(game);
    });
    expect(region).toBeEmptyDOMElement();
    await act(async () => {
      await finish();
    });
    expect(region.isConnected).toBe(true);
    expect(region).toHaveTextContent('6 of 7');
  });
});
