import { describe, it, expect, vi, beforeEach } from 'vitest';
import {
  render as rtlRender,
  screen,
  fireEvent,
  within,
} from '@testing-library/react';
import { Modal } from '@components/Modal.jsx';
import { NotificationContainer } from '@components/NotificationContainer.jsx';
import { useGame } from '@context/GameContext.jsx';
import {
  NotificationProvider,
  useNotificationContext,
} from '@context/NotificationContext.jsx';
import { NarrativeEventPanel } from '@features/narrative/NarrativeEventPanel.jsx';
import { t } from '@i18n/index.js';
import { createWrapper } from '../react-test-utils.jsx';
import { createRealGame, showNarrative } from '../test-utils.js';

// What a choice does to the game is pinned in resolve-narrative-choice.test.js;
// this file checks what the panel shows.

let game;
const render = (ui) => {
  const GameWrapper = createWrapper(game);
  return rtlRender(ui, {
    wrapper: ({ children }) => (
      <NotificationProvider>
        <NotificationContainer />
        <GameWrapper>{children}</GameWrapper>
      </NotificationProvider>
    ),
  });
};

function makeEvent(overrides = {}) {
  return {
    id: 'test-event-1',
    category: 'narrative',
    cooldown: null,
    content: {
      speaker: 'whisper_sirius',
      text: ['First paragraph.', 'Second paragraph.'],
      choices: [
        { text: 'Accept the deal', effects: null, flags: null, next: null },
        { text: 'Walk away', effects: null, flags: null, next: null },
      ],
    },
    ...overrides,
  };
}

