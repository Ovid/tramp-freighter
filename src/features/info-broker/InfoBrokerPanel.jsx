/**
 * @fileoverview The information broker's panel, where the player buys rumors
 * and prices and reviews the prices they know.
 */

import { useRef, useState } from 'react';

import { useGame } from '@context/GameContext';
import { COMMODITY_TYPES } from '@game/constants/economy.js';
import { EVENT_NAMES } from '@game/event-names.js';
import { rumorText } from '@game/game-information-broker.js';
import { INFO_BROKER_DISPLAY_EVENTS } from '@game/state/managers/info-broker.js';
import { goodName, starName } from '@game/utils/display-names.js';
import { formatCredits, toPercent } from '@game/utils/string-utils';
import { useGameEvents, useInGameEvent } from '@hooks/useGameEvent';
import { useT } from '@hooks/useLocale.js';
import { useStarData } from '@hooks/useStarData';
import { keyOf } from '@i18n/index.js';
import { withElements } from '@i18n/with-elements.jsx';

import { firstClickOnly, isLaterClick } from '@components/first-click.js';
import { messageText } from '@components/message-text.js';
import { GoodIcon } from '@components/portraits/GoodIcon.jsx';
import { Portrait } from '@components/portraits/Portrait.jsx';
import { getPortraitUrl } from '@components/portraits/portrait-url.js';
import buttonStyles from '@components/styles/button.module.css';
import portraitStyles from '@components/styles/portrait.module.css';
import validationStyles from '@components/styles/validation.module.css';

import {
  formatSource,
  formatVisitInfo,
  getKnownSystemsSortedByStaleness,
  sortIntelligenceByPriority,
} from './infoBrokerUtils';

import styles from './InfoBrokerPanel.module.css';

/**
 * Throws if the current system isn't in the star data.
 *
 * @param {Object} props
 * @param {() => void} props.onClose
 * @returns {JSX.Element}
 */
