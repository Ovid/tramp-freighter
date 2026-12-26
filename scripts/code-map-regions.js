/**
 * @fileoverview Which region of the code viewer each source file belongs to.
 * Regions follow what the code is for, not which folder it is in. Their names
 * and descriptions are in the matrix.js catalogs.
 */

/**
 * The most specific prefix wins, so the order of the rows doesn't matter. Each
 * top-level folder has a row of its own, which catches new files.
 */
export const REGION_PREFIXES = [
  ['src/', 'screens'],
  ['src/components/', 'screens'],
  ['src/context/', 'screens'],
  ['src/features/', 'screens'],
  ['src/game/', 'rules'],
  ['src/hooks/', 'screens'],
  ['src/i18n/', 'language'],
  ['src/sound/', 'language'],

  ['src/features/danger/', 'encounters'],
  ['src/game/constants/danger.js', 'encounters'],
  ['src/game/data/danger-events.js', 'encounters'],
  ['src/game/state/managers/combat.js', 'encounters'],
  ['src/game/state/managers/danger.js', 'encounters'],
  ['src/game/state/managers/distress.js', 'encounters'],
  ['src/game/state/managers/encounter-trigger.js', 'encounters'],
  ['src/game/state/managers/inspection.js', 'encounters'],
  ['src/game/state/managers/mechanical-failure.js', 'encounters'],
  ['src/game/state/managers/negotiation.js', 'encounters'],
  ['src/game/state/managers/outcome.js', 'encounters'],
  ['src/game/utils/encounter-costs.js', 'encounters'],
  ['src/game/utils/encounter-odds.js', 'encounters'],
  ['src/game/utils/inspection-rules.js', 'encounters'],
  ['src/game/utils/pirate-rules.js', 'encounters'],
  ['src/hooks/encounter-outcome-display.js', 'encounters'],
  ['src/hooks/useDangerZone.js', 'encounters'],
  ['src/hooks/useEncounterOrchestration.js', 'encounters'],

  ['src/features/dialogue/', 'people'],
  ['src/features/endgame/', 'people'],
  ['src/features/missions/', 'people'],
  ['src/features/narrative/', 'people'],
  ['src/game/constants/missions.js', 'people'],
  ['src/game/constants/narrative.js', 'people'],
  ['src/game/constants/npcs.js', 'people'],
  ['src/game/data/cole-missions.js', 'people'],
  ['src/game/data/dialogue', 'people'],
  ['src/game/data/epilogue-data.js', 'people'],
  ['src/game/data/narrative-', 'people'],
  ['src/game/data/news-snippets.js', 'people'],
  ['src/game/data/npc-data.js', 'people'],
  ['src/game/data/quest-definitions.js', 'people'],
  ['src/game/event-conditions.js', 'people'],
  ['src/game/game-dialogue.js', 'people'],
  ['src/game/game-npcs.js', 'people'],
  ['src/game/mission-', 'people'],
  ['src/game/state/managers/dialogue.js', 'people'],
  ['src/game/state/managers/event-engine.js', 'people'],
  ['src/game/state/managers/mission.js', 'people'],
  ['src/game/state/managers/npc.js', 'people'],
  ['src/game/state/managers/npc-favors.js', 'people'],
  ['src/game/state/managers/quest-manager.js', 'people'],
  ['src/game/state/managers/tanaka.js', 'people'],
  ['src/game/utils/mission-deadlines.js', 'people'],
  ['src/game/utils/npc-', 'people'],
  ['src/game/utils/standing.js', 'people'],
  ['src/hooks/useDialogue.js', 'people'],

  ['src/context/StarmapContext.jsx', 'travel'],
  ['src/features/navigation/', 'travel'],
  ['src/game/constants/navigation.js', 'travel'],
  ['src/game/data/region-data.js', 'travel'],
  ['src/game/data/star-data.js', 'travel'],
  ['src/game/data/wormhole-data.js', 'travel'],
  ['src/game/engine/', 'travel'],
  ['src/game/game-navigation.js', 'travel'],
  ['src/game/render-config.js', 'travel'],
  ['src/game/state/managers/navigation.js', 'travel'],
  ['src/game/utils/navigation-formulas.js', 'travel'],
  ['src/game/utils/regions.js', 'travel'],
  ['src/game/utils/star-', 'travel'],
  ['src/game/utils/wormhole-graph.js', 'travel'],
  ['src/hooks/useJumpValidation.js', 'travel'],
  ['src/hooks/useStarData.js', 'travel'],

  ['src/features/cargo', 'trade'],
  ['src/features/finance/', 'trade'],
  ['src/features/info-broker/', 'trade'],
  ['src/features/refuel/', 'trade'],
  ['src/features/repair/', 'trade'],
  ['src/features/ship-status/', 'trade'],
  ['src/features/trade/', 'trade'],
  ['src/features/upgrades/', 'trade'],
  ['src/game/constants/economy.js', 'trade'],
  ['src/game/constants/ship.js', 'trade'],
  ['src/game/data/economic-events.js', 'trade'],
  ['src/game/game-events.js', 'trade'],
  ['src/game/game-information-broker.js', 'trade'],
  ['src/game/game-trading.js', 'trade'],
  ['src/game/state/cargo-stack-check.js', 'trade'],
  ['src/game/state/managers/debt.js', 'trade'],
  ['src/game/state/managers/events.js', 'trade'],
  ['src/game/state/managers/info-broker.js', 'trade'],
  ['src/game/state/managers/refuel.js', 'trade'],
  ['src/game/state/managers/repair.js', 'trade'],
  ['src/game/state/managers/ship.js', 'trade'],
  ['src/game/state/managers/trading.js', 'trade'],
  ['src/game/utils/black-market.js', 'trade'],
  ['src/game/utils/cargo-space.js', 'trade'],
  ['src/game/utils/credits.js', 'trade'],
  ['src/game/utils/refuel-limits.js', 'trade'],
  ['src/game/utils/restricted-goods.js', 'trade'],
  ['src/game/utils/ship-', 'trade'],

  ['src/components/LanguageSelect.jsx', 'language'],
  ['src/components/message-text.js', 'language'],
  ['src/features/sound/', 'language'],
  ['src/game/utils/display-names.js', 'language'],
  ['src/hooks/useGameSound.js', 'language'],
  ['src/hooks/useLocale.js', 'language'],

  ['src/game/save-format.js', 'state'],
  ['src/game/state/', 'state'],
  ['src/persistence-lifecycle.js', 'state'],
];

/** The order the viewer lists them in. */
export const REGION_IDS = [
  'encounters',
  'people',
  'travel',
  'trade',
  'language',
  'state',
  'rules',
  'screens',
];

/**
 * @param {string} path - A path under src/, from the project root
 * @returns {string} A region id
 */
export function regionOf(path) {
  const [, region] = REGION_PREFIXES.filter(([prefix]) =>
    path.startsWith(prefix)
  ).reduce((best, row) => (row[0].length > best[0].length ? row : best));
  return region;
}
