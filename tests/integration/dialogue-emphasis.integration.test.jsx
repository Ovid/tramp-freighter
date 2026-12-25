import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { act, render, screen, fireEvent } from '@testing-library/react';
import { GameProvider } from '../../src/context/GameContext.jsx';
import { DialoguePanel } from '../../src/features/dialogue/DialoguePanel.jsx';
import { EVENT_NAMES } from '@game/event-names.js';
import { t } from '@i18n/index.js';
import { createTestGame, placeAtNPC } from '../test-utils.js';

const KOWALSKI = 'kowalski_alpha_centauri';

describe('asterisks in dialogue', () => {
  let game;

  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    game = createTestGame();
    placeAtNPC(game, KOWALSKI);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  const renderPanel = () =>
    render(
      <GameProvider game={game}>
        <DialoguePanel npcId={KOWALSKI} onClose={vi.fn()} />
      </GameProvider>
    );

  it('show a stage direction in a line as emphasis', async () => {
    renderPanel();
    fireEvent.click(
      await screen.findByText(
        t('dialogue.kowalski_alpha_centauri.greeting.stationBusiness')
      )
    );
    fireEvent.click(
      screen.getByText(
        t('dialogue.kowalski_alpha_centauri.station_business.bureaucracy')
      )
    );

    const direction = screen.getByText('narrows eyes');
    expect(direction.tagName).toBe('EM');
    expect(direction.parentElement).toHaveTextContent(
      /^Bureaucracy\? narrows eyes That's what amateurs/
    );
  });

  // No choice in the catalogs has one yet, so the test supplies it
  it('show a stage direction in a choice as emphasis', async () => {
    renderPanel();
    await screen.findByText('Station Master Kowalski');
    const { dialogue } = game.state;
    act(() => {
      game.emit(EVENT_NAMES.DIALOGUE_CHANGED, {
        ...dialogue,
        display: {
          ...dialogue.display,
          choices: [
            { ...dialogue.display.choices[0], text: '*shrugs* If you say so.' },
          ],
        },
      });
    });

    expect(screen.getByText('shrugs').tagName).toBe('EM');
    expect(
      screen.getByRole('button', { name: 'shrugs If you say so.' })
    ).toBeInTheDocument();
  });
});
