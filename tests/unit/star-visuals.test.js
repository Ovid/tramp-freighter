import { describe, it, expect } from 'vitest';
import { getStarVisuals } from '../../src/game/engine/star-visuals.js';
import { STAR_DATA } from '../../src/game/data/star-data.js';
import { STAR_VISUALS_FALLBACK } from '../../src/game/render-config.js';

const channels = (type) => {
  const n = parseInt(getStarVisuals(type).color.slice(1), 16);
  return { r: n >> 16, g: (n >> 8) & 0xff, b: n & 0xff };
};

const SEQUENCE = [...'OBAFGKMLTY'].flatMap((cls) =>
  Array.from({ length: 10 }, (_, subclass) => `${cls}${subclass}`)
);

describe('getStarVisuals', () => {
  it('draws Sol at the reference radius', () => {
    expect(getStarVisuals('G2').radius).toBeCloseTo(1);
  });

  it('shrinks at every step from the hottest star to the coolest dwarf', () => {
    const radii = SEQUENCE.map((type) => getStarVisuals(type).radius);
    for (let i = 1; i < radii.length; i++) {
      expect(radii[i], SEQUENCE[i]).toBeLessThan(radii[i - 1]);
    }
  });

  it('gives every step of the red dwarfs its own colour', () => {
    const reds = SEQUENCE.filter((type) => type.startsWith('M'));
    expect(new Set(reds.map((type) => getStarVisuals(type).color)).size).toBe(
      reds.length
    );
  });

  it('reads half steps', () => {
    const { radius } = getStarVisuals('M5.5');
    expect(radius).toBeLessThan(getStarVisuals('M5').radius);
    expect(radius).toBeGreaterThan(getStarVisuals('M6').radius);
  });

  it('is blue for hot stars, warm for cool ones, and near white for Sol', () => {
    expect(channels('B3').b).toBeGreaterThan(channels('B3').r);
    expect(channels('A1').b).toBeGreaterThan(channels('A1').r);
    for (const type of ['K5', 'M0', 'M5', 'M9', 'L5']) {
      expect(channels(type).r, type).toBeGreaterThan(channels(type).b);
    }
    expect(Math.min(...Object.values(channels('G2')))).toBeGreaterThan(200);
  });

  it('ignores the luminosity suffix and letter case', () => {
    expect(getStarVisuals('G2V')).toEqual(getStarVisuals('G2'));
    expect(getStarVisuals('M5.5Ve')).toEqual(getStarVisuals('M5.5'));
    expect(getStarVisuals('F5IV-V')).toEqual(getStarVisuals('F5'));
    expect(getStarVisuals('m5')).toEqual(getStarVisuals('M5'));
  });

  it('takes the middle of the class when there is no subclass', () => {
    expect(getStarVisuals('K')).toEqual(getStarVisuals('K5'));
  });

  it('draws every white dwarf alike: blue-white, the smallest star there is', () => {
    const dwarf = getStarVisuals('DA2');
    for (const type of ['DA', 'DB', 'DC5', 'DZ7', 'DQ6']) {
      expect(getStarVisuals(type)).toEqual(dwarf);
    }
    expect(channels('DA').b).toBeGreaterThan(channels('DA').r);
    expect(dwarf.radius).toBeLessThan(getStarVisuals('Y9').radius);
  });

  it('spikes only the bright, hot stars', () => {
    expect(getStarVisuals('A1').spikes).toBe(true);
    expect(getStarVisuals('F5').spikes).toBe(true);
    expect(getStarVisuals('G2').spikes).toBe(false);
    expect(getStarVisuals('M5').spikes).toBe(false);
    expect(getStarVisuals('DA').spikes).toBe(false);
  });

  it.each(['X9', '123', '!@#'])('falls back for unknown type %s', (type) => {
    expect(getStarVisuals(type)).toEqual(STAR_VISUALS_FALLBACK);
  });

  it('gives every star in the game a hex colour and a positive radius', () => {
    for (const { type } of STAR_DATA) {
      const { color, radius } = getStarVisuals(type);
      expect(color, type).toMatch(/^#[0-9a-f]{6}$/);
      expect(radius, type).toBeGreaterThan(0);
    }
  });

  it.each([
    ['null', null],
    ['undefined', undefined],
    ['empty string', ''],
    ['number', 123],
    ['object', { type: 'G2' }],
    ['array', ['G2']],
  ])('should throw error for %s input', (label, input) => {
    expect(() => getStarVisuals(input)).toThrow(
      'Star type must be a non-empty string'
    );
  });
});
