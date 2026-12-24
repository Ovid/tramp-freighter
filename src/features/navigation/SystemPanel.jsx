/**
 * @fileoverview The panel for one star system: its details, its wormhole
 * connections, and the jump to it.
 */

import { useEffect, useId, useRef, useState } from 'react';

import { useGame } from '@context/GameContext';
import { useNotificationContext } from '@context/NotificationContext';
import { useStarmap } from '@context/StarmapContext';
import { REGION_TRADE } from '@game/constants/economy.js';
import { EVENT_NAMES } from '@game/event-names.js';
import { ACTIVE_EVENT_DISPLAY_EVENTS } from '@game/state/managers/events.js';
import { PREVIEW_JUMP_EVENTS } from '@game/state/managers/navigation.js';
import { goodName, ownStarName, starName } from '@game/utils/display-names.js';
import { calculateDistanceFromSol } from '@game/utils/navigation-formulas.js';
import { getRegion } from '@game/utils/regions.js';
import { restrictedGoods } from '@game/utils/restricted-goods.js';
import { hasShipEffect } from '@game/utils/ship-effects.js';
import { getCompanions, starKind } from '@game/utils/star-systems';
import {
  eventTimeLeft,
  pluralizeDays,
  toPercent,
} from '@game/utils/string-utils.js';
import { useDangerZone } from '@hooks/useDangerZone';
import { restoreFocus } from '@hooks/useFocusTrap';
import { useGameEvents, useInGameEvent } from '@hooks/useGameEvent';
import { useJumpValidation } from '@hooks/useJumpValidation';
import { useT } from '@hooks/useLocale.js';
import { useStarData } from '@hooks/useStarData';

import { Modal } from '@components/Modal';
import { Portrait } from '@components/portraits/Portrait.jsx';
import { getPortraitUrl } from '@components/portraits/portrait-url.js';
import portraitStyles from '@components/styles/portrait.module.css';
import { DangerWarningDialog } from '@features/danger/DangerWarningDialog';

import styles from './SystemPanel.module.css';

/**
 * Lists every star in a multi-star system; renders nothing for a lone star.
 *
 * @param {object} props
 * @param {import('@game/state/game-state').StarSystem} props.star
 * @param {import('@game/state/game-state').StarSystem[]} props.starData
 */
