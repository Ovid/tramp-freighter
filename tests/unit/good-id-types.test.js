import { describe, expect, it } from 'vitest';

import { COMMODITY_TYPES } from '../../src/game/constants/economy.js';
import {
  MISSION_CARGO_TYPES,
  STORY_CARGO_TYPES,
} from '../../src/game/constants/missions.js';
import goods from '../../src/i18n/locales/en/goods.js';
import { typeDiagnosticsFor as diagnosticsFor } from '../type-diagnostics.js';

describe('GoodId', () => {
  it('rejects a misspelt good in a cargo stack or a comparison, and accepts real ones', () => {
    const stack = (good) =>
      `/** @type {import('@game/state/game-state').CargoStack} */\n` +
      `export const stack = { good: '${good}', qty: 1, buyPrice: 1 };\n`;
    const compare = (good) =>
      `/** @param {import('@game/state/game-state').CargoStack} s */\n` +
      `export const isIt = (s) => s.good === '${good}';\n`;

    expect(diagnosticsFor(stack('medicne')).join('\n')).toMatch(/medicne/);
    expect(diagnosticsFor(compare('medicne')).join('\n')).toMatch(/no overlap/);
    expect(diagnosticsFor(stack('medicine'))).toEqual([]);
    expect(diagnosticsFor(stack('sealed_package'))).toEqual([]);
    expect(diagnosticsFor(compare('registered_freight'))).toEqual([]);
  }, 60_000);

  // A load accepts the goods the English catalog names, so the type built
  // from these lists must name the same goods
  it('lists exactly the goods the catalog names', () => {
    const catalogGoods = Object.keys(goods)
      .filter((key) => /^good\.[a-z_]+$/.test(key))
      .map((key) => key.slice('good.'.length));
    const typed = [
      ...COMMODITY_TYPES,
      ...MISSION_CARGO_TYPES.legal,
      ...MISSION_CARGO_TYPES.illegal,
      ...STORY_CARGO_TYPES,
    ];
    expect(typed.toSorted()).toEqual(catalogGoods.toSorted());
  });
});
