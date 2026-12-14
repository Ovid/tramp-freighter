import { useState } from 'react';

import {
  NPC_BENEFITS_CONFIG,
  REPAIR_CONFIG,
  SHIP_CONFIG,
} from '@game/constants';
import { EVENT_NAMES } from '@game/event-names.js';
import { formatCredits, toPercent } from '@game/utils/string-utils.js';
import { useGameAction } from '@hooks/useGameAction';
import { useGameEvent } from '@hooks/useGameEvent';
import { useStarData } from '@hooks/useStarData';

import { Portrait } from '@components/portraits/Portrait.jsx';
import { getPortraitUrl } from '@components/portraits/portrait-url.js';
import buttonStyles from '@components/styles/button.module.css';
import portraitStyles from '@components/styles/portrait.module.css';
import validationStyles from '@components/styles/validation.module.css';

import { getSystemCondition, getSystemName } from './repairUtils';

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
  const starData = useStarData();
  const shipCondition = useGameEvent(EVENT_NAMES.SHIP_CONDITION_CHANGED);
  // Unread, but the repair checks below depend on credits, so a credit
  // change has to re-render the panel
  useGameEvent(EVENT_NAMES.CREDITS_CHANGED);
  const currentSystemId = useGameEvent(EVENT_NAMES.LOCATION_CHANGED);
  const missions = useGameEvent(EVENT_NAMES.MISSIONS_CHANGED);
  // Subscribed only to re-render free repair tiers when rep changes
  useGameEvent(EVENT_NAMES.NPCS_CHANGED);
  const {
    repair,
    repairAll,
    getRepairCost,
    getRepairAllCost,
    validateRepair,
    validateRepairAll,
    validateEmergencyPatch,
    canGetFreeRepair,
    applyFreeRepair,
    applyEmergencyPatch,
    getCannibalizePlan,
    validateCannibalize,
    cannibalizeSystem,
    getNPCsHere,
    getBestServiceDiscount,
  } = useGameAction();

  const [validationMessage, setValidationMessage] = useState(
    /** @type {string|null} */ ('')
  );
  const [validationClass, setValidationClass] = useState('');
  const [cannibalizeAllocation, setCannibalizeAllocation] = useState(
    // By target, then donor: two critical systems can draw on the same donor
    /** @type {Partial<Record<ShipSystem, Partial<Record<ShipSystem, number>>>>} */ ({})
  );

  // Use Bridge Pattern to get ship condition
  const condition = shipCondition;

  // Get NPCs at current location for free repair checks
  const npcsAtSystem = getNPCsHere();

  // Check for available free repairs from any NPC at this location
  const freeRepairOptions = npcsAtSystem
    .map((npc) => {
      const freeRepairAvailability = canGetFreeRepair(npc.id);
      return {
        npc,
        availability: freeRepairAvailability,
      };
    })
    .filter((option) => option.availability.available);

  const bestDiscount = getBestServiceDiscount('repair');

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
    const repairOutcome = repair(systemType, amount, bestDiscount.discount);

    if (!repairOutcome.success) {
      setValidationMessage(`Repair failed: ${repairOutcome.reason}`);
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
    const repairOutcome = applyFreeRepair(npcId, hullDamagePercent);

    if (repairOutcome.success) {
      setValidationMessage(`Free repair completed: ${repairOutcome.message}`);
      setValidationClass(validationStyles.success);
    } else {
      setValidationMessage(`Free repair failed: ${repairOutcome.reason}`);
      setValidationClass(validationStyles.error);
    }
  };

  /** @param {ShipSystem} systemType */
  const handleEmergencyPatch = (systemType) => {
    const result = applyEmergencyPatch(systemType, bestDiscount.discount);
    if (result.success) {
      setValidationMessage(
        `Emergency patch applied to ${getSystemName(systemType)}. +${REPAIR_CONFIG.EMERGENCY_PATCH_DAYS_PENALTY} days.`
      );
      setValidationClass(validationStyles.warning);
    } else {
      setValidationMessage(`Emergency patch failed: ${result.reason}`);
      setValidationClass(validationStyles.error);
    }
  };

  /**
   * @param {ShipSystem} targetType
   * @param {Array<{system: ShipSystem, amount: number}>} donations
   */
  const handleCannibalize = (targetType, donations) => {
    const result = cannibalizeSystem(targetType, donations);
    if (result.success) {
      setValidationMessage(
        `Cannibalized systems to patch ${getSystemName(targetType)}.`
      );
      setValidationClass(validationStyles.warning);
      setCannibalizeAllocation({});
    } else {
      setValidationMessage(`Cannibalization failed: ${result.reason}`);
      setValidationClass(validationStyles.error);
    }
  };

  const handleRepairAll = () => {
    const repairOutcome = repairAll(bestDiscount.discount);
    if (repairOutcome.success) {
      setValidationMessage('');
      setValidationClass('');
    } else {
      setValidationMessage(repairOutcome.reason);
      setValidationClass(validationStyles.error);
    }
  };

  /**
   * @param {ShipSystem} systemType
   * @param {string} label
   * @param {string} barClass
   */
  const renderConditionItem = (systemType, label, barClass) => {
    const currentCondition = getSystemCondition(condition, systemType);

    return (
      <div className={styles.conditionItem}>
        <div className={styles.conditionHeader}>
          <span className={styles.conditionLabel}>{label}:</span>
          <span className={styles.conditionValue}>
            {Math.round(currentCondition)}%
          </span>
        </div>
        <div className={styles.conditionBarContainer}>
          <div
            className={`${styles.conditionBar} ${barClass}`}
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
          <p>Fully repaired</p>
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
            const finalCost = getRepairCost(
              systemType,
              amount,
              currentCondition,
              bestDiscount.discount
            );
            const buttonText = isFull
              ? `Full (${formatCredits(finalCost)})`
              : `+${amount}% (${formatCredits(finalCost)})`;

            const disabled = !validateRepair(
              systemType,
              amount,
              bestDiscount.discount
            ).valid;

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

  const finalTotalCost = getRepairAllCost(bestDiscount.discount);

  const repairAllDisabled = !validateRepairAll(bestDiscount.discount).valid;
  const patchableSystems = REPAIR_CONFIG.SYSTEMS.filter(
    (sys) => validateEmergencyPatch(sys, bestDiscount.discount).valid
  );
  const cannibalizePlans = REPAIR_CONFIG.SYSTEMS.flatMap((target) => {
    const plan = getCannibalizePlan(target);
    return plan ? [{ target, ...plan }] : [];
  });

  const currentSystem = starData.find((s) => s.id === currentSystemId);

  if (!currentSystem) {
    return (
      <div id="repair-panel" className={`${styles.panel} ${styles.visible}`}>
        <button
          className={styles.closeBtn}
          onClick={onClose}
          aria-label="Close repair panel"
        >
          ×
        </button>
        <h2>Repairs - Error</h2>
        <div className={styles.repairContent}>
          <div
            className={`${validationStyles.validationMessage} ${validationStyles.error}`}
          >
            System data error: Unable to load repair panel. Please restart the
            game.
          </div>
        </div>
        <div className={styles.repairActions}>
          <button
            className={`${buttonStyles.stationBtn} ${buttonStyles.secondary}`}
            onClick={onClose}
          >
            Back to Station
          </button>
        </div>
      </div>
    );
  }

  const currentSystemName = currentSystem.name;

  return (
    <div id="repair-panel" className={`${styles.panel} ${styles.visible}`}>
      <button
        className={styles.closeBtn}
        onClick={onClose}
        aria-label="Close repair panel"
      >
        ×
      </button>
      <h2>
        Repairs - <span>{currentSystemName}</span>
      </h2>
      <Portrait
        src={getPortraitUrl('scene', 'service_repair')}
        className={portraitStyles.sceneBanner}
      />

      <div className={styles.repairContent}>
        {/* Ship Condition Status Section */}
        <div className={styles.repairSection}>
          <h3>Ship Condition</h3>
          <div className={styles.conditionStatus}>
            {renderConditionItem('hull', 'Hull Integrity', styles.hullBar)}
            {renderConditionItem('engine', 'Engine', styles.engineBar)}
            {renderConditionItem(
              'lifeSupport',
              'Life Support',
              styles.lifeSupportBar
            )}
          </div>
        </div>

        {/* Repair Options Section */}
        <div className={styles.repairSection}>
          <h3>Repair Options</h3>
          <div className={styles.repairOptions}>
            {renderSystemRepair('hull', 'Hull Integrity')}
            {renderSystemRepair('engine', 'Engine')}
            {renderSystemRepair('lifeSupport', 'Life Support')}

            {/* Repair All Option */}
            <div className={styles.repairAllSection}>
              <button
                className={styles.repairAllBtn}
                onClick={handleRepairAll}
                disabled={repairAllDisabled}
              >
                Repair All to Full ({formatCredits(finalTotalCost)})
              </button>
            </div>
          </div>
        </div>

        {/* Emergency Patch Section */}
        {patchableSystems.length > 0 && (
          <div className={`${styles.repairSection} ${styles.emergencySection}`}>
            <h3>Emergency Patch</h3>
            <p className={styles.emergencyWarning}>
              Jury-rig repairs to minimum flight condition. Takes{' '}
              {REPAIR_CONFIG.EMERGENCY_PATCH_DAYS_PENALTY} days per system.
              {/* The delay lowers passenger satisfaction, and their fare */}
              {missions?.active.some((job) => job.type === 'passenger') &&
                ' Your passengers will be upset by the delay (lower fare).'}
            </p>
            {patchableSystems.map((sys) => (
              <button
                key={sys}
                className={`${styles.repairBtn} ${styles.emergencyBtn}`}
                onClick={() => handleEmergencyPatch(sys)}
              >
                Emergency Patch {getSystemName(sys)} (+
                {REPAIR_CONFIG.EMERGENCY_PATCH_DAYS_PENALTY} days)
              </button>
            ))}
          </div>
        )}

        {/* Cannibalize Section */}
        {cannibalizePlans.length > 0 && (
          <div className={styles.repairSection}>
            <h3>Cannibalize Systems</h3>
            <p className={styles.cannibalizeWarning}>
              Sacrifice parts from other systems. 50% waste penalty (1.5x cost).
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
                    Repair {getSystemName(target)} ({Math.round(targetCond)}% →{' '}
                    {REPAIR_CONFIG.EMERGENCY_PATCH_TARGET}%)
                  </h4>
                  <p>Need {required}% from donors:</p>
                  {donors.map(({ system: donorSys, max: maxDonation }) => {
                    const donorCond = getSystemCondition(condition, donorSys);
                    const currentAlloc = allocation[donorSys] || 0;

                    return (
                      <div key={donorSys} className={styles.donorRow}>
                        <label>
                          {getSystemName(donorSys)} ({Math.round(donorCond)}%,
                          max {maxDonation}%)
                        </label>
                        <div className={styles.donorSliderGroup}>
                          <input
                            type="range"
                            min={0}
                            max={maxDonation}
                            value={currentAlloc}
                            aria-label={`Cannibalize ${getSystemName(donorSys)}`}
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
                          <span>{currentAlloc}%</span>
                        </div>
                      </div>
                    );
                  })}
                  <button
                    className={`${styles.repairBtn} ${styles.cannibalizeBtn}`}
                    onClick={() => handleCannibalize(target, donations)}
                    disabled={!validateCannibalize(target, donations).valid}
                  >
                    Cannibalize ({totalAllocated}/{required}%)
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {/* NPC Discount Section */}
        {bestDiscount.discount > 0 && (
          <div className={styles.repairSection}>
            <h3>NPC Discount Applied</h3>
            <div>
              <div>
                <p>
                  <strong>{bestDiscount.npcName}</strong> is providing a{' '}
                  <strong>{toPercent(bestDiscount.discount)}%</strong> discount
                  on repair services.
                </p>
                <p>
                  <em>All repair prices shown above include this discount.</em>
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Free Repair Section */}
        <div className={styles.repairSection}>
          <h3>Free Repair</h3>
          {freeRepairOptions.length > 0 ? (
            <div className={styles.freeRepairOptions}>
              {freeRepairOptions.map(({ npc, availability }) => {
                const currentHull = condition.hull;
                const maxHull = SHIP_CONFIG.CONDITION_BOUNDS.MAX;
                const hullDamagePercent = maxHull - currentHull;
                const actualRepairPercent = Math.round(
                  Math.min(hullDamagePercent, availability.maxHullPercent)
                );

                // Get tier name for display
                const tierName =
                  availability.maxHullPercent ===
                  NPC_BENEFITS_CONFIG.FREE_REPAIR_LIMITS.family
                    ? 'Family'
                    : 'Trusted';

                return (
                  <div key={npc.id} className={styles.freeRepairOption}>
                    <div className={styles.freeRepairInfo}>
                      <h4>
                        {npc.name} ({npc.role})
                      </h4>
                      <div className={styles.freeRepairDetails}>
                        <p className={styles.tierInfo}>
                          <strong>{tierName} Tier:</strong> Up to{' '}
                          {availability.maxHullPercent}% hull damage repair
                        </p>
                        <p className={styles.limitationInfo}>
                          <em>Once per visit limitation</em>
                        </p>
                        {actualRepairPercent > 0 ? (
                          <p className={styles.repairAmount}>
                            Will repair: <strong>{actualRepairPercent}%</strong>{' '}
                            hull damage
                          </p>
                        ) : (
                          <p className={styles.noDamage}>
                            No hull damage to repair
                          </p>
                        )}
                      </div>
                    </div>
                    <button
                      className={styles.freeRepairBtn}
                      onClick={() => handleFreeRepair(npc.id)}
                      disabled={actualRepairPercent <= 0}
                    >
                      Get Free Repair
                    </button>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className={styles.freeRepairUnavailable}>
              {npcsAtSystem.length > 0 ? (
                <div>
                  <h4>Free Repair Requirements</h4>
                  <div className={styles.npcStatusList}>
                    {npcsAtSystem.map((npc) => {
                      const availability = canGetFreeRepair(npc.id);
                      return (
                        <div key={npc.id} className={styles.npcStatusItem}>
                          <div className={styles.npcInfo}>
                            <strong>{npc.name}</strong> ({npc.role})
                          </div>
                          <div className={styles.statusMessage}>
                            {availability.reason || 'Requirements not met'}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  <div className={styles.tierRequirements}>
                    <p>
                      <strong>Tier Requirements:</strong>
                    </p>
                    <ul>
                      <li>
                        <strong>Trusted Tier:</strong> Up to 10% hull damage
                        repair (once per visit)
                      </li>
                      <li>
                        <strong>Family Tier:</strong> Up to 25% hull damage
                        repair (once per visit)
                      </li>
                    </ul>
                  </div>
                </div>
              ) : (
                <p className={styles.noNpcs}>
                  No NPCs available at this station for free repairs.
                </p>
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
            {validationMessage}
          </div>
        )}
      </div>

      <div className={styles.repairActions}>
        <button
          className={`${buttonStyles.stationBtn} ${buttonStyles.secondary}`}
          onClick={onClose}
        >
          Back to Station
        </button>
      </div>
    </div>
  );
}
