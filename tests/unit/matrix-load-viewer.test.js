// @vitest-environment jsdom
import { afterEach, expect, it } from 'vitest';

import { loadViewer } from '../../src/features/matrix/load-viewer.js';

const HREF = '/assets/MatrixViewer.css';
const links = () => [...document.head.querySelectorAll(`[href="${HREF}"]`)];

/** What Vite leaves behind when a stylesheet's download fails. */
const leaveDeadLink = () => {
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = HREF;
  document.head.append(link);
  return link;
};

afterEach(() => links().forEach((link) => link.remove()));

it('loads the viewer', async () => {
  expect(await loadViewer()).toHaveProperty('MatrixViewer');
});

it('asks again for styles that failed to download the last time', async () => {
  const dead = leaveDeadLink();
  const loading = loadViewer();
  expect(links()).toHaveLength(1);
  expect(links()[0]).not.toBe(dead);
  links()[0].dispatchEvent(new Event('load'));
  expect(await loading).toHaveProperty('MatrixViewer');
});

it('knows a failed download by its unreadable rules, as in Chrome', async () => {
  const dead = leaveDeadLink();
  Object.defineProperty(dead, 'sheet', {
    value: {
      get cssRules() {
        throw new DOMException('Cannot access rules', 'SecurityError');
      },
    },
  });
  const loading = loadViewer();
  expect(links()[0]).not.toBe(dead);
  links()[0].dispatchEvent(new Event('load'));
  await loading;
});

it("leaves working styles, and other sites' styles, alone", async () => {
  const working = leaveDeadLink();
  Object.defineProperty(working, 'sheet', { value: { cssRules: [] } });
  const foreign = document.createElement('link');
  foreign.rel = 'stylesheet';
  foreign.href = 'http://extension.test/a.css';
  document.head.append(foreign);
  await loadViewer();
  expect(links()[0]).toBe(working);
  expect(foreign.isConnected).toBe(true);
  foreign.remove();
});

it('fails, rather than showing an unstyled viewer, if they fail again', async () => {
  leaveDeadLink();
  const loading = loadViewer();
  links()[0].dispatchEvent(new Event('error'));
  await expect(loading).rejects.toThrow(HREF);
});
