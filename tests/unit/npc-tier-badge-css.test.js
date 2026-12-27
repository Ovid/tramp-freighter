import { describe, it, expect } from 'vitest';
import { readFileSync } from 'fs';
import { resolve } from 'path';
import { REPUTATION_TIERS } from '@game/constants/npcs.js';

// The station People list classes each badge `tier-<name>`; a tier with no rule
// renders as bare text beside the pill-shaped badges.
const css = readFileSync(
  resolve('src/features/station/StationPeople.module.css'),
  'utf-8'
);

describe('every reputation tier has a People-list badge style', () => {
  it.each(Object.values(REPUTATION_TIERS).map((t) => t.id))(
    'tier-%s',
    (tier) => {
      const rule = css.match(
        new RegExp(`\\.npc-tier\\.tier-${tier}\\s*\\{([^}]*)\\}`)
      );
      expect(rule).not.toBeNull();
      expect(rule[1]).toMatch(/background-color:/);
    }
  );
});

// "De confianza" is twice as wide as "Trusted". A name column that can shrink
// to nothing lets "Rodriguez" run into the badge.
it('wraps a long badge before the name runs into it', () => {
  const rule = css.match(/\n\.npc-btn\s*\{([^}]*)\}/);
  expect(rule?.[1]).toMatch(
    /grid-template-columns:\s*auto minmax\(min-content, 1fr\) auto/
  );
});

// Portrait, longest word, and badge are wider together than a 360px phone
it('puts the badge under the role on a phone', () => {
  const phone = css.slice(css.indexOf('@media (max-width: 600px)'));
  const rule = (name) =>
    phone.match(new RegExp(`\n  \\.${name}\\s*\\{([^}]*)\\}`))?.[1];
  expect(rule('npc-btn')).toMatch(
    /grid-template-columns:\s*auto minmax\(0, 1fr\);/
  );
  expect(rule('npc-tier')).toMatch(/grid-column:\s*2;/);
  expect(rule('npc-tier')).toMatch(/grid-row:\s*3;/);
  expect(rule('npc-portrait')).toMatch(/grid-row:\s*1 \/ span 3;/);
});
