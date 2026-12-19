// tests/unit/capability-interfaces.test.js
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'fs';
import { resolve } from 'path';

/**
 * Validates that capabilities.js contains the expected typedef definitions
 * and documents the state ownership model. Checks for typedef presence,
 * required infrastructure properties (emit, markDirty), and ownership table.
 *
 * This is a design validation test, not a runtime test.
 */
describe('Capability interface completeness', () => {
  let capabilitiesSource;

  beforeAll(() => {
    const filePath = resolve('src/game/state/capabilities.js');
    try {
      capabilitiesSource = readFileSync(filePath, 'utf-8');
    } catch {
      capabilitiesSource = null;
    }
  });

  it('capabilities.js exists and is non-empty', () => {
    expect(
      capabilitiesSource,
      'capabilities.js is missing or unreadable'
    ).not.toBeNull();
    expect(capabilitiesSource.length).toBeGreaterThan(100);
  });

  it('documents all 20 domain manager capability typedefs', () => {
    const expectedTypedefs = [
      'CombatCapabilities',
      'NegotiationCapabilities',
      'InspectionCapabilities',
      'DistressCapabilities',
      'MechanicalFailureCapabilities',
      'AchievementsCapabilities',
      'QuestCapabilities',
      'DialogueCapabilities',
      'ShipCapabilities',
      'NPCCapabilities',
      'DangerCapabilities',
      'RefuelCapabilities',
      'RepairCapabilities',
      'InfoBrokerCapabilities',
      'TradingCapabilities',
      'MissionCapabilities',
      'EventsCapabilities',
      'TimeCapabilities',
      'DebtCapabilities',
      'NavigationCapabilities',
      'EventEngineCapabilities',
    ];

    for (const typedef of expectedTypedefs) {
      expect(capabilitiesSource, `Missing typedef: ${typedef}`).toContain(
        `@typedef {Object} ${typedef}`
      );
    }
  });

  it('documents state ownership table', () => {
    expect(capabilitiesSource).toContain('STATE SLICE OWNERSHIP');
    expect(capabilitiesSource).toContain('ShipManager');
    expect(capabilitiesSource).toContain('StateManager');
    expect(capabilitiesSource).toContain('NPCManager');
    expect(capabilitiesSource).toContain('Coordinator');
  });

  // Combat, Negotiation, Inspection, Distress and MechanicalFailure only
  // resolve an encounter; OutcomeManager applies the result, so they get neither
  it('capability typedefs of managers that emit and save include both', () => {
    const typedefNames = [
      'AchievementsCapabilities',
      'QuestCapabilities',
      'ShipCapabilities',
      'NPCCapabilities',
      'DangerCapabilities',
      'TradingCapabilities',
      'MissionCapabilities',
      'EventsCapabilities',
      'TimeCapabilities',
      'DebtCapabilities',
      'NavigationCapabilities',
    ];

    for (const name of typedefNames) {
      // Find the typedef block (from @typedef to the next @typedef or end)
      const startIdx = capabilitiesSource.indexOf(`@typedef {Object} ${name}`);
      expect(startIdx, `Missing typedef: ${name}`).toBeGreaterThan(-1);

      // Find the end of this typedef block
      const nextTypedef = capabilitiesSource.indexOf('@typedef', startIdx + 1);
      const block =
        nextTypedef > -1
          ? capabilitiesSource.slice(startIdx, nextTypedef)
          : capabilitiesSource.slice(startIdx);

      expect(block, `${name} missing emit`).toContain('emit');
      expect(block, `${name} missing markDirty`).toContain('markDirty');
    }
  });

  // These change state only through other managers' updaters, which emit
  it.each([
    'RepairCapabilities',
    'RefuelCapabilities',
    'InfoBrokerCapabilities',
  ])('%s has markDirty but not necessarily emit', (name) => {
    const startIdx = capabilitiesSource.indexOf(`@typedef {Object} ${name}`);
    expect(startIdx).toBeGreaterThan(-1);
    const nextTypedef = capabilitiesSource.indexOf('@typedef', startIdx + 1);
    const block =
      nextTypedef > -1
        ? capabilitiesSource.slice(startIdx, nextTypedef)
        : capabilitiesSource.slice(startIdx);
    expect(block).toContain('markDirty');
  });

  // DialogueCapabilities and EventEngineCapabilities intentionally omit
  // markDirty — they are read-only or emit-only managers
  it('DialogueCapabilities has emit but not necessarily markDirty', () => {
    const startIdx = capabilitiesSource.indexOf(
      '@typedef {Object} DialogueCapabilities'
    );
    expect(startIdx).toBeGreaterThan(-1);
    const nextTypedef = capabilitiesSource.indexOf('@typedef', startIdx + 1);
    const block =
      nextTypedef > -1
        ? capabilitiesSource.slice(startIdx, nextTypedef)
        : capabilitiesSource.slice(startIdx);
    expect(block).toContain('emit');
  });
});
