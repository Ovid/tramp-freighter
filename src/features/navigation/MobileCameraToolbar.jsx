/**
 * @fileoverview The phone version of the star map's controls and settings
 * menu.
 */

import { useCallback, useRef, useState } from 'react';

import { useClickOutside } from '@hooks/useClickOutside';
import { useT } from '@hooks/useLocale.js';

import { CaptainFormSelect } from '@components/CaptainFormSelect.jsx';
import { CaptainNameSetting } from '@components/CaptainNameSetting.jsx';
import { CustomSelect } from '@components/CustomSelect';
import { LanguageSelect } from '@components/LanguageSelect.jsx';
import { Portrait } from '@components/portraits/Portrait';
import { getPortraitUrl } from '@components/portraits/portrait-url';
import buttonStyles from '@components/styles/button.module.css';

import { RotationSpeedSlider } from './RotationSpeedSlider';

import styles from './MobileCameraToolbar.module.css';

/** @type {Record<string, import('@i18n/index.js').MessageKey | undefined>} */
const TOGGLE_LABELS = {
  showAntimatter: 'navigation.cameraControls.antimatter',
  showJumpWarnings: 'navigation.cameraControls.jumpWarnings',
  showStations3d: 'navigation.cameraControls.stations3d',
  showBoundary: 'navigation.cameraControls.boundary',
  showRegions: 'navigation.cameraControls.regions',
};

/**
 * Leaves out the control for any optional handler that is absent.
 *
 * @param {object} props
 * @param {() => void} [props.onZoomIn] - Absent, with onZoomOut, when there
 *   is no map to zoom
 * @param {() => void} [props.onZoomOut]
 * @param {(value: string) => void} props.onFindStar
 * @param {Array<{value: string, label: string}>} [props.starOptions]
 * @param {Record<string, boolean>} [props.toggles] - Toggle key to whether it is on.
 *   Throws on a key that isn't in TOGGLE_LABELS.
 * @param {(key: string) => void} props.onToggle
 * @param {number} props.rotationSpeed - Degrees per second; 0 is off
 * @param {(speed: number) => void} [props.onRotationSpeedChange]
 * @param {() => void} [props.onShowInstructions]
 * @param {() => void} [props.onReplayTutorial]
 * @param {() => void} [props.onShowSound]
 * @param {() => void} [props.onShowAchievements]
 * @param {() => void} [props.onOpenMatrix]
 * @param {boolean} [props.matrixDisabled]
 * @param {string} [props.captainName]
 * @param {import('@game/state/game-coordinator.js').GameCoordinator['updateCaptainName']} [props.onRenameCaptain]
 */
export function MobileCameraToolbar({
  onZoomIn,
  onZoomOut,
  onFindStar,
  starOptions = /** @type {Array<{value: string, label: string}>} */ ([]),
  toggles = {},
  onToggle,
  rotationSpeed,
  onRotationSpeedChange,
  onShowInstructions,
  onReplayTutorial,
  onShowSound,
  onShowAchievements,
  onOpenMatrix,
  matrixDisabled = false,
  captainName = '',
  onRenameCaptain,
}) {
  const t = useT();
  const [showSettings, setShowSettings] = useState(false);
  const toolbarRef = useRef(null);
  const collapseSettings = useCallback(() => setShowSettings(false), []);
  useClickOutside(toolbarRef, collapseSettings, showSettings);

  return (
    <div
      className={styles.mobileCameraToolbar}
      ref={toolbarRef}
      role="toolbar"
      aria-label={t('navigation.mobileToolbar.label')}
    >
      {onZoomIn && (
        <>
          <button
            className={styles.mobileToolbarBtn}
            onClick={onZoomOut}
            aria-label={t('navigation.mobileToolbar.zoomOut')}
          >
            −
          </button>
          <button
            className={styles.mobileToolbarBtn}
            onClick={onZoomIn}
            aria-label={t('navigation.mobileToolbar.zoomIn')}
          >
            +
          </button>
        </>
      )}
      <div className={styles.mobileToolbarFind}>
        <CustomSelect
          options={starOptions}
          value=""
          onChange={onFindStar}
          placeholder={t('navigation.mobileToolbar.findPlaceholder')}
          filterable
          variant="toolbar"
          aria-label={t('navigation.mobileToolbar.findStar')}
        />
      </div>
      {onShowAchievements && (
        <button
          className={styles.mobileToolbarBtn}
          onClick={onShowAchievements}
          aria-label={t('navigation.cameraControls.achievements')}
        >
          <Portrait
            src={getPortraitUrl('icon', 'achievements')}
            className={buttonStyles.toolbarIcon}
          />
        </button>
      )}
      <button
        className={styles.mobileToolbarBtn}
        onClick={() => setShowSettings(!showSettings)}
        aria-label={t('navigation.cameraControls.settings')}
        aria-expanded={showSettings}
      >
        <Portrait
          src={getPortraitUrl('icon', 'settings')}
          className={buttonStyles.toolbarIcon}
        />
      </button>

      {showSettings && (
        <div className={styles.mobileToolbarPopover}>
          {onRotationSpeedChange && (
            <label className={styles.mobileToolbarToggle}>
              {t('navigation.cameraControls.starRotation')}
              <RotationSpeedSlider
                value={rotationSpeed}
                onChange={onRotationSpeedChange}
              />
            </label>
          )}
          {Object.entries(toggles).map(([key, value]) => {
            const labelKey = TOGGLE_LABELS[key];
            if (!labelKey) throw new Error(`No label for toggle: ${key}`);
            return (
              <label key={key} className={styles.mobileToolbarToggle}>
                <input
                  type="checkbox"
                  checked={value}
                  onChange={() => onToggle(key)}
                />
                {t(labelKey)}
              </label>
            );
          })}
          {onShowInstructions && (
            <button
              className={styles.mobileToolbarAction}
              onClick={() => {
                setShowSettings(false);
                onShowInstructions();
              }}
            >
              {t('navigation.cameraControls.instructions')}
            </button>
          )}
          {onReplayTutorial && (
            <button
              className={styles.mobileToolbarAction}
              onClick={() => {
                setShowSettings(false);
                onReplayTutorial();
              }}
            >
              {t('tutorial.replay')}
            </button>
          )}
          {onShowSound && (
            <button
              className={styles.mobileToolbarAction}
              onClick={() => {
                setShowSettings(false);
                onShowSound();
              }}
            >
              {t('sound.open')}
            </button>
          )}
          {onOpenMatrix && (
            <button
              className={styles.mobileToolbarAction}
              disabled={matrixDisabled}
              onClick={() => {
                setShowSettings(false);
                onOpenMatrix();
              }}
            >
              {t('matrix.open')}
            </button>
          )}
          {onRenameCaptain && (
            <CaptainNameSetting name={captainName} onRename={onRenameCaptain} />
          )}
          <LanguageSelect />
          <CaptainFormSelect />
        </div>
      )}
    </div>
  );
}
