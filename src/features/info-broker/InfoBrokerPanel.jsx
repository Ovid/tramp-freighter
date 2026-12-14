import { useRef, useState } from 'react';

import { useGame } from '@context/GameContext';
import { COMMODITY_TYPES } from '@game/constants';
import { EVENT_NAMES } from '@game/event-names.js';
import {
  capitalizeFirst,
  formatCredits,
  toPercent,
} from '@game/utils/string-utils';
import { useGameAction } from '@hooks/useGameAction';
import { useGameEvent } from '@hooks/useGameEvent';
import { useStarData } from '@hooks/useStarData';

import { GoodIcon } from '@components/portraits/GoodIcon.jsx';
import { Portrait } from '@components/portraits/Portrait.jsx';
import { getPortraitUrl } from '@components/portraits/portrait-url.js';
import buttonStyles from '@components/styles/button.module.css';
import portraitStyles from '@components/styles/portrait.module.css';
import validationStyles from '@components/styles/validation.module.css';

import {
  formatSource,
  formatStaleness,
  formatVisitInfo,
  getKnownSystemsSortedByStaleness,
  sortIntelligenceByPriority,
} from './infoBrokerUtils';

import styles from './InfoBrokerPanel.module.css';

/**
 * InfoBrokerPanel component for purchasing market intelligence.
 *
 * Provides two tabs:
 * - Purchase Intelligence: Buy rumors and system price data
 * - Market Data: View known market prices sorted by staleness
 *
 * React Migration Spec: Requirements 8.5
 *
 * @param {Object} props - Component props
 * @param {() => void} props.onClose - Callback to close the panel
 * @returns {JSX.Element} Information broker panel component
 */
