// tests/unit/capability-interfaces.test.js
import { describe, it, expect } from 'vitest';
import { readdirSync, readFileSync } from 'fs';
import { join } from 'path';

/**
 * Validates that the manager files declare the expected capability typedefs
 * and that DEVELOPMENT.md documents the state ownership model. Checks for
 * typedef presence, required infrastructure properties (emit, markDirty),
 * and the ownership table.
 *
 * This is a design validation test, not a runtime test.
 */
describe('Capability interface completeness', () => {
  let capabilitiesSource;
  let ownershipSource;

  beforeAll(() => {
    const dir = join('src', 'game', 'state', 'managers');
    capabilitiesSource = readdirSync(dir)
      .filter((f) => f.endsWith('.js'))
      .map((f) => readFileSync(join(dir, f), 'utf-8'))
      .join('\n');
    ownershipSource = readFileSync('DEVELOPMENT.md', 'utf-8');
  });

  function typedefBlock(name) {
    const startIdx = capabilitiesSource.indexOf(`@typedef {Object} ${name}`);
    expect(startIdx, `Missing typedef: ${name}`).toBeGreaterThan(-1);
    return capabilitiesSource.slice(
      startIdx,
      capabilitiesSource.indexOf('*/', startIdx)
    );
  }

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

  // The manager files are joined into one string, so a block that ran to the
  // next @typedef took in class bodies whose calls satisfied the checks below
  it('reads each typedef block only up to the end of its comment', () => {
    for (const name of ['TradingCapabilities', 'RefuelCapabilities']) {
      expect(typedefBlock(name)).not.toContain('this.capabilities');
    }
  });

  it('documents state ownership table', () => {
    expect(ownershipSource).toContain('State slice ownership');
    expect(ownershipSource).toContain('ShipManager');
    expect(ownershipSource).toContain('StateManager');
    expect(ownershipSource).toContain('NPCManager');
    expect(ownershipSource).toContain('Coordinator');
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
      const block = typedefBlock(name);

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
    expect(typedefBlock(name)).toContain('markDirty');
  });

  // DialogueCapabilities and EventEngineCapabilities intentionally omit
  // markDirty — they are read-only or emit-only managers
  it('DialogueCapabilities has emit but not necessarily markDirty', () => {
    expect(typedefBlock('DialogueCapabilities')).toContain('emit');
  });
});
