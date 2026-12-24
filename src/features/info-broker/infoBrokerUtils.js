/**
 * @fileoverview Sorts and describes price knowledge by how old it is, for the
 * information broker's panel.
 */

import { INTELLIGENCE_CONFIG } from '@game/constants/economy.js';
import { t } from '@i18n/index.js';

/**
 * Returns the listing's place in the sort order: the more its prices would
 * tell the player, the lower the number.
 *
 * @param {import('@game/state/game-state').IntelligenceListing} option
 * @returns {number}
 * @internal
 */
export function getIntelligencePriority(option) {
  const { PRIORITY, SOURCES } = INTELLIGENCE_CONFIG;
  // A system only orbited has an entry, but no prices
  if (option.lastVisit === null || option.source === SOURCES.ORBIT) {
    return PRIORITY.NEVER_VISITED;
  }
  if (option.lastVisit === 0) return PRIORITY.CURRENT;
  if (option.lastVisit > INTELLIGENCE_CONFIG.RECENT_THRESHOLD) {
    return PRIORITY.STALE;
  }
  return PRIORITY.RECENT;
}

/**
 * Returns how the prices were learned, in the active language.
 *
 * @param {string} source - One of INTELLIGENCE_CONFIG.SOURCES; any other
 *   string reads as unknown
 * @returns {string}
 */
export function formatSource(source) {
  if (source === INTELLIGENCE_CONFIG.SOURCES.VISITED) {
    return t('infoBroker.source.visited');
  } else if (source === INTELLIGENCE_CONFIG.SOURCES.INTELLIGENCE_BROKER) {
    return t('infoBroker.source.broker');
  } else if (source === INTELLIGENCE_CONFIG.SOURCES.ORBIT) {
    return t('infoBroker.source.orbit');
  } else {
    // A save can hold any string; loading only fills in a missing source
    return t('infoBroker.source.unknown');
  }
}

/**
 * Returns the text for how long ago the entry was last set, and the
 * InfoBrokerPanel.module.css class that marks it, empty while it is recent.
 *
 * @param {number} lastVisit - As in PriceKnowledgeEntry (0 = current)
 * @returns {{ text: string, cssClass: string }}
 */
export function formatStaleness(lastVisit) {
  const text = t('infoBroker.staleness', { days: lastVisit });
  if (lastVisit <= INTELLIGENCE_CONFIG.STALENESS_THRESHOLDS.RECENT) {
    return { text, cssClass: '' };
  } else if (lastVisit <= INTELLIGENCE_CONFIG.STALENESS_THRESHOLDS.STALE) {
    return { text, cssClass: 'stale' };
  } else {
    return { text, cssClass: 'very-stale' };
  }
}

/**
 * Returns what the intelligence list says about how the player knows a system.
 *
 * @param {number|null} lastVisit - As in PriceKnowledgeEntry (0 = current; null
 *   = no price data, either never docked or expired after MAX_AGE days)
 * @param {string|null} source - How the prices were learned. ORBIT reads as
 *   never docked, whatever `lastVisit` is.
 * @returns {string}
 */
export function formatVisitInfo(lastVisit, source) {
  if (source === INTELLIGENCE_CONFIG.SOURCES.ORBIT) {
    return t('infoBroker.visit.neverDocked');
  }
  if (lastVisit === null) return t('infoBroker.visit.noData');
  if (source === INTELLIGENCE_CONFIG.SOURCES.INTELLIGENCE_BROKER) {
    return t('infoBroker.visit.reportBought', { days: lastVisit });
  }
  return t('infoBroker.visit.lastVisited', { days: lastVisit });
}

/**
 * Returns a sorted copy, the most useful purchase first.
 *
 * @param {readonly import('@game/state/game-state').IntelligenceListing[]} options
 * @returns {import('@game/state/game-state').IntelligenceListing[]}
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
 * Returns the systems with known prices, freshest first, each with its
 * knowledge. Leaves out any system missing from `starData`.
 *
 * @param {Readonly<Record<number, PriceKnowledgeEntry>>} priceKnowledge
 * @param {readonly import('@game/state/game-state').StarSystem[]} starData
 */
export function getKnownSystemsSortedByStaleness(priceKnowledge, starData) {
  return (
    Object.entries(priceKnowledge)
      .flatMap(([systemId, knowledge]) => {
        if (!hasPrices(knowledge)) return [];
        const system = starData.find((s) => s.id === Number(systemId));
        return system ? [{ system, knowledge }] : [];
      })
      // lastVisit counts days since, so the smallest is the freshest
      .sort((a, b) => a.knowledge.lastVisit - b.knowledge.lastVisit)
  );
}
