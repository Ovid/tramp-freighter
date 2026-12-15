import { describe, it, expect } from 'vitest';
import {
  CREDITS_SECTIONS,
  buildCastList,
} from '../../src/features/endgame/credits-data.js';
import { ALL_NPCS } from '../../src/game/data/npc-data.js';
import { CREDITS_CONFIG } from '../../src/components/ui-config.js';

describe('Credits data', () => {
  it('CREDITS_SECTIONS gives each section the field its type renders', () => {
    expect(CREDITS_SECTIONS.length).toBeGreaterThan(0);
    for (const section of CREDITS_SECTIONS) {
      if (section.type === 'separator') {
        expect(Object.keys(section)).toEqual(['type']);
      } else if (section.type === 'credit-pair') {
        expect(Array.isArray(section.pairs)).toBe(true);
      } else {
        expect(Array.isArray(section.lines)).toBe(true);
      }
    }
  });

  it('buildCastList returns one entry per NPC from ALL_NPCS', () => {
    const cast = buildCastList(ALL_NPCS);
    expect(cast).toHaveLength(ALL_NPCS.length);
    for (const entry of cast) {
      expect(entry).toHaveProperty('name');
      expect(entry).toHaveProperty('role');
    }
  });

  it('includes disclaimer section', () => {
    const disclaimer = CREDITS_SECTIONS.find((s) => s.type === 'disclaimer');
    expect(disclaimer).toBeDefined();
    expect(disclaimer.lines.join(' ')).toContain('fictitious');
  });

  it('includes closing quote', () => {
    const closing = CREDITS_SECTIONS.find((s) => s.type === 'quote');
    expect(closing).toBeDefined();
  });

  it('filmed-on-location count matches the 99 systems', () => {
    const location = CREDITS_SECTIONS.find((s) => s.type === 'location');
    expect(location.lines).toContain('and 89 other star systems');
  });

  it('navigation section distinguishes game stars from known stars', () => {
    const navSection = CREDITS_SECTIONS.find(
      (s) =>
        s.type === 'credit-pair' &&
        s.pairs?.some((p) => p[0] === 'Stars Featured')
    );
    expect(navSection).toBeDefined();
    const starPair = navSection.pairs.find((p) => p[0] === 'Stars Featured');
    expect(starPair[1]).toBe('All 132 known within 20 ly, plus 3 beyond');
  });

  it('special thanks no longer apologise for stars left out', () => {
    const thanks = CREDITS_SECTIONS.filter((s) => s.type === 'thanks')
      .flatMap((s) => s.lines)
      .join(' ');
    expect(thanks).not.toMatch(/left out/);
  });

  it('CREDITS_CONFIG.SCROLL_SPEED_PX_PER_SEC is a positive number', () => {
    expect(CREDITS_CONFIG.SCROLL_SPEED_PX_PER_SEC).toBeGreaterThan(0);
    expect(typeof CREDITS_CONFIG.SCROLL_SPEED_PX_PER_SEC).toBe('number');
  });
});
