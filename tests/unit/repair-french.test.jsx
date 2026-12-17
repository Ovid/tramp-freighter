import { describe, it, expect, afterEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import { RepairPanel } from '@features/repair/RepairPanel.jsx';
import { setLocale } from '@i18n/index.js';
import { createWrapper } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';

describe('RepairPanel in French', () => {
  afterEach(cleanup);

  it('names the ship systems in French', () => {
    setLocale('fr');
    const game = createRealGame();
    game.state.player.currentSystem = 0;
    Object.assign(game.state.ship, { hull: 50, engine: 50, lifeSupport: 50 });
    render(<RepairPanel onClose={() => {}} />, {
      wrapper: createWrapper(game),
    });
    expect(screen.getByText('État du vaisseau')).toBeInTheDocument();
    expect(screen.getByText('Support vital :')).toBeInTheDocument();
  });
});
