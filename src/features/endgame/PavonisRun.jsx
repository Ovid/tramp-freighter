/**
 * @fileoverview The final jump to Delta Pavonis: a last confirmation, then the
 * journey told one beat at a time.
 */

import { useState } from 'react';

import { useT } from '@hooks/useLocale.js';

import { Button } from '@components/Button.jsx';
import { firstClickOnly } from '@components/first-click.js';
import { Portrait } from '@components/portraits/Portrait.jsx';
import { getPortraitUrl } from '@components/portraits/portrait-url.js';

import endgameStyles from './endgame.module.css';
import styles from './PavonisRun.module.css';

const TANAKA_PORTRAIT = getPortraitUrl('npc', 'tanaka_barnards');

/** @param {string} key */
const scene = (key) => getPortraitUrl('scene', key);

// Tanaka is on the comm, so the beat shows her face rather than the cockpit
/** @type {{text: import('@i18n/index.js').MessageKey, art: string, className?: string}[]} */
const JUMP_SEQUENCE = [
  {
    text: 'endgame.pavonisRun.beatHum',
    art: scene('pavonis_hum'),
  },
  {
    text: 'endgame.pavonisRun.beatComm',
    art: TANAKA_PORTRAIT,
    className: endgameStyles.endgamePortrait,
  },
  {
    text: 'endgame.pavonisRun.beatStretch',
    art: scene('pavonis_stretch'),
  },
  { text: 'endgame.pavonisRun.beatSilence', art: scene('pavonis_silence') },
  {
    text: 'endgame.pavonisRun.beatArrival',
    art: scene('pavonis_arrival'),
  },
  { text: 'endgame.pavonisRun.beatMadeIt', art: scene('pavonis_arrival') },
];

/**
 * @param {Object} props
 * @param {() => void} props.onComplete
 * @param {() => void} props.onCancel - Offered only before the jump starts
 */
export function PavonisRun({ onComplete, onCancel }) {
  const t = useT();
  const [phase, setPhase] = useState('confirm');
  const [textIndex, setTextIndex] = useState(0);

  const handleConfirm = () => {
    setPhase('jumping');
  };

  const handleContinue = () => {
    if (textIndex < JUMP_SEQUENCE.length - 1) {
      setTextIndex(textIndex + 1);
    } else {
      setPhase('complete');
      onComplete();
    }
  };

  const beat = JUMP_SEQUENCE[textIndex];
  // handleContinue never moves textIndex past the last beat
  if (!beat) throw new Error(`No jump beat at ${textIndex}`);

  if (phase === 'confirm') {
    return (
      <div id="pavonis-run" className={styles.pavonisRun}>
        <div className={endgameStyles.endgamePanel}>
          <h2>{t('endgame.pavonisRun.title')}</h2>
          <Portrait
            src={TANAKA_PORTRAIT}
            className={endgameStyles.endgamePortrait}
          />
          <p>{t('endgame.pavonisRun.tanakaStands')}</p>
          <p>{t('endgame.pavonisRun.warning')}</p>
          <p>{t('endgame.pavonisRun.pauses')}</p>
          <p>{t('endgame.pavonisRun.areYouSure')}</p>
          <div className={styles.endgameChoices}>
            <Button compact onClick={firstClickOnly(handleConfirm)}>
              {t('endgame.pavonisRun.confirm')}
            </Button>
            <Button compact onClick={onCancel}>
              {t('endgame.pavonisRun.notYet')}
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div id="pavonis-run" className={styles.pavonisRun}>
      <div className={endgameStyles.endgamePanel}>
        <Portrait
          src={beat.art}
          className={beat.className ?? styles.endgameScene}
        />
        <p className={styles.jumpText}>{t(beat.text)}</p>
        <Button onClick={firstClickOnly(handleContinue)}>
          {textIndex < JUMP_SEQUENCE.length - 1
            ? t('endgame.pavonisRun.continue')
            : t('endgame.pavonisRun.arrive')}
        </Button>
      </div>
    </div>
  );
}
