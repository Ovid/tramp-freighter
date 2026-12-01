import { useState } from 'react';

import { useGame } from '@context/GameContext.jsx';

import { Button } from '@components/Button.jsx';
import { Portrait } from '@features/portraits/Portrait.jsx';
import { getPortraitUrl } from '@features/portraits/portrait-url.js';

import './endgame.css';

const TANAKA_PORTRAIT = getPortraitUrl('npc', 'tanaka_barnards');

// Named so the portrait follows the line, not its position in the sequence
const TANAKA_ON_COMM =
  'Tanaka\'s voice crackles over the comm. "Coordinates locked. Delta Pavonis. 19.89 light-years. Initiating jump in three... two... one..."';

const JUMP_SEQUENCE = [
  "The Range Extender hums to life. Your ship vibrates in a way you've never felt before.",
  TANAKA_ON_COMM,
  'The stars stretch. Reality bends. Your ship screams through space in ways it was never meant to.',
  'And then... silence.',
  'Delta Pavonis burns ahead of you. Orange. Warm. Home.',
  'You made it.',
];

export function PavonisRun({ onComplete, onCancel }) {
  const game = useGame();
  const [phase, setPhase] = useState('confirm');
  const [textIndex, setTextIndex] = useState(0);

  const handleConfirm = () => {
    game.markDirty();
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

  if (phase === 'confirm') {
    return (
      <div id="pavonis-run" className="visible">
        <div className="endgame-panel">
          <h2>POINT OF NO RETURN</h2>
          <Portrait src={TANAKA_PORTRAIT} />
          <p>Tanaka stands beside your ship, tools in hand.</p>
          <p>
            &quot;Once we do this, there&apos;s no coming back. The Range
            Extender is one-way. You&apos;ll reach Delta Pavonis, but you
            won&apos;t return to the network. Not unless they&apos;ve built
            wormhole infrastructure there.&quot;
          </p>
          <p>She pauses.</p>
          <p>&quot;Are you sure?&quot;</p>
          <div className="endgame-choices">
            <Button onClick={handleConfirm}>YES, I&apos;M READY</Button>
            <Button onClick={onCancel}>NOT YET</Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div id="pavonis-run" className="visible">
      <div className="endgame-panel">
        {JUMP_SEQUENCE[textIndex] === TANAKA_ON_COMM && (
          <Portrait src={TANAKA_PORTRAIT} />
        )}
        <p className="jump-text">{JUMP_SEQUENCE[textIndex]}</p>
        <Button onClick={handleContinue}>
          {textIndex < JUMP_SEQUENCE.length - 1
            ? 'Continue'
            : 'Arrive at Delta Pavonis'}
        </Button>
      </div>
    </div>
  );
}
