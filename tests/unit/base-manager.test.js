import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

import { BaseManager } from '../../src/game/state/managers/base-manager.js';
import { setDevMode } from '../test-utils.js';

describe('BaseManager', () => {
  let spyLog;
  let spyWarn;
  let spyError;

  beforeEach(async () => {
    await setDevMode(false);
    spyLog = vi.spyOn(console, 'log').mockImplementation(() => {});
    spyWarn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    spyError = vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    spyLog.mockRestore();
    spyWarn.mockRestore();
    spyError.mockRestore();
  });

  describe('constructor', () => {
    it('throws when no capabilities provided', () => {
      expect(() => new BaseManager()).toThrow(
        'BaseManager requires a capabilities object'
      );
    });

    it('throws when capabilities is null', () => {
      expect(() => new BaseManager(null)).toThrow(
        'BaseManager requires a capabilities object'
      );
    });

    it('stores a copy of the capabilities', () => {
      const caps = {};
      const manager = new BaseManager(caps);
      expect(manager.capabilities).toEqual(caps);
    });

    it('hands out writable state only through getOwnState', () => {
      const own = { fuel: 50 };
      const other = { credits: 100 };
      const manager = new BaseManager({
        getOwnState: () => own,
        getOther: () => other,
      });

      manager.capabilities.getOwnState().fuel = 40;
      expect(own.fuel).toBe(40);
      expect(() => {
        manager.capabilities.getOther().credits = 0;
      }).toThrow(TypeError);
    });
  });

  describe('logging methods', () => {
    it('error always logs to console.error', async () => {
      await setDevMode(false);
      const manager = new BaseManager({});
      manager.error('something broke');
      expect(spyError).toHaveBeenCalledWith('[BaseManager]', 'something broke');
    });

    it('error logs with the subclass name', async () => {
      await setDevMode(false);

      class TestManager extends BaseManager {}
      const manager = new TestManager({});
      manager.error('test error');
      expect(spyError).toHaveBeenCalledWith('[TestManager]', 'test error');
    });

    it('log does not output when DEV_MODE is false', async () => {
      await setDevMode(false);
      const manager = new BaseManager({});
      manager.log('debug info');
      expect(spyLog).not.toHaveBeenCalled();
    });

    it('log outputs when DEV_MODE is true', async () => {
      await setDevMode(true);
      const manager = new BaseManager({});
      manager.log('debug info');
      expect(spyLog).toHaveBeenCalledWith('[BaseManager]', 'debug info');
    });

    it('warn outputs when DEV_MODE is false, since it reports faults', async () => {
      await setDevMode(false);
      const manager = new BaseManager({});
      manager.warn('caution');
      expect(spyWarn).toHaveBeenCalledWith('[BaseManager]', 'caution');
    });

    it('warn outputs when DEV_MODE is true', async () => {
      await setDevMode(true);
      const manager = new BaseManager({});
      manager.warn('caution');
      expect(spyWarn).toHaveBeenCalledWith('[BaseManager]', 'caution');
    });
  });
});
