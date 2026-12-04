import { useCallback, useRef, useState } from 'react';

import { useClickOutside } from '@hooks/useClickOutside';

import { CustomSelect } from '@components/CustomSelect';
import { Portrait } from '@features/portraits/Portrait';
import { getPortraitUrl } from '@features/portraits/portrait-url';

import { RotationSpeedSlider } from './RotationSpeedSlider';

/**
 * @param {object} props
 * @param {() => void} props.onZoomIn
 * @param {() => void} props.onZoomOut
 * @param {(value: string) => void} props.onFindStar
 * @param {Array<{value: string, label: string}>} [props.starOptions]
 * @param {Record<string, boolean>} [props.toggles] - Toggle key to whether it is on
 * @param {(key: string) => void} props.onToggle
 * @param {number} props.rotationSpeed - Degrees per second; 0 is off
 * @param {(speed: number) => void} props.onRotationSpeedChange
 * @param {() => void} [props.onShowInstructions]
 * @param {() => void} [props.onShowAchievements]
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
  onShowAchievements,
}) {
  const [showSettings, setShowSettings] = useState(false);
  const toolbarRef = useRef(null);
  const collapseSettings = useCallback(() => setShowSettings(false), []);
  useClickOutside(toolbarRef, collapseSettings, showSettings);

  return (
    <div
      className="mobile-camera-toolbar"
      ref={toolbarRef}
      role="toolbar"
      aria-label="Starmap controls"
    >
      <button
        className="mobile-toolbar-btn"
        onClick={onZoomOut}
        aria-label="Zoom out"
      >
        −
      </button>
      <button
        className="mobile-toolbar-btn"
        onClick={onZoomIn}
        aria-label="Zoom in"
      >
        +
      </button>
      <div className="mobile-toolbar-find">
        <CustomSelect
          options={starOptions}
          value=""
          onChange={onFindStar}
          placeholder="Find..."
          filterable
          variant="toolbar"
          aria-label="Find star"
        />
      </div>
      {onShowAchievements && (
        <button
          className="mobile-toolbar-btn"
          onClick={onShowAchievements}
          aria-label="Achievements"
        >
          <Portrait
            src={getPortraitUrl('icon', 'achievements')}
            className="toolbar-icon"
          />
        </button>
      )}
      <button
        className="mobile-toolbar-btn"
        onClick={() => setShowSettings(!showSettings)}
        aria-label="Settings"
        aria-expanded={showSettings}
      >
        <Portrait
          src={getPortraitUrl('icon', 'settings')}
          className="toolbar-icon"
        />
      </button>

      {showSettings && (
        <div className="mobile-toolbar-popover">
          {onRotationSpeedChange && (
            <label className="mobile-toolbar-toggle">
              Star Rotation
              <RotationSpeedSlider
                value={rotationSpeed}
                onChange={onRotationSpeedChange}
              />
            </label>
          )}
          {Object.entries(toggles).map(([key, value]) => {
            const label = key
              .replace(/^show/, '')
              .replace(/([A-Z])/g, ' $1')
              .trim();
            return (
              <label key={key} className="mobile-toolbar-toggle">
                <input
                  type="checkbox"
                  checked={value}
                  onChange={() => onToggle(key)}
                />
                {label}
              </label>
            );
          })}
          {onShowInstructions && (
            <button
              className="mobile-toolbar-action"
              onClick={() => {
                setShowSettings(false);
                onShowInstructions();
              }}
            >
              Instructions
            </button>
          )}
        </div>
      )}
    </div>
  );
}
