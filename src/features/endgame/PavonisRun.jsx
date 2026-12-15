import { useState } from 'react';

import { Button } from '@components/Button.jsx';
import { Portrait } from '@components/portraits/Portrait.jsx';
import { getPortraitUrl } from '@components/portraits/portrait-url.js';

import endgameStyles from './endgame.module.css';
import styles from './PavonisRun.module.css';

const TANAKA_PORTRAIT = getPortraitUrl('npc', 'tanaka_barnards');

/** @param {string} key */
const scene = (key) => getPortraitUrl('scene', key);

// Tanaka is on the comm, so the beat shows her face rather than the cockpit
const JUMP_SEQUENCE = [
  {
    text: "The Range Extender hums to life. Your ship vibrates in a way you've never felt before.",
    art: scene('pavonis_hum'),
  },
  {
    text: 'Tanaka\'s voice crackles over the comm. "Coordinates locked. Delta Pavonis. 19.89 light-years. Initiating jump in three... two... one..."',
    art: TANAKA_PORTRAIT,
    className: endgameStyles.endgamePortrait,
  },
  {
    text: 'The stars stretch. Reality bends. Your ship screams through space in ways it was never meant to.',
    art: scene('pavonis_stretch'),
  },
  { text: 'And then... silence.', art: scene('pavonis_silence') },
  {
    text: 'Delta Pavonis burns ahead of you. Orange. Warm. Home.',
    art: scene('pavonis_arrival'),
  },
  { text: 'You made it.', art: scene('pavonis_arrival') },
];

/**
 * @param {Object} props
 * @param {() => void} props.onComplete
 * @param {() => void} props.onCancel
 */
export function PavonisRun({ onComplete, onCancel }) {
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
          <h2>POINT OF NO RETURN</h2>
          <Portrait
            src={TANAKA_PORTRAIT}
            className={endgameStyles.endgamePortrait}
          />
          <p>Tanaka stands beside your ship, tools in hand.</p>
          <p>
            &quot;Once we do this, there&apos;s no coming back. The Range
            Extender is one-way. You&apos;ll reach Delta Pavonis, but you
            won&apos;t return to the network. Not unless they&apos;ve built
            wormhole infrastructure there.&quot;
          </p>
          <p>She pauses.</p>
          <p>&quot;Are you sure?&quot;</p>
          <div className={styles.endgameChoices}>
            <Button compact onClick={handleConfirm}>
              YES, I&apos;M READY
            </Button>
            <Button compact onClick={onCancel}>
              NOT YET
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
        <p className={styles.jumpText}>{beat.text}</p>
        <Button onClick={handleContinue}>
          {textIndex < JUMP_SEQUENCE.length - 1
            ? 'Continue'
            : 'Arrive at Delta Pavonis'}
        </Button>
      </div>
    </div>
  );
}