export function InfoBrokerPanel({ onClose }) {
  const t = useT();
  const game = useGame();
  const starData = useStarData();
  useGameEvents(INFO_BROKER_DISPLAY_EVENTS);
  const currentSystemId = useInGameEvent(EVENT_NAMES.LOCATION_CHANGED);
  const priceKnowledge = useInGameEvent(EVENT_NAMES.PRICE_KNOWLEDGE_CHANGED);

  const [activeTab, setActiveTab] = useState('purchase');
  const purchaseTabRef = useRef(/** @type {HTMLButtonElement|null} */ (null));
  const marketDataTabRef = useRef(/** @type {HTMLButtonElement|null} */ (null));
  const [rumor, setRumor] = useState(
    /** @type {import('@game/state/game-state').Rumor | null} */ (null)
  );
  const [validationMessage, setValidationMessage] = useState(
    /** @type {import('@components/message-text.js').StoredMessage} */ ('')
  );
  // Holds CSS Module classes, which the module types as possibly missing
  const [validationClass, setValidationClass] = useState(
    /** @type {string | undefined} */ ('')
  );
  const intelligenceOptions = game.listAvailableIntelligence();

  const bestDiscount = game.getBestServiceDiscount('intel');

  const sortedIntelligence = sortIntelligenceByPriority(intelligenceOptions);

  const buyingRumorRef = useRef(false);

  const handleBuyRumor = () => {
    // A second key press before the next frame would buy a second rumor and
    // replace the first before the player has read it
    if (buyingRumorRef.current) return;
    buyingRumorRef.current = true;
    requestAnimationFrame(() => {
      buyingRumorRef.current = false;
    });

    const rumorOutcome = game.purchaseRumor();
    if (!rumorOutcome.success) {
      setValidationMessage(rumorOutcome);
      setValidationClass(validationStyles.error);
      return;
    }
    setRumor(rumorOutcome.rumor);
    setValidationMessage({ key: 'infoBroker.panel.rumorPurchased' });
    setValidationClass(validationStyles.info);
  };

  /** @param {number} systemId */
  const handlePurchaseIntelligence = (systemId) => {
    const intelligenceOutcome = game.purchaseIntelligence(systemId);

    if (!intelligenceOutcome.success) {
      setValidationMessage(intelligenceOutcome);
      setValidationClass(validationStyles.error);
      return;
    }

    const systemName = starData.some((s) => s.id === systemId)
      ? { key: keyOf('star', systemId) }
      : { key: 'infoBroker.panel.unknownSystem' };
    setValidationMessage({
      key: 'infoBroker.panel.intelligencePurchased',
      params: { systemName },
    });
    setValidationClass(validationStyles.info);
  };

  /**
   * @param {string} tabName
   * @param {boolean} [focusTab]
   */
  const handleTabSwitch = (tabName, focusTab = false) => {
    setActiveTab(tabName);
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
    const finalCost = game.getIntelligenceCost(option.systemId);
    const validation = game.validateIntelligencePurchase(option.systemId);
    const isCurrentSystem = option.lastVisit === 0;

    return (
      <div key={option.systemId} className={styles.intelligenceItem}>
        <div className={styles.intelligenceInfo}>
          <div className={styles.intelligenceSystemName}>
            {starName(option.systemId)}
          </div>
          <div className={styles.intelligenceVisitInfo}>
            {formatVisitInfo(option.lastVisit, option.source)}
          </div>
        </div>
        <div className={styles.intelligenceActions}>
          <div className={styles.intelligenceCost}>
            {formatCredits(finalCost)}
            {bestDiscount.discount > 0 && baseCost !== finalCost && (
              <span>
                {t('infoBroker.panel.wasCost', {
                  cost: formatCredits(baseCost),
                })}
              </span>
            )}
          </div>
          <button
            className={styles.infoBrokerBtn}
            onClick={firstClickOnly(() =>
              handlePurchaseIntelligence(option.systemId)
            )}
            disabled={!validation.valid}
          >
            {isCurrentSystem
              ? t('infoBroker.panel.current')
              : t('infoBroker.panel.purchase')}
          </button>
        </div>
      </div>
    );
  };

  const renderMarketData = () => {
    const knownSystems = getKnownSystemsSortedByStaleness(
      priceKnowledge,
      starData
    );

    if (knownSystems.length === 0) {
      return (
        <div className={styles.marketDataEmpty}>
          {t('infoBroker.panel.noMarketData')}
        </div>
      );
    }

    return knownSystems.map(({ system, knowledge }) => (
      <div key={system.id} className={styles.marketDataSystem}>
        <div className={styles.marketDataHeader}>
          <div className={styles.marketDataSystemName}>
            {starName(system.id)}
          </div>
          <div className={styles.marketDataMeta}>
            <div className={styles.marketDataSource}>
              {formatSource(knowledge.source)}
            </div>
            <div className={styles.marketDataVisitInfo}>
              {formatVisitInfo(knowledge.lastVisit, knowledge.source)}
            </div>
          </div>
        </div>
        <div className={styles.marketDataPrices}>
          {COMMODITY_TYPES.map((commodity) => (
            <div key={commodity} className={styles.marketDataPriceItem}>
              <span className={styles.marketDataCommodity}>
                <GoodIcon good={commodity} />
                {goodName(commodity)}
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

  const finalRumorCost = game.getRumorCost();
  const rumorValidation = game.validateRumorPurchase();

  const currentSystem = starData.find((s) => s.id === currentSystemId);

  if (!currentSystem) {
    throw new Error(
      `Invalid game state: current system ID ${currentSystemId} not found in star data`
    );
  }

  return (
    <div id="info-broker-panel" className={styles.panel}>
      <button
        className={styles.closeBtn}
        onClick={onClose}
        aria-label={t('infoBroker.panel.close')}
      >
        ×
      </button>
      <h2>
        {withElements(t, 'infoBroker.panel.title', {
          systemName: <span>{starName(currentSystem.id)}</span>,
        })}
      </h2>
      <Portrait
        src={getPortraitUrl('scene', 'service_info_broker')}
        className={portraitStyles.sceneBanner}
      />

      <div
        className={styles.infoBrokerTabs}
        role="tablist"
        aria-label={t('infoBroker.panel.sections')}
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
          {t('infoBroker.panel.purchaseTab')}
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
          {t('infoBroker.panel.marketDataTab')}
        </button>
      </div>

      {activeTab === 'purchase' && (
        <div
          role="tabpanel"
          id="tabpanel-purchase"
          aria-labelledby="tab-purchase"
          className={styles.infoBrokerContent}
        >
          <div>
            <h3>{t('infoBroker.panel.rumors')}</h3>
            <p className={styles.rumorDescription}>
              {t('infoBroker.panel.rumorsDescription')}
            </p>
            <div>
              <button
                id="buy-rumor-btn"
                className={styles.infoBrokerBtn}
                onClick={(click) => {
                  if (!isLaterClick(click)) handleBuyRumor();
                }}
                disabled={!rumorValidation.valid}
              >
                {t('infoBroker.panel.buyRumor', {
                  cost: formatCredits(finalRumorCost),
                })}
              </button>
            </div>
            {rumor && (
              <div id="rumor-text" className={styles.rumorText}>
                {rumorText(rumor)}
              </div>
            )}
          </div>

          <div>
            <h3>{t('infoBroker.panel.intelligence')}</h3>
            <p className={styles.intelligenceDescription}>
              {t('infoBroker.panel.intelligenceDescription')}
            </p>
            <div id="intelligence-list" className={styles.intelligenceList}>
              {sortedIntelligence.length === 0 ? (
                <div>{t('infoBroker.panel.noIntelligence')}</div>
              ) : (
                sortedIntelligence.map(renderIntelligenceItem)
              )}
            </div>
          </div>

          {bestDiscount.discount > 0 && (
            <div>
              <h3>{t('infoBroker.panel.discountApplied')}</h3>
              <div>
                <div>
                  <p>
                    {withElements(t, 'infoBroker.panel.discount', {
                      npcName: <strong>{bestDiscount.npcName}</strong>,
                      percent: (
                        <strong>
                          {t('common.percent', {
                            value: toPercent(bestDiscount.discount),
                          })}
                        </strong>
                      ),
                    })}
                  </p>
                  <p>
                    <em>{t('infoBroker.panel.discountIncluded')}</em>
                  </p>
                </div>
              </div>
            </div>
          )}

          {validationMessage && (
            <div
              id="info-broker-validation-message"
              className={`${validationStyles.validationMessage} ${validationClass}`}
            >
              {messageText(t, validationMessage)}
            </div>
          )}
        </div>
      )}

      {activeTab === 'marketData' && (
        <div
          role="tabpanel"
          id="tabpanel-marketData"
          aria-labelledby="tab-marketData"
          className={styles.infoBrokerContent}
        >
          <div>
            <h3>{t('infoBroker.panel.knownPrices')}</h3>
            <div id="market-data-list" className={styles.marketDataList}>
              {renderMarketData()}
            </div>
          </div>
        </div>
      )}

      <div className={styles.infoBrokerActions}>
        <button className={buttonStyles.stationBtn} onClick={onClose}>
          {t('infoBroker.panel.back')}
        </button>
      </div>
    </div>
  );
}
