import { describe, it, expect } from 'vitest';
import {
  calculateInspectionAnalysis,
  cooperateRepPreview,
} from '../../src/features/danger/inspectionUtils.js';
import { isRestrictedStack } from '@game/utils/restricted-goods.js';
import { MISSION_CARGO_TYPES } from '@game/constants/missions.js';

describe('isRestrictedStack', () => {
  describe('zone-based restrictions (existing behavior)', () => {
    it('flags goods restricted in their zone', () => {
      // Electronics are in ZONE_RESTRICTIONS for the safe zone
      const item = { good: 'electronics', qty: 5 };
      expect(isRestrictedStack(item, 'safe', 5)).toBe(true);
    });

    it('allows goods not restricted in their zone', () => {
      const item = { good: 'food', qty: 10 };
      expect(isRestrictedStack(item, 'safe', 5)).toBe(false);
    });

    it('flags core system restricted goods at Sol (systemId 0)', () => {
      // Parts are in CORE_SYSTEM_RESTRICTED
      const item = { good: 'parts', qty: 3 };
      expect(isRestrictedStack(item, 'safe', 0)).toBe(true);
    });

    it('flags core system restricted goods at Alpha Centauri (systemId 1)', () => {
      const item = { good: 'parts', qty: 3 };
      expect(isRestrictedStack(item, 'safe', 1)).toBe(true);
    });

    it('does not flag core-restricted goods outside core systems', () => {
      const item = { good: 'parts', qty: 3 };
      expect(isRestrictedStack(item, 'dangerous', 15)).toBe(false);
    });
  });

  describe('illegal mission cargo detection', () => {
    it('flags cargo with missionId and illegal good type as restricted', () => {
      for (const illegalGood of MISSION_CARGO_TYPES.illegal) {
        const item = { good: illegalGood, qty: 1, missionId: 'mission_123' };
        expect(isRestrictedStack(item, 'safe', 5)).toBe(true);
      }
    });

    it('does not flag legal mission cargo as restricted', () => {
      for (const legalGood of MISSION_CARGO_TYPES.legal) {
        const item = { good: legalGood, qty: 1, missionId: 'mission_456' };
        expect(isRestrictedStack(item, 'safe', 5)).toBe(false);
      }
    });

    it('does not flag illegal good types without a missionId', () => {
      for (const illegalGood of MISSION_CARGO_TYPES.illegal) {
        const item = { good: illegalGood, qty: 1 };
        // No zone restriction lists these goods
        expect(isRestrictedStack(item, 'safe', 5)).toBe(false);
      }
    });

    it('flags illegal mission cargo even in zones with no zone restrictions', () => {
      const item = {
        good: 'unmarked_crates',
        qty: 2,
        missionId: 'mission_789',
      };
      expect(isRestrictedStack(item, 'dangerous', 20)).toBe(true);
    });
  });
});

describe('calculateInspectionAnalysis', () => {
  it('includes illegal mission cargo in restrictedItems', () => {
    const cargo = [
      { good: 'food', qty: 10 },
      { good: 'unmarked_crates', qty: 5, missionId: 'mission_001' },
    ];

    const analysis = calculateInspectionAnalysis(
      cargo,
      5, // non-core system
      'contested'
    );

    expect(analysis.restrictedItems).toContain('unmarked_crates');
  });

  it('does not include legal mission cargo in restrictedItems', () => {
    const cargo = [
      { good: 'registered_freight', qty: 5, missionId: 'mission_002' },
    ];

    const analysis = calculateInspectionAnalysis(cargo, 5, 'contested');

    expect(analysis.restrictedItems).not.toContain('registered_freight');
  });

  it('detects both zone-restricted and illegal mission cargo', () => {
    const cargo = [
      { good: 'electronics', qty: 3 }, // zone-restricted in 'safe'
      { good: 'prohibited_tech', qty: 2, missionId: 'mission_003' }, // illegal mission cargo
      { good: 'food', qty: 10 }, // legal
    ];

    const analysis = calculateInspectionAnalysis(cargo, 0, 'safe');

    expect(analysis.restrictedItems).toContain('electronics');
    expect(analysis.restrictedItems).toContain('prohibited_tech');
    expect(analysis.restrictedItems).not.toContain('food');
  });
});

describe('cooperateRepPreview', () => {
  it('shows each line as its share of the change that actually happens', () => {
    // At 98 the game applies +5, -10 and -20 together and stops at +100:
    // cooperating alone is +2, with the fine 93 (-5), with hidden cargo 73 (-25)
    expect(cooperateRepPreview(98, 0, true)).toEqual({
      cooperation: '+2',
      restricted: '-7',
      hiddenAuthority: '-20',
      hiddenOutlaw: '+5',
    });
  });

  it('shows nothing left to lose at the floor', () => {
    expect(cooperateRepPreview(-95, 98, true)).toEqual({
      cooperation: '+5',
      restricted: '-10',
      hiddenAuthority: '0',
      hiddenOutlaw: '+2',
    });
  });
});
