import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { StrictMode } from 'react';
import {
  render,
  screen,
  fireEvent,
  waitFor,
  act,
} from '@testing-library/react';
import { GameProvider } from '../../src/context/GameContext.jsx';
import { NotificationProvider } from '../../src/context/NotificationContext.jsx';
import { NotificationContainer } from '../../src/components/NotificationContainer.jsx';
import { DialoguePanel } from '../../src/features/dialogue/DialoguePanel.jsx';
import { createTestGame, placeAtNPC } from '../test-utils.js';

const FAILED =
  /Something went wrong with this conversation, so it has been closed\./;
const FAREWELL = 'Nothing right now. Take care.';

// Complements dialogue-panel-lifecycle: these cases hold whether dialogue
// calls are sync or async (failures throw synchronously here, rather than
// rejecting), and cover a fresh open under StrictMode.
describe('DialoguePanel safety net', () => {
  let game;
  let onClose;

  beforeEach(() => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.spyOn(console, 'log').mockImplementation(() => {});
    game = createTestGame();
    onClose = vi.fn();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  const renderPanel = ({ strict = false } = {}) => {
    const tree = (
      <GameProvider game={game}>
        <NotificationProvider>
          <NotificationContainer />
          <DialoguePanel npcId="chen_barnards" onClose={onClose} />
        </NotificationProvider>
      </GameProvider>
    );
    return render(strict ? <StrictMode>{tree}</StrictMode> : tree);
  };

  it('a fresh open under StrictMode shows the greeting and does not close itself', async () => {
    renderPanel({ strict: true });
    expect(await screen.findByText(/Another trader/)).toBeInTheDocument();
    // Let any trailing effects or microtasks run before checking
    await act(async () => {});
    expect(onClose).not.toHaveBeenCalled();
    expect(game.getDialogueState().isActive).toBe(true);
  });

  it('under StrictMode, a choice that ends the conversation closes the panel exactly once', async () => {
    renderPanel({ strict: true });
    fireEvent.click(await screen.findByText(FAREWELL));
    await waitFor(() => expect(onClose).toHaveBeenCalled());
    await act(async () => {});
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(game.getDialogueState().isActive).toBe(false);
  });

  it('a choice that advances keeps the panel open on the next node', async () => {
    renderPanel({ strict: true });
    fireEvent.click(
      await screen.findByText("Just making conversation. How's work?")
    );
    expect(await screen.findByText(/Work's work/)).toBeInTheDocument();
    await act(async () => {});
    expect(onClose).not.toHaveBeenCalled();
  });

  it('a start that throws synchronously closes the panel with a message', async () => {
    vi.spyOn(game, 'startDialogue').mockImplementation(() => {
      throw new Error('start failure');
    });
    renderPanel();
    expect(await screen.findByText(FAILED)).toBeInTheDocument();
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(game.getDialogueState().isActive).toBe(false);
  });

  it('a choice that throws synchronously closes the panel with a message', async () => {
    renderPanel();
    await screen.findByText('Wei Chen');
    vi.spyOn(game, 'selectDialogueChoice').mockImplementation(() => {
      throw new Error('choice failure');
    });
    fireEvent.click(screen.getByText(FAREWELL));
    expect(await screen.findByText(FAILED)).toBeInTheDocument();
    await act(async () => {});
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(game.getDialogueState().isActive).toBe(false);
  });

  it("a plain choice's success message is shown to the player", async () => {
    placeAtNPC(game, 'vasquez_epsilon');
    game.questManager.getQuestState('tanaka').stage = 4;
    render(
      <GameProvider game={game}>
        <NotificationProvider>
          <NotificationContainer />
          <DialoguePanel npcId="vasquez_epsilon" onClose={onClose} />
        </NotificationProvider>
      </GameProvider>
    );
    fireEvent.click(await screen.findByText(/message from Yuki Tanaka/));
    expect(await screen.findByText(/Message delivered\./)).toBeInTheDocument();
  });

  it('is announced as a modal dialog named after the NPC', async () => {
    renderPanel();
    const dialog = await screen.findByRole('dialog', { name: 'Wei Chen' });
    expect(dialog).toHaveAttribute('aria-modal', 'true');
  });
});
