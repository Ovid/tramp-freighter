import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

/**
 * docs/adding-a-language.md lists every place a new language touches. These
 * checks fail when a file gains or loses code like LANGUAGE_CODE and the
 * guide's table doesn't follow. Whether the table's words are still true is
 * for whoever changes the file.
 */
const GUIDE = 'docs/adding-a-language.md';

/** Code whose result depends on which languages the game has */
const LANGUAGE_CODE = [
  // Names one translation's catalog
  /locales\/(?!en\/)[\w-]+\//,
  // Picks a form of address
  /'(?:tu|vous)'|\b(?:formsOfAddress|withParams)\(/,
  // Formats, sorts, or changes case by language
  /\bIntl\.\w+\(|\.toLocale\w+\(|\.localeCompare\(/,
  /\bcapitalizeFirst\(/,
  // Chooses the letters a language can be drawn with
  /\bfontFamily:|--font-family-mono:/,
  // Does something for one language only
  /\bgetLocale\(\) ===|:lang\(/,
];

export const isLanguageCode = (text) =>
  LANGUAGE_CODE.some((pattern) => pattern.test(text));

const filesUnder = (dir) =>
  readdirSync(dir, { recursive: true }).map((f) => join(dir, String(f)));

/** Repository paths the guide names in backticks; a <code> or * is a pattern */
export const pathsIn = (markdown) =>
  [...markdown.matchAll(/`((?:src|tests|css|docs|paad)\/[^`\s]+)`/g)]
    .map(([, path]) => path)
    .filter((path) => !/[<>*{}]/.test(path));

/** The files in the table of section 5, one per row */
export const filesInTable = (markdown) => {
  const section = markdown.split(/^## /m).find((s) => s.startsWith('5. '));
  return [...(section ?? '').matchAll(/^\| `([^`]+)`/gm)].map(([, f]) => f);
};

describe('the guide to adding a language', () => {
  const guide = () => readFileSync(GUIDE, 'utf8');

  it('recognises language code', () => {
    expect(isLanguageCode("import ES from './locales/es/index.js';")).toBe(
      true
    );
    expect(isLanguageCode("import ZH from './locales/zh-Hans/index.js';")).toBe(
      true
    );
    expect(isLanguageCode("import EN from './locales/en/index.js';")).toBe(
      false
    );
    expect(isLanguageCode('new Intl.Segmenter(getLocale())')).toBe(true);
    expect(isLanguageCode(':lang(ja) {}')).toBe(true);
    expect(isLanguageCode("t('common.ok')")).toBe(false);
  });

  it('reads paths, not patterns', () => {
    expect(
      pathsIn('`src/App.jsx`, `src/i18n/locales/<code>/ui.js`, `t()`')
    ).toEqual(['src/App.jsx']);
  });

  it('reads the table of section 5, not its prose or other tables', () => {
    expect(
      filesInTable(
        '## 4. A\n| `src/a.js` | x |\n## 5. B\n| File |\n|---|\n' +
          '| `src/b.js` | `src/c.js` |\n\n`src/d.js`\n## 6. C\n| `src/e.js` |'
      )
    ).toEqual(['src/b.js']);
  });

  it('has a row for every file with language code, and no other', () => {
    const files = ['vite.config.js', ...filesUnder('src'), ...filesUnder('css')]
      .filter((f) => /\.(?:jsx?|ts|css)$/.test(f))
      // The catalogs are the translation; Dev Admin's labels stay in English
      .filter((f) => !/^src\/(?:i18n\/locales|features\/dev-admin)\//.test(f))
      .filter((f) => isLanguageCode(readFileSync(f, 'utf8')));
    expect(files).toContain('src/i18n/index.js');
    expect(filesInTable(guide()).sort()).toEqual(files.sort());
  });

  it('names every translation test', () => {
    const tests = readdirSync('tests/unit')
      .filter((f) => f.startsWith('i18n-'))
      .map((f) => `tests/unit/${f}`);
    const text = guide();
    expect(tests.filter((f) => !text.includes(`\`${f}\``))).toEqual([]);
  });

  it('names no file that is gone', () => {
    const paths = pathsIn(guide());
    expect(paths.length).toBeGreaterThan(0);
    expect(paths.filter((p) => !existsSync(p))).toEqual([]);
  });
});
