import { describe, expect, it, vi } from 'vitest';

import { formatCredits, pluralizeDays } from '@game/utils/string-utils.js';
import {
  LOCALES,
  getLocale,
  joinSentences,
  keyOf,
  setLocale,
  subscribe,
  t,
  unitList,
} from '@i18n/index.js';

/** The language a freshly loaded game starts in */
async function startingLocale() {
  vi.resetModules();
  const i18n = await import('@i18n/index.js');
  await i18n.initLocale();
  return i18n.getLocale();
}

describe('t', () => {
  it('formats the English message', () => {
    expect(t('title.subtitle')).toBe(
      'An old ship, a deep debt, and a sky to cross'
    );
  });

  it('formats in the active language', () => {
    setLocale('fr');
    expect(t('title.subtitle')).toBe(
      'Un vieux cargo, une lourde dette et un ciel à traverser'
    );
  });

  // A browser may break a line between the two, which leaves a loss on a phone
  // reading as a plain amount
  it.each(Object.keys(LOCALES))(
    'keeps a sign on the same line as its credits in %s',
    (lang) => {
      setLocale(lang);
      const loss = t('trade.profit.loss', {
        price: formatCredits(150),
        loss: formatCredits(250),
        percent: -62,
      });
      const cut = t('jobs.complete.coleCut', { amount: formatCredits(145) });
      expect(loss).toContain('250');
      expect(cut).toContain('145');
      expect(loss + cut).not.toMatch(/[-−+]₡/);
    }
  );

  it('stores the choice and reports it', () => {
    setLocale('fr');
    expect(getLocale()).toBe('fr');
    expect(localStorage.getItem('trampFreighterLocale')).toBe('fr');
  });

  it('rejects an unknown language', () => {
    expect(() => setLocale('xx')).toThrow('Unknown locale: xx');
  });

  it('throws on a key English lacks', () => {
    expect(() => t(keyOf('star', 'nowhere'))).toThrow('No English message');
  });

  it('notifies subscribers on a switch, not on the same language', () => {
    const calls = [];
    const off = subscribe(() => calls.push(getLocale()));
    setLocale('en');
    setLocale('fr');
    off();
    setLocale('en');
    expect(calls).toEqual(['fr']);
  });

  // Pin the browser's languages: under Node they come from the OS locale
  it("starts in the stored language, and in the browser's for an unknown one", async () => {
    const languages = vi
      .spyOn(navigator, 'languages', 'get')
      .mockReturnValue(['en-US']);
    localStorage.setItem('trampFreighterLocale', 'fr');
    expect(await startingLocale()).toBe('fr');
    localStorage.setItem('trampFreighterLocale', 'klingon');
    expect(await startingLocale()).toBe('en');
    languages.mockRestore();
  });

  it('starts in English when the browser has no language the game has', async () => {
    localStorage.removeItem('trampFreighterLocale');
    const languages = vi
      .spyOn(navigator, 'languages', 'get')
      .mockReturnValue(['nl-NL']);
    expect(await startingLocale()).toBe('en');
    languages.mockRestore();
  });

  it('starts in the browser language when none was chosen', async () => {
    localStorage.removeItem('trampFreighterLocale');
    const languages = vi
      .spyOn(navigator, 'languages', 'get')
      .mockReturnValue(['nl-NL', 'fr-CA', 'en']);
    // The first one the game has wins; a region such as -CA is ignored
    expect(await startingLocale()).toBe('fr');
    languages.mockRestore();
  });

  // Traditional readers get Simplified until the game has both
  it.each(['zh', 'zh-CN', 'zh-Hans-SG', 'zh-TW'])(
    'starts in Simplified Chinese for a browser in %s',
    async (tag) => {
      localStorage.removeItem('trampFreighterLocale');
      const languages = vi
        .spyOn(navigator, 'languages', 'get')
        .mockReturnValue([tag, 'en']);
      expect(await startingLocale()).toBe('zh-Hans');
      languages.mockRestore();
    }
  );

  it.each(['ja', 'ja-JP'])(
    'starts in Japanese for a browser in %s',
    async (tag) => {
      localStorage.removeItem('trampFreighterLocale');
      const languages = vi
        .spyOn(navigator, 'languages', 'get')
        .mockReturnValue([tag, 'en']);
      expect(await startingLocale()).toBe('ja');
      languages.mockRestore();
    }
  );

  it.each(['id', 'id-ID'])(
    'starts in Indonesian for a browser in %s',
    async (tag) => {
      localStorage.removeItem('trampFreighterLocale');
      const languages = vi
        .spyOn(navigator, 'languages', 'get')
        .mockReturnValue([tag, 'en']);
      expect(await startingLocale()).toBe('id');
      languages.mockRestore();
    }
  );

  // European readers get Brazilian until the game has both
  it.each(['pt', 'pt-BR', 'pt-PT'])(
    'starts in Brazilian Portuguese for a browser in %s',
    async (tag) => {
      localStorage.removeItem('trampFreighterLocale');
      const languages = vi
        .spyOn(navigator, 'languages', 'get')
        .mockReturnValue([tag, 'en']);
      expect(await startingLocale()).toBe('pt-BR');
      languages.mockRestore();
    }
  );

  it('switches even when the browser refuses to store the choice', () => {
    vi.spyOn(localStorage, 'setItem').mockImplementation(() => {
      throw new Error('QuotaExceededError');
    });
    setLocale('fr');
    expect(getLocale()).toBe('fr');
    vi.mocked(localStorage.setItem).mockRestore();
  });
});

