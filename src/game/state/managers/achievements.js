/** @fileoverview Unlocks achievements and reports progress toward them. */

import { REPUTATION_BOUNDS } from '@game/constants/npcs.js';
import { ACHIEVEMENTS } from '@game/data/achievements-data.js';
import { EVENT_NAMES } from '@game/event-names.js';

import { BaseManager } from './base-manager.js';

/**
 * @typedef {Object} AchievementsCapabilities
 *
 * @property {() => Record<string, import('@game/state/game-state').AchievementRecord>} getOwnState
 *   Returns: state.achievements
 *
 * @property {() => Record<string, import('@game/state/game-state').NPCState>} getNpcs
 *   Returns: state.npcs (read-only, for counting trusted NPCs)
 * @property {() => import('@game/state/game-state').DangerFlags|undefined} getDangerFlags
 *   Returns: state.world.dangerFlags
 * @property {function(): number|undefined} getKarma
 *   Returns: state.player.karma
 * @property {function(): number} getDaysElapsed
 * @property {() => import('@game/state/game-state').Stats|undefined} getStats
 *   Returns: state.stats
 * @property {() => number[]|undefined} getVisitedSystems
 *   Returns: state.world.visitedSystems
 *
 * @property {function(): void} markDirty
 * @property {import('@game/state/managers/event-system.js').EmitFn} emit
 */

/**
 * Events that change what getProgress reads: unlocks, jumps (jump count and
 * visited systems), NPC trust and karma. Credits earned and danger flags have
 * no event; the achievements modal cannot stay open across a trade or an
 * encounter, so it reads them afresh when it next mounts.
 */
export const ACHIEVEMENT_PROGRESS_EVENTS = Object.freeze([
  EVENT_NAMES.ACHIEVEMENTS_CHANGED,
  EVENT_NAMES.JUMP_COMPLETED,
  EVENT_NAMES.NPCS_CHANGED,
  EVENT_NAMES.KARMA_CHANGED,
]);

/** @extends {BaseManager<AchievementsCapabilities>} */
export class AchievementsManager extends BaseManager {
  /** @param {string} statPath - From an achievement definition */
  resolveStatPath(statPath) {
    if (statPath.startsWith('computed.')) {
      return this._resolveComputed(statPath);
    }

    const statsPrefix = 'stats.';
    if (statPath.startsWith(statsPrefix)) {
      // The key comes from achievement data, so it may name no stat
      const stats = /** @type {Record<string, unknown>|undefined} */ (
        this.capabilities.getStats()
      );
      const key = statPath.slice(statsPrefix.length);
      return typeof stats?.[key] === 'number' ? stats[key] : 0;
    }

    if (statPath === 'world.visitedSystems.length') {
      const visited = this.capabilities.getVisitedSystems();
      return Array.isArray(visited) ? visited.length : 0;
    }

    return 0;
  }

  /** @param {string} statPath */
  _resolveComputed(statPath) {
    switch (statPath) {
      case 'computed.trustedNPCCount':
        return Object.values(this.capabilities.getNpcs() || {}).filter(
          (npc) => npc.rep >= REPUTATION_BOUNDS.TRUSTED_MIN
        ).length;

      case 'computed.totalDangerEncounters': {
        const flags = this.capabilities.getDangerFlags() || {};
        return Object.values(flags).reduce((sum, val) => sum + val, 0);
      }

      case 'computed.karmaAbsolute':
        return Math.abs(this.capabilities.getKarma() ?? 0);

      default:
        this.error(`Unknown computed stat path: ${statPath}`);
        return 0;
    }
  }

  checkAchievements() {
    const achievements = this.capabilities.getOwnState();
    if (!achievements) {
      return;
    }

    let anyUnlocked = false;

    for (const achievement of ACHIEVEMENTS) {
      if (achievements[achievement.id]) continue;

      const current = this.resolveStatPath(achievement.statPath);
      if (current >= achievement.target) {
        achievements[achievement.id] = {
          unlocked: true,
          unlockedOnDay: this.capabilities.getDaysElapsed(),
        };
        anyUnlocked = true;

        this.capabilities.emit(EVENT_NAMES.ACHIEVEMENT_UNLOCKED, {
          id: achievement.id,
          category: achievement.category,
          tier: achievement.tier,
        });
      }
    }

    // Only emit on unlock — progress bars are computed live via getProgress()
    // each time the modal opens, so stale mid-session values aren't visible.
    if (anyUnlocked) {
      this.capabilities.emit(EVENT_NAMES.ACHIEVEMENTS_CHANGED, {
        ...achievements,
      });
      this.capabilities.markDirty();
    }
  }

  getProgress() {
    const achievements = this.capabilities.getOwnState();
    return ACHIEVEMENTS.map((achievement) => ({
      ...achievement,
      current: this.resolveStatPath(achievement.statPath),
      unlocked: Boolean(achievements?.[achievement.id]),
      unlockedOnDay: achievements?.[achievement.id]?.unlockedOnDay ?? null,
    }));
  }
}