export function InfoBrokerPanel({ onClose }) {
  const game = useGame();
  const starData = useStarData();
  // Unread, but the purchase checks below depend on credits, so a credit
  // change has to re-render the panel
  useGameEvent(EVENT_NAMES.CREDITS_CHANGED);
  const currentSystemId = useGameEvent(EVENT_NAMES.LOCATION_CHANGED);
  const priceKnowledge = useGameEvent(EVENT_NAMES.PRICE_KNOWLEDGE_CHANGED);
  const {
    purchaseIntelligence,
    getIntelligenceCost,
    validateIntelligencePurchase,
    getRumorCost,
    validateRumorPurchase,
    purchaseRumor,
  } = useGameAction();

  const [activeTab, setActiveTab] = useState('purchase');
  const purchaseTabRef = useRef(/** @type {HTMLButtonElement|null} */ (null));
  const marketDataTabRef = useRef(/** @type {HTMLButtonElement|null} */ (null));
  const [rumor, setRumor] = useState('');
  const [validationMessage, setValidationMessage] = useState(
    /** @type {string|null} */ ('')
  );
  const [validationClass, setValidationClass] = useState('');
  // One-shot read each render: location, price-knowledge and purchase
  // updates all re-render the panel, so the list is never stale
  const intelligenceOptions = game.listAvailableIntelligence();

  const bestDiscount = game.getBestServiceDiscount('intel');

  const sortedIntelligence = sortIntelligenceByPriority(intelligenceOptions);

  const buyingRumorRef = useRef(false);

  const handleBuyRumor = () => {
    // A second click before the next frame would buy a second rumor and
    // replace the first before the player has read it
    if (buyingRumorRef.current) return;
    buyingRumorRef.current = true;
    requestAnimationFrame(() => {
      buyingRumorRef.current = false;
    });

    const rumorOutcome = purchaseRumor(bestDiscount.discount);
    if (!rumorOutcome.success) {
      setValidationMessage(rumorOutcome.reason);
      setValidationClass(validationStyles.error);
      return;
    }
    setRumor(rumorOutcome.rumor);
    // Persists until the next user action
    setValidationMessage('Rumor purchased successfully');
    setValidationClass(validationStyles.info);
  };

  /** @param {number} systemId */
  const handlePurchaseIntelligence = (systemId) => {
    const intelligenceOutcome = purchaseIntelligence(
      systemId,
      bestDiscount.discount
    );

    if (!intelligenceOutcome.success) {
      setValidationMessage(intelligenceOutcome.reason);
      setValidationClass(validationStyles.error);
      return;
    }

    // Show success message — persists until next user action
    const systemName =
      starData.find((s) => s.id === systemId)?.name || 'Unknown System';
    setValidationMessage(`Intelligence purchased for ${systemName}`);
    setValidationClass(validationStyles.info);
  };

  /**
   * @param {string} tabName
   * @param {boolean} [focusTab]
   */
  const handleTabSwitch = (tabName, focusTab = false) => {
    setActiveTab(tabName);
    // Clear validation message when switching tabs
    setValidationMessage('');
    setValidationClass('');
    if (focusTab) {
      const ref = tabName === 'purchase' ? purchaseTabRef : marketDataTabRef;
      ref.current?.focus();
    }
  };

  /** @param {import('react').KeyboardEvent} e */
  const handleTabKeyDown = (e) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
      const next = activeTab === 'purchase' ? 'marketData' : 'purchase';
      handleTabSwitch(next, true);
    }
  };

  /** @param {import('@game/state/game-state').IntelligenceListing} option */
  const renderIntelligenceItem = (option) => {
    const baseCost = option.cost;
    const finalCost = getIntelligenceCost(
      option.systemId,
      bestDiscount.discount
    );
    const validation = validateIntelligencePurchase(
      option.systemId,
      bestDiscount.discount
    );
    const isCurrentSystem = option.lastVisit === 0;

    return (
      <div key={option.systemId} className={styles.intelligenceItem}>
        <div className={styles.intelligenceInfo}>
          <div className={styles.intelligenceSystemName}>
            {option.systemName}
          </div>
          <div className={styles.intelligenceVisitInfo}>
            {formatVisitInfo(option.lastVisit, option.source)}
          </div>
        </div>
        <div className={styles.intelligenceActions}>
          <div className={styles.intelligenceCost}>
            {formatCredits(finalCost)}
            {bestDiscount.discount > 0 && baseCost !== finalCost && (
              <span> (was {formatCredits(baseCost)})</span>
            )}
          </div>
          <button
            className={styles.infoBrokerBtn}
            onClick={() => handlePurchaseIntelligence(option.systemId)}
            disabled={!validation.valid}
          >
            {isCurrentSystem ? 'Current' : 'Purchase'}
          </button>
        </div>
      </div>
    );
  };

  const renderMarketData = () => {
    const knownSystems = getKnownSystemsSortedByStaleness(
      priceKnowledge || {},
      starData
    );

    if (knownSystems.length === 0) {
      return (
        <div className={styles.marketDataEmpty}>
          No market data available. Purchase intelligence or visit systems to
          gather price information.
        </div>
      );
    }

    return knownSystems.map(({ system, knowledge }) => (
      <div key={system.id} className={styles.marketDataSystem}>
        <div className={styles.marketDataHeader}>
          <div className={styles.marketDataSystemName}>{system.name}</div>
          <div className={styles.marketDataMeta}>
            <div className={styles.marketDataSource}>
              {formatSource(knowledge.source)}
            </div>
            <div
              className={[
                styles.marketDataStaleness,
                styles[formatStaleness(knowledge.lastVisit).cssClass],
              ]
                .filter(Boolean)
                .join(' ')}
            >
              {formatStaleness(knowledge.lastVisit).text}
            </div>
          </div>
        </div>
        <div className={styles.marketDataPrices}>
          {COMMODITY_TYPES.map((commodity) => (
            <div key={commodity} className={styles.marketDataPriceItem}>
              <span className={styles.marketDataCommodity}>
                <GoodIcon good={commodity} />
                {capitalizeFirst(commodity)}
              </span>
              <span className={styles.marketDataPrice}>
                {knowledge.prices[commodity] != null
                  ? formatCredits(knowledge.prices[commodity])
                  : '—'}
              </span>
            </div>
          ))}
        </div>
      </div>
    ));
  };

  const finalRumorCost = getRumorCost(bestDiscount.discount);
  const rumorValidation = validateRumorPurchase(bestDiscount.discount);

  const currentSystem = starData.find((s) => s.id === currentSystemId);

  if (!currentSystem) {
    throw new Error(
      `Invalid game state: current system ID ${currentSystemId} not found in star data`
    );
  }

  return (
    <div id="info-broker-panel" className={`${styles.panel} ${styles.visible}`}>
      <button
        className={styles.closeBtn}
        onClick={onClose}
        aria-label="Close info broker panel"
      >
        ×
      </button>
      <h2>
        Information Broker - <span>{currentSystem.name}</span>
      </h2>
      <Portrait
        src={getPortraitUrl('scene', 'service_info_broker')}
        className={portraitStyles.sceneBanner}
      />

      {/* Tab Navigation */}
      <div
        className={styles.infoBrokerTabs}
        role="tablist"
        aria-label="Information broker sections"
      >
        <button
          ref={purchaseTabRef}
          role="tab"
          id="tab-purchase"
          aria-selected={activeTab === 'purchase'}
          aria-controls="tabpanel-purchase"
          className={`${styles.infoBrokerTab}${activeTab === 'purchase' ? ` ${styles.active}` : ''}`}
          onClick={() => handleTabSwitch('purchase')}
          onKeyDown={handleTabKeyDown}
          tabIndex={activeTab === 'purchase' ? 0 : -1}
        >
          Purchase Intelligence
        </button>
        <button
          ref={marketDataTabRef}
          role="tab"
          id="tab-marketData"
          aria-selected={activeTab === 'marketData'}
          aria-controls="tabpanel-marketData"
          className={`${styles.infoBrokerTab}${activeTab === 'marketData' ? ` ${styles.active}` : ''}`}
          onClick={() => handleTabSwitch('marketData')}
          onKeyDown={handleTabKeyDown}
          tabIndex={activeTab === 'marketData' ? 0 : -1}
        >
          Market Data
        </button>
      </div>

      {/* Purchase Intelligence Tab */}
      {activeTab === 'purchase' && (
        <div
          role="tabpanel"
          id="tabpanel-purchase"
          aria-labelledby="tab-purchase"
          className={styles.infoBrokerContent}
        >
          {/* Rumor Section */}
          <div>
            <h3>Market Rumors</h3>
            <p className={styles.rumorDescription}>
              Buy a rumor for hints about market conditions and opportunities.
            </p>
            <div>
              <button
                id="buy-rumor-btn"
                className={styles.infoBrokerBtn}
                onClick={handleBuyRumor}
                disabled={!rumorValidation.valid}
              >
                Buy Rumor ({formatCredits(finalRumorCost)})
              </button>
            </div>
            {rumor && (
              <div
                id="rumor-text"
                className={`${styles.rumorText} ${styles.visible}`}
              >
                {rumor}
              </div>
            )}
          </div>

          {/* Intelligence List */}
          <div>
            <h3>System Intelligence</h3>
            <p className={styles.intelligenceDescription}>
              Purchase current market prices for connected systems.
            </p>
            <div id="intelligence-list" className={styles.intelligenceList}>
              {sortedIntelligence.length === 0 ? (
                <div>No systems available for intelligence purchase.</div>
              ) : (
                sortedIntelligence.map(renderIntelligenceItem)
              )}
            </div>
          </div>

          {/* NPC Discount Section */}
          {bestDiscount.discount > 0 && (
            <div>
              <h3>NPC Discount Applied</h3>
              <div>
                <div>
                  <p>
                    <strong>{bestDiscount.npcName}</strong> is providing a{' '}
                    <strong>{toPercent(bestDiscount.discount)}%</strong>{' '}
                    discount on intelligence services.
                  </p>
                  <p>
                    <em>All prices shown above include this discount.</em>
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Validation Message */}
          {validationMessage && (
            <div
              id="info-broker-validation-message"
              className={`${validationStyles.validationMessage} ${validationClass}`}
            >
              {validationMessage}
            </div>
          )}
        </div>
      )}

      {/* Market Data Tab */}
      {activeTab === 'marketData' && (
        <div
          role="tabpanel"
          id="tabpanel-marketData"
          aria-labelledby="tab-marketData"
          className={styles.infoBrokerContent}
        >
          <div>
            <h3>Known Market Prices</h3>
            <div id="market-data-list" className={styles.marketDataList}>
              {renderMarketData()}
            </div>
          </div>
        </div>
      )}

      <div className={styles.infoBrokerActions}>
        <button className={buttonStyles.stationBtn} onClick={onClose}>
          Back to Station
        </button>
      </div>
    </div>
  );
}
