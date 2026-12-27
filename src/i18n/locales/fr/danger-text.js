/** @fileoverview French messages for the danger panels' helpers. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const FR = {
  'danger.text.tier.authority.family': 'Exemplaire',
  'danger.text.tier.authority.trusted': 'De confiance',
  'danger.text.tier.authority.friendly':
    '{captainForm, select, masculine {Respecté} feminine {Respectée} other {Estime}}',
  'danger.text.tier.authority.warm': 'En règle',
  'danger.text.tier.authority.neutral': 'Neutre',
  'danger.text.tier.authority.cold':
    '{captainForm, select, masculine {Suspect} feminine {Suspecte} other {Soupçons}}',
  'danger.text.tier.authority.hostile':
    '{captainForm, select, masculine {Recherché} feminine {Recherchée} other {Avis de recherche}}',
};

export default FR;
