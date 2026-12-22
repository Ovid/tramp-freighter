import { afterEach, describe, expect, it } from 'vitest';

import { ALL_DIALOGUE_TREES } from '@game/data/dialogue-trees.js';
import { ALL_NPCS } from '@game/data/npc-data.js';
import { showDialogue } from '@game/game-dialogue.js';
import { getRegion } from '@game/utils/regions.js';
import { LOCALES, setLocale, translatorFor } from '@i18n/index.js';

import { createRealGame } from '../test-utils.js';

/**
 * Every NPC can always be asked about their region, and names it the way the
 * system panel does, in each language.
 */
describe('NPC region topic', () => {
  afterEach(() => setLocale('en'));

  it.each(ALL_NPCS.map((npc) => [npc.id, npc.system]))(
    '%s talks about their region',
    (id, system) => {
      const tree =
        ALL_DIALOGUE_TREES[/** @type {keyof typeof ALL_DIALOGUE_TREES} */ (id)];
      const ask = tree.greeting.choices.find((c) => c.next === 'region_talk');
      expect(ask).toBeDefined();
      expect(ask?.condition).toBeUndefined();
      expect(tree.region_talk.choices.map((c) => c.next)).toEqual(['greeting']);

      const region = getRegion({ id: system });
      expect(region).toBeDefined();
      for (const lang of /** @type {import('@i18n/index.js').Locale[]} */ (
        Object.keys(LOCALES)
      )) {
        setLocale(lang);
        const shown = showDialogue(id, 'region_talk', createRealGame());
        expect(shown.text).toContain(
          translatorFor(lang)(`region.${region}.name`)
        );
      }
    }
  );
});
