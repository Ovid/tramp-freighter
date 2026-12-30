/**
 * @fileoverview The star map's desktop controls and settings menu. Phones get
 * MobileCameraToolbar.
 */

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';

import { useGame } from '@context/GameContext';
import { useMobile } from '@context/MobileContext';
import { useStarmap } from '@context/StarmapContext';
import { resolveAutoRotationSpeed } from '@game/engine/starmap-math';
import { EVENT_NAMES } from '@game/event-names.js';
import { JUMPING_EVENTS } from '@game/state/managers/navigation.js';
import { starName } from '@game/utils/display-names.js';
import { isCompanion } from '@game/utils/star-systems';
import { useClickOutside } from '@hooks/useClickOutside';
import { useGameEvents, useInGameEvent } from '@hooks/useGameEvent';
import { useT } from '@hooks/useLocale.js';
import { useReducedMotion } from '@hooks/useMediaQuery';
import { useStarData } from '@hooks/useStarData';
import { getLocale } from '@i18n/index.js';

import { CaptainFormSelect } from '@components/CaptainFormSelect.jsx';
import { CaptainNameSetting } from '@components/CaptainNameSetting.jsx';
import { CustomSelect } from '@components/CustomSelect';
import { LanguageSelect } from '@components/LanguageSelect.jsx';
import { Portrait } from '@components/portraits/Portrait';
import { getPortraitUrl } from '@components/portraits/portrait-url';
import buttonStyles from '@components/styles/button.module.css';
import toggleStyles from '@components/styles/toggle.module.css';
import { AchievementsModal } from '@features/achievements/AchievementsModal';
import { InstructionsModal } from '@features/instructions/InstructionsModal';
import { SoundModal } from '@features/sound/SoundModal.jsx';
import {
  getStations3d,
  setStations3d,
  subscribeStations3d,
} from '@features/station-3d/station-3d-setting.js';

import { MobileCameraToolbar } from './MobileCameraToolbar';
import { RotationSpeedSlider } from './RotationSpeedSlider';

import styles from './CameraControls.module.css';

/**
 * Achievements, settings, and the map's own controls. Without cameraState
 * there is no working map, and what only a map can do is left out.
 *
 * @param {object} props
 * @param {{boundaryVisible: boolean, regionsVisible: boolean}} [props.cameraState]
 * @param {() => void} [props.onZoomIn]
 * @param {() => void} [props.onZoomOut]
 * @param {() => void} [props.onToggleBoundary]
 * @param {() => void} [props.onToggleRegions]
 * @param {() => void} [props.onTutorialReplayed]
 * @param {() => void} [props.onOpenMatrix] - Opens the code viewer
 * @param {boolean} [props.overStation] - The docked screen covers the map,
 *   which on a phone hides these controls too
 */
