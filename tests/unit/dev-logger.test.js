import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';

import { devLog, devWarn } from '../../src/game/utils/dev-logger.js';
import { setDevMode } from '../test-utils.js';

describe('Dev Logger', () => {
  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    vi.spyOn(console, 'warn').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('when DEV_MODE is false', () => {
    beforeEach(async () => {
      await setDevMode(false);
    });

    it('should suppress console.log when DEV_MODE is false', () => {
      devLog('should not appear');

      expect(console.log).not.toHaveBeenCalled();
    });

    it('should suppress console.warn when DEV_MODE is false', () => {
      devWarn('should not appear');

      expect(console.warn).not.toHaveBeenCalled();
    });
  });

  describe('when DEV_MODE is true', () => {
    beforeEach(async () => {
      await setDevMode(true);
    });

    it('should pass through console.log when DEV_MODE is true', () => {
      devLog('visible message');

      expect(console.log).toHaveBeenCalledWith('visible message');
    });

    it('should pass through console.warn when DEV_MODE is true', () => {
      devWarn('visible warning');

      expect(console.warn).toHaveBeenCalledWith('visible warning');
    });

    it('should pass multiple arguments through', () => {
      devLog('message', 42, { key: 'value' });

      expect(console.log).toHaveBeenCalledWith('message', 42, {
        key: 'value',
      });
    });
  });
});
