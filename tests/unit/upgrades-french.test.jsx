import { describe, it, expect, afterEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import { UpgradesPanel } from '@features/upgrades/UpgradesPanel.jsx';
import { setLocale } from '@i18n/index.js';
import { createWrapper } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';

describe('UpgradesPanel in French', () => {
  afterEach(cleanup);

  it('shows the panel and upgrade names in French', () => {
    setLocale('fr');
    const game = createRealGame();
    game.state.player.currentSystem = 0;
    render(<UpgradesPanel onClose={() => {}} />, {
      wrapper: createWrapper(game),
    });
    expect(screen.getByText('Améliorations disponibles')).toBeInTheDocument();
    expect(screen.getByText('Réservoir agrandi')).toBeInTheDocument();
  });
});