export function CameraControls({
  cameraState,
  onZoomIn,
  onZoomOut,
  onToggleBoundary,
  onToggleRegions,
  onTutorialReplayed,
  onOpenMatrix,
  overStation = false,
}) {
  const game = useGame();
  const t = useT();
  const { selectStarById } = useStarmap();
  const starData = useStarData();
  const preferences = useInGameEvent(EVENT_NAMES.PREFERENCES_CHANGED);
  const shipName = useInGameEvent(EVENT_NAMES.SHIP_NAME_CHANGED);
  const captainName = useInGameEvent(EVENT_NAMES.CAPTAIN_NAME_CHANGED);
  /** @param {string} typed */
  const renameCaptain = (typed) => game.updateCaptainName(typed);
  const currentLocation = useInGameEvent(EVENT_NAMES.LOCATION_CHANGED);

  // The jump would carry on under the code viewer, and end in an encounter
  // the player can't see
  useGameEvents(JUMPING_EVENTS);
  const isJumping = game.isJumping();

  const [isExpanded, setIsExpanded] = useState(false);
  const [antimatter, setAntimatter] = useState(false);
  const [showInstructions, setShowInstructions] = useState(false);
  const [showSound, setShowSound] = useState(false);
  const [showAchievements, setShowAchievements] = useState(false);
  const controlsRef = useRef(null);

  const { isMobile } = useMobile();
  const reducedMotion = useReducedMotion();
  const stations3d = useSyncExternalStore(subscribeStations3d, getStations3d);
  const jumpWarningsEnabled = preferences.jumpWarningsEnabled ?? true;
  const autoRotationSpeed = resolveAutoRotationSpeed(
    preferences.autoRotationSpeed,
    reducedMotion
  );
  /** @param {number} value */
  const setAutoRotationSpeed = (value) =>
    game.setPreference('autoRotationSpeed', value);

  // Invalidate when location changes -- visited set only grows on jump
  const visitedSet = useMemo(() => {
    void currentLocation;
    return new Set(game.getVisitedSystems());
  }, [game, currentLocation]);

  // One list for the desktop and mobile pickers, so their filters match the
  // same label text. Built each render: names and their order follow the
  // language.
  const locale = getLocale();
  const starOptions = (starData ?? [])
    .filter((s) => !isCompanion(s))
    .map((star) => ({ id: star.id, name: starName(star.id) }))
    .sort((a, b) => a.name.localeCompare(b.name, locale))
    .map(({ id, name }) => ({
      value: String(id),
      label: `${visitedSet.has(id) ? '\u2713 ' : '  '}${name}`,
    }));

  /** @param {string} val */
  const findStar = (val) => {
    const systemId = parseInt(val, 10);
    if (!isNaN(systemId)) selectStarById(systemId);
  };

  const collapseSettings = useCallback(() => setIsExpanded(false), []);
  useClickOutside(controlsRef, collapseSettings, isExpanded && !isMobile);

  // In the colony there is nothing to trade
  const canReplayTutorial = !game.getNarrativeFlags().post_credits;
  const replayTutorial = () => {
    game.startTutorial();
    onTutorialReplayed?.();
    setIsExpanded(false);
    // The menu takes this button with it, which would drop focus to <body>
    document.getElementById('main-content')?.focus();
  };

  const toggleExpanded = () => {
    setIsExpanded(!isExpanded);
  };

  useEffect(() => {
    if (antimatter) {
      document.documentElement.classList.add('antimatter');
    } else {
      document.documentElement.classList.remove('antimatter');
    }
    return () => document.documentElement.classList.remove('antimatter');
  }, [antimatter]);

  const toggleAntimatter = () => {
    setAntimatter((prev) => !prev);
  };

  const toggleStations3d = () => setStations3d(!stations3d);

  const toggleJumpWarnings = () => {
    game.setPreference('jumpWarningsEnabled', !jumpWarningsEnabled);
  };

  if (isMobile) {
    return (
      <>
        {/* A phone's docked screen covers it */}
        {!overStation && (
          <MobileCameraToolbar
            onZoomIn={onZoomIn}
            onZoomOut={onZoomOut}
            onFindStar={findStar}
            starOptions={starOptions}
            rotationSpeed={autoRotationSpeed}
            onRotationSpeedChange={
              cameraState ? setAutoRotationSpeed : undefined
            }
            toggles={{
              showAntimatter: antimatter,
              showJumpWarnings: jumpWarningsEnabled,
              showStations3d: stations3d,
              ...(cameraState && {
                showBoundary: cameraState.boundaryVisible,
                showRegions: cameraState.regionsVisible,
              }),
            }}
            onToggle={(key) => {
              /** @type {Record<string, (() => void) | undefined>} */
              const handlers = {
                showAntimatter: toggleAntimatter,
                showJumpWarnings: toggleJumpWarnings,
                showStations3d: toggleStations3d,
                showBoundary: onToggleBoundary,
                showRegions: onToggleRegions,
              };
              handlers[key]?.();
            }}
            onShowInstructions={() => setShowInstructions(true)}
            onReplayTutorial={canReplayTutorial ? replayTutorial : undefined}
            onShowSound={() => setShowSound(true)}
            onShowAchievements={() => setShowAchievements(true)}
            onOpenMatrix={onOpenMatrix}
            matrixDisabled={isJumping}
            captainName={captainName}
            onRenameCaptain={renameCaptain}
          />
        )}
        <InstructionsModal
          isOpen={showInstructions}
          onClose={() => setShowInstructions(false)}
          shipName={shipName}
        />
        <SoundModal isOpen={showSound} onClose={() => setShowSound(false)} />
        <AchievementsModal
          isOpen={showAchievements}
          onClose={() => setShowAchievements(false)}
        />
      </>
    );
  }

  return (
    <div
      id="camera-controls"
      ref={controlsRef}
      data-panel
      className={`${styles.cameraControls} ${overStation ? styles.overStation : ''}`}
    >
      <button
        className={styles.achievementsToggle}
        onClick={() => setShowAchievements(true)}
        aria-label={t('navigation.cameraControls.achievements')}
        title={t('navigation.cameraControls.achievements')}
      >
        <Portrait
          src={getPortraitUrl('icon', 'achievements')}
          className={buttonStyles.toolbarIcon}
        />
      </button>

      <button
        className={styles.cameraControlsToggle}
        onClick={toggleExpanded}
        aria-label={t('navigation.cameraControls.toggleSettings')}
      >
        <Portrait
          src={getPortraitUrl('icon', 'settings')}
          className={buttonStyles.toolbarIcon}
        />
      </button>

      {isExpanded && (
        <div className={styles.settingsPanel}>
          <div className={styles.settingsHeader}>
            {t('navigation.cameraControls.settings')}
          </div>

          <div className={styles.settingsList}>
            {cameraState && (
              <>
                <label className={toggleStyles.toggleRow}>
                  <span className={toggleStyles.toggleLabel}>
                    {t('navigation.cameraControls.starRotation')}
                  </span>
                  <RotationSpeedSlider
                    className={styles.settingsRangeInput}
                    value={autoRotationSpeed}
                    onChange={setAutoRotationSpeed}
                  />
                </label>

                <label className={toggleStyles.toggleRow}>
                  <span className={toggleStyles.toggleLabel}>
                    {t('navigation.cameraControls.boundary')}
                  </span>
                  <input
                    type="checkbox"
                    className={toggleStyles.toggleInput}
                    checked={cameraState.boundaryVisible}
                    onChange={onToggleBoundary}
                    aria-label={t('navigation.cameraControls.boundary')}
                  />
                  <span className={toggleStyles.toggleSlider} />
                </label>

                <label className={toggleStyles.toggleRow}>
                  <span className={toggleStyles.toggleLabel}>
                    {t('navigation.cameraControls.regions')}
                  </span>
                  <input
                    type="checkbox"
                    className={toggleStyles.toggleInput}
                    checked={cameraState.regionsVisible}
                    onChange={onToggleRegions}
                    aria-label={t('navigation.cameraControls.regions')}
                  />
                  <span className={toggleStyles.toggleSlider} />
                </label>
              </>
            )}

            <label className={toggleStyles.toggleRow}>
              <span className={toggleStyles.toggleLabel}>
                {t('navigation.cameraControls.antimatter')}
              </span>
              <input
                type="checkbox"
                className={toggleStyles.toggleInput}
                checked={antimatter}
                onChange={toggleAntimatter}
                aria-label={t('navigation.cameraControls.antimatter')}
              />
              <span className={toggleStyles.toggleSlider} />
            </label>

            <label className={toggleStyles.toggleRow}>
              <span className={toggleStyles.toggleLabel}>
                {t('navigation.cameraControls.jumpWarnings')}
              </span>
              <input
                type="checkbox"
                className={toggleStyles.toggleInput}
                checked={jumpWarningsEnabled}
                onChange={toggleJumpWarnings}
                aria-label={t('navigation.cameraControls.jumpWarnings')}
              />
              <span className={toggleStyles.toggleSlider} />
            </label>

            <label className={toggleStyles.toggleRow}>
              <span className={toggleStyles.toggleLabel}>
                {t('navigation.cameraControls.stations3d')}
              </span>
              <input
                type="checkbox"
                className={toggleStyles.toggleInput}
                checked={stations3d}
                onChange={toggleStations3d}
                aria-label={t('navigation.cameraControls.stations3d')}
              />
              <span className={toggleStyles.toggleSlider} />
            </label>

            <div className={styles.settingsDivider} />

            <div className={styles.settingsStarFinder}>
              <span className={toggleStyles.toggleLabel}>
                {t('navigation.cameraControls.findStar')}
              </span>
              <CustomSelect
                options={starOptions}
                value=""
                onChange={findStar}
                aria-label={t('navigation.cameraControls.findStarSystem')}
                filterable
              />
            </div>

            <div className={styles.settingsDivider} />

            {cameraState && (
              <>
                <button className={styles.settingsActionBtn} onClick={onZoomIn}>
                  {t('navigation.cameraControls.zoomIn')}
                </button>
                <button
                  className={styles.settingsActionBtn}
                  onClick={onZoomOut}
                >
                  {t('navigation.cameraControls.zoomOut')}
                </button>
              </>
            )}
            <button
              className={styles.settingsActionBtn}
              onClick={() => setShowInstructions(true)}
            >
              {t('navigation.cameraControls.instructions')}
            </button>
            {canReplayTutorial && (
              <button
                className={styles.settingsActionBtn}
                onClick={replayTutorial}
              >
                {t('tutorial.replay')}
              </button>
            )}
            <button
              className={styles.settingsActionBtn}
              onClick={() => setShowSound(true)}
            >
              {t('sound.open')}
            </button>
            {onOpenMatrix && (
              <button
                className={styles.settingsActionBtn}
                disabled={isJumping}
                onClick={(event) => {
                  // Safari doesn't focus a clicked button, and focus comes
                  // back to whatever had it
                  event.currentTarget.focus();
                  onOpenMatrix();
                }}
              >
                {t('matrix.open')}
              </button>
            )}

            <div className={styles.settingsDivider} />
            <CaptainNameSetting name={captainName} onRename={renameCaptain} />
            <LanguageSelect />
            <CaptainFormSelect />
          </div>
        </div>
      )}

      <InstructionsModal
        isOpen={showInstructions}
        onClose={() => setShowInstructions(false)}
        shipName={shipName}
      />
      <SoundModal isOpen={showSound} onClose={() => setShowSound(false)} />
      <AchievementsModal
        isOpen={showAchievements}
        onClose={() => setShowAchievements(false)}
      />
    </div>
  );
}