describe('joining', () => {
  it('separates the items of a list in every language', () => {
    expect(unitList('en').format(['A', 'B', 'C'])).toBe('A, B, C');
    expect(unitList('de').format(['A', 'B', 'C'])).toBe('A, B und C');
    expect(unitList('fr').format(['A', 'B', 'C'])).toBe('A, B et C');
    expect(unitList('ru').format(['A', 'B', 'C'])).toBe('A, B и C');
    expect(unitList('zh-Hans').format(['A', 'B', 'C'])).toBe('A、B和C');
    expect(unitList('ja').format(['A', 'B', 'C'])).toBe('A、B、C');
  });

  it('puts a space between sentences only where the language has one', () => {
    const without = ['ja', 'zh-Hans'];
    for (const lang of Object.keys(LOCALES)) {
      setLocale(lang);
      expect(joinSentences('A.', 'B.', 'C.'), lang).toBe(
        without.includes(lang) ? 'A.B.C.' : 'A. B. C.'
      );
    }
  });

  it('parts ！ and ？ from the next sentence in Japanese alone', () => {
    setLocale('ja');
    expect(joinSentences('甲？', '乙。', '丙！', '丁。')).toBe(
      '甲？\u3000乙。丙！\u3000丁。'
    );
    setLocale('zh-Hans');
    expect(joinSentences('甲？', '乙。')).toBe('甲？乙。');
  });

  it.each([
    ['en', 'A?', 'B.', 'A? B.'],
    ['ja', '甲？', '乙。', '甲？\u3000乙。'],
  ])(
    'skips an empty sentence and ignores spaces around one in %s',
    (lang, first, last, joined) => {
      setLocale(lang);
      expect(joinSentences(first, '', ` ${last}`)).toBe(joined);
      expect(joinSentences(first, '')).toBe(first);
    }
  );
});

describe('credits and day counts', () => {
  it('follow the language', () => {
    expect(formatCredits(1234)).toBe('₡1,234');
    expect(pluralizeDays(0)).toBe('0 days');
    expect(pluralizeDays(1)).toBe('1 day');
    setLocale('fr');
    expect(formatCredits(1234)).toMatch(/^1\s234\s₡$/u);
    expect(pluralizeDays(0)).toBe('0 jour');
    expect(pluralizeDays(2)).toBe('2 jours');
  });

  it('throw on a missing parameter', () => {
    expect(() => t('common.credits')).toThrow();
  });
});
