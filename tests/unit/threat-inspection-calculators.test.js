import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
  determineThreatLevel,
  hullDrawsCrew,
} from '@game/utils/pirate-rules.js';
import { determineInspectionSeverity } from '@game/utils/inspection-rules.js';
import {
  THREAT_LEVEL_CONFIG,
  INSPECTION_SEVERITY_CONFIG,
} from '../../src/game/constants/danger.js';

function makeGameState(overrides = {}) {
  return {
    ship: {
      cargo: overrides.cargo ?? [{ qty: 1, buyPrice: 5000 }],
      hull: overrides.hull ?? 100,
      hiddenCargo: overrides.hiddenCargo ?? null,
    },
    player: {
      factions: {
        outlaws: overrides.outlawRep ?? 0,
        authorities: overrides.authorityRep ?? 0,
      },
    },
    missions: { active: overrides.activeMissions ?? [] },
  };
}

describe('determineThreatLevel', () => {
  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('returns "dangerous" when cargo value exceeds CARGO_VALUE_DANGEROUS', () => {
    const state = makeGameState({
      cargo: [
        { qty: 1, buyPrice: THREAT_LEVEL_CONFIG.CARGO_VALUE_DANGEROUS + 1 },
      ],
    });
    expect(determineThreatLevel(state)).toBe('dangerous');
  });

  it('returns "strong" when cargo value exceeds CARGO_VALUE_STRONG but not DANGEROUS', () => {
    const state = makeGameState({
      cargo: [{ qty: 1, buyPrice: THREAT_LEVEL_CONFIG.CARGO_VALUE_STRONG + 1 }],
    });
    expect(determineThreatLevel(state)).toBe('strong');
  });

  it('returns "strong" when hull is below HULL_CRITICAL regardless of cargo', () => {
    const state = makeGameState({
      hull: THREAT_LEVEL_CONFIG.HULL_CRITICAL - 1,
    });
    expect(determineThreatLevel(state)).toBe('strong');
  });

  it('returns "weak" when the hold is worth less than CARGO_VALUE_WEAK', () => {
    const state = makeGameState({
      cargo: [{ qty: 1, buyPrice: THREAT_LEVEL_CONFIG.CARGO_VALUE_WEAK - 1 }],
    });
    expect(determineThreatLevel(state)).toBe('weak');
  });

  it('returns "moderate" as default when no conditions trigger', () => {
    const state = makeGameState();
    expect(determineThreatLevel(state)).toBe('moderate');
  });

  it('prioritizes cargo value over hull — high cargo with good hull returns cargo-based level', () => {
    const state = makeGameState({
      cargo: [
        { qty: 1, buyPrice: THREAT_LEVEL_CONFIG.CARGO_VALUE_DANGEROUS + 1 },
      ],
      hull: 100,
    });
    expect(determineThreatLevel(state)).toBe('dangerous');
  });

  it('counts a job at its pay toward the tier', () => {
    const state = makeGameState({
      cargo: [
        { good: 'tritium', qty: 40, buyPrice: 400 },
        { good: 'registered_freight', qty: 1, buyPrice: 0, missionId: 'job1' },
      ],
      activeMissions: [
        {
          id: 'job1',
          type: 'delivery',
          title: 'Job',
          requirements: { destination: 1 },
          rewards: { credits: 5000 },
        },
      ],
    });
    expect(determineThreatLevel(state)).toBe('dangerous');
  });

  it('a full 50-unit tritium hold at 392 is strong', () => {
    const state = makeGameState({
      cargo: [{ good: 'tritium', qty: 50, buyPrice: 392 }],
    });
    expect(determineThreatLevel(state)).toBe('strong');
  });

  it('a full 50-unit tritium hold at 500 is dangerous', () => {
    const state = makeGameState({
      cargo: [{ good: 'tritium', qty: 50, buyPrice: 500 }],
    });
    expect(determineThreatLevel(state)).toBe('dangerous');
  });

  it('a hold worth exactly CARGO_VALUE_WEAK is moderate', () => {
    const state = makeGameState({
      cargo: [{ qty: 1, buyPrice: THREAT_LEVEL_CONFIG.CARGO_VALUE_WEAK }],
    });
    expect(determineThreatLevel(state)).toBe('moderate');
  });

  it('a near-wrecked hull with a cheap hold is strong, not weak', () => {
    const state = makeGameState({
      cargo: [],
      hull: THREAT_LEVEL_CONFIG.HULL_CRITICAL - 1,
    });
    expect(determineThreatLevel(state)).toBe('strong');
  });

  it('a hold worth exactly CARGO_VALUE_STRONG is strong', () => {
    const state = makeGameState({
      cargo: [{ qty: 1, buyPrice: THREAT_LEVEL_CONFIG.CARGO_VALUE_STRONG }],
    });
    expect(determineThreatLevel(state)).toBe('strong');
  });

  it('a hold worth exactly CARGO_VALUE_DANGEROUS is dangerous', () => {
    const state = makeGameState({
      cargo: [{ qty: 1, buyPrice: THREAT_LEVEL_CONFIG.CARGO_VALUE_DANGEROUS }],
    });
    expect(determineThreatLevel(state)).toBe('dangerous');
  });

  it.each([100, -100])(
    'outlaw rep of %i leaves a moderate hold moderate',
    (outlawRep) => {
      expect(determineThreatLevel(makeGameState({ outlawRep }))).toBe(
        'moderate'
      );
    }
  );
});

