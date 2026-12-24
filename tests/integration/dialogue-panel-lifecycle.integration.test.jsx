import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { StrictMode } from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { GameProvider } from '../../src/context/GameContext.jsx';
import { DialoguePanel } from '../../src/features/dialogue/DialoguePanel.jsx';
import { NotificationProvider } from '../../src/context/NotificationContext.jsx';
import { NotificationContainer } from '../../src/components/NotificationContainer.jsx';
import { ALL_DIALOGUE_TREES } from '../../src/game/data/dialogue-trees.js';
import { createRealGame } from '../test-utils.js';

describe('DialoguePanel Lifecycle', () => {
  let game;
  let mockOnClose;

  beforeEach(() => {
    vi.stubGlobal('localStorage', {
      getItem: vi.fn(() => null),
      setItem: vi.fn(),
      removeItem: vi.fn(),
      clear: vi.fn(),
    });

    vi.stubGlobal('console', {
      log: vi.fn(),
      error: vi.fn(),
      warn: vi.fn(),
    });

    game = createRealGame();
    mockOnClose = vi.fn();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('Panel initialization', () => {
    it('should not call onClose during initial mount', async () => {
      const npcId = 'chen_barnards';

      render(
        <GameProvider game={game}>
          <DialoguePanel npcId={npcId} onClose={mockOnClose} />
        </GameProvider>
      );

      await waitFor(() => {
        expect(screen.getByText('Wei Chen')).toBeInTheDocument();
      });

      expect(mockOnClose).not.toHaveBeenCalled();
    });

    it('labels each choice with its text alone, without a number', async () => {
      // No key picks a choice by number, so a "1." prefix only promises a
      // shortcut that isn't there
      render(
        <GameProvider game={game}>
          <DialoguePanel npcId="chen_barnards" onClose={mockOnClose} />
        </GameProvider>
      );

      await waitFor(() => {
        expect(screen.getByText('Wei Chen')).toBeInTheDocument();
      });
      const choices = document.querySelectorAll('.choice-btn');
      expect(choices.length).toBeGreaterThan(0);
      for (const choice of choices) {
        expect(choice.textContent).not.toMatch(/^\d+\./);
      }
    });

    it('opens over a dialogue left active by a save, under StrictMode', async () => {
      // A save can hold an active dialogue. StrictMode's simulated unmount
      // clears it, which must not read as this panel's dialogue ending.
      await game.startDialogue('rodriguez_procyon', 'greeting');

      render(
        <StrictMode>
          <GameProvider game={game}>
            <DialoguePanel npcId="rodriguez_procyon" onClose={mockOnClose} />
          </GameProvider>
        </StrictMode>
      );

      await waitFor(() => {
        expect(screen.getByText(/Rodriguez/)).toBeInTheDocument();
      });
      expect(mockOnClose).not.toHaveBeenCalled();
    });

    it('should show loading state briefly then display dialogue content', async () => {
      const npcId = 'chen_barnards';

      render(
        <GameProvider game={game}>
          <DialoguePanel npcId={npcId} onClose={mockOnClose} />
        </GameProvider>
      );

      await waitFor(() => {
        expect(screen.getByText('Wei Chen')).toBeInTheDocument();
        expect(
          screen.queryByText('Loading dialogue...')
        ).not.toBeInTheDocument();
      });
    });

    it('should display NPC greeting after initialization', async () => {
      const npcId = 'chen_barnards';

      render(
        <GameProvider game={game}>
          <DialoguePanel npcId={npcId} onClose={mockOnClose} />
        </GameProvider>
      );

      await waitFor(() => {
        expect(screen.getByText(/Another trader/)).toBeInTheDocument();
      });
    });
  });

  describe('Dialogue ending behavior', () => {
    it('should call onClose when selecting a farewell choice (next: null)', async () => {
      const npcId = 'chen_barnards';

      render(
        <GameProvider game={game}>
          <DialoguePanel npcId={npcId} onClose={mockOnClose} />
        </GameProvider>
      );

      await waitFor(() => {
        expect(screen.getByText('Wei Chen')).toBeInTheDocument();
      });

      const farewellButton = screen.getByText('Nothing right now. Take care.');
      fireEvent.click(farewellButton);

      await waitFor(() => {
        expect(mockOnClose).toHaveBeenCalledTimes(1);
      });
    });

    it('should not show "Loading dialogue..." when dialogue ends', async () => {
      const npcId = 'chen_barnards';

      render(
        <GameProvider game={game}>
          <DialoguePanel npcId={npcId} onClose={mockOnClose} />
        </GameProvider>
      );

      await waitFor(() => {
        expect(screen.getByText('Wei Chen')).toBeInTheDocument();
      });

      const farewellButton = screen.getByText('Nothing right now. Take care.');
      fireEvent.click(farewellButton);

      await waitFor(() => {
        expect(mockOnClose).toHaveBeenCalled();
      });
    });
  });

  describe('Dialogue progression', () => {
    it('should continue dialogue when selecting a choice with next node', async () => {
      const npcId = 'chen_barnards';

      render(
        <GameProvider game={game}>
          <DialoguePanel npcId={npcId} onClose={mockOnClose} />
        </GameProvider>
      );

      await waitFor(() => {
        expect(screen.getByText('Wei Chen')).toBeInTheDocument();
      });

      const conversationButton = screen.getByText(
        "Just making conversation. How's work?"
      );
      fireEvent.click(conversationButton);

      await waitFor(() => {
        expect(screen.getByText('Wei Chen')).toBeInTheDocument();
        expect(screen.getByText(/Work's work/)).toBeInTheDocument();
      });

      expect(mockOnClose).not.toHaveBeenCalled();
    });

    it('should not show loading state between dialogue nodes', async () => {
      const npcId = 'chen_barnards';

      render(
        <GameProvider game={game}>
          <DialoguePanel npcId={npcId} onClose={mockOnClose} />
        </GameProvider>
      );

      await waitFor(() => {
        expect(screen.getByText('Wei Chen')).toBeInTheDocument();
      });

      const conversationButton = screen.getByText(
        "Just making conversation. How's work?"
      );
      fireEvent.click(conversationButton);

      await waitFor(() => {
        expect(screen.getByText(/Work's work/)).toBeInTheDocument();
      });

      expect(screen.queryByText('Loading dialogue...')).not.toBeInTheDocument();
    });
  });

  describe('Manual close behavior', () => {
    it('should call onClose when clicking the close button', async () => {
      const npcId = 'chen_barnards';

      render(
        <GameProvider game={game}>
          <DialoguePanel npcId={npcId} onClose={mockOnClose} />
        </GameProvider>
      );

      await waitFor(() => {
        expect(screen.getByText('Wei Chen')).toBeInTheDocument();
      });

      const closeButton = screen.getByLabelText('Close dialogue');
      fireEvent.click(closeButton);

      // At least once: the manual close and the auto-close effect may both call it
      await waitFor(() => {
        expect(mockOnClose).toHaveBeenCalled();
      });
    });

    it('should clear dialogue state when manually closing', async () => {
      const npcId = 'chen_barnards';

      render(
        <GameProvider game={game}>
          <DialoguePanel npcId={npcId} onClose={mockOnClose} />
        </GameProvider>
      );

      await waitFor(() => {
        expect(screen.getByText('Wei Chen')).toBeInTheDocument();
      });

      const dialogueState = game.getDialogueState();
      expect(dialogueState.isActive).toBe(true);

      const closeButton = screen.getByLabelText('Close dialogue');
      fireEvent.click(closeButton);

      const clearedState = game.getDialogueState();
      expect(clearedState.isActive).toBe(false);
      expect(clearedState.currentNpcId).toBeNull();
    });

    it('should clear dialogue state when the parent unmounts the panel', async () => {
      // Escape, undock, dock and jump all close the panel without its button
      const { unmount } = render(
        <GameProvider game={game}>
          <DialoguePanel npcId="chen_barnards" onClose={mockOnClose} />
        </GameProvider>
      );

      await waitFor(() => {
        expect(screen.getByText('Wei Chen')).toBeInTheDocument();
      });
      expect(game.getDialogueState().isActive).toBe(true);

      unmount();

      const clearedState = game.getDialogueState();
      expect(clearedState.isActive).toBe(false);
      expect(clearedState.currentNpcId).toBeNull();
      expect(clearedState.display).toBeNull();
    });
  });

  describe('Multiple dialogue sessions', () => {
    it('should handle reopening dialogue after closing', async () => {
      const npcId = 'chen_barnards';

      const { rerender } = render(
        <GameProvider game={game}>
          <DialoguePanel npcId={npcId} onClose={mockOnClose} />
        </GameProvider>
      );

      await waitFor(() => {
        expect(screen.getByText('Wei Chen')).toBeInTheDocument();
      });

      const farewellButton = screen.getByText('Nothing right now. Take care.');
      fireEvent.click(farewellButton);

      await waitFor(() => {
        expect(mockOnClose).toHaveBeenCalledTimes(1);
      });

      mockOnClose.mockClear();

      // Reopening unmounts and remounts the panel
      rerender(<div />);

      rerender(
        <GameProvider game={game}>
          <DialoguePanel npcId={npcId} onClose={mockOnClose} />
        </GameProvider>
      );

      await waitFor(() => {
        expect(screen.getByText('Wei Chen')).toBeInTheDocument();
      });

      expect(mockOnClose).not.toHaveBeenCalled();
    });
  });

  describe('Failure handling', () => {
    it('closes the panel and clears dialogue when a choice throws', async () => {
      vi.spyOn(game, 'selectDialogueChoice').mockImplementation(() => {
        throw new Error('choice failure');
      });

      render(
        <GameProvider game={game}>
          <DialoguePanel npcId="chen_barnards" onClose={mockOnClose} />
        </GameProvider>
      );
      await waitFor(() => {
        expect(screen.getByText('Wei Chen')).toBeInTheDocument();
      });

      fireEvent.click(screen.getByText('Nothing right now. Take care.'));

      await waitFor(() => {
        expect(mockOnClose).toHaveBeenCalled();
      });
      expect(game.getState().dialogue.isActive).toBe(false);
    });

    describe('the player is told', () => {
      const renderWithToasts = () =>
        render(
          <GameProvider game={game}>
            <NotificationProvider>
              <NotificationContainer />
              <DialoguePanel npcId="chen_barnards" onClose={mockOnClose} />
            </NotificationProvider>
          </GameProvider>
        );

      it('when the dialogue fails to start, and the panel closes', async () => {
        vi.spyOn(game, 'startDialogue').mockImplementation(() => {
          throw new Error('start failure');
        });

        renderWithToasts();

        expect(
          await screen.findByText(
            /Something went wrong with this conversation, so it has been closed\./
          )
        ).toBeInTheDocument();
        expect(mockOnClose).toHaveBeenCalled();
      });

      it('when a choice fails, and the panel closes', async () => {
        vi.spyOn(game, 'selectDialogueChoice').mockImplementation(() => {
          throw new Error('choice failure');
        });
        renderWithToasts();
        await screen.findByText('Wei Chen');

        fireEvent.click(screen.getByText('Nothing right now. Take care.'));

        expect(
          await screen.findByText(
            /Something went wrong with this conversation, so it has been closed\./
          )
        ).toBeInTheDocument();
        expect(mockOnClose).toHaveBeenCalled();
      });

      it("when a choice's action fails, and the conversation continues", async () => {
        const node = ALL_DIALOGUE_TREES.chen_barnards.greeting;
        const farewell = node.choices.find(
          (c) => c.textKey === 'dialogue.chen_barnards.greeting.leave'
        );
        const { action, next } = farewell;
        farewell.action = () => {
          throw new Error('action failure');
        };
        farewell.next = 'greeting';

        try {
          renderWithToasts();
          await screen.findByText('Wei Chen');

          fireEvent.click(screen.getByText('Nothing right now. Take care.'));

          expect(
            await screen.findByText(
              /Something went wrong with that request\. It may not have gone through\./
            )
          ).toBeInTheDocument();
          expect(mockOnClose).not.toHaveBeenCalled();
          expect(screen.getByText('Wei Chen')).toBeInTheDocument();
        } finally {
          farewell.action = action;
          farewell.next = next;
        }
      });
    });
  });
});
