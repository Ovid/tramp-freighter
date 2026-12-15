import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render as rtlRender, screen } from '@testing-library/react';
import { NegotiationPanel } from '../../src/features/danger/NegotiationPanel.jsx';
import { createWrapper } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';

let game;
const render = (ui) => rtlRender(ui, { wrapper: createWrapper(game) });

beforeEach(() => {
  game = createRealGame();
  game.state.ship.cargo = [{ good: 'medicine', qty: 20, buyPrice: 33 }];
  game.state.player.karma = 0;
});

// The HUD styled .condition-text as an absolutely centred bar label, so a
// "Requires:" note using that class escaped its option card and floated over
// the Situation box.
describe('NegotiationPanel requirement notes', () => {
  it('do not use the HUD condition-text class', () => {
    render(
      <NegotiationPanel
        encounter={{
          id: 'p1',
          type: 'pirate',
          threatLevel: 'moderate',
          demandPercent: 20,
        }}
        onChoice={vi.fn()}
      />
    );

    const note = screen.getByText('Medicine in cargo');
    expect(note.classList.contains('condition-text')).toBe(false);
  });
});

describe('NegotiationPanel portrait', () => {
  it('shows a tierless pirate with the default face', () => {
    const { container } = render(
      <NegotiationPanel
        encounter={{ id: 'p1', type: 'pirate', demandPercent: 20 }}
        onChoice={vi.fn()}
      />
    );

    expect(container.querySelector('img.portrait')?.getAttribute('src')).toBe(
      '/portraits/pirate/moderate.webp'
    );
  });
});
