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

// Not a role and name: finding by both computes styles across the whole App,
// which took nearly all of these tests' time
const BUTTON = { selector: 'button' };
// A service's name is a span inside its button
const IN_BUTTON = { selector: 'button *' };
const BOX = { selector: 'section' };

describe('the tutorial box', () => {
  let game;

  const box = () => screen.queryByLabelText('First run', BOX);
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
    inBox().queryByLabelText('Shrink the tutorial', BUTTON);

  async function startGame() {
    renderApp();
    const clock = vi.spyOn(Date, 'now').mockReturnValue(QUIET_JUMP_SEED);
    fireEvent.click(screen.getByText('New Game'));
    clock.mockRestore();
    fireEvent.click(await screen.findByText('Serendipity'));
    fireEvent.click(await screen.findByText('Confirm'));
    // The map lets the player in once the naming dialog is gone
    await screen.findByLabelText('First run', BOX);
  }

  // The first dock's story panel covers the station until it is dismissed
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
    const skip = inBox().getByText('Skip tutorial', BUTTON);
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
    [
      'at the station',
      dock,
      /Press Undock to see achievements and settings on the star map/,
    ],
    [
      'over a system panel',
      () => {
        fireEvent.click(screen.getByLabelText('Expand HUD', BUTTON));
        fireEvent.click(screen.getByText('Routes', { ignore: 'strong' }));
        fireEvent.click(inBox().getByLabelText('Show the tutorial', BUTTON));
      },
      /Achievements and settings are on the star map/,
    ],
  ])(
    'skipping on a phone %s says the buttons are on the map',
    async (_where, go, notice) => {
      vi.spyOn(window, 'matchMedia').mockImplementation((query) => ({
        matches: query.includes('max-width'),
        addEventListener: () => {},
        removeEventListener: () => {},
      }));
      await startGame();
      await go();
      fireEvent.click(inBox().getByText('Skip tutorial', BUTTON));

      expect(screen.getByText(notice)).toBeInTheDocument();
    }
  );

  it('on a narrow window at the station, says how to reach Routes', async () => {
    vi.spyOn(window, 'matchMedia').mockImplementation((query) => ({
      matches: query === '(max-width: 1050px)',
      addEventListener: () => {},
      removeEventListener: () => {},
    }));
    await startGame();
    await dock();
    goTo('pick');
    expect(inBox().getByText(/^Open the bar at the top/)).toBeInTheDocument();

    fireEvent.click(screen.getByText('Trade', IN_BUTTON));
    const expand = inBox().queryByLabelText('Show the tutorial', BUTTON);
    if (expand) fireEvent.click(expand);
    expect(inBox().getByText(/^Close this panel/)).toBeInTheDocument();
  });

  it('the next button keeps focus as it becomes Done, which ends it', async () => {
    await startGame();
    const next = inBox().getByText('Next step', BUTTON);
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
    fireEvent.click(screen.getByText('Finance', IN_BUTTON));
    expect(inBox().getByText('3 of 7')).toBeInTheDocument();
  });

  it('a system panel already open completes pick as soon as it is reached', async () => {
    await startGame();
    goTo('buy');
    fireEvent.click(screen.getByText('Routes', { ignore: 'strong' }));
    fireEvent.click(screen.getByLabelText(/Alpha Centauri/, BUTTON));
    expect(
      screen.getByText('Alpha Centauri', { selector: 'h1, h2, h3' })
    ).toBeInTheDocument();

    fireEvent.click(inBox().getByText('Next step', BUTTON));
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
    await screen.findByLabelText('First run', BOX);
    expect(inBox().getByText('3 of 7')).toBeInTheDocument();
    expect(
      inBox().getByText(/to go aboard the station first/)
    ).toBeInTheDocument();
  });

  it('a click on the box closes nothing', async () => {
    await startGame();
    await dock();
    fireEvent.click(screen.getByText('Trade', IN_BUTTON));
    fireEvent.click(screen.getByLabelText('Toggle settings', BUTTON));
    fireEvent.mouseDown(inBox().getByText('First run'));
    expect(document.getElementById('trade-panel')).not.toBeNull();
    expect(
      screen.getByLabelText('Find star system', {
        selector: '[role="combobox"]',
      })
    ).toBeInTheDocument();
  });

  it('Escape in the box closes the station panel, not the tutorial', async () => {
    await startGame();
    await dock();
    fireEvent.click(screen.getByText('Trade', IN_BUTTON));
    inBox().getByText('Skip tutorial', BUTTON).focus();
    fireEvent.keyDown(document.activeElement, { key: 'Escape' });
    expect(document.getElementById('trade-panel')).toBeNull();
    expect(box()).toBeInTheDocument();
    expect(step()).toBe('finance');
  });

  it('shrinks to its title line and back', async () => {
    await startGame();
    fireEvent.click(inBox().getByLabelText('Shrink the tutorial', BUTTON));
    expect(inBox().getByText('1 of 7')).toBeInTheDocument();
    expect(inBox().queryByText(/Every trade starts/)).toBeNull();
    expect(
      inBox()
        .getAllByRole('button')
        .map((button) => button.textContent)
    ).toEqual(['+', 'Skip tutorial']);

    fireEvent.click(inBox().getByLabelText('Show the tutorial', BUTTON));
    expect(inBox().getByText(/Every trade starts/)).toBeInTheDocument();
  });

  // The box starts shrunk where there is no room for it
  it('can be skipped in one press while shrunk, until the last step', async () => {
    await startGame();
    fireEvent.click(shrinkButton());
    goTo('wrap_up');
    expect(inBox().getAllByRole('button')).toHaveLength(1);
    goTo('sell');
    fireEvent.click(inBox().getByText('Skip tutorial', BUTTON));
    expect(box()).toBeNull();
    expect(step()).toBeNull();
  });

  // At step 1 the step doesn't change, so nothing else would
  it('Replay tutorial opens a shrunk box', async () => {
    await startGame();
    fireEvent.click(shrinkButton());
    fireEvent.click(screen.getByLabelText('Toggle settings', BUTTON));
    fireEvent.click(screen.getByText('Replay tutorial', BUTTON));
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
    fireEvent.click(await screen.findByText('Serendipity'));
    fireEvent.click(await screen.findByText('Confirm'));
    await screen.findByLabelText('First run', BOX);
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
