import { describe, it, expect } from 'vitest';
import {
  generatePassengerMission,
  generateMissionBoard,
} from '../../src/game/mission-generator.js';
import { PASSENGER_CONFIG } from '../../src/game/constants/missions.js';
import { SeededRandom } from '@game/utils/seeded-random.js';
import {
  missionText,
  passengerLine,
  passengerName,
} from '@game/mission-text.js';
import { starName } from '@game/utils/display-names.js';
import { TEST_STAR_DATA, TEST_WORMHOLE_DATA } from '../test-data.js';

describe('Passenger Mission Generation', () => {
  describe('generatePassengerMission', () => {
    it('should generate a valid passenger mission', () => {
      const mission = generatePassengerMission(
        0,
        TEST_STAR_DATA,
        TEST_WORMHOLE_DATA
      );

      expect(mission.id).toMatch(/^passenger_/);
      expect(mission.type).toBe('passenger');
      expect(missionText(mission).title).toContain('Passenger:');
      expect(mission.requirements.destination).toEqual(expect.any(Number));
      expect(mission.requirements.deadline).toBeGreaterThan(0);
      expect(mission.rewards.credits).toBeGreaterThan(0);
    });

    it('should include passenger data on the mission', () => {
      const mission = generatePassengerMission(
        0,
        TEST_STAR_DATA,
        TEST_WORMHOLE_DATA
      );

      expect(mission.passenger).toEqual(
        expect.objectContaining({
          type: expect.any(String),
          satisfaction: PASSENGER_CONFIG.INITIAL_SATISFACTION,
        })
      );
      expect(PASSENGER_CONFIG.FIRST_NAMES).toContain(
        mission.passenger.firstName
      );
      expect(PASSENGER_CONFIG.LAST_NAMES).toContain(mission.passenger.lastName);
      expect(mission.passenger).not.toHaveProperty('name');
      expect(Object.keys(PASSENGER_CONFIG.TYPES)).toContain(
        mission.passenger.type
      );
      expect(mission.passenger).toHaveProperty('satisfactionWeights');
      expect(passengerLine(mission).length).toBeGreaterThan(0);
    });

    // Each type has one portrait, and some translations call the passenger she
    // or he to match it
    it('gives each passenger a first name that suits the portrait', () => {
      /** @type {Record<string, Set<string>>} */
      const names = {};
      for (let i = 0; i < 2000; i++) {
        const r = new SeededRandom(`portrait-${i}`);
        const { passenger } = generatePassengerMission(
          0,
          TEST_STAR_DATA,
          TEST_WORMHOLE_DATA,
          () => r.next()
        );
        (names[passenger.type] ??= new Set()).add(passenger.firstName);
      }

      const either = ['jun', 'quinn'];
      const women = [
        ...['ava', 'clara', 'elena', 'grace', 'iris'],
        ...['kira', 'maya', 'petra', 'rosa', 'tara'],
      ];
      const men = [
        ...['ben', 'dmitri', 'felix', 'hassan'],
        ...['leo', 'niko', 'soren', 'uri'],
      ];
      expect(names).toEqual({
        refugee: new Set([...women, ...either]),
        wealthy: new Set([...women, ...either]),
        business: new Set([...men, ...either]),
        scientist: new Set([...men, ...either]),
        family: new Set(PASSENGER_CONFIG.FIRST_NAMES),
      });
    });

    // Recorded when saves still held names as text. A change here gives every
    // existing seed other passengers.
    it('gives a seed the passenger it always gave', () => {
      const passengers = Array.from({ length: 6 }, (_, i) => {
        const r = new SeededRandom(`passenger-${i}`);
        const mission = generatePassengerMission(
          0,
          TEST_STAR_DATA,
          TEST_WORMHOLE_DATA,
          () => r.next()
        );
        return [passengerName(mission), mission.id];
      });
      expect(passengers).toEqual([
        ['Grace Reyes', 'passenger_0_8967'],
        ['Jun Nguyen', 'passenger_0_8334'],
        ['Petra Kim', 'passenger_0_7701'],
        ['Soren Singh', 'passenger_0_7069'],
        ['Ben Holm', 'passenger_0_6436'],
        ['Felix Volkov', 'passenger_0_5803'],
      ]);
    });

    it('should set cargoSpace requirement matching passenger type', () => {
      const mission = generatePassengerMission(
        0,
        TEST_STAR_DATA,
        TEST_WORMHOLE_DATA
      );

      const expectedSpace =
        PASSENGER_CONFIG.TYPES[mission.passenger.type].cargoSpace;
      expect(mission.requirements.cargoSpace).toBe(expectedSpace);
    });

    it('should include destination in title for scannable mission board', () => {
      const mission = generatePassengerMission(
        0,
        TEST_STAR_DATA,
        TEST_WORMHOLE_DATA
      );

      const destName = starName(mission.requirements.destination);
      expect(missionText(mission).title).toContain(`to ${destName}`);
    });

    it('should generate destination that is a reachable system', () => {
      const mission = generatePassengerMission(
        0,
        TEST_STAR_DATA,
        TEST_WORMHOLE_DATA
      );
      expect([1, 4, 5, 7, 13]).toContain(mission.requirements.destination);
    });

    it('should generate integer credit rewards', () => {
      for (let i = 0; i < 20; i++) {
        const mission = generatePassengerMission(
          0,
          TEST_STAR_DATA,
          TEST_WORMHOLE_DATA
        );
        expect(Number.isInteger(mission.rewards.credits)).toBe(true);
      }
    });

    it('should use seeded RNG when provided', () => {
      let callCount = 0;
      const seededRng = () => {
        callCount++;
        return 0.5;
      };

      const m1 = generatePassengerMission(
        0,
        TEST_STAR_DATA,
        TEST_WORMHOLE_DATA,
        seededRng
      );
      const firstCallCount = callCount;
      callCount = 0;
      const m2 = generatePassengerMission(
        0,
        TEST_STAR_DATA,
        TEST_WORMHOLE_DATA,
        seededRng
      );

      expect(m1.passenger.type).toBe(m2.passenger.type);
      expect(m1.requirements.destination).toBe(m2.requirements.destination);
      expect(firstCallCount).toBe(callCount);
    });
  });

  describe('generateMissionBoard with passengers', () => {
    it('should include passenger missions on the board', () => {
      const boards = [];
      const r = new SeededRandom('passenger-boards');
      for (let i = 0; i < 50; i++) {
        boards.push(
          generateMissionBoard(
            0,
            TEST_STAR_DATA,
            TEST_WORMHOLE_DATA,
            'safe',
            () => r.next()
          )
        );
      }
      const hasPassenger = boards.some((board) =>
        board.some((m) => m.type === 'passenger')
      );
      expect(hasPassenger).toBe(true);
    });
  });
});
