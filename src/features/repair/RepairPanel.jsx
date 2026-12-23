/**
 * @fileoverview The repair panel: paid repairs, and the ways out for a captain
 * who can't afford them.
 */

import { useState } from 'react';

import { useGame } from '@context/GameContext.jsx';
import { NPC_BENEFITS_CONFIG } from '@game/constants/npcs.js';
import { REPAIR_CONFIG, SHIP_CONFIG } from '@game/constants/ship.js';
import { EVENT_NAMES } from '@game/event-names.js';
import { REPAIR_DISPLAY_EVENTS } from '@game/state/managers/repair.js';
import { starName } from '@game/utils/display-names.js';
import { npcName, npcRole } from '@game/utils/npc-text.js';
import { formatCredits, toPercent } from '@game/utils/string-utils.js';
import { useGameEvents, useInGameEvent } from '@hooks/useGameEvent';
import { useT } from '@hooks/useLocale.js';
import { useStarData } from '@hooks/useStarData';
import { withElements } from '@i18n/with-elements.jsx';

import { getConditionClass } from '@components/condition-class.js';
import { messageText } from '@components/message-text.js';
import { Portrait } from '@components/portraits/Portrait.jsx';
import { getPortraitUrl } from '@components/portraits/portrait-url.js';
import buttonStyles from '@components/styles/button.module.css';
import conditionBarStyles from '@components/styles/condition-bar.module.css';
import portraitStyles from '@components/styles/portrait.module.css';
import validationStyles from '@components/styles/validation.module.css';

import {
  getSystemCondition,
  getSystemName,
  systemNameText,
} from './repairUtils';

import styles from './RepairPanel.module.css';

/** @typedef {import('@game/state/game-state').ShipSystem} ShipSystem */

/**
 * RepairPanel component for repairing ship systems.
 *
 * Displays current ship condition and provides options to repair hull,
 * engine, and life support systems individually or all at once.
 *
 * React Migration Spec: Requirements 8.3
 *
 * @param {Object} props - Component props
 * @param {() => void} props.onClose - Callback to close the panel
 * @returns {JSX.Element} Repair panel component
 */
