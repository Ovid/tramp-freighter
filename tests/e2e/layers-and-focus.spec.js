import {
  button,
  expect,
  jump,
  pressEnterOn,
  startNewGame,
  test,
  whatCovers,
} from './helpers.js';

const PHONE = {
  viewport: { width: 390, height: 844 },
  isMobile: true,
  hasTouch: true,
};
const STATION_PANELS = {
  'Job Board': '#mission-board-panel',
  Trade: '#trade-panel',
  Refuel: '#refuel-panel',
  Repairs: '#repair-panel',
  'Info Broker': '#info-broker-panel',
  Upgrades: '#upgrades-panel',
  Finance: '#finance-panel',
  'Cargo Manifest': '#cargo-manifest-panel',
  'Ship Status': '#ship-status-panel',
};

/** Docks at Sol, and clears the story and the notice that come up there. */
async function dockAtSol(page) {
  const expand = page.getByLabel('Expand HUD');
  if (await expand.isVisible()) await expand.click();
  await button(page, 'Dock').click();
  await button(page, 'Time to get to work.').click();
  await closeNotice(page);
}

/** Closes the notice on top of everything, as notices are meant to be. */
async function closeNotice(page) {
  const close = page.locator('[aria-live] button', { hasText: '×' });
  await close.click();
  await expect(close).toBeHidden();
}

/** Jumps to Procyon, where this seed has pirates waiting. */
async function meetPirates(page) {
  await startNewGame(page);
  await closeNotice(page);
  // Not a click on the star, which the HUD covers in a narrow window
  await button(page, 'Routes').click();
  await page.getByRole('button', { name: /^Procyon/ }).click();
  await jump(page, { warned: true });
  // Comes a moment after the screen itself. A choice made sooner, as no player
  // could, would send this focus to the next screen instead.
  await expect(page.locator('#pirate-encounter-title')).toBeFocused();
}

/** Opens a saved game whose engine has just failed. */
async function resumeWithEngineFailure(page) {
  await startNewGame(page);
  await expect
    .poll(() => page.evaluate(() => localStorage.trampFreighterSave))
    .toBeTruthy();
  // Leaving writes the save, so the change is made from outside the game
  await page.goto('/THIRD-PARTY-LICENSES.txt');
  await page.evaluate(() => {
    const save = JSON.parse(localStorage.trampFreighterSave);
    save.world.openEncounter = {
      encounter: {
        type: 'mechanical_failure',
        encounter: {
          id: 'failure_jump_0_0',
          type: 'engine_failure',
          systemId: 0,
          severity: 20,
          luckyNegated: false,
        },
      },
      phase: 'initial',
      escalated: false,
    };
    localStorage.trampFreighterSave = JSON.stringify(save);
  });
  await page.goto('/');
  await button(page, 'Continue Game').click();
  await expect(page.locator('#mechanical-failure-panel')).toBeVisible();
}

async function openSettings(page) {
  await pressEnterOn(page, button(page, 'Toggle settings'));
  await expect(
    page.locator('#camera-controls').getByText('Jump Warnings')
  ).toBeVisible();
}

const choose = (page, choice) =>
  pressEnterOn(page, page.locator('main button', { hasText: choice }).first());

