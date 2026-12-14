import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { NegotiationPanel } from '../../src/features/danger/NegotiationPanel.jsx';

// The HUD styled .condition-text as an absolutely centred bar label, so a
// "Requires:" note using that class escaped its option card and floated over
// the Situation box.
vi.mock('../../src/hooks/useGameEvent', () => {
  const hooks = {
    useGameEvent: (eventName) =>
      ({
        cargoChanged: [{ good: 'medicine', qty: 20, buyPrice: 33 }],
        karmaChanged: 0,
        factionRepChanged: { authorities: 0, outlaws: 0, civilians: 0 },
        intelligenceChanged: {},
        missionsChanged: { active: [] },
      })[eventName] ?? null,
  };
  return { ...hooks, useInGameEvent: hooks.useGameEvent };
});

vi.mock('../../src/context/GameContext.jsx', async () => {
  const { realOddsGetters } = await import('../mock-odds.js');
  const odds = realOddsGetters();
  return { useGame: () => odds };
});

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
