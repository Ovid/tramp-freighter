import { describe, it, expect } from 'vitest';
import { INSPECTION_CONFIG } from '../../src/game/constants/danger.js';
import {
  hiddenCargoDiscoveryChance,
  securityMultiplier,
} from '@game/utils/inspection-rules.js';
import {
  isCoreSystem,
  isIllegalMissionCargo,
  isRestrictedGood,
  isRestrictedStack,
} from '@game/utils/restricted-goods.js';

const SOL = 0;
const ALPHA_CENTAURI = 1;
const BARNARDS = 4;

describe('inspection rules', () => {
  it('restricts by zone, by core system, and illegal mission cargo anywhere', () => {
    expect([SOL, ALPHA_CENTAURI, BARNARDS].map(isCoreSystem)).toEqual([
      true,
      true,
      false,
    ]);

    expect(isRestrictedGood('electronics', 'safe', BARNARDS)).toBe(true);
    expect(isRestrictedGood('parts', 'safe', SOL)).toBe(true);
    expect(isRestrictedGood('parts', 'safe', BARNARDS)).toBe(false);
    expect(isRestrictedGood('grain', 'dangerous', SOL)).toBe(false);

    const crates = { good: 'unmarked_crates', qty: 1, buyPrice: 0 };
    expect(isIllegalMissionCargo(crates)).toBe(false);
    expect(isIllegalMissionCargo({ ...crates, missionId: 'm1' })).toBe(true);
    expect(
      isRestrictedStack({ ...crates, missionId: 'm1' }, 'safe', BARNARDS)
    ).toBe(true);
    expect(
      isRestrictedStack({ good: 'parts', qty: 1, buyPrice: 0 }, 'safe', SOL)
    ).toBe(true);

    expect(securityMultiplier('dangerous', SOL)).toBe(
      INSPECTION_CONFIG.SECURITY_LEVEL_MULTIPLIERS.core
    );
    expect(securityMultiplier('dangerous', BARNARDS)).toBe(
      INSPECTION_CONFIG.SECURITY_LEVEL_MULTIPLIERS.dangerous
    );
    expect(hiddenCargoDiscoveryChance('contested', BARNARDS, 2)).toBe(
      INSPECTION_CONFIG.HIDDEN_CARGO_DISCOVERY_CHANCE *
        INSPECTION_CONFIG.SECURITY_LEVEL_MULTIPLIERS.contested *
        2
    );
  });
});