for (const [device, options] of Object.entries({ phone: PHONE, desktop: {} })) {
  test.describe(`on a ${device}`, () => {
    test.use(options);

    test('nothing covers a panel opened at the station', async ({ page }) => {
      await startNewGame(page);
      await dockAtSol(page);

      for (const [service, id] of Object.entries(STATION_PANELS)) {
        await page
          .locator('#station-interface button', { hasText: service })
          .click();
        const panel = page.locator(id);
        await expect(panel).toBeVisible();
        expect(await whatCovers(panel), service).toEqual([]);
        await page.keyboard.press('Escape');
        await expect(panel).toBeHidden();
      }
    });

    test('the station hides the map', async ({ page }) => {
      await startNewGame(page);
      const map = page.locator('[data-starmap] canvas');
      await expect(map).toBeVisible();

      await dockAtSol(page);

      await expect(map).toBeHidden();
      const background = await page
        .locator('#station-interface')
        .evaluate((el) => getComputedStyle(el).backgroundColor);
      // rgba() would let the map show through
      expect(background).toMatch(/^rgb\(/);
    });
  });
}

test.describe('in a narrow window, with the settings menu open', () => {
  test.use({ viewport: { width: 760, height: 700 } });

  test('the first pirate screen is on top of it', async ({ page }) => {
    await meetPirates(page);
    await openSettings(page);

    const panel = page.locator('#pirate-encounter-panel');
    expect(await whatCovers(panel)).toEqual([]);
  });

  // Today's behavior, not the rule: every encounter screen should be on top
  // (F9 in paad/test-roadmap/test-roadmap-findings.md)
  test('the combat screen is under it', async ({ page }) => {
    await meetPirates(page);
    await choose(page, 'Fight');
    const panel = page.locator('#combat-panel');
    await expect(panel).toBeVisible();
    expect(await whatCovers(panel)).toEqual([]);

    await openSettings(page);

    expect((await whatCovers(panel)).join()).toContain('#camera-controls');
  });

  // F9 as well
  test('the mechanical failure screen is under it', async ({ page }) => {
    await resumeWithEngineFailure(page);
    const panel = page.locator('#mechanical-failure-panel');
    expect(await whatCovers(panel)).toEqual([]);

    await openSettings(page);

    expect((await whatCovers(panel)).join()).toContain('#camera-controls');
  });
});

test.describe('the keyboard', () => {
  test('Tab puts a ring around the button it reaches, and a click does not', async ({
    page,
  }) => {
    await page.goto('/');
    const newGame = button(page, 'New Game');
    const ring = () =>
      newGame.evaluate((el) => {
        const { outlineStyle, outlineWidth, outlineColor } =
          getComputedStyle(el);
        return { outlineStyle, outlineWidth, outlineColor };
      });
    await expect(async () => {
      await page.keyboard.press('Tab');
      await expect(newGame).toBeFocused({ timeout: 100 });
    }).toPass();

    const { outlineStyle, outlineWidth, outlineColor } = await ring();
    expect(outlineStyle).toBe('solid');
    expect(parseFloat(outlineWidth)).toBeGreaterThanOrEqual(2);
    expect(outlineColor).toMatch(/^rgb\(/);

    // Held down, so the button keeps the focus and starts no game
    await page.mouse.click(5, 5);
    await newGame.hover();
    await page.mouse.down();
    await expect(newGame).toBeFocused();
    expect((await ring()).outlineStyle).toBe('none');
  });

  test('Tab goes round inside an open dialog, both ways', async ({ page }) => {
    await page.goto('/');
    await button(page, 'New Game').click();
    await button(page, 'Sound...').click();
    const dialog = page.getByRole('dialog', { name: 'Sound' });
    await expect(dialog).toBeVisible();
    const controls = await dialog.locator('button, input, select').count();
    expect(controls).toBeGreaterThan(1);

    for (const key of ['Tab', 'Shift+Tab']) {
      for (let i = 0; i <= controls; i++) {
        await page.keyboard.press(key);
        await expect(dialog.locator(':focus')).toHaveCount(1);
      }
    }
  });

  // Today's behavior, not the rule: the new screen should take the focus (F10
  // in paad/test-roadmap/test-roadmap-findings.md)
  for (const [choice, next] of [
    ['Fight', '#combat-panel'],
    ['Negotiate', '#negotiation-panel'],
    ['Surrender', '#outcome-panel'],
  ]) {
    test(`${choice} drops the focus on the page's body`, async ({ page }) => {
      await meetPirates(page);
      await choose(page, choice);

      await expect(page.locator(next)).toBeVisible();
      // Long enough for a screen that takes the focus to have done so
      await page.waitForTimeout(500);
      await expect(page.locator('body')).toBeFocused();
    });
  }
});
