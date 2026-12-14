import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, cleanup, fireEvent, act } from '@testing-library/react';
import { DevAdminPanel } from '../../src/features/dev-admin/DevAdminPanel.jsx';
import { ALL_NPCS } from '../../src/game/data/npc-data.js';
import { createWrapper } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';
import { EVENT_NAMES } from '../../src/game/event-names.js';
import {
  FAILURE_CONFIG,
  THREAT_LEVEL_CONFIG,
} from '../../src/game/constants.js';

describe('DevAdminPanel', () => {
  let game;

  beforeEach(() => {
    vi.spyOn(console, 'error').mockImplementation(() => {});

    game = createRealGame();
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('gives every select a name for screen readers', () => {
    const wrapper = createWrapper(game);
    const { getAllByRole, queryAllByRole } = render(
      <DevAdminPanel onClose={() => {}} />,
      { wrapper }
    );
    // A combobox is not named by its text, unlike the plain button it was
    expect(getAllByRole('combobox').length).toBeGreaterThan(0);
    expect(queryAllByRole('combobox', { name: '' })).toHaveLength(0);
  });

  it('shows the danger state of the current system', () => {
    const systemId = game.getCurrentSystem().id;
    const wrapper = createWrapper(game);
    const { container, getByText } = render(
      <DevAdminPanel onClose={() => {}} />,
      { wrapper }
    );

    const zone = container.querySelector('[class^="zone-"]');
    expect(zone.textContent).toBe(game.getDangerZone(systemId));
    const pirateChance = (
      game.calculatePirateEncounterChance(systemId) * 100
    ).toFixed(1);
    expect(getByText('Pirate Chance:').nextElementSibling.textContent).toBe(
      `${pirateChance}%`
    );
  });

  describe('Repair All button', () => {
    it('should set fuel to 100 in addition to repairing all systems', () => {
      // Set fuel to a low value first
      game.setFuel(30);
      game.updateShipCondition(50, 60, 70);

      const wrapper = createWrapper(game);
      const { container } = render(<DevAdminPanel onClose={() => {}} />, {
        wrapper,
      });

      // Find and click the "Repair All" button
      const repairAllBtn = Array.from(
        container.querySelectorAll('.dev-admin-action-btn')
      ).find((btn) => btn.textContent.includes('Repair All'));

      expect(repairAllBtn).toBeTruthy();
      fireEvent.click(repairAllBtn);

      // Verify all systems are at 100
      const condition = game.getShipCondition();
      expect(condition.hull).toBe(100);
      expect(condition.engine).toBe(100);
      expect(condition.lifeSupport).toBe(100);

      // Verify fuel is also set to 100
      const ship = game.getShip();
      expect(ship.fuel).toBe(100);
    });
  });

  describe('Encounter triggers', () => {
    it('emit the fields a jump-triggered encounter carries', () => {
      const systemId = game.getCurrentSystem().id;
      const emitted = [];
      game.subscribe(EVENT_NAMES.ENCOUNTER_TRIGGERED, (e) => emitted.push(e));

      const wrapper = createWrapper(game);
      const { getByRole } = render(<DevAdminPanel onClose={() => {}} />, {
        wrapper,
      });
      // One encounter is open at a time, so each is closed before the next
      for (const name of [/Pirate/, /Inspection/, /Mech Failure/]) {
        fireEvent.click(getByRole('button', { name }));
        act(() => game.abandonEncounter());
      }

      const [pirate, inspection, failure] = emitted.map((e) => e.encounter);
      expect(pirate.systemId).toBe(systemId);
      expect(inspection).toMatchObject({ systemId, severity: 'routine' });
      expect(failure).toMatchObject({ systemId, luckyNegated: false });
    });
  });

  it('opens the pirate crew a jump here would bring', () => {
    game.updateCargo([]);
    game.updateShipCondition(THREAT_LEVEL_CONFIG.HULL_CRITICAL - 1, 100, 100);
    const { encounter: expected } =
      game.encounterTriggerManager.generateEncounter(
        { encounter: { generator: 'pirate' } },
        { system: game.getCurrentSystem().id }
      );

    const { getByRole } = render(<DevAdminPanel onClose={() => {}} />, {
      wrapper: createWrapper(game),
    });
    fireEvent.click(getByRole('button', { name: /Pirate/ }));

    expect(game.getOpenEncounter().encounter.encounter).toMatchObject({
      threatLevel: expected.threatLevel,
      threatCause: 'hull',
    });
  });

  describe('Mech Failure trigger', () => {
    it('picks the failure type from the thresholds the failure rule uses', () => {
      const live = FAILURE_CONFIG.HULL_BREACH.CONDITION_THRESHOLD;
      // Raise the live threshold so only a panel reading it sees hull 60 as low
      FAILURE_CONFIG.HULL_BREACH.CONDITION_THRESHOLD = 70;
      try {
        game.updateShipCondition(60, 100, 100);
        const emitted = [];
        game.subscribe(EVENT_NAMES.ENCOUNTER_TRIGGERED, (e) => emitted.push(e));

        const wrapper = createWrapper(game);
        const { getByRole } = render(<DevAdminPanel onClose={() => {}} />, {
          wrapper,
        });
        fireEvent.click(getByRole('button', { name: /Mech Failure/ }));

        expect(emitted.at(-1).encounter.type).toBe('hull_breach');
      } finally {
        FAILURE_CONFIG.HULL_BREACH.CONDITION_THRESHOLD = live;
      }
    });
  });

  describe('Add cargo', () => {
    it('keeps added cargo apart from a mission stack of the same good', () => {
      game.updateCargo([
        { good: 'grain', qty: 4, buyPrice: 0, missionId: 'run_1' },
      ]);

      const wrapper = createWrapper(game);
      const { getByRole } = render(<DevAdminPanel onClose={() => {}} />, {
        wrapper,
      });
      fireEvent.click(getByRole('button', { name: 'Add cargo' }));

      expect(
        game.getShip().cargo.map(({ good, qty, missionId }) => ({
          good,
          qty,
          missionId,
        }))
      ).toEqual([
        { good: 'grain', qty: 4, missionId: 'run_1' },
        { good: 'grain', qty: 5, missionId: undefined },
      ]);
    });

    it('records the current system id as the buy system', () => {
      const wrapper = createWrapper(game);
      const { getByRole } = render(<DevAdminPanel onClose={() => {}} />, {
        wrapper,
      });
      fireEvent.click(getByRole('button', { name: 'Add cargo' }));

      const { id, name } = game.getCurrentSystem();
      const stack = game.getShip().cargo.at(-1);
      expect(stack.buySystem).toBe(id);
      expect(stack.buySystemName).toBe(name);
    });
  });

  describe('Hidden cargo list', () => {
    it('shows hidden cargo written after the panel opened', () => {
      game.addUpgrade('smuggler_panels');

      const wrapper = createWrapper(game);
      const { getByText } = render(<DevAdminPanel onClose={() => {}} />, {
        wrapper,
      });
      act(() => {
        game.updateHiddenCargo([{ good: 'ore', qty: 3, buyPrice: 10 }]);
      });

      expect(getByText('ore: 3 @ ₡10')).toBeTruthy();
    });

    // The game counts a missing buy price as 0 everywhere else
    it('shows a stack with no recorded buy price at ₡0 in both holds', () => {
      vi.spyOn(console, 'warn').mockImplementation(() => {});
      game.addUpgrade('smuggler_panels');
      game.updateCargo([{ good: 'grain', qty: 2 }]);
      game.updateHiddenCargo([{ good: 'ore', qty: 3 }]);

      const wrapper = createWrapper(game);
      const { getByText } = render(<DevAdminPanel onClose={() => {}} />, {
        wrapper,
      });

      expect(getByText('grain: 2 @ ₡0')).toBeTruthy();
      expect(getByText('ore: 3 @ ₡0')).toBeTruthy();
    });
  });

  describe('NPC Reputation section', () => {
    it('should render NPCs in a dropdown selector instead of listing all', () => {
      const wrapper = createWrapper(game);
      const { container } = render(<DevAdminPanel onClose={() => {}} />, {
        wrapper,
      });

      // Find the NPC section
      const npcSection = Array.from(
        container.querySelectorAll('.dev-admin-section')
      ).find((section) => section.textContent.includes('NPC Reputation'));

      expect(npcSection).toBeTruthy();

      // Should have a custom select dropdown for NPC selection
      const customSelect = npcSection.querySelector('.custom-select');
      expect(customSelect).toBeTruthy();

      // Open the dropdown to see options
      const trigger = customSelect.querySelector('.custom-select-trigger');
      fireEvent.click(trigger);

      const options = customSelect.querySelectorAll('.custom-select-option');
      expect(options.length).toBe(ALL_NPCS.length);
    });

    it('should list NPC options in alphabetical order by name', () => {
      const wrapper = createWrapper(game);
      const { container } = render(<DevAdminPanel onClose={() => {}} />, {
        wrapper,
      });

      const npcSection = Array.from(
        container.querySelectorAll('.dev-admin-section')
      ).find((section) => section.textContent.includes('NPC Reputation'));

      const customSelect = npcSection.querySelector('.custom-select');
      const trigger = customSelect.querySelector('.custom-select-trigger');
      fireEvent.click(trigger);

      const options = Array.from(
        customSelect.querySelectorAll('.custom-select-option')
      );
      const npcNames = options.map((o) => o.textContent);

      const sorted = [...npcNames].sort((a, b) =>
        a.localeCompare(b, undefined, { sensitivity: 'base' })
      );
      expect(npcNames).toEqual(sorted);
    });

    it('should show rep controls for selected NPC only', () => {
      const wrapper = createWrapper(game);
      const { container } = render(<DevAdminPanel onClose={() => {}} />, {
        wrapper,
      });

      const npcSection = Array.from(
        container.querySelectorAll('.dev-admin-section')
      ).find((section) => section.textContent.includes('NPC Reputation'));

      // Before selecting an NPC, no rep controls should be visible
      const repInputBefore = npcSection.querySelector('input[type="number"]');
      expect(repInputBefore).toBeFalsy();

      // Open the dropdown and select an NPC
      const customSelect = npcSection.querySelector('.custom-select');
      const trigger = customSelect.querySelector('.custom-select-trigger');
      fireEvent.click(trigger);
      const firstOption = customSelect.querySelector('.custom-select-option');
      fireEvent.click(firstOption);

      // Now rep controls should be visible
      const repInputAfter = npcSection.querySelector('input[type="number"]');
      expect(repInputAfter).toBeTruthy();
    });
  });
});
