// @vitest-environment jsdom
import { readFileSync } from 'node:fs';

import { describe, expect, it, vi } from 'vitest';

import { createLabelTexture } from '@game/engine/stars.js';
import { LABEL_CONFIG } from '@game/render-config.js';
import { LOCALES, setLocale } from '@i18n/index.js';

/**
 * Japanese and Chinese share character codes but draw some of them
 * differently, so Japanese must name its own fonts, on the page and in the
 * star labels, and no other language may be drawn with them.
 */
const flat = (text) => text.replace(/\s+/g, ' ').trim();

const css = readFileSync('css/variables.css', 'utf8');
const [page, japanese] = [...css.matchAll(/--font-family-mono:([^;]+);/g)].map(
  ([, fonts]) => flat(fonts)
);

/** The font a star label is drawn in, in a language */
function labelFont(lang) {
  setLocale(lang);
  let font = '';
  // The setup's canvas mock, not one of our modules
  const context = Object.getPrototypeOf(
    document.createElement('canvas').getContext('2d')
  );
  const drawn = vi.spyOn(context, 'fillText').mockImplementation(function () {
    font = this.font;
  });
  createLabelTexture('骨', LABEL_CONFIG.maxFontSize);
  drawn.mockRestore();
  return font;
}

describe('the Japanese font', () => {
  it('names a Japanese font and no Chinese one', () => {
    expect(css).toMatch(/:root:lang\(ja\)\s*\{[^}]*--font-family-mono:/);
    expect(japanese).toContain('Hiragino');
    expect(japanese).not.toMatch(/PingFang|YaHei/);
  });

  it('is the same in the star labels as on the page', () => {
    expect(LABEL_CONFIG.fontFamily).toBe(page);
    expect(LABEL_CONFIG.fontFamilyJapanese).toBe(japanese);
  });

  it('draws the star labels in Japanese, and in no other language', () => {
    for (const lang of Object.keys(LOCALES)) {
      expect(labelFont(lang), lang).toBe(
        `${LABEL_CONFIG.maxFontSize}px ${lang === 'ja' ? japanese : page}`
      );
    }
  });
});
