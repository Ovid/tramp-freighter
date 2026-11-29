import { describe, it, expect, afterEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import { RepairPanel } from '../../src/features/repair/RepairPanel.jsx';
import { createWrapper } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';

describe('Cannibalization UI', () => {
  afterEach(cleanup);

  function renderCriticalHull() {
    const game = createRealGame();
    game.state.player.currentSystem = 0;
    game.state.player.credits = 0;
    Object.assign(game.state.ship, { hull: 5, engine: 80, lifeSupport: 90 });
    render(<RepairPanel onClose={() => {}} />, {
      wrapper: createWrapper(game),
    });
  }

  it('should show cannibalize section when a system is critical', () => {
    renderCriticalHull();
    expect(screen.getByText('Cannibalize Systems')).toBeInTheDocument();
  });

  it('should show donor systems with available amounts', () => {
    renderCriticalHull();
    expect(screen.getByText(/Engine.*80%.*max.*59%/)).toBeInTheDocument();
    expect(screen.getByText(/Life Support.*90%.*max.*69%/)).toBeInTheDocument();
  });
});
