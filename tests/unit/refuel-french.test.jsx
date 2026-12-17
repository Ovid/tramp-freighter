import { describe, it, expect, afterEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import { RefuelPanel } from '@features/refuel/RefuelPanel.jsx';
import { setLocale } from '@i18n/index.js';
import { createWrapper } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';

describe('RefuelPanel in French', () => {
  afterEach(cleanup);

  it('labels the panel in French', () => {
    setLocale('fr');
    const game = createRealGame();
    game.state.player.currentSystem = 0;
    render(<RefuelPanel onClose={() => {}} />, {
      wrapper: createWrapper(game),
    });
    expect(screen.getByText('Carburant actuel :')).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Confirmer le ravitaillement' })
    ).toBeInTheDocument();
  });
});
