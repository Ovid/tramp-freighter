import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { useGame } from '@context/GameContext';
import { useMobile } from '@context/MobileContext';
import { useStarmap } from '@context/StarmapContext';
import { EVENT_NAMES } from '@game/constants';
import { resolveAutoRotationSpeed } from '@game/engine/starmap-math';
import { isCompanion } from '@game/utils/star-systems';
import { useClickOutside } from '@hooks/useClickOutside';
import { useGameEvent } from '@hooks/useGameEvent';
import { useReducedMotion } from '@hooks/useMediaQuery';
import { useStarData } from '@hooks/useStarData';

import { CustomSelect } from '@components/CustomSelect';
import { AchievementsModal } from '@features/achievements/AchievementsModal';
import { InstructionsModal } from '@features/instructions/InstructionsModal';
import { Portrait } from '@features/portraits/Portrait';
import { getPortraitUrl } from '@features/portraits/portrait-url';

import { MobileCameraToolbar } from './MobileCameraToolbar';
import { RotationSpeedSlider } from './RotationSpeedSlider';

/**
 * @param {object} props
 * @param {{boundaryVisible: boolean}} props.cameraState
 * @param {() => void} props.onZoomIn
 * @param {() => void} props.onZoomOut
 * @param {() => void} props.onToggleBoundary
 */
