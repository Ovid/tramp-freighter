/** @fileoverview The sound settings dialog. */

import { useSyncExternalStore } from 'react';

import {
  getSoundSettings,
  previewSound,
  setSoundSetting,
  subscribeSound,
} from '@/sound/index.js';
import { MAX_VOLUME, VOLUME_STEP } from '@/sound/recipes.js';
import { useT } from '@hooks/useLocale.js';

import { Modal } from '@components/Modal';
import toggleStyles from '@components/styles/toggle.module.css';

import styles from './SoundModal.module.css';

/** @typedef {import('@/sound/sound-settings.js').SoundSwitch} SoundSwitch */

/** @type {Array<[SoundSwitch, import('@i18n/index.js').MessageKey]>} */
const SWITCHES = [
  ['click', 'sound.click'],
  ['jump', 'sound.jump'],
  ['docking', 'sound.docking'],
  ['alert', 'sound.alert'],
  ['background', 'sound.background'],
];

/**
 * @param {object} props
 * @param {boolean} props.isOpen
 * @param {() => void} props.onClose
 */
export function SoundModal({ isOpen, onClose }) {
  const t = useT();
  const settings = useSyncExternalStore(subscribeSound, getSoundSettings);

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={t('sound.title')}>
      <div className={styles.soundSettings}>
        <label className={`${toggleStyles.toggleRow} ${styles.soundRow}`}>
          <span className={toggleStyles.toggleLabel}>{t('sound.volume')}</span>
          <input
            type="range"
            className={styles.volumeInput}
            min={0}
            max={MAX_VOLUME}
            step={VOLUME_STEP}
            value={settings.volume}
            onChange={(e) => {
              setSoundSetting('volume', Number(e.target.value));
              previewSound('volume');
            }}
            aria-valuetext={t('sound.volumeValue', {
              percent: settings.volume,
            })}
          />
        </label>
        {SWITCHES.map(([key, label]) => (
          <label
            key={key}
            className={`${toggleStyles.toggleRow} ${styles.soundRow}`}
          >
            <span className={toggleStyles.toggleLabel}>{t(label)}</span>
            <input
              type="checkbox"
              className={toggleStyles.toggleInput}
              checked={settings[key]}
              onChange={(e) => {
                setSoundSetting(key, e.target.checked);
                if (e.target.checked) previewSound(key);
              }}
            />
            <span className={toggleStyles.toggleSlider} />
          </label>
        ))}
      </div>
    </Modal>
  );
}
