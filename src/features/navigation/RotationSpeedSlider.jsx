/**
 * @fileoverview The slider for how fast the star map turns, shared by the
 * desktop and phone settings.
 */

import { VISUAL_CONFIG } from '@game/render-config.js';
import { useT } from '@hooks/useLocale.js';

/**
 * @param {Object} props
 * @param {number} props.value - Degrees per second; 0 is off
 * @param {(degreesPerSecond: number) => void} props.onChange - Called with the new speed
 * @param {string} [props.className]
 */
export function RotationSpeedSlider({ value, onChange, className }) {
  const t = useT();
  return (
    <input
      type="range"
      className={className}
      min={0}
      max={VISUAL_CONFIG.autoRotationMaxSpeed}
      step={VISUAL_CONFIG.autoRotationStep}
      value={value}
      onChange={(e) => onChange(Number(e.target.value))}
      aria-label={t('navigation.cameraControls.starRotation')}
      aria-valuetext={t('navigation.rotationSpeed.valueText', { value })}
    />
  );
}
