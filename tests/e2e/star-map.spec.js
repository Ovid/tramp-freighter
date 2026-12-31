import { test as plainTest } from '@playwright/test';
import {
  button,
  clickStar,
  expect,
  jump,
  starOnScreen,
  starPanel,
  startNewGame,
  test,
} from './helpers.js';

/** A point outside the sector's sphere, and clear of the HUD and notices */
const DARK_SKY = { x: 200, y: 650 };

/** The brightest of the red, green, and blue values within 4 pixels of a point */
async function brightnessAt(page, { x, y }) {
  const shot = await page.screenshot({
    clip: { x: Math.round(x) - 4, y: Math.round(y) - 4, width: 8, height: 8 },
  });
  return page.evaluate(async (bytes) => {
    const image = await createImageBitmap(new Blob([new Uint8Array(bytes)]));
    const canvas = new OffscreenCanvas(image.width, image.height);
    const context = canvas.getContext('2d');
    context.drawImage(image, 0, 0);
    const { data } = context.getImageData(0, 0, image.width, image.height);
    return Math.max(...data.filter((_, i) => i % 4 !== 3));
  }, Array.from(shot));
}

// Not the helpers' test: the browser logs the refusal as an error
plainTest(
  'the built game runs no script written into the page',
  async ({ page }) => {
    await page.goto('/');
    await expect(button(page, 'New Game')).toBeVisible();

    const ran = await page.evaluate(() => {
      document.addEventListener(
        'securitypolicyviolation',
        (event) => (window.refused = event.effectiveDirective)
      );
      const script = document.createElement('script');
      script.textContent = 'window.injected = true';
      document.head.append(script);
      return window.injected === true;
    });

    expect(ran).toBe(false);
    await expect
      .poll(() => page.evaluate(() => window.refused))
      .toBe('script-src-elem');
  }
);

test('the map draws its stars where they are', async ({ page }) => {
  await startNewGame(page);

  // Sirius, Procyon, and Omicron 2 Eridani: bright, and clear of the HUD
  for (const id of [7, 19, 69]) {
    await expect
      .poll(() => brightnessAt(page, starOnScreen(page, id)))
      .toBeGreaterThan(200);
  }
  expect(await brightnessAt(page, DARK_SKY)).toBeLessThan(120);
});

test('a click on a star opens the panel for that star', async ({ page }) => {
  await startNewGame(page);

  for (const [id, name] of [
    [7, 'Sirius'],
    [1, 'Alpha Centauri'],
    [4, "Barnard's Star"],
  ]) {
    await clickStar(page, id);
    await expect(starPanel(page, name)).toBeVisible();
    await expect(page.locator('section[data-panel]')).toHaveCount(1);
  }
});

test('a click on empty space closes the open panel', async ({ page }) => {
  await startNewGame(page);
  await clickStar(page, 7);
  await expect(starPanel(page, 'Sirius')).toBeVisible();

  await page.mouse.click(DARK_SKY.x, DARK_SKY.y);

  await expect(page.locator('section[data-panel]')).toHaveCount(0);
});

test('a new game can make its first trip and dock there', async ({ page }) => {
  await startNewGame(page);
  const main = page.locator('#main-content');

  await clickStar(page, 1);
  await jump(page);

  // Three days and 20 fuel, as the panel quotes
  await expect(page.locator('#hud-system')).toHaveText('Alpha Centauri');
  await expect(page.locator('#game-hud')).toContainText('2167-06-23');
  await expect(page.getByRole('meter', { name: /fuel/i })).toHaveAttribute(
    'aria-valuenow',
    '80'
  );
  await button(page, 'Dock').click();
  await expect(
    main.getByRole('heading', { name: 'Alpha Centauri Station' })
  ).toBeVisible();
  await expect(button(page, 'Undock')).toBeVisible();
});

// The simulated browser gets this wrong (F8 in
// paad/test-roadmap/test-roadmap-findings.md)
test('docking after a jump from the map shows the station', async ({
  page,
}) => {
  await startNewGame(page);
  await button(page, 'Dock').click();
  await button(page, 'Time to get to work.').click();
  await button(page, 'Routes').click();
  // A station with no story of its own, which would redraw the screen
  await clickStar(page, 9);
  await jump(page, { warned: true });

  await expect(page.locator('#hud-system')).toHaveText('L 726-8');
  await button(page, 'Dock').click();
  await expect(
    page.getByRole('heading', { name: 'L 726-8 Station' })
  ).toBeVisible();
  await expect(button(page, 'Undock')).toBeVisible();
});