export function CameraControls({
  cameraState,
  onZoomIn,
  onZoomOut,
  onToggleBoundary,
}) {
  const game = useGame();
  const { selectStarById } = useStarmap();
  const starData = useStarData();
  const preferences = useGameEvent(EVENT_NAMES.PREFERENCES_CHANGED);
  const shipName = useGameEvent(EVENT_NAMES.SHIP_NAME_CHANGED);
  const currentLocation = useGameEvent(EVENT_NAMES.LOCATION_CHANGED);

  const [isExpanded, setIsExpanded] = useState(false);
  const [antimatter, setAntimatter] = useState(false);
  const [showInstructions, setShowInstructions] = useState(false);
  const [showAchievements, setShowAchievements] = useState(false);
  const controlsRef = useRef(null);

  const { isMobile } = useMobile();
  const reducedMotion = useReducedMotion();
  const jumpWarningsEnabled = preferences?.jumpWarningsEnabled ?? true;
  const autoRotationSpeed = resolveAutoRotationSpeed(
    preferences?.autoRotationSpeed,
    reducedMotion
  );
  /** @param {number} value */
  const setAutoRotationSpeed = (value) =>
    game.setPreference('autoRotationSpeed', value);

  // Invalidate when location changes — visited set only grows on jump
  const visitedSet = useMemo(() => {
    void currentLocation;
    return new Set(game.getVisitedSystems());
  }, [game, currentLocation]);

  // One list for the desktop and mobile pickers, so their filters match the
  // same label text
  const starOptions = useMemo(() => {
    if (!starData) return [];
    return starData
      .filter((s) => !isCompanion(s))
      .sort((a, b) => a.name.localeCompare(b.name))
      .map((star) => ({
        value: String(star.id),
        label: `${visitedSet.has(star.id) ? '\u2713 ' : '  '}${star.name}`,
      }));
  }, [starData, visitedSet]);

  /** @param {string} val */
  const findStar = (val) => {
    const systemId = parseInt(val, 10);
    if (!isNaN(systemId)) selectStarById(systemId);
  };

  const collapseSettings = useCallback(() => setIsExpanded(false), []);
  useClickOutside(controlsRef, collapseSettings, isExpanded && !isMobile);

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

  const toggleJumpWarnings = () => {
    game.setPreference('jumpWarningsEnabled', !jumpWarningsEnabled);
  };

  if (isMobile) {
    return (
      <>
        <MobileCameraToolbar
          onZoomIn={onZoomIn}
          onZoomOut={onZoomOut}
          onFindStar={findStar}
          starOptions={starOptions}
          rotationSpeed={autoRotationSpeed}
          onRotationSpeedChange={setAutoRotationSpeed}
          toggles={{
            showAntimatter: antimatter,
            showJumpWarnings: jumpWarningsEnabled,
            showBoundary: cameraState.boundaryVisible,
          }}
          onToggle={(key) => {
            /** @type {Record<string, (() => void) | undefined>} */
            const handlers = {
              showAntimatter: toggleAntimatter,
              showJumpWarnings: toggleJumpWarnings,
              showBoundary: onToggleBoundary,
            };
            handlers[key]?.();
          }}
          onShowInstructions={() => setShowInstructions(true)}
          onShowAchievements={() => setShowAchievements(true)}
        />
        <InstructionsModal
          isOpen={showInstructions}
          onClose={() => setShowInstructions(false)}
          shipName={shipName}
        />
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
      className={isExpanded ? 'expanded' : 'collapsed'}
    >
      <button
        className="achievements-toggle"
        onClick={() => setShowAchievements(true)}
        aria-label="Achievements"
        title="Achievements"
      >
        <Portrait
          src={getPortraitUrl('icon', 'achievements')}
          className="toolbar-icon"
        />
      </button>

      <button
        className="camera-controls-toggle"
        onClick={toggleExpanded}
        aria-label="Toggle settings"
      >
        <Portrait
          src={getPortraitUrl('icon', 'settings')}
          className="toolbar-icon"
        />
      </button>

      {isExpanded && (
        <div className="settings-panel">
          <div className="settings-header">Settings</div>

          <div className="settings-list">
            <label className="settings-toggle-row">
              <span className="settings-label">Star Rotation</span>
              <RotationSpeedSlider
                className="settings-range-input"
                value={autoRotationSpeed}
                onChange={setAutoRotationSpeed}
              />
            </label>

            {/* Toggle switches */}

            <label className="settings-toggle-row">
              <span className="settings-label">Boundary</span>
              <input
                type="checkbox"
                className="settings-toggle-input"
                checked={cameraState.boundaryVisible}
                onChange={onToggleBoundary}
                aria-label="Boundary"
              />
              <span className="settings-toggle-slider" />
            </label>

            <label className="settings-toggle-row">
              <span className="settings-label">Antimatter</span>
              <input
                type="checkbox"
                className="settings-toggle-input"
                checked={antimatter}
                onChange={toggleAntimatter}
                aria-label="Antimatter"
              />
              <span className="settings-toggle-slider" />
            </label>

            <label className="settings-toggle-row">
              <span className="settings-label">Jump Warnings</span>
              <input
                type="checkbox"
                className="settings-toggle-input"
                checked={jumpWarningsEnabled}
                onChange={toggleJumpWarnings}
                aria-label="Jump Warnings"
              />
              <span className="settings-toggle-slider" />
            </label>

            <div className="settings-divider" />

            <div className="settings-star-finder">
              <span className="settings-label">Find Star</span>
              <CustomSelect
                className="star-finder-select"
                options={starOptions}
                value=""
                onChange={findStar}
                placeholder="-- Select --"
                aria-label="Find star system"
                filterable
              />
            </div>

            <div className="settings-divider" />

            {/* Action buttons */}
            <button className="settings-action-btn" onClick={onZoomIn}>
              Zoom In
            </button>
            <button className="settings-action-btn" onClick={onZoomOut}>
              Zoom Out
            </button>
            <button
              className="settings-action-btn"
              onClick={() => setShowInstructions(true)}
            >
              Instructions
            </button>
            <a
              className="settings-action-btn"
              href="https://github.com/Ovid/tramp-freighter/"
              target="_blank"
              rel="noopener noreferrer"
            >
              GitHub
            </a>
          </div>
        </div>
      )}

      <InstructionsModal
        isOpen={showInstructions}
        onClose={() => setShowInstructions(false)}
        shipName={shipName}
      />
      <AchievementsModal
        isOpen={showAchievements}
        onClose={() => setShowAchievements(false)}
      />
    </div>
  );
}
