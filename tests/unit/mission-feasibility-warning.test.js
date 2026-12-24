import { describe, it, expect } from 'vitest';
import { MISSION_CONFIG } from '../../src/game/constants/missions.js';
import { getFeasibilityWarning } from '../../src/features/missions/missionRouteUtils.js';

describe('Mission Feasibility Warning', () => {
  describe('MISSION_CONFIG.FEASIBILITY_WARNING_THRESHOLD', () => {
    it('exists and equals 0.7', () => {
      expect(MISSION_CONFIG.FEASIBILITY_WARNING_THRESHOLD).toBe(0.7);
    });
  });

  describe('getFeasibilityWarning', () => {
    it('returns null when travel time is well within deadline', () => {
      const result = getFeasibilityWarning(5, 20);
      expect(result).toBeNull();
    });

    it('returns null when travel time is exactly at the threshold boundary', () => {
      const result = getFeasibilityWarning(7, 10);
      expect(result).toBeNull();
    });

    it('returns tight warning when travel time exceeds 70% of deadline', () => {
      const result = getFeasibilityWarning(8, 10);
      expect(result).toEqual({ level: 'tight', text: 'Tight deadline' });
    });

    it('returns impossible warning when travel time equals deadline', () => {
      const result = getFeasibilityWarning(10, 10);
      expect(result).toEqual({
        level: 'impossible',
        text: 'Deadline likely impossible',
      });
    });

    it('returns impossible warning when travel time exceeds deadline', () => {
      const result = getFeasibilityWarning(15, 10);
      expect(result).toEqual({
        level: 'impossible',
        text: 'Deadline likely impossible',
      });
    });

    it('returns null when totalDays is null', () => {
      const result = getFeasibilityWarning(null, 10);
      expect(result).toBeNull();
    });

    it('returns null when deadline is null', () => {
      const result = getFeasibilityWarning(5, null);
      expect(result).toBeNull();
    });

    it('returns null when totalDays is zero', () => {
      const result = getFeasibilityWarning(0, 10);
      expect(result).toBeNull();
    });

    it('returns null when deadline is zero', () => {
      // Dividing by it would call the job impossible
      const result = getFeasibilityWarning(5, 0);
      expect(result).toBeNull();
    });

    it('respects a custom threshold parameter', () => {
      // This ratio is under the default threshold and over the custom one
      const result = getFeasibilityWarning(6, 10, 0.5);
      expect(result).toEqual({ level: 'tight', text: 'Tight deadline' });
    });

    it('returns null when both inputs are undefined', () => {
      const result = getFeasibilityWarning(undefined, undefined);
      expect(result).toBeNull();
    });
  });
});