function SystemStars({ star, starData }) {
  const t = useT();
  const companions = getCompanions(starData, star.id);
  if (companions.length === 0) return null;
  return (
    <div className={`${styles.systemProperty} ${styles.systemStars}`}>
      <span className={styles.label}>{t('navigation.systemPanel.stars')}</span>
      <ul className={styles.value} role="list">
        {[star, ...companions].map((s) => (
          <li key={s.id}>
            {t('navigation.systemPanel.starEntry', {
              name: ownStarName(s.id),
              type: s.type,
              kind: starKind(s.type),
            })}
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * SystemPanel displays information about a system.
 *
 * When viewing current system: Shows system info with connected systems
 * When viewing different system: Shows jump information with jump button
 *
 * @param {Object} props
 * @param {number} props.viewingSystemId - ID of the system being viewed
 * @param {(keepSelection?: boolean) => void} props.onClose - Callback to close the panel
 * @param {() => void} props.onJumpStart - Callback when jump starts (before animation)
 * @param {() => void} props.onJumpComplete - Callback after successful jump
 */
export function SystemPanel({
  viewingSystemId,
  onClose,
  onJumpStart,
  onJumpComplete,
}) {
  const game = useGame();
  const t = useT();
  const starData = useStarData();
  const currentSystemId = useInGameEvent(EVENT_NAMES.LOCATION_CHANGED);
  const upgrades = useInGameEvent(EVENT_NAMES.UPGRADES_CHANGED);
  const quirks = useInGameEvent(EVENT_NAMES.QUIRKS_CHANGED);
  useGameEvents(PREVIEW_JUMP_EVENTS);
  const notifications = useNotificationContext();
  const { selectStarById } = useStarmap();
  const dangerZone = useDangerZone(viewingSystemId);
  const currentDay = useInGameEvent(EVENT_NAMES.TIME_CHANGED);
  useGameEvents(ACTIVE_EVENT_DISPLAY_EVENTS);
  const preferences = useInGameEvent(EVENT_NAMES.PREFERENCES_CHANGED);
  const jumpWarningsEnabled = preferences.jumpWarningsEnabled ?? true;
  const headingId = useId();
  const headingRef = useRef(/** @type {HTMLHeadingElement|null} */ (null));

  // The step is a dependency so a panel already open counts when it arrives
  const { tutorialStep } = preferences;
  useEffect(() => {
    game.reportSystemViewed(viewingSystemId);
  }, [game, viewingSystemId, tutorialStep]);

  const validation = useJumpValidation(viewingSystemId);

  // State for danger warning dialog
  const [showDangerWarning, setShowDangerWarning] = useState(false);

  // State for critical damage modal
  const [showCriticalDamageModal, setShowCriticalDamageModal] = useState(false);
  const isCriticalDamageError =
    validation && !validation.valid && validation.code === 'critical_damage';

  // Auto-show critical damage modal on the first target selected. After that
  // the inline error is enough; reopening it on every pick interrupts route
  // planning.
  const [criticalDamageShown, setCriticalDamageShown] = useState(false);
  const modalKey = `${viewingSystemId}:${currentSystemId}:${isCriticalDamageError}`;
  const [prevModalKey, setPrevModalKey] = useState(
    /** @type {string|null} */ (null)
  );
  if (modalKey !== prevModalKey) {
    setPrevModalKey(modalKey);
    const isTargetSystem = viewingSystemId !== currentSystemId;
    if (isTargetSystem && isCriticalDamageError && !criticalDamageShown) {
      setCriticalDamageShown(true);
      setShowCriticalDamageModal(true);
    } else {
      setShowCriticalDamageModal(false);
    }
  }

  // Runs before the heading-focus effect below, so it records the opener.
  useEffect(() => {
    const opener = document.activeElement;
    return () => restoreFocus(opener);
  }, []);

  // Picking a connected system replaces the button that had focus, which would
  // drop keyboard users to <body>. Leave canvas focus alone so arrow-key
  // rotation keeps working after a mouse pick.
  useEffect(() => {
    if (document.activeElement?.closest('[data-starmap]')) return;
    headingRef.current?.focus();
  }, [viewingSystemId]);

  // Get system data
  const viewingSystem = starData.find((s) => s.id === viewingSystemId);
  const currentSystem = starData.find((s) => s.id === currentSystemId);

  if (!viewingSystem || !currentSystem) {
    return null;
  }

  const isCurrentSystem = viewingSystemId === currentSystemId;

  const handleJump = async () => {
    if (!validation.valid) return;

    // Check if this is a dangerous system that requires warning
    const isDangerous =
      dangerZone === 'contested' || dangerZone === 'dangerous';

    if (isDangerous && jumpWarningsEnabled) {
      setShowDangerWarning(true);
      return; // Stop here and wait for user decision
    }

    // If not dangerous, proceed directly
    await executeJumpAfterConfirmation();
  };

  const executeJumpAfterConfirmation = async () => {
    // Close panel immediately so user can see the jump animation
    // Pass true to indicate we're jumping (don't deselect star)
    onClose(true); // true = keep selection ring visible

    if (onJumpStart) {
      onJumpStart();
    }

    // The panel is already closed, so a toast is the only place to say why.
    try {
      const result = await game.executeJump(viewingSystemId);
      if (result && !result.success) {
        notifications?.showError(
          t('navigation.systemPanel.jumpFailed', { reason: result.reason })
        );
      }
      // The running jump completes itself when its animation ends
      if (result?.reasonKey === 'game.nav.alreadyJumping') return;
    } catch (error) {
      console.error('Jump failed:', error);
      // Location may already have changed: state updates before the animation
      notifications?.showError(t('navigation.systemPanel.jumpError'));
    }
    onJumpComplete?.();
  };

  const handleDangerWarningProceed = () => {
    setShowDangerWarning(false);
    executeJumpAfterConfirmation();
  };

  const handleDangerWarningCancel = () => {
    setShowDangerWarning(false);
  };

  // The root keeps the same shape in both views so React updates it in place
  // rather than remounting it when the player switches systems.
  return (
    <>
      {!isCurrentSystem && showDangerWarning && (
        <DangerWarningDialog
          destinationSystemId={viewingSystemId}
          destinationSystemName={starName(viewingSystemId)}
          onProceed={handleDangerWarningProceed}
          onCancel={handleDangerWarningCancel}
        />
      )}
      {!isCurrentSystem && (
        <Modal
          isOpen={showCriticalDamageModal}
          onClose={() => setShowCriticalDamageModal(false)}
          title={t('navigation.systemPanel.shipDamaged')}
          showCloseButton={false}
        >
          <p>{validation.reason}</p>
          <p>{t('navigation.systemPanel.dockForRepairs')}</p>
          <button
            className={styles.modalBtn}
            onClick={() => setShowCriticalDamageModal(false)}
          >
            {t('navigation.systemPanel.understood')}
          </button>
        </Modal>
      )}
      {/* Escape from any control inside closes the panel, like other panels */}
      {/* eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions */}
      <section
        className={styles.systemPanel}
        data-panel
        aria-labelledby={headingId}
        onKeyDown={(e) => {
          // Other panels and dialogs close on Escape; match them. Dialogs
          // render beside this section, so their Escape never reaches here,
          // but a held key repeats here once a dialog returns focus.
          if (e.key === 'Escape' && !e.repeat) onClose();
        }}
      >
        <div className={styles.systemPanelHeader}>
          <h2 id={headingId} ref={headingRef} tabIndex={-1}>
            {starName(viewingSystemId)}
          </h2>
          <button
            className={styles.closeBtn}
            onClick={() => onClose()}
            aria-label={t('navigation.systemPanel.close', {
              name: starName(viewingSystemId),
            })}
          >
            ×
          </button>
        </div>

        <div className={styles.systemPanelContent}>
          <SystemDetails
            system={viewingSystem}
            starData={starData}
            dangerZone={dangerZone}
          />
          {isCurrentSystem ? (
            <ConnectedSystems
              game={game}
              currentSystem={currentSystem}
              starData={starData}
              showEvents={hasShipEffect('eventVisibility', quirks, upgrades)}
              currentDay={currentDay}
              selectStarById={selectStarById}
            />
          ) : (
            <JumpSection
              validation={validation}
              onJump={handleJump}
              destinationId={viewingSystemId}
              dangerZone={dangerZone}
            />
          )}
        </div>
      </section>
    </>
  );
}

/**
 * @param {object} props
 * @param {import('@game/state/game-state').StarSystem} props.system
 * @param {import('@game/state/game-state').StarSystem[]} props.starData
 * @param {import('@game/state/game-state').DangerZone} props.dangerZone
 */
function SystemDetails({ system, starData, dangerZone }) {
  const t = useT();
  const region = getRegion(system);
  return (
    <div className={styles.systemDetails}>
      <Portrait
        src={getPortraitUrl('star', system.type.charAt(0))}
        className={`${portraitStyles.sceneBanner} ${portraitStyles.starBanner}`}
      />
      <div className={styles.systemProperty}>
        <span className={styles.label}>
          {t('navigation.systemPanel.spectralClass')}
        </span>
        <span className={styles.value}>
          {t('navigation.systemPanel.spectralValue', {
            type: system.type,
            kind: starKind(system.type),
          })}
        </span>
      </div>
      <SystemStars star={system} starData={starData} />
      <div className={styles.systemProperty}>
        <span className={styles.label}>
          {t('navigation.systemPanel.wormholes')}
        </span>
        <span className={styles.value}>{system.wh}</span>
      </div>
      <div className={styles.systemProperty}>
        <span className={styles.label}>
          {t('navigation.systemPanel.distanceFromSol')}
        </span>
        <span className={styles.value}>
          {t('nav.distance', { distance: calculateDistanceFromSol(system) })}{' '}
          <abbr title={t('nav.lightYears')}>{t('nav.lightYearsAbbr')}</abbr>
        </span>
      </div>
      <div className={styles.systemProperty}>
        <span className={styles.label}>
          {t('navigation.systemPanel.securityLevel')}
        </span>
        <span className={`${styles.value} ${styles[`danger-${dangerZone}`]}`}>
          {t('navigation.systemPanel.dangerZone', { zone: dangerZone })}
        </span>
      </div>
      {region && (
        <div className={`${styles.systemProperty} ${styles.regionProperty}`}>
          <Portrait
            src={getPortraitUrl('icon', `region_${region}`)}
            className={portraitStyles.portraitThumb}
          />
          <span className={styles.label}>
            {t('navigation.systemPanel.region.label')}
          </span>
          <span className={styles.regionText}>
            {t('navigation.systemPanel.region', {
              region: t(`region.${region}.name`),
              character: t(`region.${region}.character`),
              cheap: goodName(REGION_TRADE[region].cheap),
              dear: goodName(REGION_TRADE[region].dear),
            })}
          </span>
        </div>
      )}
      <div className={styles.systemProperty}>
        <span className={styles.label}>
          {t('navigation.systemPanel.station')}
        </span>
        <span className={styles.value}>
          {t(
            system.st > 0
              ? 'navigation.systemPanel.stationAvailable'
              : 'navigation.systemPanel.stationNone'
          )}
        </span>
      </div>
      <div className={styles.systemProperty}>
        <span className={styles.label}>
          {t('navigation.systemPanel.network')}
        </span>
        <span className={styles.value}>
          {t(
            system.r === 1
              ? 'navigation.systemPanel.onNetwork'
              : 'navigation.systemPanel.offNetwork'
          )}
        </span>
      </div>
    </div>
  );
}

/**
 * @param {object} props
 * @param {ReturnType<typeof useJumpValidation>} props.validation
 * @param {() => void} props.onJump
 * @param {number} props.destinationId
 * @param {import('@game/state/game-state').DangerZone} props.dangerZone
 */
function JumpSection({ validation, onJump, destinationId, dangerZone }) {
  const errorId = useId();
  const t = useT();
  const game = useGame();
  const cargo = useInGameEvent(EVENT_NAMES.CARGO_CHANGED);
  // Re-render trigger only: standing moves the inspection chance
  useInGameEvent(EVENT_NAMES.FACTION_REP_CHANGED);
  const { inspectionChance } = game.previewEncounterChances(destinationId);
  const restricted = restrictedGoods(cargo, dangerZone, destinationId);
  return (
    <>
      <div className={styles.systemDivider}></div>

      {/* Validation returns zero placeholders when unconnected; showing them reads as a free jump */}
      {validation.code !== 'no_connection' && (
        <div className={styles.jumpInformation}>
          <div className={styles.jumpInfoRow}>
            <span className={styles.label}>
              {t('navigation.systemPanel.jumpDistance')}
            </span>
            <span className={styles.value}>
              {t('nav.distance', { distance: validation.distance })}{' '}
              <abbr title={t('nav.lightYears')}>{t('nav.lightYearsAbbr')}</abbr>
            </span>
          </div>
          <div className={styles.jumpInfoRow}>
            <span className={styles.label}>
              {t('navigation.systemPanel.fuelCost')}
            </span>
            <span className={styles.value}>{validation.fuelCost}</span>
          </div>
          <div className={styles.jumpInfoRow}>
            <span className={styles.label}>
              {t('navigation.systemPanel.jumpTime')}
            </span>
            <span className={styles.value}>
              {pluralizeDays(validation.jumpTime)}
            </span>
          </div>
          <div className={styles.jumpInfoRow}>
            <span className={styles.label}>
              {t('navigation.systemPanel.customsChance')}
            </span>
            <span className={styles.value}>
              {t('common.percent', { value: toPercent(inspectionChance) })}
            </span>
          </div>
          {restricted.map((good) => (
            <div key={good} className={styles.restrictedGood}>
              {t('danger.warning.restrictedGood', { good: goodName(good) })}
            </div>
          ))}
        </div>
      )}

      {!validation.valid && (
        <div id={errorId} className={styles.jumpError} role="alert">
          {validation.reason}
        </div>
      )}

      <button
        className={styles.jumpBtn}
        onClick={onJump}
        disabled={!validation.valid}
        aria-describedby={validation.valid ? undefined : errorId}
      >
        {t('navigation.systemPanel.jump')}
      </button>
    </>
  );
}

/**
 * @param {object} props
 * @param {import('@game/state/game-coordinator.js').GameCoordinator} props.game
 * @param {import('@game/state/game-state').StarSystem} props.currentSystem
 * @param {import('@game/state/game-state').StarSystem[]} props.starData
 * @param {boolean} props.showEvents - Whether the ship sees events in
 *   connected systems
 * @param {number} props.currentDay
 * @param {(systemId: number) => void} props.selectStarById
 */
function ConnectedSystems({
  game,
  currentSystem,
  starData,
  showEvents,
  currentDay,
  selectStarById,
}) {
  const idPrefix = useId();
  const t = useT();

  const connectedSystems = game
    .getConnectedSystems(currentSystem.id)
    .flatMap((id) => {
      const system = starData.find((s) => s.id === id);
      if (!system) return [];
      const { distance, fuelCost, jumpTime } = game.previewJump(id);
      return [{ ...system, distance, fuelCost, jumpTime }];
    })
    .sort((a, b) => a.distance - b.distance);

  return (
    <div className={styles.connectedSystems}>
      <h3 id={`${idPrefix}-heading`} className={styles.connectionsHeading}>
        {t('navigation.systemPanel.connections')}
      </h3>
      {connectedSystems.length === 0 ? (
        <p className={styles.noConnections}>
          {t('navigation.systemPanel.noConnections')}
        </p>
      ) : (
        <ul
          className={styles.connectionsList}
          aria-labelledby={`${idPrefix}-heading`}
        >
          {connectedSystems.map((system) => {
            const destinationEvent = showEvents
              ? game.getActiveEventForSystem(system.id)
              : null;
            const destinationEventType = destinationEvent
              ? game.getEventType(destinationEvent.type)
              : null;
            const timeLeft = eventTimeLeft(destinationEvent, currentDay);

            const days = pluralizeDays(system.jumpTime);
            const hasEvent =
              destinationEvent && destinationEventType && timeLeft;
            const ids = `${idPrefix}-${system.id}`;

            // Name the button by system only; the stats and any event become
            // its description so each Tab doesn't read a paragraph.
            return (
              <li key={system.id}>
                <button
                  className={styles.connectionItem}
                  aria-labelledby={`${ids}-name`}
                  aria-describedby={
                    hasEvent ? `${ids}-details ${ids}-event` : `${ids}-details`
                  }
                  onClick={() => {
                    if (selectStarById) {
                      selectStarById(system.id);
                    }
                  }}
                >
                  <span id={`${ids}-name`} className={styles.connectionName}>
                    {starName(system.id)}
                  </span>
                  <span className={styles.connectionDetails} aria-hidden="true">
                    {t('nav.connection.summary', {
                      distance: system.distance,
                      fuel: system.fuelCost,
                      days,
                    })}
                  </span>
                  <span id={`${ids}-details`} hidden>
                    {t('nav.connection.details', {
                      distance: system.distance,
                      fuel: system.fuelCost,
                      days,
                    })}
                  </span>
                  {hasEvent && (
                    <span
                      id={`${ids}-event`}
                      className={`${styles.systemEventInfo} ${styles.destinationEvent}`}
                    >
                      <span className={styles.eventIndicator}>
                        <Portrait
                          src={getPortraitUrl(
                            'scene',
                            `event_${destinationEvent.type}`
                          )}
                          className={portraitStyles.portraitThumb}
                        />
                        <span className={styles.eventName}>
                          {t('navigation.systemPanel.eventAt', {
                            event: destinationEventType.name,
                            system: starName(system.id),
                          })}
                        </span>
                      </span>
                      <span className={styles.eventDescription}>
                        {destinationEventType.description}
                      </span>
                      <span className={styles.eventTimeRemaining}>
                        {timeLeft}
                      </span>
                    </span>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
