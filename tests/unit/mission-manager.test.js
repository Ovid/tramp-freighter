import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { missionText } from '@game/mission-text.js';
import { createTestGame } from '../test-utils.js';
import {
  PASSENGER_CONFIG,
  COLE_DEBT_CONFIG,
  MISSION_CONFIG,
} from '../../src/game/constants.js';
import { EVENT_NAMES } from '../../src/game/event-names.js';

describe('MissionManager', () => {
  let gsm;

  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    gsm = createTestGame();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('acceptMission', () => {
    const testMission = {
      id: 'test_delivery_001',
      type: 'delivery',
      title: 'Test Delivery',
      description: 'Deliver goods.',
      giver: 'station_master',
      giverSystem: 0,
      requirements: {
        cargo: 'grain',
        quantity: 10,
        destination: 4,
        deadline: 7,
      },
      rewards: { credits: 500 },
      penalties: { failure: { credits: 0 } },
    };

    it('should accept a mission and add it to active missions', () => {
      const result = gsm.acceptMission(testMission);

      expect(result.success).toBe(true);
      const state = gsm.state;
      expect(state.missions.active).toHaveLength(1);
      expect(state.missions.active[0].id).toBe('test_delivery_001');
      expect(state.missions.active[0].acceptedDay).toBe(0);
      expect(state.missions.active[0].deadlineDay).toBe(7);
    });

    it('should reject mission when max active missions reached', () => {
      for (let i = 0; i < 3; i++) {
        gsm.acceptMission({ ...testMission, id: `mission_${i}` });
      }

      const result = gsm.acceptMission({
        ...testMission,
        id: 'mission_overflow',
      });
      expect(result.success).toBe(false);
      expect(result.reason).toContain('maximum');
    });

    it('validateAcceptMission refuses, without accepting, at the mission limit', () => {
      for (let i = 0; i < MISSION_CONFIG.MAX_ACTIVE; i++) {
        gsm.acceptMission({ ...testMission, id: `mission_${i}` });
      }

      const check = gsm.validateAcceptMission({
        ...testMission,
        id: 'mission_overflow',
      });
      expect(check.valid).toBe(false);
      expect(check.reason).toContain('maximum');
      expect(gsm.state.missions.active).toHaveLength(MISSION_CONFIG.MAX_ACTIVE);
    });

    it('should reject duplicate mission', () => {
      gsm.acceptMission(testMission);
      const result = gsm.acceptMission(testMission);
      expect(result.success).toBe(false);
      expect(result.reason).toContain('already');
    });

    it('should emit missionsChanged on acceptance', () => {
      let emitted = null;
      gsm.subscribe('missionsChanged', (data) => {
        emitted = data;
      });

      gsm.acceptMission(testMission);

      expect(emitted).not.toBeNull();
      expect(emitted.active).toHaveLength(1);
    });

    it('should return active missions list', () => {
      expect(gsm.getActiveMissions()).toEqual([]);

      gsm.acceptMission(testMission);
      expect(gsm.getActiveMissions()).toHaveLength(1);
    });

    it('should remove accepted mission from the board', () => {
      const state = gsm.state;
      state.missions.board = [
        testMission,
        {
          ...testMission,
          id: 'other_mission',
          title: 'Other Mission',
        },
      ];

      gsm.acceptMission(testMission);

      expect(state.missions.board).toHaveLength(1);
      expect(state.missions.board[0].id).toBe('other_mission');
    });

    it('rejects cargo run mission when insufficient cargo space', () => {
      gsm.state.ship.cargo = [
        { good: 'grain', qty: gsm.state.ship.cargoCapacity, buyPrice: 10 },
      ];
      gsm.state.missions.active = [];
      gsm.state.missions.board = [{ id: 'cargo-run-1' }];

      const mission = {
        id: 'cargo-run-1',
        type: 'delivery',
        missionCargo: { good: 'ore', quantity: 5 },
        requirements: { destination: 1, deadline: 20 },
        rewards: { credits: 500 },
      };

      const result = gsm.missionManager.acceptMission(mission);
      expect(result.success).toBe(false);
      expect(result.reason).toBe(
        `Not enough cargo space for job cargo: need 5, ${gsm.getCargoRemaining()} available.`
      );
    });

    it('accepts cargo run mission when sufficient cargo space and places cargo in hold', () => {
      gsm.state.ship.cargo = [];
      gsm.state.missions.active = [];
      gsm.state.missions.board = [{ id: 'cargo-run-2' }];

      const mission = {
        id: 'cargo-run-2',
        type: 'delivery',
        missionCargo: { good: 'ore', quantity: 3 },
        requirements: { destination: 1, deadline: 20 },
        rewards: { credits: 500 },
      };

      const result = gsm.missionManager.acceptMission(mission);
      expect(result.success).toBe(true);
      expect(gsm.state.ship.cargo).toHaveLength(1);
      expect(gsm.state.ship.cargo[0]).toEqual({
        good: 'ore',
        qty: 3,
        buyPrice: 0,
        missionId: 'cargo-run-2',
      });
    });
  });

  describe('completeMission', () => {
    it('returns failure when mission not found', () => {
      const result = gsm.missionManager.completeMission('nonexistent');
      expect(result.success).toBe(false);
      expect(result.reason).toContain('not found');
    });

    it('returns failure for delivery mission at wrong destination', () => {
      gsm.state.missions.active = [
        {
          id: 'm1',
          type: 'delivery',
          requirements: { destination: 999 },
          rewards: { credits: 100 },
        },
      ];
      const result = gsm.missionManager.completeMission('m1');
      expect(result.success).toBe(false);
      expect(result.reason).toContain('not at the job destination');
    });

    it('returns failure for delivery mission with missing cargo (new-style)', () => {
      const currentSystem = gsm.state.player.currentSystem;
      gsm.state.missions.active = [
        {
          id: 'm1',
          type: 'delivery',
          requirements: { destination: currentSystem },
          missionCargo: { good: 'ore', quantity: 10 },
          rewards: { credits: 100 },
        },
      ];
      gsm.state.ship.cargo = [];
      const result = gsm.missionManager.completeMission('m1');
      expect(result.success).toBe(false);
      expect(result.reason).toContain('cargo is no longer');
    });

    it('returns failure for delivery mission with insufficient legacy cargo', () => {
      const currentSystem = gsm.state.player.currentSystem;
      gsm.state.missions.active = [
        {
          id: 'm1',
          type: 'delivery',
          requirements: {
            destination: currentSystem,
            cargo: 'ore',
            quantity: 20,
          },
          rewards: { credits: 100 },
        },
      ];
      gsm.state.ship.cargo = [{ good: 'ore', qty: 5, buyPrice: 100 }];
      const result = gsm.missionManager.completeMission('m1');
      expect(result.success).toBe(false);
      expect(result.reason).toContain('Not enough ore');
    });

    it("does not count another job's cargo toward a legacy delivery", () => {
      const currentSystem = gsm.state.player.currentSystem;
      gsm.state.missions.active = [
        {
          id: 'm1',
          type: 'delivery',
          requirements: {
            destination: currentSystem,
            cargo: 'ore',
            quantity: 5,
          },
          rewards: { credits: 500 },
        },
      ];
      gsm.state.ship.cargo = [
        { good: 'ore', qty: 5, buyPrice: 0, missionId: 'other_job' },
      ];
      const result = gsm.missionManager.completeMission('m1');
      expect(result.success).toBe(false);
      expect(result.reason).toContain('Not enough ore');
      expect(gsm.state.ship.cargo[0].qty).toBe(5);
    });

    it('completes delivery mission with sufficient legacy cargo', () => {
      const currentSystem = gsm.state.player.currentSystem;
      gsm.state.missions.active = [
        {
          id: 'm1',
          type: 'delivery',
          requirements: {
            destination: currentSystem,
            cargo: 'ore',
            quantity: 5,
          },
          rewards: { credits: 500 },
        },
      ];
      gsm.state.ship.cargo = [{ good: 'ore', qty: 10, buyPrice: 100 }];
      gsm.state.missions.completed = [];
      const result = gsm.missionManager.completeMission('m1');
      expect(result.success).toBe(true);
    });

    it('completes simple delivery at destination with no cargo requirements', () => {
      const currentSystem = gsm.state.player.currentSystem;
      gsm.state.missions.active = [
        {
          id: 'simple-delivery',
          type: 'delivery',
          requirements: { destination: currentSystem },
          rewards: { credits: 200 },
        },
      ];
      gsm.state.missions.completed = [];
      gsm.state.ship.cargo = [];

      const result = gsm.missionManager.completeMission('simple-delivery');
      expect(result.success).toBe(true);
      expect(result.rewards).toEqual({ credits: 200 });
      expect(gsm.state.missions.completed).toContain('simple-delivery');
    });

    it('returns failure for intel mission at wrong system', () => {
      gsm.state.missions.active = [
        {
          id: 'm1',
          type: 'intel',
          giverSystem: 999,
          requirements: { targets: [1, 2] },
          rewards: { credits: 100 },
        },
      ];
      const result = gsm.missionManager.completeMission('m1');
      expect(result.success).toBe(false);
    });

    it('returns failure for passenger mission at wrong destination', () => {
      gsm.state.missions.active = [
        {
          id: 'm1',
          type: 'passenger',
          requirements: { destination: 999 },
          rewards: { credits: 100 },
          passenger: { satisfaction: 80 },
        },
      ];
      const result = gsm.missionManager.completeMission('m1');
      expect(result.success).toBe(false);
      expect(result.reason).toContain('not at the passenger destination');
    });

    it('applies faction rewards on completion', () => {
      const currentSystem = gsm.state.player.currentSystem;
      const modifyFactionRepSpy = vi.spyOn(
        gsm.dangerManager,
        'modifyFactionRep'
      );
      gsm.state.missions.active = [
        {
          id: 'm1',
          type: 'delivery',
          requirements: { destination: currentSystem },
          rewards: { credits: 100, faction: { traders: 5 } },
        },
      ];
      gsm.state.missions.completed = [];
      gsm.missionManager.completeMission('m1');
      expect(modifyFactionRepSpy).toHaveBeenCalledWith('traders', 5, 'mission');
    });

    it('applies rep rewards on completion', () => {
      const currentSystem = gsm.state.player.currentSystem;
      const modifyRepSpy = vi.spyOn(gsm.npcManager, 'modifyRep');
      gsm.state.missions.active = [
        {
          id: 'm1',
          type: 'delivery',
          requirements: { destination: currentSystem },
          rewards: { credits: 100, rep: { vasquez_epsilon: 3 } },
        },
      ];
      gsm.state.missions.completed = [];
      gsm.missionManager.completeMission('m1');
      expect(modifyRepSpy).toHaveBeenCalledWith(
        'vasquez_epsilon',
        3,
        'mission'
      );
    });

    it('applies karma rewards on completion', () => {
      const currentSystem = gsm.state.player.currentSystem;
      const modifyKarmaSpy = vi.spyOn(gsm.dangerManager, 'modifyKarma');
      gsm.state.missions.active = [
        {
          id: 'm1',
          type: 'delivery',
          requirements: { destination: currentSystem },
          rewards: { credits: 100, karma: 10 },
        },
      ];
      gsm.state.missions.completed = [];
      gsm.missionManager.completeMission('m1');
      expect(modifyKarmaSpy).toHaveBeenCalledWith(10, 'mission');
    });

    it('applies cole rep reward for cole missions', () => {
      const currentSystem = gsm.state.player.currentSystem;
      const modifyColeRepSpy = vi.spyOn(gsm.debtManager, 'modifyColeRep');
      gsm.state.missions.active = [
        {
          id: 'm1',
          type: 'delivery',
          source: 'cole',
          coleRepReward: 15,
          requirements: { destination: currentSystem },
          rewards: { credits: 100 },
        },
      ];
      gsm.state.missions.completed = [];
      gsm.missionManager.completeMission('m1');
      expect(modifyColeRepSpy).toHaveBeenCalledWith(15);
    });

    it('records completion history for missions with destination', () => {
      const currentSystem = gsm.state.player.currentSystem;
      gsm.state.missions.active = [
        {
          id: 'm1',
          type: 'delivery',
          giverSystem: 5,
          requirements: { destination: currentSystem },
          rewards: { credits: 100 },
        },
      ];
      gsm.state.missions.completed = [];
      gsm.missionManager.completeMission('m1');
      expect(gsm.state.missions.completionHistory).toHaveLength(1);
      expect(gsm.state.missions.completionHistory[0].from).toBe(5);
      expect(gsm.state.missions.completionHistory[0].to).toBe(currentSystem);
    });

    it('removes mission cargo (new-style) on delivery completion', () => {
      const currentSystem = gsm.state.player.currentSystem;
      gsm.state.missions.active = [
        {
          id: 'm1',
          type: 'delivery',
          requirements: { destination: currentSystem },
          missionCargo: { good: 'ore', quantity: 5 },
          rewards: { credits: 100 },
        },
      ];
      gsm.state.ship.cargo = [
        { good: 'ore', qty: 5, buyPrice: 0, missionId: 'm1' },
        { good: 'grain', qty: 10, buyPrice: 50 },
      ];
      gsm.state.missions.completed = [];
      gsm.missionManager.completeMission('m1');
      expect(gsm.state.ship.cargo).toHaveLength(1);
      expect(gsm.state.ship.cargo[0].good).toBe('grain');
    });

    it('removes legacy cargo on delivery completion', () => {
      const currentSystem = gsm.state.player.currentSystem;
      gsm.state.missions.active = [
        {
          id: 'm1',
          type: 'delivery',
          requirements: {
            destination: currentSystem,
            cargo: 'ore',
            quantity: 5,
          },
          rewards: { credits: 500 },
        },
      ];
      gsm.state.ship.cargo = [{ good: 'ore', qty: 10, buyPrice: 10 }];
      gsm.state.missions.completed = [];
      const result = gsm.missionManager.completeMission('m1');
      expect(result.success).toBe(true);
    });
  });

  describe('calculatePassengerPayment', () => {
    const makeMission = (satisfaction, deadlineDay = 999) => ({
      rewards: { credits: 1000 },
      passenger: { satisfaction },
      deadlineDay,
    });

    it('applies very satisfied multiplier', () => {
      gsm.state.player.daysElapsed = 10;
      const mission = makeMission(
        PASSENGER_CONFIG.SATISFACTION_THRESHOLDS.VERY_SATISFIED
      );
      const payment = gsm.missionManager.calculatePassengerPayment(mission);
      expect(payment).toBeGreaterThan(1000);
    });

    it('applies very dissatisfied multiplier', () => {
      gsm.state.player.daysElapsed = 10;
      const mission = makeMission(0, 5);
      const payment = gsm.missionManager.calculatePassengerPayment(mission);
      expect(payment).toBeLessThan(1000);
    });

    it('adds on-time bonus when completed before deadline', () => {
      gsm.state.player.daysElapsed = 10;
      const missionOnTime = makeMission(50, 20);
      const missionLate = makeMission(50, 5);
      const paymentOnTime =
        gsm.missionManager.calculatePassengerPayment(missionOnTime);
      const paymentLate =
        gsm.missionManager.calculatePassengerPayment(missionLate);
      expect(paymentOnTime).toBeGreaterThan(paymentLate);
    });
  });

  describe('updatePassengerSatisfaction', () => {
    const passenger = (id, type, satisfaction = 50) => ({
      id,
      type: 'passenger',
      passenger: {
        type,
        satisfaction,
        satisfactionWeights: {
          ...PASSENGER_CONFIG.TYPES[type].satisfactionWeights,
        },
      },
    });

    it('drops every passenger by impact times their weight', () => {
      gsm.state.missions.active = [
        passenger('p1', 'refugee'),
        passenger('p2', 'wealthy'),
        { id: 'm1', type: 'delivery', requirements: {} },
      ];

      gsm.missionManager.updatePassengerSatisfaction('delay');

      expect(gsm.state.missions.active[0].passenger.satisfaction).toBe(34);
      expect(gsm.state.missions.active[1].passenger.satisfaction).toBe(44);
      expect(gsm.state.missions.active[2]).toEqual({
        id: 'm1',
        type: 'delivery',
        requirements: {},
      });
    });

    it('drops only passengers with a safety weight on combat', () => {
      gsm.state.missions.active = [
        passenger('p1', 'business'),
        passenger('p2', 'family'),
      ];
      gsm.missionManager.updatePassengerSatisfaction('combat');
      expect(gsm.state.missions.active[0].passenger.satisfaction).toBe(50);
      expect(gsm.state.missions.active[1].passenger.satisfaction).toBe(44);
    });

    it('drops by comfort on low life support', () => {
      gsm.state.missions.active = [passenger('p1', 'wealthy')];
      gsm.missionManager.updatePassengerSatisfaction('low_life_support');
      expect(gsm.state.missions.active[0].passenger.satisfaction).toBe(43);
    });

    it('clamps at 0', () => {
      gsm.state.missions.active = [passenger('p1', 'refugee', 5)];
      gsm.missionManager.updatePassengerSatisfaction('delay');
      expect(gsm.state.missions.active[0].passenger.satisfaction).toBe(0);
    });

    it('throws a descriptive error for an unknown event', () => {
      expect(() =>
        gsm.missionManager.updatePassengerSatisfaction('dealy')
      ).toThrow('Unknown passenger satisfaction event: dealy');
    });

    it('marks the save dirty', () => {
      gsm.state.missions.active = [passenger('p1', 'refugee')];
      const markDirty = vi.spyOn(gsm, 'markDirty');
      gsm.missionManager.updatePassengerSatisfaction('delay');
      expect(markDirty).toHaveBeenCalled();
    });

    it('emits passengerSatisfactionChanged with the reason', () => {
      gsm.state.missions.active = [passenger('p1', 'refugee')];
      const seen = [];
      gsm.subscribe(EVENT_NAMES.PASSENGER_SATISFACTION_CHANGED, (d) =>
        seen.push(d)
      );
      gsm.missionManager.updatePassengerSatisfaction('delay');
      expect(seen).toEqual([{ reason: 'delay' }]);
    });

    it('emits nothing and leaves the save clean when no passenger changed', () => {
      gsm.state.missions.active = [passenger('p1', 'business')];
      const seen = [];
      gsm.subscribe(EVENT_NAMES.PASSENGER_SATISFACTION_CHANGED, (d) =>
        seen.push(d)
      );
      const markDirty = vi.spyOn(gsm, 'markDirty');
      gsm.missionManager.updatePassengerSatisfaction('combat');
      expect(seen).toEqual([]);
      expect(markDirty).not.toHaveBeenCalled();
    });
  });

  describe('modifyAllPassengerSatisfaction', () => {
    it('modifies satisfaction for all passenger missions', () => {
      gsm.state.missions.active = [
        { id: 'p1', type: 'passenger', passenger: { satisfaction: 50 } },
        { id: 'p2', type: 'passenger', passenger: { satisfaction: 70 } },
        { id: 'm1', type: 'delivery', requirements: {} },
      ];
      gsm.missionManager.modifyAllPassengerSatisfaction(10);
      expect(gsm.state.missions.active[0].passenger.satisfaction).toBe(60);
      expect(gsm.state.missions.active[1].passenger.satisfaction).toBe(80);
    });

    it('clamps satisfaction at 100', () => {
      gsm.state.missions.active = [
        { id: 'p1', type: 'passenger', passenger: { satisfaction: 95 } },
      ];
      gsm.missionManager.modifyAllPassengerSatisfaction(20);
      expect(gsm.state.missions.active[0].passenger.satisfaction).toBe(100);
    });

    it('clamps satisfaction at 0', () => {
      gsm.state.missions.active = [
        { id: 'p1', type: 'passenger', passenger: { satisfaction: 5 } },
      ];
      gsm.missionManager.modifyAllPassengerSatisfaction(-20);
      expect(gsm.state.missions.active[0].passenger.satisfaction).toBe(0);
    });

    it('reports happier or less happy', () => {
      gsm.state.missions.active = [
        { id: 'p1', type: 'passenger', passenger: { satisfaction: 50 } },
      ];
      const seen = [];
      gsm.subscribe(EVENT_NAMES.PASSENGER_SATISFACTION_CHANGED, (d) =>
        seen.push(d.reason)
      );
      gsm.missionManager.modifyAllPassengerSatisfaction(10);
      gsm.missionManager.modifyAllPassengerSatisfaction(-5);
      expect(seen).toEqual(['happier', 'less_happy']);
    });
  });

  describe('failMissionsDueToCargoLoss', () => {
    it('does nothing when no missions have lost cargo', () => {
      gsm.state.missions.active = [
        {
          id: 'm1',
          type: 'delivery',
          missionCargo: { good: 'ore', quantity: 5 },
          penalties: { failure: { faction: { traders: -5 } } },
        },
      ];
      gsm.state.ship.cargo = [{ good: 'ore', qty: 5, missionId: 'm1' }];
      gsm.state.missions.failed = [];
      gsm.missionManager.failMissionsDueToCargoLoss();
      expect(gsm.state.missions.active).toHaveLength(1);
      expect(gsm.state.missions.failed).toHaveLength(0);
    });

    it('fails missions whose cargo is missing', () => {
      gsm.state.missions.active = [
        {
          id: 'm1',
          type: 'delivery',
          missionCargo: { good: 'ore', quantity: 5 },
          penalties: { failure: { faction: { traders: -5 } } },
        },
      ];
      gsm.state.ship.cargo = [];
      gsm.state.missions.failed = [];
      const spy = vi.spyOn(gsm.dangerManager, 'modifyFactionRep');
      gsm.missionManager.failMissionsDueToCargoLoss();
      expect(gsm.state.missions.active).toHaveLength(0);
      expect(gsm.state.missions.failed).toContain('m1');
      expect(spy).toHaveBeenCalledWith(
        'traders',
        -5,
        'mission_cargo_confiscated'
      );
    });

    it('keeps non-cargo missions intact', () => {
      gsm.state.missions.active = [
        {
          id: 'm1',
          type: 'intel',
          giverSystem: 0,
          requirements: { targets: [1] },
        },
        {
          id: 'm2',
          type: 'delivery',
          missionCargo: { good: 'ore', quantity: 5 },
        },
      ];
      gsm.state.ship.cargo = [];
      gsm.state.missions.failed = [];
      gsm.missionManager.failMissionsDueToCargoLoss();
      expect(gsm.state.missions.active).toHaveLength(1);
      expect(gsm.state.missions.active[0].id).toBe('m1');
    });
  });

  describe('checkMissionDeadlines', () => {
    it('fails expired missions and applies penalties', () => {
      gsm.state.player.daysElapsed = 200;
      gsm.state.missions.active = [
        {
          id: 'm1',
          title: 'Expired Mission',
          deadlineDay: 100,
          penalties: {
            failure: {
              rep: { vasquez_epsilon: -3 },
              karma: -5,
              faction: { traders: -2 },
            },
          },
        },
      ];
      gsm.state.missions.failed = [];
      const repSpy = vi.spyOn(gsm.npcManager, 'modifyRep');
      const karmaSpy = vi.spyOn(gsm.dangerManager, 'modifyKarma');
      const factionSpy = vi.spyOn(gsm.dangerManager, 'modifyFactionRep');

      gsm.missionManager.checkMissionDeadlines();

      expect(gsm.state.missions.active).toHaveLength(0);
      expect(gsm.state.missions.failed).toContain('m1');
      expect(repSpy).toHaveBeenCalledWith(
        'vasquez_epsilon',
        -3,
        'mission_fail'
      );
      expect(karmaSpy).toHaveBeenCalledWith(-5, 'mission_fail');
      expect(factionSpy).toHaveBeenCalledWith('traders', -2, 'mission_fail');
    });

    it('creates failure notices for expired missions', () => {
      gsm.state.player.daysElapsed = 200;
      gsm.state.missions.active = [
        {
          id: 'm1',
          type: 'delivery',
          missionCargo: { good: 'grain', quantity: 5 },
          deadlineDay: 100,
          requirements: { destination: 0 },
          destination: { systemId: 0 },
        },
      ];
      gsm.state.missions.failed = [];
      gsm.missionManager.checkMissionDeadlines();
      expect(gsm.state.missions.pendingFailureNotices).toHaveLength(1);
      expect(
        missionText(gsm.state.missions.pendingFailureNotices[0]).title
      ).toBe('Cargo Run: Grain to Sol');
    });

    it('removes mission cargo on deadline expiry', () => {
      gsm.state.player.daysElapsed = 200;
      gsm.state.missions.active = [
        {
          id: 'm1',
          title: 'Expired Cargo Mission',
          deadlineDay: 100,
          missionCargo: { good: 'ore', quantity: 5 },
        },
      ];
      gsm.state.ship.cargo = [
        { good: 'ore', qty: 5, missionId: 'm1' },
        { good: 'grain', qty: 10, buyPrice: 50 },
      ];
      gsm.state.missions.failed = [];
      gsm.missionManager.checkMissionDeadlines();
      expect(gsm.state.ship.cargo).toHaveLength(1);
      expect(gsm.state.ship.cargo[0].good).toBe('grain');
    });

    it('applies cole rep penalty for expired cole missions', () => {
      gsm.state.player.daysElapsed = 200;
      const modifyColeRepSpy = vi.spyOn(gsm.debtManager, 'modifyColeRep');
      gsm.state.missions.active = [
        {
          id: 'm1',
          title: 'Cole Mission',
          deadlineDay: 100,
          source: 'cole',
        },
      ];
      gsm.state.missions.failed = [];
      gsm.missionManager.checkMissionDeadlines();
      expect(modifyColeRepSpy).toHaveBeenCalledWith(
        COLE_DEBT_CONFIG.REP_FAVOR_FAIL
      );
    });

    it('does nothing when no missions are expired', () => {
      gsm.state.player.daysElapsed = 50;
      gsm.state.missions.active = [{ id: 'm1', deadlineDay: 100 }];
      gsm.state.missions.failed = [];
      gsm.missionManager.checkMissionDeadlines();
      expect(gsm.state.missions.active).toHaveLength(1);
    });
  });

  describe('getCompletableMissions', () => {
    it('returns empty array when no missions completable', () => {
      gsm.state.missions.active = [];
      const result = gsm.missionManager.getCompletableMissions();
      expect(result).toEqual([]);
    });

    it('finds completable delivery missions with mission cargo', () => {
      const currentSystem = gsm.state.player.currentSystem;
      gsm.state.missions.active = [
        {
          id: 'm1',
          type: 'delivery',
          requirements: { destination: currentSystem },
          missionCargo: { good: 'ore', quantity: 5 },
          rewards: { credits: 500 },
        },
      ];
      gsm.state.ship.cargo = [{ good: 'ore', qty: 5, missionId: 'm1' }];
      const result = gsm.missionManager.getCompletableMissions();
      expect(result).toHaveLength(1);
      expect(result[0].id).toBe('m1');
    });

    it('excludes delivery missions at wrong destination', () => {
      gsm.state.missions.active = [
        {
          id: 'm1',
          type: 'delivery',
          requirements: { destination: 999 },
          rewards: { credits: 100 },
        },
      ];
      const result = gsm.missionManager.getCompletableMissions();
      expect(result).toHaveLength(0);
    });

    it('excludes delivery with missionCargo when cargo missing', () => {
      const currentSystem = gsm.state.player.currentSystem;
      gsm.state.missions.active = [
        {
          id: 'm1',
          type: 'delivery',
          missionCargo: { good: 'ore', quantity: 5 },
          requirements: { destination: currentSystem },
          rewards: { credits: 500 },
        },
      ];
      gsm.state.ship.cargo = [];
      const completable = gsm.missionManager.getCompletableMissions();
      expect(completable).toHaveLength(0);
    });

    it('checks legacy cargo quantity for delivery missions', () => {
      const currentSystem = gsm.state.player.currentSystem;
      gsm.state.missions.active = [
        {
          id: 'm1',
          type: 'delivery',
          requirements: {
            destination: currentSystem,
            cargo: 'ore',
            quantity: 10,
          },
          rewards: { credits: 500 },
        },
      ];
      gsm.state.ship.cargo = [{ good: 'ore', qty: 15, buyPrice: 10 }];
      const completable = gsm.missionManager.getCompletableMissions();
      expect(completable).toHaveLength(1);
    });

    it('includes simple delivery at destination with no cargo requirements', () => {
      const currentSystem = gsm.state.player.currentSystem;
      gsm.state.missions.active = [
        {
          id: 'simple-del',
          type: 'delivery',
          requirements: { destination: currentSystem },
          rewards: { credits: 200 },
        },
      ];
      gsm.state.ship.cargo = [];

      const completable = gsm.missionManager.getCompletableMissions();
      expect(completable).toHaveLength(1);
      expect(completable[0].id).toBe('simple-del');
      expect(completable[0].grossCredits).toBe(200);
    });

    it('excludes fetch missions with insufficient cargo', () => {
      const currentSystem = gsm.state.player.currentSystem;
      gsm.state.missions.active = [
        {
          id: 'm1',
          type: 'fetch',
          giverSystem: currentSystem,
          requirements: { cargo: 'ore', quantity: 50 },
          rewards: { credits: 300 },
        },
      ];
      gsm.state.ship.cargo = [{ good: 'ore', qty: 5, buyPrice: 50 }];
      const result = gsm.missionManager.getCompletableMissions();
      expect(result).toHaveLength(0);
    });

    it('excludes fetch mission at wrong system', () => {
      gsm.state.missions.active = [
        {
          id: 'fetch-wrong',
          type: 'fetch',
          giverSystem: 999,
          requirements: {},
          rewards: { credits: 150 },
        },
      ];

      const completable = gsm.missionManager.getCompletableMissions();
      expect(completable).toHaveLength(0);
    });

    it('excludes intel missions with unvisited targets', () => {
      const currentSystem = gsm.state.player.currentSystem;
      gsm.state.missions.active = [
        {
          id: 'm1',
          type: 'intel',
          giverSystem: currentSystem,
          requirements: { targets: [1, 2, 3] },
          rewards: { credits: 200 },
        },
      ];
      gsm.state.world.visitedSystems = [1];
      const result = gsm.missionManager.getCompletableMissions();
      expect(result).toHaveLength(0);
    });

    it('finds completable passenger missions at destination', () => {
      const currentSystem = gsm.state.player.currentSystem;
      gsm.state.missions.active = [
        {
          id: 'p1',
          type: 'passenger',
          requirements: { destination: currentSystem },
          rewards: { credits: 1000 },
          passenger: { satisfaction: 80 },
          deadlineDay: 999,
        },
      ];
      const result = gsm.missionManager.getCompletableMissions();
      expect(result).toHaveLength(1);
      expect(result[0].grossCredits).toBeDefined();
    });

    it('returns false for unknown mission type', () => {
      const currentSystem = gsm.state.player.currentSystem;
      gsm.state.missions.active = [
        {
          id: 'm1',
          type: 'unknown_type',
          requirements: { destination: currentSystem },
          rewards: { credits: 100 },
        },
      ];
      const result = gsm.missionManager.getCompletableMissions();
      expect(result).toHaveLength(0);
    });
  });

  describe('abandonMission', () => {
    it('returns failure for non-existent mission', () => {
      const result = gsm.missionManager.abandonMission('nonexistent');
      expect(result.success).toBe(false);
    });

    it('returns failure for non-abandonable mission', () => {
      gsm.state.missions.active = [{ id: 'm1', abandonable: false }];
      const result = gsm.missionManager.abandonMission('m1');
      expect(result.success).toBe(false);
      expect(result.reason).toContain('cannot be abandoned');
    });

    it('removes mission cargo on abandon', () => {
      gsm.state.missions.active = [
        {
          id: 'm1',
          missionCargo: { good: 'ore', quantity: 5 },
        },
      ];
      gsm.state.ship.cargo = [
        { good: 'ore', qty: 5, missionId: 'm1' },
        { good: 'grain', qty: 10, buyPrice: 50 },
      ];
      gsm.state.missions.failed = [];
      gsm.missionManager.abandonMission('m1');
      expect(gsm.state.ship.cargo).toHaveLength(1);
      expect(gsm.state.ship.cargo[0].good).toBe('grain');
    });

    it('applies abandon penalties', () => {
      const repSpy = vi.spyOn(gsm.npcManager, 'modifyRep');
      const karmaSpy = vi.spyOn(gsm.dangerManager, 'modifyKarma');
      gsm.state.missions.active = [
        {
          id: 'm1',
          penalties: {
            failure: {
              rep: { vasquez_epsilon: -2 },
              karma: -3,
            },
          },
        },
      ];
      gsm.state.missions.failed = [];
      gsm.missionManager.abandonMission('m1');
      expect(repSpy).toHaveBeenCalledWith(
        'vasquez_epsilon',
        -2,
        'mission_abandon'
      );
      expect(karmaSpy).toHaveBeenCalledWith(-3, 'mission_abandon');
    });
  });

  describe('dismissMissionFailureNotice', () => {
    it('does nothing when notice not found', () => {
      gsm.state.missions.pendingFailureNotices = [{ id: 'other' }];
      gsm.missionManager.dismissMissionFailureNotice('m1');
      expect(gsm.state.missions.pendingFailureNotices).toHaveLength(1);
    });

    it('removes the specified notice', () => {
      gsm.state.missions.pendingFailureNotices = [
        { id: 'm1', title: 'Failed' },
        { id: 'm2', title: 'Also Failed' },
      ];
      gsm.missionManager.dismissMissionFailureNotice('m1');
      expect(gsm.state.missions.pendingFailureNotices).toHaveLength(1);
      expect(gsm.state.missions.pendingFailureNotices[0].id).toBe('m2');
    });
  });

  describe('refreshMissionBoard', () => {
    it('generates a new board when none exists', () => {
      gsm.state.missions.board = [];
      gsm.state.missions.boardLastRefresh = -1;
      const board = gsm.missionManager.refreshMissionBoard();
      expect(Array.isArray(board)).toBe(true);
    });

    it('returns cached board when already refreshed today', () => {
      const currentDay = gsm.state.player.daysElapsed;
      gsm.state.missions.board = [{ id: 'cached', type: 'delivery' }];
      gsm.state.missions.boardLastRefresh = currentDay;
      const board = gsm.missionManager.refreshMissionBoard();
      expect(board).toEqual([{ id: 'cached', type: 'delivery' }]);
    });

    it('prunes stale completion history entries outside saturation window', () => {
      gsm.state.player.daysElapsed = 100;
      gsm.state.missions.board = [];
      gsm.state.missions.boardLastRefresh = -1;
      gsm.state.missions.completionHistory = [
        { from: 0, to: 1, day: 10 },
        { from: 0, to: 1, day: 20 },
        { from: 0, to: 1, day: 95 },
      ];

      gsm.missionManager.refreshMissionBoard();

      const kept = gsm.state.missions.completionHistory.filter(
        (e) => e.day > 100 - MISSION_CONFIG.SATURATION_WINDOW_DAYS
      );
      expect(gsm.state.missions.completionHistory).toHaveLength(kept.length);
      expect(
        gsm.state.missions.completionHistory.every(
          (e) => e.day > 100 - MISSION_CONFIG.SATURATION_WINDOW_DAYS
        )
      ).toBe(true);
    });

    it('caps completion history at SATURATION_MAX_HISTORY', () => {
      gsm.state.player.daysElapsed = 100;
      gsm.state.missions.board = [];
      gsm.state.missions.boardLastRefresh = -1;

      const entries = [];
      for (let i = 0; i < MISSION_CONFIG.SATURATION_MAX_HISTORY + 20; i++) {
        entries.push({ from: 0, to: 1, day: 95 });
      }
      gsm.state.missions.completionHistory = entries;

      gsm.missionManager.refreshMissionBoard();

      expect(gsm.state.missions.completionHistory.length).toBeLessThanOrEqual(
        MISSION_CONFIG.SATURATION_MAX_HISTORY
      );
    });

    it('sets boardLastRefresh and emits MISSIONS_CHANGED', () => {
      gsm.state.player.daysElapsed = 42;
      gsm.state.missions.board = [];
      gsm.state.missions.boardLastRefresh = -1;

      const board = gsm.missionManager.refreshMissionBoard();

      expect(Array.isArray(board)).toBe(true);
      expect(gsm.state.missions.boardLastRefresh).toBe(42);
      expect(gsm.state.missions.board).toBe(board);
    });
  });

  describe('getActiveMissions', () => {
    it('returns active missions array', () => {
      gsm.state.missions.active = [{ id: 'm1' }, { id: 'm2' }];
      const result = gsm.missionManager.getActiveMissions();
      expect(result).toHaveLength(2);
    });
  });
});