export function RepairPanel({ onClose }) {
  const t = useT();
  const starData = useStarData();
  const shipCondition = useInGameEvent(EVENT_NAMES.SHIP_CONDITION_CHANGED);
  useGameEvents(REPAIR_DISPLAY_EVENTS);
  const currentSystemId = useInGameEvent(EVENT_NAMES.LOCATION_CHANGED);
  const missions = useInGameEvent(EVENT_NAMES.MISSIONS_CHANGED);
  const game = useGame();
  const [validationMessage, setValidationMessage] = useState(
    /** @type {import('@components/message-text.js').StoredMessage} */ ('')
  );
  // Holds CSS Module classes, which the module types as possibly missing
  const [validationClass, setValidationClass] = useState(
    /** @type {string | undefined} */ ('')
  );
  const [cannibalizeAllocation, setCannibalizeAllocation] = useState(
    // By target, then donor: two critical systems can draw on the same donor
    /** @type {Partial<Record<ShipSystem, Partial<Record<ShipSystem, number>>>>} */ ({})
  );

  // Use Bridge Pattern to get ship condition
  const condition = shipCondition;

  // Get NPCs at current location for free repair checks
  const npcsAtSystem = game.getNPCsHere();

  // Check for available free repairs from any NPC at this location
  const freeRepairOptions = npcsAtSystem
    .map((npc) => {
      const freeRepairAvailability = game.canGetFreeRepair(npc.id);
      return {
        npc,
        availability: freeRepairAvailability,
      };
    })
    .filter((option) => option.availability.available);

  const bestDiscount = game.getBestServiceDiscount('repair');

  /**
   * @param {ShipSystem} systemType
   * @param {number|string} amountStr - A percentage, or 'full'
   */
  const handleRepairSystem = (systemType, amountStr) => {
    let amount = 0;
    const currentCondition = getSystemCondition(condition, systemType);

    if (amountStr === 'full') {
      amount = SHIP_CONFIG.CONDITION_BOUNDS.MAX - currentCondition;
    } else {
      amount = Number(amountStr);
    }

    // Execute repair
    const repairOutcome = game.repairShipSystem(systemType, amount);

    if (!repairOutcome.success) {
      setValidationMessage({
        key: 'repair.panel.repairFailed',
        params: { reason: repairOutcome },
      });
      setValidationClass(validationStyles.error);
    } else {
      setValidationMessage('');
      setValidationClass('');
    }
  };

  /** @param {string} npcId */
  const handleFreeRepair = (npcId) => {
    // Calculate current hull damage percentage
    const currentHull = condition.hull;
    const maxHull = SHIP_CONFIG.CONDITION_BOUNDS.MAX;
    const hullDamagePercent = maxHull - currentHull;

    // Apply free repair
    const repairOutcome = game.applyFreeRepair(npcId, hullDamagePercent);

    if (repairOutcome.success) {
      setValidationMessage({
        key: 'repair.panel.freeRepairCompleted',
        params: {
          message: {
            key: 'game.ship.repair.freeRepaired',
            params: { percent: repairOutcome.repairedPercent },
          },
        },
      });
      setValidationClass(validationStyles.success);
    } else {
      setValidationMessage({
        key: 'repair.panel.freeRepairFailed',
        params: { reason: repairOutcome },
      });
      setValidationClass(validationStyles.error);
    }
  };

  /** @param {ShipSystem} systemType */
  const handleEmergencyPatch = (systemType) => {
    const result = game.applyEmergencyPatch(systemType);
    if (result.success) {
      setValidationMessage({
        key: 'repair.panel.patchApplied',
        params: {
          system: systemNameText(systemType),
          days: REPAIR_CONFIG.EMERGENCY_PATCH_DAYS_PENALTY,
        },
      });
      setValidationClass(validationStyles.warning);
    } else {
      setValidationMessage({
        key: 'repair.panel.patchFailed',
        params: { reason: result },
      });
      setValidationClass(validationStyles.error);
    }
  };

  /**
   * @param {ShipSystem} targetType
   * @param {Array<{system: ShipSystem, amount: number}>} donations
   */
  const handleCannibalize = (targetType, donations) => {
    const result = game.cannibalizeSystem(targetType, donations);
    if (result.success) {
      setValidationMessage({
        key: 'repair.panel.cannibalized',
        params: { system: systemNameText(targetType) },
      });
      setValidationClass(validationStyles.warning);
      setCannibalizeAllocation({});
    } else {
      setValidationMessage({
        key: 'repair.panel.cannibalizeFailed',
        params: { reason: result },
      });
      setValidationClass(validationStyles.error);
    }
  };

  const handleRepairAll = () => {
    const repairOutcome = game.repairAll();
    if (repairOutcome.success) {
      setValidationMessage('');
      setValidationClass('');
    } else {
      setValidationMessage(repairOutcome);
      setValidationClass(validationStyles.error);
    }
  };

  /**
   * @param {ShipSystem} systemType
   * @param {string} label
   * @param {string | undefined} barClass - A CSS Module class, which the
   *   module types as possibly missing
   */
  const renderConditionItem = (systemType, label, barClass) => {
    const currentCondition = getSystemCondition(condition, systemType);

    return (
      <div className={styles.conditionItem}>
        <div className={styles.conditionHeader}>
          <span className={styles.conditionLabel}>
            {t('repair.panel.conditionLabel', { label })}
          </span>
          <span className={styles.conditionValue}>
            {t('common.percent', { value: Math.round(currentCondition) })}
          </span>
        </div>
        <div className={styles.conditionBarContainer}>
          <div
            className={`${styles.conditionBar} ${barClass} ${conditionBarStyles[getConditionClass(currentCondition)]}`}
            style={{ width: `${currentCondition}%` }}
          />
        </div>
      </div>
    );
  };

  /**
   * @param {ShipSystem} systemType
   * @param {string} label
   */
  const renderSystemRepair = (systemType, label) => {
    const currentCondition = getSystemCondition(condition, systemType);
    const repairAmounts = REPAIR_CONFIG.REPAIR_AMOUNTS;

    if (currentCondition >= SHIP_CONFIG.CONDITION_BOUNDS.MAX) {
      return (
        <div className={styles.repairSystemGroup}>
          <h4>{label}</h4>
          <p>{t('repair.panel.fullyRepaired')}</p>
        </div>
      );
    }

    return (
      <div className={styles.repairSystemGroup}>
        <h4>{label}</h4>
        <div className={styles.repairButtons}>
          {repairAmounts.map((amountStr) => {
            const isFull = amountStr === 'full';
            const amount = isFull
              ? SHIP_CONFIG.CONDITION_BOUNDS.MAX - currentCondition
              : Number(amountStr);
            const finalCost = game.getRepairCost(
              systemType,
              amount,
              currentCondition
            );
            const buttonText = isFull
              ? t('repair.panel.repairFull', { cost: formatCredits(finalCost) })
              : t('repair.panel.repairAmount', {
                  amount,
                  cost: formatCredits(finalCost),
                });

            const disabled = !game.validateRepair(systemType, amount).valid;

            return (
              <button
                key={amountStr}
                className={styles.repairBtn}
                onClick={() => handleRepairSystem(systemType, amountStr)}
                disabled={disabled}
              >
                {buttonText}
              </button>
            );
          })}
        </div>
      </div>
    );
  };

  const finalTotalCost = game.getRepairAllCost();

  const repairAllDisabled = !game.validateRepairAll().valid;
  const patchableSystems = REPAIR_CONFIG.SYSTEMS.filter(
    (sys) => game.validateEmergencyPatch(sys).valid
  );
  const cannibalizePlans = REPAIR_CONFIG.SYSTEMS.flatMap((target) => {
    const plan = game.getCannibalizePlan(target);
    return plan ? [{ target, ...plan }] : [];
  });

  const currentSystem = starData.find((s) => s.id === currentSystemId);

  if (!currentSystem) {
    return (
      <div id="repair-panel" className={styles.panel}>
        <button
          className={styles.closeBtn}
          onClick={onClose}
          aria-label={t('repair.panel.close')}
        >
          ×
        </button>
        <h2>{t('repair.panel.errorTitle')}</h2>
        <div className={styles.repairContent}>
          <div
            className={`${validationStyles.validationMessage} ${validationStyles.error}`}
          >
            {t('repair.panel.loadError')}
          </div>
        </div>
        <div className={styles.repairActions}>
          <button
            className={`${buttonStyles.stationBtn} ${buttonStyles.secondary}`}
            onClick={onClose}
          >
            {t('repair.panel.back')}
          </button>
        </div>
      </div>
    );
  }

  const currentSystemName = starName(currentSystem.id);

  return (
    <div id="repair-panel" className={styles.panel}>
      <button
        className={styles.closeBtn}
        onClick={onClose}
        aria-label={t('repair.panel.close')}
      >
        ×
      </button>
      <h2>{t('repair.panel.title', { system: currentSystemName })}</h2>
      <Portrait
        src={getPortraitUrl('scene', 'service_repair')}
        className={portraitStyles.sceneBanner}
      />

      <div className={styles.repairContent}>
        {/* Ship Condition Status Section */}
        <div className={styles.repairSection}>
          <h3>{t('repair.panel.shipCondition')}</h3>
          <div className={styles.conditionStatus}>
            {renderConditionItem(
              'hull',
              t('repair.panel.hullIntegrity'),
              styles.hullBar
            )}
            {renderConditionItem(
              'engine',
              getSystemName('engine'),
              styles.engineBar
            )}
            {renderConditionItem(
              'lifeSupport',
              getSystemName('lifeSupport'),
              styles.lifeSupportBar
            )}
          </div>
        </div>

        {/* Repair Options Section */}
        <div className={styles.repairSection}>
          <h3>{t('repair.panel.repairOptions')}</h3>
          <div className={styles.repairOptions}>
            {renderSystemRepair('hull', t('repair.panel.hullIntegrity'))}
            {renderSystemRepair('engine', getSystemName('engine'))}
            {renderSystemRepair('lifeSupport', getSystemName('lifeSupport'))}

            {/* Repair All Option */}
            <div className={styles.repairAllSection}>
              <button
                className={styles.repairAllBtn}
                onClick={handleRepairAll}
                disabled={repairAllDisabled}
              >
                {t('repair.panel.repairAll', {
                  cost: formatCredits(finalTotalCost),
                })}
              </button>
            </div>
          </div>
        </div>

        {/* Emergency Patch Section */}
        {patchableSystems.length > 0 && (
          <div className={`${styles.repairSection} ${styles.emergencySection}`}>
            <h3>{t('repair.panel.emergencyPatch')}</h3>
            <p className={styles.emergencyWarning}>
              {t('repair.panel.emergencyWarning', {
                days: REPAIR_CONFIG.EMERGENCY_PATCH_DAYS_PENALTY,
                // The delay lowers passenger satisfaction, and their fare
                passengers: missions.active.some(
                  (job) => job.type === 'passenger'
                )
                  ? 'yes'
                  : 'no',
              })}
            </p>
            {patchableSystems.map((sys) => (
              <button
                key={sys}
                className={`${styles.repairBtn} ${styles.emergencyBtn}`}
                onClick={() => handleEmergencyPatch(sys)}
              >
                {t('repair.panel.patchButton', {
                  system: getSystemName(sys),
                  days: REPAIR_CONFIG.EMERGENCY_PATCH_DAYS_PENALTY,
                })}
              </button>
            ))}
          </div>
        )}

        {/* Cannibalize Section */}
        {cannibalizePlans.length > 0 && (
          <div className={styles.repairSection}>
            <h3>{t('repair.panel.cannibalizeHeading')}</h3>
            <p className={styles.cannibalizeWarning}>
              {t('repair.panel.cannibalizeWarning')}
            </p>
            {cannibalizePlans.map(({ target, required, donors }) => {
              const targetCond = getSystemCondition(condition, target);
              const allocation = cannibalizeAllocation[target] ?? {};
              const donations = donors
                .map(({ system }) => ({
                  system,
                  amount: allocation[system] || 0,
                }))
                .filter(({ amount }) => amount > 0);
              const totalAllocated = donations.reduce(
                (sum, { amount }) => sum + amount,
                0
              );

              return (
                <div key={target} className={styles.cannibalizeTarget}>
                  <h4>
                    {t('repair.panel.cannibalizeTarget', {
                      system: getSystemName(target),
                      current: Math.round(targetCond),
                      target: REPAIR_CONFIG.EMERGENCY_PATCH_TARGET,
                    })}
                  </h4>
                  <p>{t('repair.panel.cannibalizeNeed', { required })}</p>
                  {donors.map(({ system: donorSys, max: maxDonation }) => {
                    const donorCond = getSystemCondition(condition, donorSys);
                    const currentAlloc = allocation[donorSys] || 0;

                    return (
                      <div key={donorSys} className={styles.donorRow}>
                        <label>
                          {t('repair.panel.donor', {
                            system: getSystemName(donorSys),
                            condition: Math.round(donorCond),
                            max: maxDonation,
                          })}
                        </label>
                        <div className={styles.donorSliderGroup}>
                          <input
                            type="range"
                            min={0}
                            max={maxDonation}
                            value={currentAlloc}
                            aria-label={t('repair.panel.donorLabel', {
                              system: getSystemName(donorSys),
                            })}
                            onChange={(e) =>
                              setCannibalizeAllocation((prev) => ({
                                ...prev,
                                [target]: {
                                  ...prev[target],
                                  [donorSys]: parseInt(e.target.value),
                                },
                              }))
                            }
                          />
                          <span>
                            {t('common.percent', { value: currentAlloc })}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                  <button
                    className={`${styles.repairBtn} ${styles.cannibalizeBtn}`}
                    onClick={() => handleCannibalize(target, donations)}
                    disabled={
                      !game.validateCannibalize(target, donations).valid
                    }
                  >
                    {t('repair.panel.cannibalizeButton', {
                      allocated: totalAllocated,
                      required,
                    })}
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {/* NPC Discount Section */}
        {bestDiscount.discount > 0 && (
          <div className={styles.repairSection}>
            <h3>{t('repair.panel.npcDiscountHeading')}</h3>
            <div>
              <div>
                <p>
                  {withElements(t, 'repair.panel.npcDiscount', {
                    npc: <strong>{bestDiscount.npcName}</strong>,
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
                  <em>{t('repair.panel.discountIncluded')}</em>
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Free Repair Section */}
        <div className={styles.repairSection}>
          <h3>{t('repair.panel.freeRepair')}</h3>
          {freeRepairOptions.length > 0 ? (
            <div className={styles.freeRepairOptions}>
              {freeRepairOptions.map(({ npc, availability }) => {
                const currentHull = condition.hull;
                const maxHull = SHIP_CONFIG.CONDITION_BOUNDS.MAX;
                const hullDamagePercent = maxHull - currentHull;
                const actualRepairPercent = Math.round(
                  Math.min(hullDamagePercent, availability.maxHullPercent)
                );

                const tierLabel =
                  availability.tier === 'family'
                    ? t('repair.panel.tier.family')
                    : t('repair.panel.tier.trusted');

                return (
                  <div key={npc.id} className={styles.freeRepairOption}>
                    <div className={styles.freeRepairInfo}>
                      <h4>
                        {t('npc.nameWithRole', {
                          name: npcName(npc.id),
                          role: npcRole(npc.id),
                        })}
                      </h4>
                      <div className={styles.freeRepairDetails}>
                        <p className={styles.tierInfo}>
                          <strong>{tierLabel}</strong>{' '}
                          {t('repair.panel.tierLimit', {
                            percent: availability.maxHullPercent,
                          })}
                        </p>
                        <p className={styles.limitationInfo}>
                          <em>{t('repair.panel.oncePerVisit')}</em>
                        </p>
                        {actualRepairPercent > 0 ? (
                          <p className={styles.repairAmount}>
                            {withElements(t, 'repair.panel.willRepair', {
                              percent: (
                                <strong>
                                  {t('common.percent', {
                                    value: actualRepairPercent,
                                  })}
                                </strong>
                              ),
                            })}
                          </p>
                        ) : (
                          <p className={styles.noDamage}>
                            {t('repair.panel.noDamage')}
                          </p>
                        )}
                      </div>
                    </div>
                    <button
                      className={styles.freeRepairBtn}
                      onClick={() => handleFreeRepair(npc.id)}
                      disabled={actualRepairPercent <= 0}
                    >
                      {t('repair.panel.getFreeRepair')}
                    </button>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className={styles.freeRepairUnavailable}>
              {npcsAtSystem.length > 0 ? (
                <div>
                  <h4>{t('repair.panel.requirementsHeading')}</h4>
                  <div className={styles.npcStatusList}>
                    {npcsAtSystem.map((npc) => {
                      const availability = game.canGetFreeRepair(npc.id);
                      return (
                        <div key={npc.id} className={styles.npcStatusItem}>
                          <div className={styles.npcInfo}>
                            {withElements(
                              t,
                              'npc.nameWithRole',
                              {
                                name: <strong>{npcName(npc.id)}</strong>,
                              },
                              { role: npcRole(npc.id) }
                            )}
                          </div>
                          <div className={styles.statusMessage}>
                            {availability.reason ||
                              t('repair.panel.requirementsNotMet')}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  <div className={styles.tierRequirements}>
                    <p>
                      <strong>{t('repair.panel.tierRequirements')}</strong>
                    </p>
                    <ul>
                      <li>
                        <strong>{t('repair.panel.tier.trusted')}</strong>{' '}
                        {t('repair.panel.tierLimitPerVisit', {
                          percent:
                            NPC_BENEFITS_CONFIG.FREE_REPAIR_LIMITS.trusted,
                        })}
                      </li>
                      <li>
                        <strong>{t('repair.panel.tier.family')}</strong>{' '}
                        {t('repair.panel.tierLimitPerVisit', {
                          percent:
                            NPC_BENEFITS_CONFIG.FREE_REPAIR_LIMITS.family,
                        })}
                      </li>
                    </ul>
                  </div>
                </div>
              ) : (
                <p className={styles.noNpcs}>{t('repair.panel.noNpcs')}</p>
              )}
            </div>
          )}
        </div>

        {/* Validation Message */}
        {validationMessage && (
          <div
            className={`${validationStyles.validationMessage} ${validationClass}`}
            role="alert"
          >
            {messageText(t, validationMessage)}
          </div>
        )}
      </div>

      <div className={styles.repairActions}>
        <button
          className={`${buttonStyles.stationBtn} ${buttonStyles.secondary}`}
          onClick={onClose}
        >
          {t('repair.panel.back')}
        </button>
      </div>
    </div>
  );
}
