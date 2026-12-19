import { describe, it, expect, vi, afterEach } from 'vitest';
import { act, cleanup, render, screen, waitFor } from '@testing-library/react';

import { setLocale } from '@i18n/index.js';
import App from '@/App.jsx';
import { getPageTitle, VIEW_MODES } from '@/view-modes.js';
import { GameProvider } from '@context/GameContext.jsx';
import { NotificationProvider } from '@context/NotificationContext.jsx';
import { DialoguePanel } from '@features/dialogue/DialoguePanel.jsx';
import { NarrativeEventPanel } from '@features/narrative/NarrativeEventPanel.jsx';
import { formatChoiceCosts } from '@features/narrative/narrativeUtils.js';
import { EVENT_NAMES } from '@game/event-names.js';
import {
  counterProposalFailureText,
  transformOutcomeForDisplay,
} from '@hooks/encounter-outcome-display.js';

import { createRealGame } from '../test-utils.js';
import { createWrapper } from '../react-test-utils.jsx';

describe('App shell, dialogue and narrative in French', () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('App pushes the scanner notice in French', () => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    const game = createRealGame();
    render(
      <GameProvider game={game}>
        <NotificationProvider>
          <App />
        </NotificationProvider>
      </GameProvider>
    );
    act(() => setLocale('fr'));
    act(() => game.emit(EVENT_NAMES.EXOTIC_MATTER_NOT_FOUND));
    expect(screen.getByText(/aucune matière exotique ici/)).toBeInTheDocument();
  });

  it('GameProvider says it is loading in French', () => {
    setLocale('fr');
    render(
      <GameProvider game={/** @type {never} */ (null)}>
        <div />
      </GameProvider>
    );
    expect(screen.getByText('Chargement de la partie…')).toBeInTheDocument();
  });

  it('DialoguePanel labels the reply list in French', async () => {
    setLocale('fr');
    render(<DialoguePanel npcId="tanaka_barnards" onClose={() => {}} />, {
      wrapper: createWrapper(createRealGame()),
    });
    await waitFor(() =>
      expect(screen.getByText('Votre réponse :')).toBeInTheDocument()
    );
    expect(screen.getByLabelText('Fermer le dialogue')).toBeInTheDocument();
    expect(screen.getByText(/^Confiance : 0 \/ 100/)).toBeInTheDocument();
  });

  it('NarrativeEventPanel labels its dialog in French', () => {
    setLocale('fr');
    const event = {
      id: 'test-event',
      cooldown: null,
      content: {
        speaker: null,
        text: ['Text.'],
        choices: [
          {
            text: 'Choice',
            effects: { costs: { fuel: 5, days: 2 } },
            flags: null,
            next: null,
          },
        ],
      },
    };
    render(
      <NarrativeEventPanel
        event={/** @type {never} */ (event)}
        onClose={() => {}}
      />,
      { wrapper: createWrapper(createRealGame()) }
    );
    expect(
      screen.getByRole('dialog', { name: 'Événement narratif' })
    ).toBeTruthy();
    expect(screen.getByText(/5 de carburant · 2 jours/)).toBeInTheDocument();
  });

  it('formatChoiceCosts joins the costs in one message', () => {
    expect(formatChoiceCosts({ credits: 50, fuel: 5, days: 1 })).toBe(
      '₡50 · 5 fuel · 1 day'
    );
  });

  it('encounter outcome text follows the language', () => {
    setLocale('fr');
    expect(counterProposalFailureText('weak')).toBe(
      'l’équipage passe au niveau Modéré (−10 % de chances au combat)'
    );
    const display = transformOutcomeForDisplay(
      {
        success: false,
        description: '',
        descriptionKey: 'game.inspection.flee',
        descriptionParams: {},
        costs: { hiddenCargoConfiscated: true },
        rewards: {},
      },
      'inspection',
      'comply'
    );
    expect(display.consequences.additionalEffects).toEqual([
      'Cargaison cachée découverte et confisquée',
    ]);
  });

  it('the page title keeps the game name in both languages', () => {
    expect(getPageTitle(VIEW_MODES.TITLE)).toBe('Tramp Freighter Blues');
    setLocale('fr');
    expect(getPageTitle(VIEW_MODES.ORBIT)).toBe(
      'Carte stellaire - Tramp Freighter Blues'
    );
  });
});
