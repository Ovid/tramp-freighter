// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import { LOCALES, setLocale } from '@i18n/index.js';
import { RegionLegend } from '../../src/features/navigation/RegionLegend';

describe('RegionLegend', () => {
  it('names all five regions in order', () => {
    render(<RegionLegend />);
    const items = within(
      screen.getByRole('list', { name: 'Regions' })
    ).getAllByRole('listitem');
    expect(items.map((li) => li.textContent)).toEqual([
      'Sol Sphere',
      'Centauri Cluster',
      'Sirius Compact',
      'Eridani Federation',
      'Outer Reach (or no region)',
    ]);
  });

  it('gives each tinted region a swatch of its colour', () => {
    render(<RegionLegend />);
    const swatch = screen
      .getByText('Sol Sphere')
      .closest('li')
      .querySelector('span[aria-hidden]');
    expect(swatch.style.backgroundColor).toBe('rgb(128, 177, 248)'); // #80b1f8
  });

  // The map leaves stars in no region untinted too, so naming only the Outer
  // Reach would place Proxima Centauri there
  const LAST_ENTRY = {
    en: 'Outer Reach (or no region)',
    de: 'Äußerer Rand (oder keine Region)',
    es: 'Confín Exterior (o sin región)',
    fr: 'Confins (ou sans région)',
    id: 'Tepian Luar (atau di luar wilayah)',
    ja: '外縁宙域（または所属なし）',
    'pt-BR': 'Confins Exteriores (ou sem região)',
    ru: 'Внешние Рубежи (или вне регионов)',
    'zh-Hans': '外缘星域（或不属于任何星域）',
  };
  it.each(Object.keys(LOCALES))(
    'says in %s that an untinted star may have no region',
    (lang) => {
      setLocale(lang);
      render(<RegionLegend />);
      expect(screen.getAllByRole('listitem').at(-1).textContent).toBe(
        LAST_ENTRY[lang]
      );
    }
  );
});
