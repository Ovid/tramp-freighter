/**
 * @fileoverview The achievements and what each one asks for. Their words are
 * in the message catalogs, and AchievementsManager awards them.
 */

import { ACHIEVEMENTS_CONFIG } from '@game/constants/narrative.js';

const T = ACHIEVEMENTS_CONFIG.THRESHOLDS;

export const ACHIEVEMENT_CATEGORIES = [
  'exploration',
  'trading',
  'social',
  'survival',
  'danger',
  'moral',
];

// Names and descriptions are catalog messages keyed by id:
// achievement.<id>.name and achievement.<id>.description (given the target)
export const ACHIEVEMENTS = [
  // Exploration: systems visited
  {
    id: 'exploration_1',
    category: 'exploration',
    tier: 1,
    target: T.EXPLORATION_TIER_1,
    statPath: 'world.visitedSystems.length',
  },
  {
    id: 'exploration_2',
    category: 'exploration',
    tier: 2,
    target: T.EXPLORATION_TIER_2,
    statPath: 'world.visitedSystems.length',
  },
  {
    id: 'exploration_3',
    category: 'exploration',
    tier: 3,
    target: T.EXPLORATION_TIER_3,
    statPath: 'world.visitedSystems.length',
  },
  {
    id: 'exploration_4',
    category: 'exploration',
    tier: 4,
    target: T.EXPLORATION_TIER_4,
    statPath: 'world.visitedSystems.length',
  },

  // Trading: credits earned
  {
    id: 'trading_1',
    category: 'trading',
    tier: 1,
    target: T.TRADING_TIER_1,
    statPath: 'stats.creditsEarned',
  },
  {
    id: 'trading_2',
    category: 'trading',
    tier: 2,
    target: T.TRADING_TIER_2,
    statPath: 'stats.creditsEarned',
  },
  {
    id: 'trading_3',
    category: 'trading',
    tier: 3,
    target: T.TRADING_TIER_3,
    statPath: 'stats.creditsEarned',
  },
  {
    id: 'trading_4',
    category: 'trading',
    tier: 4,
    target: T.TRADING_TIER_4,
    statPath: 'stats.creditsEarned',
  },

  // Social: trusted NPCs (rep >= TRUSTED_MIN)
  {
    id: 'social_1',
    category: 'social',
    tier: 1,
    target: T.SOCIAL_TIER_1,
    statPath: 'computed.trustedNPCCount',
  },
  {
    id: 'social_2',
    category: 'social',
    tier: 2,
    target: T.SOCIAL_TIER_2,
    statPath: 'computed.trustedNPCCount',
  },
  {
    id: 'social_3',
    category: 'social',
    tier: 3,
    target: T.SOCIAL_TIER_3,
    statPath: 'computed.trustedNPCCount',
  },
  {
    id: 'social_4',
    category: 'social',
    tier: 4,
    target: T.SOCIAL_TIER_4,
    statPath: 'computed.trustedNPCCount',
  },

  // Survival: jumps completed
  {
    id: 'survival_1',
    category: 'survival',
    tier: 1,
    target: T.SURVIVAL_TIER_1,
    statPath: 'stats.jumpsCompleted',
  },
  {
    id: 'survival_2',
    category: 'survival',
    tier: 2,
    target: T.SURVIVAL_TIER_2,
    statPath: 'stats.jumpsCompleted',
  },
  {
    id: 'survival_3',
    category: 'survival',
    tier: 3,
    target: T.SURVIVAL_TIER_3,
    statPath: 'stats.jumpsCompleted',
  },
  {
    id: 'survival_4',
    category: 'survival',
    tier: 4,
    target: T.SURVIVAL_TIER_4,
    statPath: 'stats.jumpsCompleted',
  },

  // Danger: total danger encounters resolved
  {
    id: 'danger_1',
    category: 'danger',
    tier: 1,
    target: T.DANGER_TIER_1,
    statPath: 'computed.totalDangerEncounters',
  },
  {
    id: 'danger_2',
    category: 'danger',
    tier: 2,
    target: T.DANGER_TIER_2,
    statPath: 'computed.totalDangerEncounters',
  },
  {
    id: 'danger_3',
    category: 'danger',
    tier: 3,
    target: T.DANGER_TIER_3,
    statPath: 'computed.totalDangerEncounters',
  },
  {
    id: 'danger_4',
    category: 'danger',
    tier: 4,
    target: T.DANGER_TIER_4,
    statPath: 'computed.totalDangerEncounters',
  },

  // Moral: karma absolute value (works for both saint and villain paths)
  {
    id: 'moral_1',
    category: 'moral',
    tier: 1,
    target: T.MORAL_TIER_1,
    statPath: 'computed.karmaAbsolute',
  },
  {
    id: 'moral_2',
    category: 'moral',
    tier: 2,
    target: T.MORAL_TIER_2,
    statPath: 'computed.karmaAbsolute',
  },
  {
    id: 'moral_3',
    category: 'moral',
    tier: 3,
    target: T.MORAL_TIER_3,
    statPath: 'computed.karmaAbsolute',
  },
  {
    id: 'moral_4',
    category: 'moral',
    tier: 4,
    target: T.MORAL_TIER_4,
    statPath: 'computed.karmaAbsolute',
  },
];
