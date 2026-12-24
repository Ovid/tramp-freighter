/**
 * @fileoverview The panel for Cole's credit line: what the player owes,
 * repayment, and borrowing. DebtManager owns the terms.
 */

import { useEffect, useState } from 'react';

import { useGame } from '@context/GameContext.jsx';
import { COLE_DEBT_CONFIG } from '@game/constants/npcs.js';
import { EVENT_NAMES } from '@game/event-names.js';
import {
  formatCredits,
  keyedCredits,
  pluralizeDays,
  toPercent,
} from '@game/utils/string-utils.js';
import { useInGameEvent } from '@hooks/useGameEvent';
import { useT } from '@hooks/useLocale.js';
import { withElements } from '@i18n/with-elements.jsx';

import { messageText } from '@components/message-text.js';
import { Portrait } from '@components/portraits/Portrait.jsx';
import { getPortraitUrl } from '@components/portraits/portrait-url.js';
import portraitStyles from '@components/styles/portrait.module.css';
import validationStyles from '@components/styles/validation.module.css';

import styles from './FinancePanel.module.css';

/** @type {Record<'low'|'medium'|'high'|'critical', import('@i18n/index.js').MessageKey>} */
const HEAT_TIER_KEYS = {
  low: 'finance.panel.heatLow',
  medium: 'finance.panel.heatMedium',
  high: 'finance.panel.heatHigh',
  critical: 'finance.panel.heatCritical',
};

/**
 * FinancePanel - React component for Cole's credit line
 *
 * Displays current debt overview, allows voluntary payments,
 * and provides emergency borrowing. Uses the Bridge Pattern to
 * subscribe to debt, credit, finance, and time changes.
 *
 * @param {Object} props
 * @param {() => void} props.onClose - Callback to close the panel
 */
