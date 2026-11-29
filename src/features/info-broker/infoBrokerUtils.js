import { INTELLIGENCE_CONFIG } from '@game/constants';

/**
 * Validate intelligence purchase
 *
 * @param {number} cost - Intelligence cost
 * @param {number} credits - Player credits
 * @returns {Object} { valid: boolean, reason: string }
 */
export function validateIntelligencePurchase(cost, credits) {
  if (credits < cost) {
    return {
      valid: false,
      reason: 'Insufficient credits for intelligence',
    };
  }

  return { valid: true, reason: null };
}

/**
 * Validate rumor purchase
 *
 * @param {number} credits - Player credits
 * @returns {Object} { valid: boolean, reason: string }
 */
export function validateRumorPurchase(credits) {
  const rumorCost = INTELLIGENCE_CONFIG.PRICES.RUMOR;

  if (credits < rumorCost) {
    return {
      valid: false,
      reason: 'Insufficient credits for rumor',
    };
  }

  return { valid: true, reason: null };
}

/**
 * Calculate discounted rumor cost
 *
 * @param {number} discountPercentage - Discount as decimal (e.g., 0.15 for 15%)
 * @returns {number} Discounted rumor cost
 */
export function calculateDiscountedRumorCost(discountPercentage) {
  const baseCost = INTELLIGENCE_CONFIG.PRICES.RUMOR;
  return Math.ceil(baseCost * (1 - discountPercentage));
}

/**
 * Calculate discounted intelligence cost
 *
 * @param {number} baseCost - Base intelligence cost
 * @param {number} discountPercentage - Discount as decimal (e.g., 0.15 for 15%)
 * @returns {number} Discounted intelligence cost
 */
export function calculateDiscountedIntelligenceCost(
  baseCost,
  discountPercentage
) {
  return Math.ceil(baseCost * (1 - discountPercentage));
}

/**
 * Get intelligence priority for sorting
 *
 * Prioritizes systems where intelligence is most valuable:
 * never visited → stale → recent → current
 *
 * @param {Object} option - Intelligence option with lastVisit property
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
 * @returns {Object} { text: string, cssClass: string }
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
 * @param {number|null} lastVisit - Days since last visit (null = never visited, 0 = current)
 * @returns {string} Human-readable visit information
 */
export function formatVisitInfo(lastVisit, source) {
  if (source === INTELLIGENCE_CONFIG.SOURCES.ORBIT) {
    return 'Visited but never docked';
  }
  if (lastVisit === null) {
    return 'Never visited';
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
 * @param {Array} options - Array of intelligence options
 * @returns {Array} Sorted array (highest priority first)
 */
export function sortIntelligenceByPriority(options) {
  return [...options].sort(
    (a, b) => getIntelligencePriority(a) - getIntelligencePriority(b)
  );
}

/**
 * Get systems with known prices sorted by staleness
 *
 * @param {Object} priceKnowledge - Player's price knowledge database
 * @param {Array} starData - Star system data
 * @returns {Array} Array of { system, knowledge } sorted by staleness (current first)
 */
export function getKnownSystemsSortedByStaleness(priceKnowledge, starData) {
  const knownSystemIds = Object.keys(priceKnowledge)
    .map(Number)
    .filter((id) => priceKnowledge[id].prices !== null);

  if (knownSystemIds.length === 0) {
    return [];
  }

  // Sort by staleness (current first, then recent, then stale)
  const sortedIds = knownSystemIds.sort((a, b) => {
    const aLastVisit = priceKnowledge[a].lastVisit;
    const bLastVisit = priceKnowledge[b].lastVisit;
    return aLastVisit - bLastVisit;
  });

  return sortedIds
    .map((systemId) => {
      const system = starData.find((s) => s.id === systemId);
      if (!system) return null;

      return {
        system,
        knowledge: priceKnowledge[systemId],
      };
    })
    .filter((item) => item !== null);
}
