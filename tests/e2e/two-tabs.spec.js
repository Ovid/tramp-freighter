import {
  button,
  clickStar,
  expect,
  jump,
  startNewGame,
  test,
  watchForErrors,
} from './helpers.js';

const SAVE_KEY = 'trampFreighterSave';
const NOT_THE_GAME = '/THIRD-PARTY-LICENSES.txt';

// Playwright turns the back/forward cache off
test.use({
  launchOptions: { ignoreDefaultArgs: ['--disable-back-forward-cache'] },
});

const otherTabDialog = (page) =>
  page.getByRole('dialog', { name: 'Game open in another tab' });

const readSave = (page) =>
  page.evaluate((key) => JSON.parse(localStorage.getItem(key)), SAVE_KEY);

const savedSystem = async (page) =>
  (await readSave(page))?.player.currentSystem;

/** Starts a game, and waits until its last change so far is in the save. */
async function startSavedGame(page) {
  await startNewGame(page);
  // On a slow machine an earlier write comes first, with the tutorial running
  await expect
    .poll(async () => {
      const save = await readSave(page);
      return save && [save.player.currentSystem, save.preferences.tutorialStep];
    })
    .toEqual([0, null]);
}

/** Opens another tab on the same saves, as far as the title screen. */
async function openSecondTab(page, problems) {
  const second = await page.context().newPage();
  watchForErrors(second, problems);
  // Not the first tab's time: a save holds the time it was written, and a
  // browser doesn't tell the other tabs about a write that changes nothing
  await second.clock.setFixedTime(new Date('2026-01-01T00:01:00Z'));
  await second.goto('/');
  await expect(button(second, 'Continue Game')).toBeVisible();
  return second;
}

/** Jumps to Alpha Centauri, and waits until the save holds the jump. */
async function jumpAndSave(page) {
  await clickStar(page, 1);
  await jump(page);
  await expect(page.locator('#hud-system')).toHaveText('Alpha Centauri');
  await expect.poll(() => savedSystem(page)).toBe(1);
}

/**
 * Changes the game under the "Game open in another tab" notice, then leaves,
 * which is when a tab writes any change it hasn't saved.
 */
async function changeGameAndLeave(page) {
  const hidden = { includeHidden: true, exact: true };
  await page
    .getByRole('button', { name: 'Dock', ...hidden })
    .dispatchEvent('click');
  await expect(
    page.getByRole('button', { name: 'Undock', ...hidden })
  ).toBeAttached();
  await page.goto(NOT_THE_GAME);
}

/** Longer than the game waits before it writes a change */
const letSavesLand = (page) => page.waitForTimeout(1000);

test.describe('two tabs', () => {
  test('the first tab stops saving once the second one plays on', async ({
    page,
  }) => {
    const problems = [];
    await startSavedGame(page);

    const second = await openSecondTab(page, problems);
    await button(second, 'Continue Game').click();
    await expect(otherTabDialog(page)).toBeVisible();

    await jumpAndSave(second);
    await expect(otherTabDialog(second)).toBeHidden();

    await changeGameAndLeave(page);
    expect(await savedSystem(second)).toBe(1);
    expect(problems).toEqual([]);
  });

  test('the first tab goes on from the newer game after a reload', async ({
    page,
  }) => {
    const problems = [];
    await startSavedGame(page);
    const second = await openSecondTab(page, problems);
    await button(second, 'Continue Game').click();
    await jumpAndSave(second);

    await otherTabDialog(page).getByRole('button').click();
    await button(page, 'Continue Game').click();

    await expect(page.locator('#hud-system')).toHaveText('Alpha Centauri');
    await expect(otherTabDialog(page)).toBeHidden();
    expect(problems).toEqual([]);
  });

  test('a second tab on the title screen leaves the first one saving', async ({
    page,
  }) => {
    const problems = [];
    await startSavedGame(page);

    const second = await openSecondTab(page, problems);
    await letSavesLand(second);
    await expect(otherTabDialog(page)).toBeHidden();

    await jumpAndSave(page);
    await expect(otherTabDialog(page)).toBeHidden();
    expect(problems).toEqual([]);
  });

  test('a second tab on the title screen leaves the first one saving when a story is due', async ({
    page,
  }) => {
    const problems = [];
    await startSavedGame(page);
    // A tank this low is what makes a story due
    await page.evaluate((key) => {
      const save = JSON.parse(localStorage.getItem(key));
      save.ship.fuel = 5;
      localStorage.setItem(key, JSON.stringify(save));
    }, SAVE_KEY);

    const second = await openSecondTab(page, problems);
    await letSavesLand(second);

    await expect(otherTabDialog(page)).toBeHidden();
    const { pending } = (await readSave(second)).world.narrativeEvents;
    expect(pending).toEqual([]);

    await button(second, 'Continue Game').click();
    await expect(otherTabDialog(page)).toBeVisible();
    await expect
      .poll(async () => (await readSave(second)).world.narrativeEvents.pending)
      .toEqual(['cond_low_fuel']);
    expect(problems).toEqual([]);
  });
});

test.describe('the back button', () => {
  /** Goes back to the game, and fails unless the browser had kept it. */
  async function goBackToGame(page) {
    await page.goBack({ waitUntil: 'commit' });
    await expect(page.locator('#hud-system')).toBeVisible();
    expect(await page.evaluate(() => window.cameFromCache)).toBe(true);
  }

  async function startGameThatNotesItsReturn(page) {
    await startSavedGame(page);
    await page.evaluate(() => {
      window.addEventListener('pageshow', (event) => {
        window.cameFromCache = event.persisted;
      });
    });
  }

  test('a game brought back by it goes on saving', async ({ page }) => {
    await startGameThatNotesItsReturn(page);
    await page.goto(NOT_THE_GAME);

    await goBackToGame(page);

    await expect(otherTabDialog(page)).toBeHidden();
    await jumpAndSave(page);
  });

  /** Leaves the game, plays on in another tab, closes that, and goes back. */
  async function returnAfterPlayingElsewhere(page, problems) {
    await startGameThatNotesItsReturn(page);
    await page.goto(NOT_THE_GAME);
    const second = await openSecondTab(page, problems);
    await button(second, 'Continue Game').click();
    await jumpAndSave(second);
    await second.close();
    await goBackToGame(page);
  }

  async function expectNewerGameKept(page) {
    await expect(otherTabDialog(page)).toBeVisible();
    await changeGameAndLeave(page);
    expect(await savedSystem(page)).toBe(1);
  }

  test('a game brought back by it does not overwrite a newer one', async ({
    page,
  }) => {
    const problems = [];
    await returnAfterPlayingElsewhere(page, problems);
    await expectNewerGameKept(page);
    expect(problems).toEqual([]);
  });

  // Chromium hands a page the storage events it missed once it is back, so
  // the test above passes on those alone. The game doesn't count on them.
  test('it notices the newer game even if no storage event arrives', async ({
    page,
  }) => {
    const problems = [];
    await page.addInitScript(() => {
      let left = false;
      window.addEventListener('pagehide', () => (left = true));
      window.addEventListener('storage', (event) => {
        if (left) event.stopImmediatePropagation();
      });
    });
    await returnAfterPlayingElsewhere(page, problems);
    await expectNewerGameKept(page);
    expect(problems).toEqual([]);
  });
});
