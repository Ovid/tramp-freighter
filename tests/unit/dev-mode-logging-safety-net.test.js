import { afterEach, describe, expect, it, vi } from 'vitest';

import { initDevMode } from '../../src/game/utils/dev-mode.js';
import { devLog, devWarn } from '../../src/game/utils/dev-logger.js';

function fetchReturning(ok, contentType) {
  return vi.fn().mockResolvedValue({
    ok,
    headers: { get: (name) => (name === 'content-type' ? contentType : null) },
  });
}

// Pins that the dev-mode check reaches the loggers through the real modules,
// with nothing mocked between them, wherever the flag ends up living.
describe('Dev mode reaches the dev logger', () => {
  const originalFetch = global.fetch;

  afterEach(async () => {
    global.fetch = vi.fn().mockRejectedValue(new Error('offline'));
    await initDevMode();
    global.fetch = originalFetch;
    vi.restoreAllMocks();
  });

  it('logs once the dev-mode check finds a .dev file', async () => {
    global.fetch = fetchReturning(true, 'text/plain');
    const log = vi.spyOn(console, 'log').mockImplementation(() => {});
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});

    await initDevMode();
    devLog('hello');
    devWarn('careful');

    expect(log).toHaveBeenCalledWith('hello');
    expect(warn).toHaveBeenCalledWith('careful');
  });

  it('stays silent once the dev-mode check finds no .dev file', async () => {
    global.fetch = fetchReturning(true, 'text/plain');
    await initDevMode();
    global.fetch = fetchReturning(false, 'text/plain');
    const log = vi.spyOn(console, 'log').mockImplementation(() => {});

    await initDevMode();
    devLog('hello');

    expect(log).not.toHaveBeenCalled();
  });
});
