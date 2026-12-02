import { INTELLIGENCE_CONFIG } from '@game/constants';

/**
 * Get intelligence priority for sorting
 *
 * Prioritizes systems where intelligence is most valuable:
 * never visited → stale → recent → current
 *
 * @param {import('@game/state/game-state').IntelligenceListing} option
 * @returns {number} Priority value (lower = higher priority)
 */
export function getIntelligencePriority(option) {
  const { PRIORITY } = INTELLIGENCE_CONFIG;
  if (option.lastVisit === null) return PRIORITY.NEVER_VISITED;
  // Already have current data, so it matters least
  if (option.lastVisit === 0) return PRIORITY.CURRENT;
  if (option.lastVisit > INTELLIGENCE_CONFIG.RECENT_THRESHOLD) {
    return PRIORITY.STALE;
  }
  return PRIORITY.RECENT;
}

/**
 * Format source information for price knowledge display
 *
 * Converts source identifier into human-readable text.
 *
 * @param {string} source - Source identifier ('visited' or 'intelligence_broker')
 * @returns {string} Human-readable source text
 */
export function formatSource(source) {
  if (source === INTELLIGENCE_CONFIG.SOURCES.VISITED) {
    return 'Visited';
  } else if (source === INTELLIGENCE_CONFIG.SOURCES.INTELLIGENCE_BROKER) {
    return 'Information Broker';
  } else if (source === INTELLIGENCE_CONFIG.SOURCES.ORBIT) {
    return 'Orbit only';
  } else {
    // Fallback for old saves without source field
    return 'Unknown';
  }
}

/**
 * Format staleness information for price knowledge display
 *
 * Converts lastVisit days into human-readable text with appropriate CSS class.
 * Centralizes staleness display logic to ensure consistency across UI.
 *
 * @param {number} lastVisit - Days since last visit (0 = current)
 * @returns {{ text: string, cssClass: string }}
 */
export function formatStaleness(lastVisit) {
  if (lastVisit === 0) {
    return { text: 'Current', cssClass: '' };
  } else if (lastVisit === 1) {
    return { text: '1 day old', cssClass: '' };
  } else if (lastVisit <= INTELLIGENCE_CONFIG.STALENESS_THRESHOLDS.RECENT) {
    return { text: `${lastVisit} days old`, cssClass: '' };
  } else if (lastVisit <= INTELLIGENCE_CONFIG.STALENESS_THRESHOLDS.STALE) {
    return { text: `${lastVisit} days old`, cssClass: 'stale' };
  } else {
    return { text: `${lastVisit} days old`, cssClass: 'very-stale' };
  }
}

/**
 * Format visit information for intelligence list
 *
 * @param {number|null} lastVisit - Days since last visit (0 = current; null =
 *   no price data, either never docked or expired after MAX_AGE days)
 * @param {string|null} source - How the prices were learned
 * @returns {string} Human-readable visit information
 */
export function formatVisitInfo(lastVisit, source) {
  if (source === INTELLIGENCE_CONFIG.SOURCES.ORBIT) {
    return 'Visited but never docked';
  }
  if (lastVisit === null) {
    return 'No price data';
  } else if (lastVisit === 0) {
    return 'Current prices';
  } else if (lastVisit === 1) {
    return 'Last visited 1 day ago';
  } else {
    return `Last visited ${lastVisit} days ago`;
  }
}

/**
 * Sort intelligence options by priority
 *
 * @param {readonly import('@game/state/game-state').IntelligenceListing[]} options
 * @returns {import('@game/state/game-state').IntelligenceListing[]} Highest priority first
 */
export function sortIntelligenceByPriority(options) {
  return [...options].sort(
    (a, b) => getIntelligencePriority(a) - getIntelligencePriority(b)
  );
}

/** @typedef {import('@game/state/game-state').PriceKnowledgeEntry} PriceKnowledgeEntry */

/**
 * @param {PriceKnowledgeEntry} knowledge
 * @returns {knowledge is PriceKnowledgeEntry & {prices: Record<string, number>}}
 */
const hasPrices = (knowledge) => knowledge.prices !== null;

/**
 * Get systems with known prices sorted by staleness
 *
 * @param {Readonly<Record<number, PriceKnowledgeEntry>>} priceKnowledge
 * @param {readonly import('@game/state/game-state').StarSystem[]} starData
 * @returns Systems with their knowledge, current first
 */
export function getKnownSystemsSortedByStaleness(priceKnowledge, starData) {
  const knownSystemIds = Object.keys(priceKnowledge)
    .map(Number)
    .filter((id) => hasPrices(priceKnowledge[id]));

  if (knownSystemIds.length === 0) {
    return [];
  }

  // Sort by staleness (current first, then recent, then stale)
  const sortedIds = knownSystemIds.sort((a, b) => {
    const aLastVisit = priceKnowledge[a].lastVisit;
    const bLastVisit = priceKnowledge[b].lastVisit;
    return aLastVisit - bLastVisit;
  });

  return sortedIds.flatMap((systemId) => {
    const system = starData.find((s) => s.id === systemId);
    const knowledge = priceKnowledge[systemId];
    return system && hasPrices(knowledge) ? [{ system, knowledge }] : [];
  });
}
