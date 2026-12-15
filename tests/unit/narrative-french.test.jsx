import { describe, it, expect, vi, afterEach } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';

import { setLocale } from '@i18n/index.js';
import { NarrativeEventPanel } from '@features/narrative/NarrativeEventPanel.jsx';
import { TradePanel } from '@features/trade/TradePanel.jsx';
import { NARRATIVE_EVENTS } from '@game/data/narrative-events.js';
import { STAR_DATA } from '@game/data/star-data.js';

import { createRealGame } from '../test-utils.js';
import { createWrapper } from '../react-test-utils.jsx';

const eventById = (id) => {
  const event = NARRATIVE_EVENTS.find((e) => e.id === id);
  if (!event || event.category !== 'narrative') throw new Error(id);
  return event;
};

describe('Narrative and economic events in French', () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('NarrativeEventPanel shows an authored event in French, even from an English copy', () => {
    const event = eventById('dock_sol_first');
    // Emitting copies the content, so its text is fixed in English here
    const emitted = { ...event, content: { ...event.content } };
    setLocale('fr');
    render(<NarrativeEventPanel event={emitted} onClose={() => {}} />, {
      wrapper: createWrapper(createRealGame()),
    });
    expect(
      screen.getByText('Immense. Rutilante. Hors de prix.')
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Au travail.' })
    ).toBeInTheDocument();
  });

  it('the rumor names the good with its French article', () => {
    const rumor = eventById('dock_generic_rumor');
    const content = rumor.generateContent(
      {
        player: { currentSystem: 0 },
        world: {
          activeEvents: [
            { type: 'mining_strike', systemId: 1, modifiers: { ore: 1.5 } },
          ],
        },
      },
      STAR_DATA
    );
    setLocale('fr');
    expect(content.text?.[1]).toMatch(/les prix du minerai crèvent le plafond/);
  });

  it('Trade names the economic event in French', () => {
    const game = createRealGame();
    vi.spyOn(game, 'getActiveEventForSystem').mockReturnValue({
      type: 'mining_strike',
      systemId: game.state.player.currentSystem,
      endDay: game.state.player.daysElapsed + 3,
    });
    setLocale('fr');
    render(<TradePanel onClose={() => {}} />, { wrapper: createWrapper(game) });
    expect(screen.getByText(/Grève minière/)).toBeInTheDocument();
  });
});
