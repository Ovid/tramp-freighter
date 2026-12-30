import {
  act,
  cleanup,
  createEvent,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import App from '@/App.jsx';
import { DOUBLE_CLICK_MS } from '@components/ui-config.js';
import { STAR_DATA } from '@game/data/star-data.js';
import { WORMHOLE_DATA } from '@game/data/wormhole-data.js';
import { generateCargoRun } from '@game/mission-generator.js';
import { GameCoordinator } from '@game/state/game-coordinator.js';
import { initLocale, setLocale } from '@i18n/index.js';

import { createWrapper } from '../react-test-utils.jsx';
import {
  acceptJob,
  createRealGame,
  holdJump,
  showNarrative,
} from '../test-utils.js';

const INSPECTION = {
  type: 'inspection',
  encounter: { id: 'i', type: 'inspection', systemId: 0, severity: 'routine' },
};

let game;

beforeEach(() => {
  localStorage.clear();
  // jsdom has no WebGL, so the map crashes
  vi.spyOn(console, 'error').mockImplementation(() => {});
  vi.spyOn(console, 'warn').mockImplementation(() => {});
  vi.spyOn(console, 'log').mockImplementation(() => {});
  game = createRealGame({ seed: 'loss screen' });
  game.state.ship.quirks = [];
  game.skipTutorial();
});

afterEach(async () => {
  cleanup();
  // Or its delayed save would land in the next test
  game.suspendSaves();
  await setLocale('en');
  vi.restoreAllMocks();
  localStorage.clear();
});

/** Opens the app and continues the saved game, as a reload would */
const continueGame = () => {
  game.saveGame();
  render(<App />, { wrapper: createWrapper(game) });
  fireEvent.click(screen.getByText('Continue Game'));
};

const reload = () => {
  cleanup();
  // Drops the first game's delayed save, as closing the page would
  game.suspendSaves();
  game = new GameCoordinator(STAR_DATA, WORMHOLE_DATA);
  render(<App />, { wrapper: createWrapper(game) });
};

const loseByJump = async () => {
  game.updateShipCondition(6, 100, 100);
  await act(async () => {
    await game.executeJump(1);
  });
};

const loseToCustoms = () => {
  act(() => {
    game.updateShipCondition(5, 100, 100);
    game.startEncounter(INSPECTION);
  });
  fireEvent.click(screen.getByText('Flee').closest('button'));
};

const heading = (name) => screen.queryByRole('heading', { name, level: 2 });

describe('a loss screen that crashes', () => {
  const close = () =>
    fireEvent.click(
      screen.getAllByText('Close', { selector: '.fallback button' }).at(-1)
    );

  it('still brings a rescued captain back to the station', async () => {
    continueGame();
    // A bill the screen can't draw
    game.subscribe('shipLossChanged', () => {
      const loss = game.state.world.shipLoss;
      if (loss) loss.rescue.cargo = null;
    });
    await loseByJump();
    expect(heading('Rescued')).toBeNull();
    close();
    expect(game.getShipLoss()).toBeNull();
    expect(game.isDocked()).toBe(true);
    expect(screen.getByText('Trade')).toBeInTheDocument();
  });

  it('still takes a dead captain to the title screen', async () => {
    game.chooseGameMode('hard');
    continueGame();
    vi.spyOn(game, 'getEpilogueStats').mockImplementation(() => {
      throw new Error('stats failed');
    });
    await loseByJump();
    close();
    expect(await screen.findByText('New Game')).toBeInTheDocument();
  });
});

describe('the loss screen', () => {
  it('waits for the jump animation to end', async () => {
    continueGame();
    act(() => game.updateShipCondition(6, 100, 100));
    let finish;
    act(() => {
      finish = holdJump(game);
    });
    expect(game.getShipLoss()).not.toBeNull();
    expect(heading('Rescued')).toBeNull();

    await act(async () => {
      await finish();
    });

    expect(heading('Rescued')).toBeInTheDocument();
  });

  it('hides the HUD from the start of the flight until the rescue is over', async () => {
    const hud = () => screen.queryByRole('navigation', { name: 'Game HUD' });
    continueGame();
    expect(hud()).toBeInTheDocument();
    act(() => game.updateShipCondition(6, 100, 100));
    let finish;
    act(() => {
      finish = holdJump(game);
    });

    // It would show the tow, the days, and the empty hold before the loss
    expect(hud()).toBeNull();

    await act(async () => {
      await finish();
    });
    fireEvent.click(screen.getByRole('button', { name: 'Continue' }));

    expect(hud()).toBeInTheDocument();
  });

  it('replaces the outcome of the encounter that lost the ship', () => {
    continueGame();
    loseToCustoms();

    expect(heading('Rescued')).toBeInTheDocument();
    expect(document.getElementById('outcome-panel')).toBeNull();
    expect(document.getElementById('inspection-panel')).toBeNull();
  });

  it('titles the page and takes focus to its heading', async () => {
    continueGame();
    await loseByJump();

    expect(document.title).toContain('Ship Lost');
    await waitFor(() => expect(heading('Rescued')).toHaveFocus());
  });

  it('keeps Tab off the controls hidden behind it', async () => {
    continueGame();
    loseToCustoms();
    const button = screen.getByRole('button', { name: 'Continue' });
    expect(screen.getByRole('dialog', { name: 'Rescued' })).toContainElement(
      button
    );
    await waitFor(() => expect(heading('Rescued')).toHaveFocus());

    button.focus();
    // The trap handled the key, so the browser won't move on to the HUD
    const tab = createEvent.keyDown(button, { key: 'Tab' });
    fireEvent(button, tab);
    expect(tab.defaultPrevented).toBe(true);
  });

  it('holds back a waiting story until the player continues', async () => {
    continueGame();
    await loseByJump();
    act(() =>
      showNarrative(game, {
        id: 'waiting',
        type: 'dock',
        category: 'narrative',
        once: false,
        cooldown: 0,
        priority: 1,
        trigger: { system: null, condition: null, chance: 1 },
        content: {
          text: ['A story that waited.'],
          speaker: null,
          choices: [{ text: 'Go on', effects: {}, next: null }],
        },
      })
    );
    expect(screen.queryByText('A story that waited.')).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: 'Continue' }));

    expect(screen.getByText('A story that waited.')).toBeInTheDocument();
  });

  it('gives each lost good its own line, and keeps wrapped values to the right', async () => {
    game.updateCargo(
      ['grain', 'ore'].map((good) => ({
        good,
        qty: 5,
        buyPrice: 100,
        buySystem: 0,
        buyDate: 0,
      }))
    );
    await loseByJump();
    continueGame();

    const goods = [
      await screen.findByText('5 × Grain'),
      screen.getByText('5 × Ore'),
    ];
    for (const value of [...goods, screen.getByText('Hull')]) {
      const cell = value.closest('div').lastElementChild;
      expect(getComputedStyle(cell).textAlign).toBe('right');
    }
  });

  it('lists what the rescue took and nothing that did not happen', async () => {
    game.updateCargo([
      { good: 'grain', qty: 5, buyPrice: 1, buySystem: 0, buyDate: 0 },
    ]);
    acceptJob(game, {
      ...generateCargoRun(0, STAR_DATA, WORMHOLE_DATA),
      id: 'run',
    });
    game.updateCredits(1500);
    continueGame();
    await loseByJump();

    const text = document.getElementById('ship-loss').textContent;
    expect(text).toContain('The hull gave way.');
    expect(text).toContain('Alpha Centauri');
    expect(text).toContain('5 × Grain');
    expect(text).toContain('Jobs failed');
    expect(text).toContain('21 days');
    expect(text).toContain('₡20,000');
    expect(text).toContain('₡8,500');
    expect(text).toContain('Hull');
    expect(text).not.toMatch(/check-in|favor|repay|Interest/);
  });

  it('leaves out the lines with nothing to report', async () => {
    continueGame();
    act(() => {
      game.updateCargo([]);
      game.updateCredits(50000);
    });
    await loseByJump();

    const text = document.getElementById('ship-loss').textContent;
    expect(text).not.toMatch(/Cargo lost|Jobs failed|Lent to you/);
  });

  it('lists the credits and the fine the encounter took', () => {
    continueGame();
    act(() => {
      const step = game.shipLossManager.beginStep();
      game.updateCredits(game.state.player.credits - 1234);
      game.updateDebt(game.state.player.debt + 5678);
      game.shipLossManager.loseShip(
        { system: 'hull', cause: 'flee_customs' },
        step
      );
    });

    expect(screen.getByText('₡1,234')).toBeInTheDocument();
    expect(screen.getByText('₡5,678')).toBeInTheDocument();
  });

  it('says what the days brought', async () => {
    continueGame();
    act(() => {
      const { finance } = game.state.player;
      finance.heat = 60;
      finance.nextCheckpoint = game.state.player.daysElapsed + 10;
      Object.assign(game.npcManager.ensureNPCState('chen_barnards'), {
        loanAmount: 5000,
        loanDay: game.state.player.daysElapsed - 15,
      });
    });
    await loseByJump();

    const text = document.getElementById('ship-loss').textContent;
    expect(text).toContain('You missed a check-in with Cole.');
    expect(text).toContain('Cole wants a favor');
    expect(text).toContain('Wei Chen');
  });

  it('gives the days left of a job-board ban, not its full length', async () => {
    acceptJob(game, {
      ...generateCargoRun(0, STAR_DATA, WORMHOLE_DATA),
      id: 'run',
      giverSystem: 1,
    });
    continueGame();
    await loseByJump();

    const daysLeft = game.getBoardBanDaysRemaining();
    expect(daysLeft).toBeGreaterThan(0);
    expect(document.getElementById('ship-loss').textContent).toContain(
      `for ${daysLeft} days`
    );
  });

  it('covers a dialog the player opened during the jump', async () => {
    continueGame();
    act(() => game.updateShipCondition(6, 100, 100));
    let finish;
    act(() => {
      finish = holdJump(game);
    });
    const earlier = document.body.appendChild(document.createElement('div'));

    await act(async () => {
      await finish();
    });

    // Same z-index, so the later one is drawn on top
    expect(
      earlier.compareDocumentPosition(document.getElementById('ship-loss')) &
        Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy();
    earlier.remove();
  });

  it('stays away while another tab owns the save', async () => {
    continueGame();
    act(() => game.updateShipCondition(6, 100, 100));
    let finish;
    act(() => {
      finish = holdJump(game);
    });
    act(() => game.suspendSaves());

    await act(async () => {
      await finish();
    });

    expect(document.getElementById('ship-loss')).toBeNull();
    expect(screen.getByRole('button', { name: /reload/i })).toHaveFocus();
  });

  it('docks the ship on Continue, with the usual fee', async () => {
    continueGame();
    await loseByJump();
    const { credits } = game.state.player;

    fireEvent.click(screen.getByRole('button', { name: 'Continue' }));

    expect(game.isDocked()).toBe(true);
    expect(game.state.player.credits).toBeLessThan(credits);
    expect(document.getElementById('station-interface')).toBeInTheDocument();
    expect(heading('Rescued')).toBeNull();
  });

  it('comes back after a reload', async () => {
    continueGame();
    await loseByJump();

    reload();
    fireEvent.click(screen.getByText('Continue Game'));

    expect(heading('Rescued')).toBeInTheDocument();
  });

  it('ignores the second click of the double-click that opened it', () => {
    continueGame();
    const beforeItOpened = performance.now();
    loseToCustoms();
    const button = screen.getByRole('button', { name: 'Continue' });
    const clickAt = (timeStamp) => {
      const click = createEvent.click(button, { detail: 1 });
      Object.defineProperty(click, 'timeStamp', { value: timeStamp });
      fireEvent(button, click);
    };

    clickAt(beforeItOpened);
    expect(heading('Rescued')).toBeInTheDocument();

    clickAt(performance.now() + DOUBLE_CLICK_MS * 2);
    expect(heading('Rescued')).toBeNull();
  });

  it('redraws in the language the player switches to', async () => {
    await initLocale();
    continueGame();
    await loseByJump();

    await act(async () => {
      await setLocale('de');
    });

    const text = document.getElementById('ship-loss').textContent;
    expect(text).toContain('Gerettet');
    expect(text).toContain('Abschleppen');
    expect(text).not.toMatch(/The |Tow|Continue|days/);
  });
});

describe('the loss screen in hard mode', () => {
  beforeEach(() => {
    game.chooseGameMode('hard');
    game.updateShipName('Lark');
    game.updateCaptainName('Ada');
  });

  it('tells how the captain died, and offers only the title', async () => {
    continueGame();
    await loseByJump();

    expect(heading('Lost with the ship')).toBeInTheDocument();
    const screenElement = document.getElementById('ship-loss');
    const text = screenElement.textContent;
    for (const fact of [
      'Ada',
      'Lark',
      'Alpha Centauri',
      'The hull gave way.',
      'Jumps made:',
    ]) {
      expect(text).toContain(fact);
    }
    expect(text).not.toMatch(/Tow|What it cost/);
    expect(
      [...screenElement.querySelectorAll('button')].map((b) => b.textContent)
    ).toEqual(['Return to Title']);
  });

  it('leaves no game to continue', async () => {
    continueGame();
    await loseByJump();

    fireEvent.click(screen.getByRole('button', { name: 'Return to Title' }));

    expect(screen.getByText('New Game')).toBeInTheDocument();
    expect(screen.queryByText('Continue Game')).toBeNull();

    reload();
    expect(screen.queryByText('Continue Game')).toBeNull();
  });
});
