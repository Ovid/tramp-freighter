import { describe, it, expect, afterEach, vi } from 'vitest';
import {
  getPortraitUrl,
  getPiratePortraitUrl,
} from '../../src/components/portraits/portrait-url.js';

describe('getPortraitUrl', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('prefixes the deploy base path', () => {
    vi.stubEnv('BASE_URL', '/tramp/');
    expect(getPortraitUrl('npc', 'cole_sol')).toBe(
      '/tramp/portraits/npc/cole_sol.webp'
    );
  });
});

describe('getPiratePortraitUrl', () => {
  it('shows a tierless pirate as the default tier, as escalation treats it', () => {
    expect(getPiratePortraitUrl(undefined)).toBe(
      '/portraits/pirate/moderate.webp'
    );
  });
});
