import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, within } from '@testing-library/react';
import { Modal } from '../../src/components/Modal.jsx';
import { NarrativeEventPanel } from '../../src/features/narrative/NarrativeEventPanel.jsx';
import { GameCoordinator } from '../../src/game/state/game-coordinator.js';
import { ALL_NPCS } from '../../src/game/data/npc-data.js';

const mockGSM = {
  setNarrativeFlag: vi.fn(),
  markEventFired: vi.fn(),
  setEventCooldown: vi.fn(),
  markDirty: vi.fn(),
  getEventById: vi.fn(),
  getAllNPCs: () => ALL_NPCS,
  applyEncounterOutcome: vi.fn(() => ({ salvageMessages: [] })),
  resolveNarrativeChoice(event, choice) {
    return GameCoordinator.prototype.resolveNarrativeChoice.call(
      this,
      event,
      choice
    );
  },
};

const mockNotificationCtx = {
  showInfo: vi.fn(),
  showError: vi.fn(),
};

vi.mock('../../src/context/GameContext.jsx', () => ({
  useGame: vi.fn(() => mockGSM),
}));

vi.mock('../../src/context/NotificationContext.jsx', () => ({
  useNotificationContext: vi.fn(() => mockNotificationCtx),
}));

function makeEvent(overrides = {}) {
  return {
    id: 'test-event-1',
    cooldown: null,
    content: {
      speaker: 'Captain Renn',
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
    onClose = vi.fn();
    mockGSM.applyEncounterOutcome.mockReturnValue({ salvageMessages: [] });
  });

  it('shows a choice cost inside its button', () => {
    const event = makeEvent();
    event.content.choices[0].effects = { costs: { credits: 10 }, rewards: {} };
    render(<NarrativeEventPanel event={event} onClose={onClose} />);
    const button = screen.getByRole('button', { name: /Accept the deal/ });
    expect(within(button).getByText('₡10')).toBeInTheDocument();
  });

  it("shows a choice's cost label when it has no paid cost", () => {
    const event = makeEvent();
    event.content.choices[1].costLabel = '+5 heat';
    render(<NarrativeEventPanel event={event} onClose={onClose} />);
    const button = screen.getByRole('button', { name: /Walk away/ });
    expect(within(button).getByText('+5 heat')).toBeInTheDocument();
  });

  it('shows no cost tag for a choice without effects', () => {
    const { baseElement: container } = render(
      <NarrativeEventPanel event={makeEvent()} onClose={onClose} />
    );
    expect(container.querySelector('.event-choice-cost')).toBeNull();
  });

  it('renders event text paragraphs', () => {
    render(<NarrativeEventPanel event={makeEvent()} onClose={onClose} />);
    expect(screen.getByText('First paragraph.')).toBeInTheDocument();
    expect(screen.getByText('Second paragraph.')).toBeInTheDocument();
  });

  it('renders speaker name when present', () => {
    render(<NarrativeEventPanel event={makeEvent()} onClose={onClose} />);
    expect(screen.getByText('Captain Renn')).toBeInTheDocument();
  });

  it('shows the portrait of an NPC speaker', () => {
    const event = makeEvent();
    event.content.speaker = 'Marcus Cole';
    const { baseElement: container } = render(
      <NarrativeEventPanel event={event} onClose={onClose} />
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
      <NarrativeEventPanel event={event} onClose={onClose} />
    );
    expect(container.querySelector('img.portrait')).toHaveAttribute(
      'src',
      expect.stringContaining('portraits/narrative/news_anchor.webp')
    );
  });

  it('shows no portrait for a speaker who is not an NPC', () => {
    const { baseElement: container } = render(
      <NarrativeEventPanel event={makeEvent()} onClose={onClose} />
    );
    expect(container.querySelector('img.portrait')).toBeNull();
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
      <NarrativeEventPanel event={event} onClose={onClose} />
    );
    expect(container.querySelector('.event-speaker')).toBeNull();
  });

  it('renders choice buttons', () => {
    render(<NarrativeEventPanel event={makeEvent()} onClose={onClose} />);
    expect(screen.getByText('Accept the deal')).toBeInTheDocument();
    expect(screen.getByText('Walk away')).toBeInTheDocument();
  });

  it('calls markEventFired and markDirty when a choice is clicked', () => {
    render(<NarrativeEventPanel event={makeEvent()} onClose={onClose} />);
    fireEvent.click(screen.getByText('Accept the deal'));
    expect(mockGSM.markEventFired).toHaveBeenCalledWith('test-event-1');
    expect(mockGSM.markDirty).toHaveBeenCalled();
  });

  it('calls onClose when choice has no next event', () => {
    render(<NarrativeEventPanel event={makeEvent()} onClose={onClose} />);
    fireEvent.click(screen.getByText('Walk away'));
    expect(onClose).toHaveBeenCalled();
  });

  it('calls applyEncounterOutcome when choice has effects with costs', () => {
    const event = makeEvent({
      content: {
        speaker: null,
        text: ['Pay up.'],
        choices: [
          {
            text: 'Pay',
            effects: { costs: { credits: 100 }, rewards: {} },
            flags: null,
            next: null,
          },
        ],
      },
    });
    render(<NarrativeEventPanel event={event} onClose={onClose} />);
    fireEvent.click(screen.getByText('Pay'));
    expect(mockGSM.applyEncounterOutcome).toHaveBeenCalledWith({
      costs: { credits: 100 },
      rewards: {},
    });
  });

  it('calls applyEncounterOutcome when choice has effects with rewards', () => {
    const event = makeEvent({
      content: {
        speaker: null,
        text: ['Reward time.'],
        choices: [
          {
            text: 'Collect',
            effects: { costs: {}, rewards: { credits: 50 } },
            flags: null,
            next: null,
          },
        ],
      },
    });
    render(<NarrativeEventPanel event={event} onClose={onClose} />);
    fireEvent.click(screen.getByText('Collect'));
    expect(mockGSM.applyEncounterOutcome).toHaveBeenCalledWith({
      costs: {},
      rewards: { credits: 50 },
    });
  });

  it('does not call applyEncounterOutcome when effects have empty costs and rewards', () => {
    const event = makeEvent({
      content: {
        speaker: null,
        text: ['Nothing happens.'],
        choices: [
          {
            text: 'Shrug',
            effects: { costs: {}, rewards: {} },
            flags: null,
            next: null,
          },
        ],
      },
    });
    render(<NarrativeEventPanel event={event} onClose={onClose} />);
    fireEvent.click(screen.getByText('Shrug'));
    expect(mockGSM.applyEncounterOutcome).not.toHaveBeenCalled();
  });

  it('shows notifications for salvage messages', () => {
    mockGSM.applyEncounterOutcome.mockReturnValue({
      salvageMessages: ['Found 10 fuel cells', 'Recovered medical supplies'],
    });
    const event = makeEvent({
      content: {
        speaker: null,
        text: ['Salvage.'],
        choices: [
          {
            text: 'Loot',
            effects: { costs: {}, rewards: { fuel: 10 } },
            flags: null,
            next: null,
          },
        ],
      },
    });
    render(<NarrativeEventPanel event={event} onClose={onClose} />);
    fireEvent.click(screen.getByText('Loot'));
    expect(mockNotificationCtx.showInfo).toHaveBeenCalledWith(
      'Found 10 fuel cells'
    );
    expect(mockNotificationCtx.showInfo).toHaveBeenCalledWith(
      'Recovered medical supplies'
    );
    expect(mockNotificationCtx.showInfo).toHaveBeenCalledTimes(2);
  });

  it('shows why taking a favor was refused', () => {
    mockGSM.applyEncounterOutcome.mockReturnValue({
      salvageMessages: [],
      favorRefusal: 'You have the maximum number of active jobs.',
    });
    const event = makeEvent({
      content: {
        speaker: null,
        text: ['Cole has a job.'],
        choices: [
          {
            text: 'Take the job.',
            effects: { costs: {}, rewards: { coleFavor: 'accept' } },
            flags: null,
            next: null,
          },
        ],
      },
    });
    render(<NarrativeEventPanel event={event} onClose={onClose} />);
    fireEvent.click(screen.getByText('Take the job.'));
    expect(mockNotificationCtx.showError).toHaveBeenCalledWith(
      'You have the maximum number of active jobs.'
    );
  });

  it('calls setNarrativeFlag for each flag in the choice', () => {
    const event = makeEvent({
      content: {
        speaker: null,
        text: ['Flagged.'],
        choices: [
          {
            text: 'Do it',
            effects: null,
            flags: ['met_renn', 'accepted_deal'],
            next: null,
          },
        ],
      },
    });
    render(<NarrativeEventPanel event={event} onClose={onClose} />);
    fireEvent.click(screen.getByText('Do it'));
    expect(mockGSM.setNarrativeFlag).toHaveBeenCalledWith('met_renn');
    expect(mockGSM.setNarrativeFlag).toHaveBeenCalledWith('accepted_deal');
    expect(mockGSM.setNarrativeFlag).toHaveBeenCalledTimes(2);
  });

  it('sets event cooldown when the event has a cooldown value', () => {
    const event = makeEvent({ cooldown: 5 });
    render(<NarrativeEventPanel event={event} onClose={onClose} />);
    fireEvent.click(screen.getByText('Accept the deal'));
    expect(mockGSM.setEventCooldown).toHaveBeenCalledWith('test-event-1', 5);
  });

  it('does not set event cooldown when cooldown is null', () => {
    const event = makeEvent({ cooldown: null });
    render(<NarrativeEventPanel event={event} onClose={onClose} />);
    fireEvent.click(screen.getByText('Accept the deal'));
    expect(mockGSM.setEventCooldown).not.toHaveBeenCalled();
  });

  it('chains to the next event when choice has next and event exists', () => {
    const nextEvent = {
      id: 'test-event-2',
      category: 'narrative',
      cooldown: null,
      content: {
        speaker: 'Captain Renn',
        text: ['The follow-up event.'],
        choices: [{ text: 'Continue', effects: null, flags: null, next: null }],
      },
    };
    mockGSM.getEventById.mockReturnValue(nextEvent);

    const event = makeEvent({
      content: {
        speaker: 'Captain Renn',
        text: ['First event.'],
        choices: [
          { text: 'Next', effects: null, flags: null, next: 'test-event-2' },
        ],
      },
    });

    render(<NarrativeEventPanel event={event} onClose={onClose} />);
    fireEvent.click(screen.getByText('Next'));

    // Should NOT close the panel
    expect(onClose).not.toHaveBeenCalled();
    // Should show the chained event content
    expect(screen.getByText('The follow-up event.')).toBeInTheDocument();
    expect(screen.getByText('Continue')).toBeInTheDocument();
    expect(mockGSM.getEventById).toHaveBeenCalledWith('test-event-2');
  });

  it('chains to an inline nextEvent without looking it up', () => {
    mockGSM.getEventById.mockClear();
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

    render(<NarrativeEventPanel event={event} onClose={onClose} />);
    fireEvent.click(screen.getByText('Keep listening.'));

    expect(onClose).not.toHaveBeenCalled();
    expect(screen.getByText('Second snippet.')).toBeInTheDocument();
    expect(mockGSM.getEventById).not.toHaveBeenCalled();
  });

  // Inline steps carry no cooldown, so only the emitted event sets it.
  it('sets the cooldown once and closes from an inline step', () => {
    mockGSM.setEventCooldown.mockClear();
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

    render(<NarrativeEventPanel event={event} onClose={onClose} />);
    fireEvent.click(screen.getByText('Keep listening.'));
    fireEvent.click(screen.getByText('Switch it off.'));

    expect(onClose).toHaveBeenCalledTimes(1);
    expect(mockGSM.setEventCooldown).toHaveBeenCalledTimes(1);
    expect(mockGSM.setEventCooldown).toHaveBeenCalledWith('test-event-1', 5);
  });

  it('refuses to chain into an event that is not narrative', () => {
    mockGSM.getEventById.mockReturnValue({
      id: 'danger_pirate',
      category: 'danger',
      encounter: { generator: 'pirate' },
    });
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

    render(<NarrativeEventPanel event={event} onClose={onClose} />);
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
    expect(mockGSM.applyEncounterOutcome).not.toHaveBeenCalled();
    expect(mockGSM.setNarrativeFlag).not.toHaveBeenCalled();
    expect(mockGSM.markEventFired).not.toHaveBeenCalled();
    expect(mockGSM.markDirty).not.toHaveBeenCalled();
  });

  it('calls onClose when choice has next but the event is not found', () => {
    mockGSM.getEventById.mockReturnValue(null);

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

    render(<NarrativeEventPanel event={event} onClose={onClose} />);
    fireEvent.click(screen.getByText('Try next'));
    expect(onClose).toHaveBeenCalled();
  });

  // Without a backdrop, clicks fell through to the starmap: a dock event
  // could be left on screen after undocking, or while starting a jump.
  it('blocks the world behind it with a backdrop that does not dismiss', () => {
    render(<NarrativeEventPanel event={makeEvent()} onClose={onClose} />);

    const backdrop = screen.getByRole('dialog').closest('.modal-overlay');
    expect(backdrop).not.toBeNull();

    fireEvent.click(backdrop);
    expect(onClose).not.toHaveBeenCalled();
  });

  // The backdrop only blocks the pointer: without moving focus in, Tab from
  // the station menu could still undock with this event on screen.
  it('moves keyboard focus to the first choice when shown', () => {
    render(<NarrativeEventPanel event={makeEvent()} onClose={onClose} />);
    expect(
      screen.getByRole('button', { name: 'Accept the deal' })
    ).toHaveFocus();
  });

  // The buttons are reused across steps, so focus would stay on whatever is
  // now first: on the newsfeed's last step, "Switch it off." A repeated Enter
  // would close the panel before the player saw the new text.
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

    render(<NarrativeEventPanel event={event} onClose={onClose} />);
    fireEvent.click(screen.getByText('Keep listening.'));

    expect(
      screen.getByRole('button', { name: 'Switch it off.' })
    ).not.toHaveFocus();
    expect(screen.getByText('Second snippet.').parentElement).toHaveFocus();
  });

  it('keeps Tab inside the dialog, even when focus has escaped it', () => {
    render(
      <>
        <button>Undock</button>
        <NarrativeEventPanel event={makeEvent()} onClose={onClose} />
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
        <NarrativeEventPanel event={makeEvent()} onClose={onClose} />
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
