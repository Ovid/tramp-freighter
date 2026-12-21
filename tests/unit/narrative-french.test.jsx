import { describe, it, expect, vi, afterEach } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';

import { setLocale } from '@i18n/index.js';
import { REPUTATION_BOUNDS } from '@game/constants/npcs.js';
import { NarrativeEventPanel } from '@features/narrative/NarrativeEventPanel.jsx';
import { TradePanel } from '@features/trade/TradePanel.jsx';
import { NARRATIVE_EVENTS } from '@game/data/narrative-events.js';
import { STAR_DATA } from '@game/data/star-data.js';
import { WORMHOLE_DATA } from '@game/data/wormhole-data.js';
import { starName } from '@game/utils/display-names.js';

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
      STAR_DATA,
      WORMHOLE_DATA
    );
    setLocale('fr');
    expect(content.text?.[1]).toMatch(/les prix du minerai crèvent le plafond/);
    expect(content.text?.[1]).toMatch(/Alpha du Centaure/);
  });

  // The offer is built when it fires; a switch while it is open retells it
  it("Cole's favor offer, built in English, reads in French", () => {
    const game = createRealGame();
    const mission = game.debtManager.generateFavorMission();
    game.debtManager.getFinance().pendingFavor = { mission, mandatory: false };
    const content = eventById('cole_favor_offer').generateContent(game.state);
    const emitted = { ...content, choices: [...content.choices] };
    const event = { id: 'cole_favor_offer', content: { ...emitted } };

    setLocale('fr');
    render(<NarrativeEventPanel event={event} onClose={() => {}} />, {
      wrapper: createWrapper(game),
    });

    expect(screen.getByText(/^Destination\s:\s/)).toHaveTextContent(
      starName(mission.requirements.destination)
    );
    expect(
      screen.getByRole('button', { name: /Accepter le boulot/ })
    ).toBeInTheDocument();
    expect(
      screen.getByText('+5 d’attention · réputation auprès de Cole −2')
    ).toBeInTheDocument();
  });

  it('Cole offers a favor in tu once the captain is family', () => {
    const game = createRealGame();
    const mission = {
      ...game.debtManager.generateFavorMission(),
      templateId: 'cole_intimidation',
    };
    game.debtManager.getFinance().pendingFavor = { mission, mandatory: false };
    const offer = () =>
      eventById('cole_favor_offer').generateContent(game.state).text[0];
    setLocale('fr');

    expect(offer()).toContain('Accostez où je vous dis');
    const gap = REPUTATION_BOUNDS.FAMILY_MIN - game.getNPCState('cole_sol').rep;
    game.modifyRepRaw('cole_sol', gap, 'test');
    expect(offer()).toContain('Accoste où je te dis');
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