describe('NarrativeEventPanel', () => {
  let onClose;

  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    game = createRealGame();
    onClose = vi.fn();
  });

  it('shows a choice cost inside its button', () => {
    const event = makeEvent();
    event.content.choices[0].effects = { costs: { credits: 10 }, rewards: {} };
    render(
      <NarrativeEventPanel
        event={showNarrative(game, event)}
        onClose={onClose}
      />
    );
    const button = screen.getByRole('button', { name: /Accept the deal/ });
    expect(within(button).getByText('₡10')).toBeInTheDocument();
  });

  it("shows a choice's cost label when it has no paid cost", () => {
    const event = makeEvent();
    event.content.choices[1].costLabelKey = 'game.mission.cole.declineCost';
    event.content.choices[1].params = { heat: 5, rep: 2 };
    render(
      <NarrativeEventPanel
        event={showNarrative(game, event)}
        onClose={onClose}
      />
    );
    const button = screen.getByRole('button', { name: /Walk away/ });
    expect(
      within(button).getByText('+5 heat · Cole rep −2')
    ).toBeInTheDocument();
  });

  it('shows no cost tag for a choice without effects', () => {
    const { baseElement: container } = render(
      <NarrativeEventPanel
        event={showNarrative(game, makeEvent())}
        onClose={onClose}
      />
    );
    expect(container.querySelector('.event-choice-cost')).toBeNull();
  });

  it('renders event text paragraphs', () => {
    render(
      <NarrativeEventPanel
        event={showNarrative(game, makeEvent())}
        onClose={onClose}
      />
    );
    expect(screen.getByText('First paragraph.')).toBeInTheDocument();
    expect(screen.getByText('Second paragraph.')).toBeInTheDocument();
  });

  it('renders speaker name when present', () => {
    render(
      <NarrativeEventPanel
        event={showNarrative(game, makeEvent())}
        onClose={onClose}
      />
    );
    expect(screen.getByText('Whisper')).toBeInTheDocument();
  });

  it('shows the portrait of an NPC speaker', () => {
    const event = makeEvent();
    event.content.speaker = 'cole_sol';
    const { baseElement: container } = render(
      <NarrativeEventPanel
        event={showNarrative(game, event)}
        onClose={onClose}
      />
    );
    expect(container.querySelector('img.portrait')).toHaveAttribute(
      'src',
      expect.stringContaining('portraits/npc/cole_sol.webp')
    );
  });

  it('shows the art named by the event when there is no NPC speaker', () => {
    const event = makeEvent();
    event.content.speaker = null;
    event.content.art = 'narrative/news_anchor';
    const { baseElement: container } = render(
      <NarrativeEventPanel
        event={showNarrative(game, event)}
        onClose={onClose}
      />
    );
    expect(container.querySelector('img.portrait')).toHaveAttribute(
      'src',
      expect.stringContaining('portraits/narrative/news_anchor.webp')
    );
  });

  it('does not render speaker element when speaker is absent', () => {
    const event = makeEvent({
      content: {
        speaker: null,
        text: ['Some text.'],
        choices: [{ text: 'OK', effects: null, flags: null, next: null }],
      },
    });
    const { baseElement: container } = render(
      <NarrativeEventPanel
        event={showNarrative(game, event)}
        onClose={onClose}
      />
    );
    expect(container.querySelector('.event-speaker')).toBeNull();
  });

  it('renders choice buttons', () => {
    render(
      <NarrativeEventPanel
        event={showNarrative(game, makeEvent())}
        onClose={onClose}
      />
    );
    expect(screen.getByText('Accept the deal')).toBeInTheDocument();
    expect(screen.getByText('Walk away')).toBeInTheDocument();
  });

  it('calls onClose when choice has no next event', () => {
    render(
      <NarrativeEventPanel
        event={showNarrative(game, makeEvent())}
        onClose={onClose}
      />
    );
    fireEvent.click(screen.getByText('Walk away'));
    expect(onClose).toHaveBeenCalled();
  });

  it('shows a toast for each salvage note', async () => {
    const room = game.getCargoRemaining();
    const event = makeEvent({
      content: {
        speaker: null,
        text: ['Salvage.'],
        choices: [
          {
            text: 'Loot',
            effects: {
              costs: {},
              rewards: {
                cargo: [{ good: 'grain', qty: room + 5, buyPrice: 0 }],
              },
            },
          },
        ],
      },
    });
    render(
      <NarrativeEventPanel
        event={showNarrative(game, event)}
        onClose={onClose}
      />
    );
    fireEvent.click(screen.getByText('Loot'));
    expect(
      await screen.findByText(
        t('game.outcome.partialFit', { fitted: room, total: room + 5 }),
        { exact: false }
      )
    ).toBeInTheDocument();
  });

  it('shows why taking a favor was refused', async () => {
    const event = makeEvent({
      content: {
        speaker: null,
        text: ['Cole has a job.'],
        choices: [
          {
            text: 'Take the job.',
            effects: { costs: {}, rewards: { coleFavor: 'accept' } },
          },
        ],
      },
    });
    render(
      <NarrativeEventPanel
        event={showNarrative(game, event)}
        onClose={onClose}
      />
    );
    fireEvent.click(screen.getByText('Take the job.'));
    expect(
      await screen.findByText(t('game.debt.noFavorPending'), {
        exact: false,
      })
    ).toBeInTheDocument();
  });

  it('chains to the authored event a choice names', () => {
    const event = makeEvent({
      content: {
        speaker: 'whisper_sirius',
        text: ['First event.'],
        choices: [{ text: 'Next', next: 'dock_sol_first' }],
      },
    });

    render(
      <NarrativeEventPanel
        event={showNarrative(game, event)}
        onClose={onClose}
      />
    );
    fireEvent.click(screen.getByText('Next'));

    expect(onClose).not.toHaveBeenCalled();
    expect(
      screen.getByText(t('narrative.dock_sol_first.0'))
    ).toBeInTheDocument();
  });

  it('chains to an inline nextEvent without looking it up', () => {
    const event = makeEvent({
      content: {
        speaker: null,
        text: ['First snippet.'],
        choices: [
          {
            text: 'Keep listening.',
            nextEvent: {
              id: 'test-event-1',
              content: {
                text: ['Second snippet.'],
                choices: [{ text: 'Switch it off.' }],
              },
            },
          },
        ],
      },
    });

    render(
      <NarrativeEventPanel
        event={showNarrative(game, event)}
        onClose={onClose}
      />
    );
    fireEvent.click(screen.getByText('Keep listening.'));

    expect(onClose).not.toHaveBeenCalled();
    expect(screen.getByText('Second snippet.')).toBeInTheDocument();
  });

  it('closes from the last inline step', () => {
    const event = makeEvent({
      cooldown: 5,
      content: {
        speaker: null,
        text: ['First snippet.'],
        choices: [
          {
            text: 'Keep listening.',
            nextEvent: {
              id: 'test-event-1',
              content: {
                text: ['Second snippet.'],
                choices: [{ text: 'Switch it off.' }],
              },
            },
          },
        ],
      },
    });

    render(
      <NarrativeEventPanel
        event={showNarrative(game, event)}
        onClose={onClose}
      />
    );
    fireEvent.click(screen.getByText('Keep listening.'));
    fireEvent.click(screen.getByText('Switch it off.'));

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('refuses to chain into an event that is not narrative', () => {
    const credits = game.getState().player.credits;
    const event = makeEvent({
      content: {
        speaker: null,
        text: ['A blip on the scanner.'],
        choices: [
          {
            text: 'Look',
            next: 'danger_pirate',
            flags: ['looked'],
            effects: { costs: { credits: 10 } },
          },
        ],
      },
    });

    render(
      <NarrativeEventPanel
        event={showNarrative(game, event)}
        onClose={onClose}
      />
    );
    // A click handler's throw is reported as a window error, not rethrown
    const onError = vi.fn((e) => e.preventDefault());
    window.addEventListener('error', onError);
    try {
      fireEvent.click(screen.getByText('Look'));
    } finally {
      window.removeEventListener('error', onError);
    }
    expect(onError.mock.calls[0][0].error.message).toBe(
      'Narrative chain to danger_pirate, which is not a narrative event'
    );
    // The panel stays open after the throw, so a mutation here would
    // re-apply on every further click
    expect(game.getState().player.credits).toBe(credits);
    expect(game.getNarrativeFlags()).not.toHaveProperty('looked');
    expect(screen.getByText('Look')).toBeInTheDocument();
  });

  it('calls onClose when choice has next but the event is not found', () => {
    const event = makeEvent({
      content: {
        speaker: null,
        text: ['Dead end.'],
        choices: [
          {
            text: 'Try next',
            effects: null,
            flags: null,
            next: 'nonexistent',
          },
        ],
      },
    });

    render(
      <NarrativeEventPanel
        event={showNarrative(game, event)}
        onClose={onClose}
      />
    );
    fireEvent.click(screen.getByText('Try next'));
    expect(onClose).toHaveBeenCalled();
  });

  // Without a backdrop, clicks fall through to the starmap, so a dock event
  // could stay on screen after undocking, or while a jump starts.
  it('blocks the world behind it with a backdrop that does not dismiss', () => {
    render(
      <NarrativeEventPanel
        event={showNarrative(game, makeEvent())}
        onClose={onClose}
      />
    );

    const backdrop = screen.getByRole('dialog').closest('.modal-overlay');
    expect(backdrop).not.toBeNull();

    fireEvent.click(backdrop);
    expect(onClose).not.toHaveBeenCalled();
  });

  // The backdrop only blocks the pointer: without moving focus in, Tab from
  // the station menu could still undock with this event on screen.
  it('moves keyboard focus to the first choice when shown', () => {
    render(
      <NarrativeEventPanel
        event={showNarrative(game, makeEvent())}
        onClose={onClose}
      />
    );
    expect(
      screen.getByRole('button', { name: 'Accept the deal' })
    ).toHaveFocus();
  });

  // The buttons are reused across steps, so focus would stay on whatever comes
  // first in the new step, and a repeated Enter could close the panel before
  // the player saw the new text.
  it('moves focus to the new text when a choice chains to another step', () => {
    const event = makeEvent({
      content: {
        speaker: null,
        text: ['First snippet.'],
        choices: [
          {
            text: 'Keep listening.',
            nextEvent: {
              id: 'test-event-1',
              content: {
                text: ['Second snippet.'],
                choices: [{ text: 'Switch it off.' }],
              },
            },
          },
        ],
      },
    });

    render(
      <NarrativeEventPanel
        event={showNarrative(game, event)}
        onClose={onClose}
      />
    );
    fireEvent.click(screen.getByText('Keep listening.'));

    expect(
      screen.getByRole('button', { name: 'Switch it off.' })
    ).not.toHaveFocus();
    expect(screen.getByText('Second snippet.').parentElement).toHaveFocus();
  });

  // As App does: a notice re-renders it, and it passes the game's current step
  it('moves focus to the new text when the choice also shows a notice', () => {
    const Host = () => {
      useNotificationContext();
      return (
        <NarrativeEventPanel
          event={useGame().getCurrentNarrative()}
          onClose={onClose}
        />
      );
    };
    const capacity = game.getCargoRemaining();
    showNarrative(
      game,
      makeEvent({
        content: {
          speaker: null,
          text: ['First snippet.'],
          choices: [
            {
              text: 'Take it all.',
              effects: {
                rewards: {
                  cargo: [{ good: 'grain', qty: capacity + 1, buyPrice: 0 }],
                },
              },
              nextEvent: {
                id: 'test-event-1',
                content: {
                  text: ['Second snippet.'],
                  choices: [{ text: 'Leave.' }],
                },
              },
            },
          ],
        },
      })
    );

    render(<Host />);
    fireEvent.click(screen.getByText('Take it all.'));

    expect(screen.getByText(/Could only fit/)).toBeInTheDocument();
    expect(screen.getByText('Second snippet.').parentElement).toHaveFocus();
  });

  it('keeps Tab inside the dialog, even when focus has escaped it', () => {
    render(
      <>
        <button>Undock</button>
        <NarrativeEventPanel
          event={showNarrative(game, makeEvent())}
          onClose={onClose}
        />
      </>
    );
    const first = screen.getByRole('button', { name: 'Accept the deal' });
    const last = screen.getByRole('button', { name: 'Walk away' });

    last.focus();
    fireEvent.keyDown(last, { key: 'Tab' });
    expect(first).toHaveFocus();

    fireEvent.keyDown(first, { key: 'Tab', shiftKey: true });
    expect(last).toHaveFocus();

    screen.getByText('Undock').focus();
    fireEvent.keyDown(document.activeElement, { key: 'Tab' });
    expect(first).toHaveFocus();
  });

  it('paints over a Modal opened in the same render, as it holds the keys', () => {
    render(
      <>
        <Modal isOpen onClose={vi.fn()} title="Job complete">
          <button>OK</button>
        </Modal>
        <NarrativeEventPanel
          event={showNarrative(game, makeEvent())}
          onClose={onClose}
        />
      </>
    );
    const modal = screen.getByRole('dialog', { name: 'Job complete' });
    const panel = screen.getByRole('dialog', { name: 'Narrative event' });

    // Both overlays share a z-index, so the later one in the DOM is on top
    expect(
      modal.compareDocumentPosition(panel) & Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy();
  });
});
