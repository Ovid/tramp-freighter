import { readFileSync } from 'node:fs';

import { describe, expect, it } from 'vitest';

import { getReputationClass } from '@features/danger/dangerDisplayUtils.js';
import { REPUTATION_TIERS } from '@game/constants/npcs.js';

const TIERS = Object.values(REPUTATION_TIERS);
const token = (css, name) => new RegExp(`--rep-${name}: ([^;]+);`).exec(css)[1];

// [stylesheet, what comes before the tier's name in its selector]
const SCREENS = [
  ['src/features/dialogue/DialoguePanel.module.css', '.reputation-tier.tier-'],
  ['src/features/station/StationPeople.module.css', '.npc-tier.tier-'],
  ['src/features/danger/OutcomePanel.module.css', '\n.'],
  ['src/features/danger/NegotiationPanel.module.css', '.status-value.'],
  ['src/features/danger/DistressCallPanel.module.css', '.rep-value.'],
  ['src/features/danger/InspectionPanel.module.css', '.summary-value.'],
];

describe('the colors of the reputation levels', () => {
  it('differ from level to level', () => {
    const css = readFileSync('css/variables.css', 'utf8');
    const colors = TIERS.map(({ id }) => token(css, id));
    expect(new Set(colors).size).toBe(TIERS.length);
  });

  it.each(SCREENS)('are the same in %s', (file, prefix) => {
    const css = readFileSync(file, 'utf8');
    for (const { id } of TIERS) {
      const rule = css.split(`${prefix}${id} {`)[1]?.split('}')[0];
      expect(rule, id).toContain(`var(--rep-${id})`);
      expect(rule, id).not.toMatch(/#[0-9a-f]{3}|rgba?\(/i);
    }
  });

  it('are named for the level a faction’s standing is at', () => {
    for (const { id, min } of TIERS) expect(getReputationClass(min)).toBe(id);
  });
});
