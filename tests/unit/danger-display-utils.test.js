import { afterEach, describe, expect, it } from 'vitest';

import { FACTION_CONFIG, KARMA_CONFIG } from '@game/constants/danger.js';
import {
  creditDemandRangeText,
  getReputationTier,
  previewStandingChange,
} from '@features/danger/dangerDisplayUtils.js';
import { hasMessage, LOCALES, setLocale } from '@i18n/index.js';
import { counterProposalFailureText } from '@hooks/encounter-outcome-display.js';

describe('previewStandingChange', () => {
  it('shows the signed change that would actually happen', () => {
    expect(previewStandingChange(0, 5, FACTION_CONFIG)).toBe('+5');
    expect(previewStandingChange(0, -10, FACTION_CONFIG)).toBe('-10');
    expect(previewStandingChange(98, 5, KARMA_CONFIG)).toBe('+2');
    expect(previewStandingChange(-100, -10, FACTION_CONFIG)).toBe('0');
  });
});

describe('counterProposalFailureText', () => {
  it.each([
    ['weak', 'crew escalates to Moderate (−10% combat odds)'],
    ['moderate', 'crew escalates to Strong (−10% combat odds)'],
    ['strong', 'crew escalates to Dangerous (−10% combat odds)'],
    ['dangerous', 'combat, no change in odds'],
    [undefined, 'crew escalates to Strong (−10% combat odds)'],
  ])('for a %s crew', (threatLevel, text) => {
    expect(counterProposalFailureText(threatLevel)).toBe(text);
  });
});

describe('getReputationTier', () => {
  it.each([
    [100, 'Family', 'Exemplary'],
    [90, 'Family', 'Exemplary'],
    [89, 'Trusted', 'Trusted'],
    [60, 'Trusted', 'Trusted'],
    [59, 'Friendly', 'Respected'],
    [30, 'Friendly', 'Respected'],
    [29, 'Warm', 'Good Standing'],
    [10, 'Warm', 'Good Standing'],
    [9, 'Neutral', 'Neutral'],
    [-9, 'Neutral', 'Neutral'],
    [-10, 'Cold', 'Suspicious'],
    [-49, 'Cold', 'Suspicious'],
    [-50, 'Hostile', 'Wanted'],
    [-100, 'Hostile', 'Wanted'],
  ])('names %i as %s, or %s for the authorities', (rep, outlaw, authority) => {
    expect(getReputationTier(rep)).toBe(outlaw);
    expect(getReputationTier(rep, 'authority')).toBe(authority);
  });

  // Outlaw standing uses the NPC tier names, so there is one family to translate
  it('has no tier names of its own for outlaws', () => {
    expect(hasMessage('danger.text.tier.outlaw.neutral')).toBe(false);
  });
});

describe('danger labels in French', () => {
  it('reads reputation tiers in the active language', () => {
    expect(getReputationTier(0, 'authority')).toBe('Neutral');
    setLocale('fr');
    expect(getReputationTier(FACTION_CONFIG.MIN, 'authority')).toBe(
      'Avis de recherche'
    );
  });
});

describe('creditDemandRangeText', () => {
  afterEach(() => setLocale('en'));

  /** The same range in each language; a new language adds its own */
  const RANGE = {
    de: '1.500–2.500\u00a0₡',
    en: '₡1,500–₡2,500',
    es: 'de ₡1500 a ₡2500',
    fr: 'de 1\u202f500 à 2\u202f500\u00a0₡',
    id: '₡1.500–₡2.500',
    ja: '₡1,500～₡2,500',
    'pt-BR': 'de ₡1.500 a ₡2.500',
    ru: '1\u00a0500–2\u00a0500\u00a0₡',
    'zh-Hans': '₡1,500～₡2,500',
  };

  it.each(Object.keys(LOCALES))('writes the range the way %s does', (lang) => {
    setLocale(lang);
    expect(creditDemandRangeText()).toBe(RANGE[lang]);
  });
});
