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

// Beside the name, a long word in each ("Stationsleiter" and "Wohlgesinnt") is
// wider together than the People column, and splitting a badge reads badly.
it('puts the badge under the role at every width', () => {
  const [wide, phone] = css.split('@media (max-width: 600px)');
  const rule = (name) =>
    wide.match(new RegExp(`\n\\.${name}\\s*\\{([^}]*)\\}`))?.[1];
  expect(rule('station-row')).toMatch(
    /grid-template-columns:\s*auto minmax\(0, 1fr\);/
  );
  expect(rule('npc-tier')).toMatch(/grid-column:\s*2;/);
  expect(rule('npc-tier')).toMatch(/grid-row:\s*3;/);
  expect(rule('npc-portrait')).toMatch(/grid-row:\s*1 \/ span 3;/);
  expect(phone).not.toMatch(/grid-(template|column|row)/);
});