export function FinancePanel({ onClose }) {
  const t = useT();
  const debt = useInGameEvent(EVENT_NAMES.DEBT_CHANGED);
  const credits = useInGameEvent(EVENT_NAMES.CREDITS_CHANGED);
  const finance = useInGameEvent(EVENT_NAMES.FINANCE_CHANGED);
  const currentDay = useInGameEvent(EVENT_NAMES.TIME_CHANGED);

  const game = useGame();
  const [message, setMessage] = useState(
    /** @type {{type: string, text: import('@components/message-text.js').StoredMessage}|null} */ (
      null
    )
  );

  // The step is a dependency so a panel already open counts when it arrives
  const { tutorialStep } = useInGameEvent(EVENT_NAMES.PREFERENCES_CHANGED);
  useEffect(() => {
    game.reportFinanceOpened();
  }, [game, tutorialStep]);

  // Finance is optional in the save shape; debt and credits never are
  const debtInfo = finance ? game.getDebtInfo() : null;

  if (!debtInfo) return null;

  /** @param {number} amount */
  const handleBorrow = (amount) => {
    const result = game.borrowFromCole(amount);
    if (result.success) {
      setMessage({
        type: 'info',
        text: {
          key: 'finance.panel.borrowed',
          params: { amount: keyedCredits(amount) },
        },
      });
    } else {
      setMessage({ type: 'error', text: result });
    }
  };

  /** @param {number} amount */
  const handlePayment = (amount) => {
    const result = game.makeDebtPayment(amount);
    if (result.success) {
      const paid = keyedCredits(result.amount);
      /** @type {import('@components/message-text.js').StoredMessage} */
      let text;
      if (result.amount === debt) text = { key: 'finance.panel.paidInFull' };
      else if (result.fee > 0)
        text = {
          key: 'finance.panel.paidWithFee',
          params: { amount: paid, fee: keyedCredits(result.fee) },
        };
      else text = { key: 'finance.panel.paid', params: { amount: paid } };
      setMessage({ type: 'info', text });
    } else {
      setMessage({ type: 'error', text: result });
    }
  };

  const payAllQuote = game.quoteDebtPayment(Math.min(credits, debtInfo.debt));
  const payAllAmount = payAllQuote.success ? payAllQuote.amount : 0;
  const payAllFee = payAllQuote.success ? payAllQuote.fee : 0;
  const payAll = () => handlePayment(payAllAmount);

  const lienPercent = toPercent(debtInfo.lienRate);
  const interestPercent = toPercent(debtInfo.interestRate);
  const daysUntilInterest = Math.max(0, debtInfo.nextInterestDay - currentDay);
  const daysUntilCheckpoint = Math.max(0, debtInfo.nextCheckpoint - currentDay);

  return (
    <div id="finance-panel" className={styles.panel}>
      <button
        className={styles.closeBtn}
        onClick={onClose}
        aria-label={t('finance.panel.close')}
      >
        ×
      </button>
      <h2>{t('finance.panel.title')}</h2>

      <div className={styles.financeContent}>
        <div className={styles.financeSection}>
          <h3>{t('finance.panel.debtOverview')}</h3>
          <div className={portraitStyles.portraitRow}>
            <Portrait src={getPortraitUrl('npc', 'cole_sol')} />
            <div>
              <div className={styles.infoRow}>
                <span className={styles.label}>
                  {t('finance.panel.outstanding')}
                </span>
                <span className={styles.value}>
                  {formatCredits(debtInfo.debt)}
                </span>
              </div>
              <div className={styles.infoRow}>
                <span className={styles.label}>
                  {t('finance.panel.withholding')}
                </span>
                <span className={styles.value}>
                  {t('finance.panel.withholdingRate', { percent: lienPercent })}
                </span>
              </div>
              {debtInfo.debt > 0 && (
                <div className={styles.infoRow}>
                  <span className={styles.label}>
                    {t('finance.panel.interest')}
                  </span>
                  <span className={styles.value}>
                    {debtInfo.interestDiscount > 0
                      ? t('finance.panel.interestRateWithGoodwill', {
                          percent: interestPercent,
                          period: COLE_DEBT_CONFIG.INTEREST_PERIOD_DAYS,
                          discount: toPercent(debtInfo.interestDiscount),
                        })
                      : t('finance.panel.interestRate', {
                          percent: interestPercent,
                          period: COLE_DEBT_CONFIG.INTEREST_PERIOD_DAYS,
                        })}
                  </span>
                </div>
              )}
              <div className={styles.infoRow}>
                <span className={styles.label}>
                  {t('finance.panel.nextInterest')}
                </span>
                <span className={styles.value}>
                  {debtInfo.debt > 0
                    ? pluralizeDays(daysUntilInterest)
                    : t('finance.panel.notApplicable')}
                </span>
              </div>
              {debtInfo.debt > 0 && (
                <>
                  <div className={styles.infoRow}>
                    <span className={styles.label}>
                      {t('finance.panel.coleAttention')}
                    </span>
                    <span className={styles.value}>
                      {t('finance.panel.heat', {
                        tier: t(HEAT_TIER_KEYS[debtInfo.heatTier]),
                        heat: debtInfo.heat,
                        max: COLE_DEBT_CONFIG.HEAT_MAX,
                      })}
                    </span>
                  </div>
                  <div className={styles.infoRow}>
                    <span className={styles.label}>
                      {t('finance.panel.nextCheckIn')}
                    </span>
                    <span className={styles.value}>
                      {t(
                        debtInfo.paidSinceCheckpoint
                          ? 'finance.panel.checkInPaid'
                          : 'finance.panel.checkInUnpaid',
                        { days: daysUntilCheckpoint }
                      )}
                    </span>
                  </div>
                </>
              )}
            </div>
          </div>
          {debtInfo.debt > 0 && <p>{t('finance.panel.checkInAdvice')}</p>}
        </div>

        {debtInfo.debt > 0 && (
          <div className={styles.financeSection}>
            <h3>{t('finance.panel.makePayment')}</h3>
            {debtInfo.earlyRepaymentFeeRate > 0 && (
              <p className={styles.financeWarning}>
                {t('finance.panel.earlyRepaymentFee', {
                  percent: toPercent(debtInfo.earlyRepaymentFeeRate),
                })}
              </p>
            )}
            <div className={styles.financeButtons}>
              {COLE_DEBT_CONFIG.PAYMENT_TIERS.filter(
                // A tier at or above the debt, or equal to what credits let
                // Pay All cover, would repeat Pay All
                (amount) => amount < debtInfo.debt && amount !== payAllAmount
              ).map((amount) => {
                const fee = game.getDebtPaymentFee(amount);
                return (
                  <button
                    key={amount}
                    className={styles.financeBtn}
                    disabled={!game.validateDebtPayment(amount).valid}
                    onClick={() => handlePayment(amount)}
                  >
                    {fee > 0
                      ? withElements(
                          t,
                          'finance.panel.payWithFee',
                          {
                            fee: (
                              <span className={styles.financeFee}>
                                {t('finance.panel.tierFee', {
                                  fee: formatCredits(fee),
                                })}
                              </span>
                            ),
                          },
                          { amount: formatCredits(amount) }
                        )
                      : t('finance.panel.pay', {
                          amount: formatCredits(amount),
                        })}
                  </button>
                );
              })}
              {payAllAmount > 0 && (
                <button className={styles.financeBtn} onClick={payAll}>
                  {payAllFee > 0
                    ? withElements(
                        t,
                        'finance.panel.payAllWithFee',
                        {
                          fee: (
                            <span className={styles.financeFee}>
                              {t('finance.panel.payAllFee', {
                                fee: formatCredits(payAllFee),
                              })}
                            </span>
                          ),
                        },
                        { amount: formatCredits(payAllAmount) }
                      )
                    : t('finance.panel.payAll', {
                        amount: formatCredits(payAllAmount),
                      })}
                </button>
              )}
            </div>
          </div>
        )}

        <div className={styles.financeSection}>
          <h3>{t('finance.panel.emergencyCredit')}</h3>
          <p className={styles.financeWarning}>
            {t('finance.panel.borrowWarning')}
          </p>
          <div className={styles.infoRow}>
            <span className={styles.label}>{t('finance.panel.available')}</span>
            <span className={styles.value}>
              {t('finance.panel.upTo', {
                amount: formatCredits(debtInfo.maxDraw),
              })}
            </span>
          </div>
          <div className={styles.financeButtons}>
            {debtInfo.availableDrawTiers.map((amount) => (
              <button
                key={amount}
                className={`${styles.financeBtn} ${styles.borrowBtn}`}
                onClick={() => handleBorrow(amount)}
              >
                {t('finance.panel.borrow', { amount: formatCredits(amount) })}
              </button>
            ))}
          </div>
        </div>

        {message && (
          <div
            className={`${validationStyles.validationMessage} ${validationStyles[message.type]}`}
          >
            {messageText(t, message.text)}
          </div>
        )}
      </div>
    </div>
  );
}
