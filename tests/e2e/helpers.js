import { test as base, expect } from '@playwright/test';
import * as THREE from 'three';
import { STAR_DATA } from '../../src/game/data/star-data.js';

export { expect };

/**
 * Playwright's test, which also fails if the page reports an error, and which
 * fixes the date, because a new game takes its seed from it.
 */
export const test = base.extend({
  page: async ({ page }, runTest) => {
    const problems = [];
    watchForErrors(page, problems);
    await page.clock.setFixedTime(new Date('2026-01-01T00:00:00Z'));
    await runTest(page);
    expect(problems).toEqual([]);
  },
});

/** Adds each error the page reports to `problems`. */
export function watchForErrors(page, problems) {
  page.on('pageerror', (error) => problems.push(error.message));
  page.on('console', (message) => {
    // The browser asks for a favicon by itself, and the game has none
    if (message.location().url.endsWith('/favicon.ico')) return;
    if (message.type() === 'error') problems.push(message.text());
  });
}

export const button = (page, name) =>
  page.getByRole('button', { name, exact: true });

/** Leaves a new game in orbit around Sol, with the tutorial out of the way. */
export async function startNewGame(page) {
  await page.goto('/');
  await button(page, 'New Game').click();
  await button(page, 'Confirm').click();
  await button(page, 'Skip tutorial').click();
}

/**
 * Where a star is in the window while the map's camera is where it starts:
 * 700 units from Sol, on the diagonal, with a 60 degree view.
 *
 * @param {import('@playwright/test').Page} page
 * @param {number} starId
 */
export function starOnScreen(page, starId) {
  const { width, height } = page.viewportSize();
  const camera = new THREE.PerspectiveCamera(60, width / height, 1, 10000);
  camera.position.setScalar(700 / Math.sqrt(3));
  camera.lookAt(0, 0, 0);
  camera.updateMatrixWorld();
  const { x, y, z } = STAR_DATA.find((star) => star.id === starId);
  const at = new THREE.Vector3(x, y, z).project(camera);
  return { x: ((at.x + 1) / 2) * width, y: ((1 - at.y) / 2) * height };
}

/** Clicks a star on the map, whose camera must not have moved. */
export async function clickStar(page, starId) {
  const { x, y } = starOnScreen(page, starId);
  await page.mouse.click(x, y);
}

/** The panel for a star, open or not. */
export const starPanel = (page, name) => page.getByRole('region', { name });

/** Presses a control with the keyboard, so that where it is doesn't matter. */
export async function pressEnterOn(page, control) {
  await control.focus();
  await page.keyboard.press('Enter');
}

/**
 * What the browser finds on top of an element: a line for each thing hit
 * instead of it, at points spread over the part of it in the window.
 *
 * @param {import('@playwright/test').Locator} element
 * @returns {Promise<string[]>}
 */
export function whatCovers(element) {
  return element.evaluate(async (el) => {
    // With reduced motion, every style change is a transition too short to
    // see, and an opened menu reaches its layer only at the end of it
    getComputedStyle(el).zIndex;
    await Promise.allSettled(
      document.getAnimations().map((animation) => animation.finished)
    );
    const STEPS = 12;
    const box = el.getBoundingClientRect();
    const left = Math.max(box.left, 0);
    const top = Math.max(box.top, 0);
    const width = Math.min(box.right, innerWidth) - left;
    const height = Math.min(box.bottom, innerHeight) - top;
    if (width <= 0 || height <= 0) return ['it is outside the window'];
    const found = new Set();
    for (let i = 0; i < STEPS; i++) {
      for (let j = 0; j < STEPS; j++) {
        const hit = document.elementFromPoint(
          left + ((i + 0.5) / STEPS) * width,
          top + ((j + 0.5) / STEPS) * height
        );
        if (el.contains(hit)) continue;
        const named = hit?.closest('[id]');
        found.add(`${hit?.className || hit?.tagName} in #${named?.id}`);
      }
    }
    return [...found];
  });
}

/** Jumps to the system whose panel is open, past any warning. */
export async function jump(page, { warned = false } = {}) {
  // By keyboard: a click this soon after the last one counts as a
  // double-click, which the game ignores
  await pressEnterOn(page, button(page, 'Jump to System'));
  if (warned) {
    await pressEnterOn(
      page,
      button(page, 'Accept Risk & Proceed').or(button(page, 'Proceed'))
    );
  }
}
