import { describe, it, expect, afterEach } from 'vitest';
import { render, cleanup } from '@testing-library/react';
import { SystemPanel } from '@features/navigation/SystemPanel.jsx';
import { REGION_TRADE } from '@game/constants/economy.js';
import { REGION_IDS, REGION_MEMBERS } from '@game/data/region-data.js';
import EN from '@i18n/locales/en/index.js';
import { LOCALES, setLocale } from '@i18n/index.js';
import { goodName, starName } from '@game/utils/display-names.js';
import { createWrapper, noopStarmap } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';
import { TRANSLATIONS } from '../translations.js';

function renderPanel(id) {
  const game = createRealGame();
  return render(
    <SystemPanel
      viewingSystemId={id}
      onClose={() => {}}
      onJumpStart={() => {}}
      onJumpComplete={() => {}}
    />,
    { wrapper: createWrapper(game, { starmap: noopStarmap }) }
  );
}

describe('System panel region line', () => {
  afterEach(() => {
    cleanup();
    setLocale('en');
  });

  // Star 2 is Alpha Centauri B, a companion of the Centauri primary
  const cases = [
    ...Object.entries(REGION_MEMBERS).map(([region, ids]) => [region, ids[0]]),
    ['centauri_cluster', 2],
  ];

  it.each(cases)(
    '%s (star %i) names the region and its goods',
    (region, id) => {
      const { container } = renderPanel(id);
      const text = container.textContent.toLowerCase();
      const { cheap, dear } = REGION_TRADE[region];
      expect(text).toContain(goodName(cheap).toLowerCase());
      expect(text).toContain(goodName(dear).toLowerCase());
      expect(
        container
          .querySelector(`img[src$="icon/region_${region}.webp"]`)
          ?.getAttribute('src')
      ).toBeTruthy();
    }
  );

  // Proxima Centauri, and G208-44 out in the dangerous zone
  it.each([3, 58])(
    'star %i, which no lane from Sol reaches, has no region line',
    (id) => {
      const { container } = renderPanel(id);
      expect(container.querySelector('img[src*="icon/region_"]')).toBeNull();
      expect(container.textContent).toContain(starName(id));
    }
  );

  it('names the region', () => {
    const { container } = renderPanel(1);
    expect(container.textContent).toContain('Centauri Cluster');
    expect(container.textContent).toContain('frontier farms');
  });

  // "Sells high" would be false: near Sol the tech gradient outweighs the
  // regional factor, so Alpha Centauri pays below average for electronics
  const GOODS = {
    en: 'Regional discount: Grain. Regional premium: Electronics.',
    de: 'Regionaler Rabatt: Getreide. Regionaler Aufschlag: Elektronik.',
    es: 'Descuento regional: Grano. Recargo regional: Electrónica.',
    fr: 'Remise régionale : Céréales. Majoration régionale : Électronique.',
    id: 'Diskon wilayah: Gandum. Tambahan harga wilayah: Elektronik.',
    ja: '地域割引：穀物。地域割増：電子機器。',
    'pt-BR': 'Desconto regional: Grãos. Acréscimo regional: Eletrônicos.',
    ru: 'Скидка в регионе: Зерно. Наценка в регионе: Электроника.',
    'zh-Hans': '本地折价：谷物。本地溢价：电子产品。',
  };
  it.each(Object.keys(LOCALES))(
    '%s calls them discount and premium',
    (lang) => {
      setLocale(lang);
      const { container } = renderPanel(1);
      expect(container.textContent.replace(/[\u00a0\u202f]/gu, ' ')).toContain(
        GOODS[lang]
      );
    }
  );

  // A full sentence in the right-aligned value column would wrap into a ragged
  // strip several words wide
  it('left-aligns the region sentence', () => {
    const { container } = renderPanel(1);
    const sentence = [...container.querySelectorAll('span')].find((s) =>
      s.textContent.includes('frontier farms')
    );
    expect(getComputedStyle(sentence).textAlign).toBe('left');
  });

  // 'region.' is exempt from the unused-key check, so a typo would pass there
  it.each(REGION_IDS)('%s has name and character text everywhere', (id) => {
    for (const catalog of [EN, ...Object.values(TRANSLATIONS)]) {
      for (const part of ['name', 'character']) {
        const key = `region.${id}.${part}`;
        expect(catalog[key], key).toBeTruthy();
      }
    }
  });
});