describe('hullDrawsCrew', () => {
  it('is true for a near-wrecked hull with a cheap hold', () => {
    const state = makeGameState({
      cargo: [],
      hull: THREAT_LEVEL_CONFIG.HULL_CRITICAL - 1,
    });
    expect(hullDrawsCrew(state)).toBe(true);
  });

  it('is false at full hull', () => {
    expect(hullDrawsCrew(makeGameState({ cargo: [] }))).toBe(false);
  });

  it('is false when the hold already makes the crew strong', () => {
    const state = makeGameState({
      cargo: [{ qty: 1, buyPrice: THREAT_LEVEL_CONFIG.CARGO_VALUE_STRONG }],
      hull: THREAT_LEVEL_CONFIG.HULL_CRITICAL - 1,
    });
    expect(hullDrawsCrew(state)).toBe(false);
  });
});

describe('determineInspectionSeverity', () => {
  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('returns "thorough" when ship has restricted cargo AND hidden cargo', () => {
    const state = makeGameState({
      cargo: [{ good: 'medicine', qty: 5, buyPrice: 10 }],
      hiddenCargo: [{ id: 'contraband' }],
    });
    expect(determineInspectionSeverity(state, 'contested', 5)).toBe('thorough');
  });

  it('returns "thorough" when authority rep is below AUTHORITY_REP_THOROUGH', () => {
    const state = makeGameState({
      authorityRep: INSPECTION_SEVERITY_CONFIG.AUTHORITY_REP_THOROUGH - 1,
    });
    expect(determineInspectionSeverity(state, 'contested', 5)).toBe('thorough');
  });

  it('returns "thorough" when no cargo but authority rep is below threshold', () => {
    // The user might expect 'routine' because cargo.length is 0,
    // but the authority rep check is independent of cargo
    const state = makeGameState({
      cargo: [],
      authorityRep: INSPECTION_SEVERITY_CONFIG.AUTHORITY_REP_THOROUGH - 1,
    });
    expect(determineInspectionSeverity(state, 'contested', 5)).toBe('thorough');
  });

  it('returns "routine" when has cargo but no hidden cargo and good authority rep', () => {
    const state = makeGameState({
      cargo: [{ qty: 1, buyPrice: 10 }],
      authorityRep: 0,
    });
    expect(determineInspectionSeverity(state, 'contested', 5)).toBe('routine');
  });

  it('returns "routine" with empty hiddenCargo array', () => {
    const state = makeGameState({
      cargo: [{ qty: 1, buyPrice: 10 }],
      hiddenCargo: [],
      authorityRep: 0,
    });
    expect(determineInspectionSeverity(state, 'contested', 5)).toBe('routine');
  });

  it('returns "routine" with null hiddenCargo', () => {
    const state = makeGameState({
      cargo: [{ qty: 1, buyPrice: 10 }],
      hiddenCargo: null,
      authorityRep: 0,
    });
    expect(determineInspectionSeverity(state, 'contested', 5)).toBe('routine');
  });
});
