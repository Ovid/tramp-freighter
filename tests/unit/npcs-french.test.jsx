import { describe, it, expect, vi, afterEach, beforeAll } from 'vitest';
import { act, cleanup, render, screen, waitFor } from '@testing-library/react';

import { DialoguePanel } from '@features/dialogue/DialoguePanel.jsx';
import { EndCredits } from '@features/endgame/EndCredits.jsx';
import { NarrativeEventPanel } from '@features/narrative/NarrativeEventPanel.jsx';
import { RepairPanel } from '@features/repair/RepairPanel.jsx';
import { StationPeople } from '@features/station/StationPeople.jsx';
import {
  FATHER_OKONKWO,
  STATION_MASTER_KOWALSKI,
} from '@game/data/npc-data.js';
import { NARRATIVE_EVENTS } from '@game/data/narrative-events.js';
import { showDialogue } from '@game/game-dialogue.js';
import { npcTips } from '@game/utils/npc-text.js';
import { setLocale } from '@i18n/index.js';

import { createRealGame } from '../test-utils.js';
import { createWrapper } from '../react-test-utils.jsx';

// jsdom has no Element.animate
beforeAll(() => {
  Element.prototype.animate = vi.fn(() => ({
    onfinish: null,
    cancel: vi.fn(),
  }));
});

describe('NPCs in French', () => {
  afterEach(cleanup);

  it('StationPeople shows translated titles, roles and tiers', () => {
    setLocale('fr');
    render(
      <StationPeople
        npcs={[FATHER_OKONKWO, STATION_MASTER_KOWALSKI]}
        onOpenPanel={() => {}}
      />,
      { wrapper: createWrapper(createRealGame()) }
    );
    expect(screen.getByText('Père Okonkwo')).toBeInTheDocument();
    expect(screen.getByText('Aumônier')).toBeInTheDocument();
    expect(screen.getByText('Chef de station Kowalski')).toBeInTheDocument();
    expect(screen.getByText('Neutre')).toBeInTheDocument();
  });

  it('DialoguePanel heads the conversation in French', async () => {
    setLocale('fr');
    render(<DialoguePanel npcId="kim_tau_ceti" onClose={() => {}} />, {
      wrapper: createWrapper(createRealGame()),
    });
    await waitFor(() =>
      expect(screen.getByText('Dr Sarah Kim')).toBeInTheDocument()
    );
    expect(
      screen.getByText('Administratrice de la station')
    ).toBeInTheDocument();
    expect(screen.getByText('Station Tau de la Baleine')).toBeInTheDocument();
  });

  it('an open conversation follows a language switch', async () => {
    render(<DialoguePanel npcId="kim_tau_ceti" onClose={() => {}} />, {
      wrapper: createWrapper(createRealGame()),
    });
    await waitFor(() =>
      expect(screen.getByText('Dr. Sarah Kim')).toBeInTheDocument()
    );

    act(() => setLocale('fr'));

    expect(screen.getByText('Dr Sarah Kim')).toBeInTheDocument();
    expect(screen.getByText('Station Tau de la Baleine')).toBeInTheDocument();
  });

  it('a switch repeats the tip in the new language, without taking another', () => {
    const game = createRealGame();
    game.npcManager.ensureNPCState('rodriguez_procyon').rep = 50;
    game.startDialogue('rodriguez_procyon', 'ask_tip');
    const english = game.getDialogueState().display;
    expect(english.tipIndex).not.toBeNull();

    setLocale('fr');
    game.retellDialogue();

    const french = npcTips('rodriguez_procyon')[english.tipIndex];
    expect(game.getDialogueState().display.text).toContain(french);
  });

  it('a tip is given in French', () => {
    const game = createRealGame();
    game.npcManager.ensureNPCState('rodriguez_procyon').rep = 50;
    setLocale('fr');
    const { text } = showDialogue('rodriguez_procyon', 'ask_tip', game);
    const frenchTips = npcTips('rodriguez_procyon');
    expect(frenchTips[0]).toContain('Laisse jamais ta coque');
    expect(
      frenchTips.some((tip) => text.includes(`«\u00A0${tip}\u00A0»`))
    ).toBe(true);
  });

  it('a narrative speaker is named and pictured by id', () => {
    const event = NARRATIVE_EVENTS.find(
      (e) => e.content.speaker === 'cole_sol'
    );
    const asOkonkwo = {
      ...event,
      content: { ...event.content, speaker: 'okonkwo_ross154', art: undefined },
    };
    setLocale('fr');
    const { baseElement } = render(
      <NarrativeEventPanel event={asOkonkwo} onClose={() => {}} />,
      { wrapper: createWrapper(createRealGame()) }
    );
    expect(screen.getByText('Père Okonkwo')).toBeInTheDocument();
    expect(baseElement.querySelector('img.portrait')).toHaveAttribute(
      'src',
      expect.stringContaining('portraits/npc/okonkwo_ross154.webp')
    );
  });

  it('EndCredits lists the cast in French', () => {
    setLocale('fr');
    render(<EndCredits onCreditsComplete={() => {}} />, {
      wrapper: createWrapper(createRealGame()),
    });
    expect(screen.getByText('Capitaine Vasquez')).toBeInTheDocument();
    expect(
      screen.getByText('Capitaine de cargo à la retraite')
    ).toBeInTheDocument();
  });

  it('RepairPanel names a local NPC and their role in French', () => {
    setLocale('fr');
    const game = createRealGame();
    game.state.player.currentSystem = 19;
    render(<RepairPanel onClose={() => {}} />, {
      wrapper: createWrapper(game),
    });
    expect(document.body.textContent).toMatch(
      /«\sRusty\s» Rodriguez \(Mécanicien\)/
    );
  });
});
