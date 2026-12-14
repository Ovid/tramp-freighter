import { useState } from 'react';

import { COLE_DEBT_CONFIG } from '@game/constants';
import { EVENT_NAMES } from '@game/event-names.js';
import { formatCredits, toPercent } from '@game/utils/string-utils.js';
import { useGameAction } from '@hooks/useGameAction';
import { useGameEvent } from '@hooks/useGameEvent';

import { Portrait } from '@components/portraits/Portrait.jsx';
import { getPortraitUrl } from '@components/portraits/portrait-url.js';
import portraitStyles from '@components/styles/portrait.module.css';
import validationStyles from '@components/styles/validation.module.css';

import styles from './FinancePanel.module.css';

const HEAT_TIER_LABELS = {
  low: 'Low',
  medium: 'Medium',
  high: 'High',
  critical: 'Critical',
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
  const debt = useGameEvent(EVENT_NAMES.DEBT_CHANGED);
  const credits = useGameEvent(EVENT_NAMES.CREDITS_CHANGED);
  const finance = useGameEvent(EVENT_NAMES.FINANCE_CHANGED);
  const currentDay = useGameEvent(EVENT_NAMES.TIME_CHANGED);

  const {
    getDebtInfo,
    borrowFromCole,
    makeDebtPayment,
    quoteDebtPayment,
    getDebtPaymentFee,
    validateDebtPayment,
  } = useGameAction();

  const [message, setMessage] = useState(
    /** @type {{type: string, text: string}|null} */ (null)
  );

  const debtInfo =
    debt === undefined || !finance || credits === undefined
      ? null
      : getDebtInfo();

  if (!debtInfo) return null;

  /** @param {number} amount */
  const handleBorrow = (amount) => {
    const result = borrowFromCole(amount);
    if (result.success) {
      setMessage({
        type: 'info',
        text: `Borrowed ${formatCredits(amount)} from Cole`,
      });
    } else {
      setMessage({ type: 'error', text: result.reason });
    }
  };

  /** @param {number} amount */
  const handlePayment = (amount) => {
    const result = makeDebtPayment(amount);
    if (result.success) {
      const feeText =
        result.fee > 0 ? ` (+ ${formatCredits(result.fee)} fee)` : '';
      setMessage({
        type: 'info',
        text:
          result.amount === debt
            ? 'Debt paid in full!'
            : `Paid ${formatCredits(result.amount)}${feeText} toward debt`,
      });
    } else {
      setMessage({ type: 'error', text: result.reason });
    }
  };

  const payAllQuote = quoteDebtPayment(Math.min(credits, debtInfo.debt));
  const payAllAmount = payAllQuote.success ? payAllQuote.amount : 0;
  const payAllFee = payAllQuote.success ? payAllQuote.fee : 0;
  const payAll = () => handlePayment(payAllAmount);

  const lienPercent = toPercent(debtInfo.lienRate);
  const interestPercent = toPercent(debtInfo.interestRate);
  const daysUntilInterest = Math.max(0, debtInfo.nextInterestDay - currentDay);
  const daysUntilCheckpoint = Math.max(0, debtInfo.nextCheckpoint - currentDay);

  return (
    <div id="finance-panel" className={`${styles.panel} ${styles.visible}`}>
      <button
        className={styles.closeBtn}
        onClick={onClose}
        aria-label="Close finance panel"
      >
        ×
      </button>
      <h2>Cole Credit Line</h2>

      <div className={styles.financeContent}>
        <div className={styles.financeSection}>
          <h3>Debt Overview</h3>
          <div className={portraitStyles.portraitRow}>
            <Portrait src={getPortraitUrl('npc', 'cole_sol')} />
            <div>
              <div className={styles.infoRow}>
                <span className={styles.label}>Outstanding:</span>
                <span className={styles.value}>
                  {formatCredits(debtInfo.debt)}
                </span>
              </div>
              <div className={styles.infoRow}>
                <span className={styles.label}>Withholding:</span>
                <span className={styles.value}>
                  {lienPercent}% of trade sales
                </span>
              </div>
              {debtInfo.debt > 0 && (
                <div className={styles.infoRow}>
                  <span className={styles.label}>Interest:</span>
                  <span className={styles.value}>
                    {interestPercent}% every{' '}
                    {COLE_DEBT_CONFIG.INTEREST_PERIOD_DAYS} days
                    {debtInfo.interestDiscount > 0 &&
                      ` (−${toPercent(debtInfo.interestDiscount)}%, Cole's goodwill)`}
                  </span>
                </div>
              )}
              <div className={styles.infoRow}>
                <span className={styles.label}>Next interest:</span>
                <span className={styles.value}>
                  {debtInfo.debt > 0 ? `${daysUntilInterest} days` : 'N/A'}
                </span>
              </div>
              {debtInfo.debt > 0 && (
                <>
                  <div className={styles.infoRow}>
                    <span className={styles.label}>Cole&apos;s attention:</span>
                    <span className={styles.value}>
                      {HEAT_TIER_LABELS[debtInfo.heatTier]} ({debtInfo.heat}/
                      {COLE_DEBT_CONFIG.HEAT_MAX})
                    </span>
                  </div>
                  <div className={styles.infoRow}>
                    <span className={styles.label}>Next check-in:</span>
                    <span className={styles.value}>
                      {daysUntilCheckpoint} days ·{' '}
                      {debtInfo.paidSinceCheckpoint
                        ? 'payment made'
                        : 'no payment yet'}
                    </span>
                  </div>
                </>
              )}
            </div>
          </div>
          {debtInfo.debt > 0 && (
            <p>
              Pay something before each check-in. Missing a check-in raises
              Cole&apos;s attention, which raises withholding and interest.
              Larger payments calm him faster.
            </p>
          )}
        </div>

        {debtInfo.debt > 0 && (
          <div className={styles.financeSection}>
            <h3>Make Payment</h3>
            {debtInfo.earlyRepaymentFeeRate > 0 && (
              <p className={styles.financeWarning}>
                Early repayment: {toPercent(debtInfo.earlyRepaymentFeeRate)}%
                processing fee applies.
              </p>
            )}
            <div className={styles.financeButtons}>
              {COLE_DEBT_CONFIG.PAYMENT_TIERS.filter(
                // A tier at or above the debt, or equal to what credits let
                // Pay All cover, would repeat Pay All
                (amount) => amount < debtInfo.debt && amount !== payAllAmount
              ).map((amount) => {
                const fee = getDebtPaymentFee(amount);
                return (
                  <button
                    key={amount}
                    className={styles.financeBtn}
                    disabled={!validateDebtPayment(amount).valid}
                    onClick={() => handlePayment(amount)}
                  >
                    Pay {formatCredits(amount)}
                    {fee > 0 && (
                      <>
                        {' '}
                        <span className={styles.financeFee}>
                          (+{formatCredits(fee)} fee)
                        </span>
                      </>
                    )}
                  </button>
                );
              })}
              {payAllAmount > 0 && (
                <button className={styles.financeBtn} onClick={payAll}>
                  Pay All ({formatCredits(payAllAmount)}
                  {payAllFee > 0 && (
                    <>
                      {' '}
                      <span className={styles.financeFee}>
                        +{formatCredits(payAllFee)} fee
                      </span>
                    </>
                  )}
                  )
                </button>
              )}
            </div>
          </div>
        )}

        <div className={styles.financeSection}>
          <h3>Emergency Credit</h3>
          <p className={styles.financeWarning}>
            Borrowing increases withholding and draws Cole&apos;s attention.
          </p>
          <div className={styles.infoRow}>
            <span className={styles.label}>Available:</span>
            <span className={styles.value}>
              up to {formatCredits(debtInfo.maxDraw)}
            </span>
          </div>
          <div className={styles.financeButtons}>
            {debtInfo.availableDrawTiers.map((amount) => (
              <button
                key={amount}
                className={`${styles.financeBtn} ${styles.borrowBtn}`}
                onClick={() => handleBorrow(amount)}
              >
                Borrow {formatCredits(amount)}
              </button>
            ))}
          </div>
        </div>

        {message && (
          <div
            className={`${validationStyles.validationMessage} ${validationStyles[message.type]}`}
          >
            {message.text}
          </div>
        )}
      </div>
    </div>
  );
}
