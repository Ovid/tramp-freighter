import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { GameProvider } from '../../src/context/GameContext.jsx';
import { DialoguePanel } from '../../src/features/dialogue/DialoguePanel.jsx';
import { ENDGAME_CONFIG } from '../../src/game/constants/narrative.js';
import { createRealGame } from '../test-utils.js';

describe('DialoguePanel Quest Progress', () => {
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

  describe('Quest NPC (Tanaka)', () => {
    it('should display quest progress bar with Trust label (absolute 0-100)', async () => {
      game.modifyRepRaw('tanaka_barnards', 5, 'test');

      render(
        <GameProvider game={game}>
          <DialoguePanel npcId="tanaka_barnards" onClose={mockOnClose} />
        </GameProvider>
      );

      await waitFor(() => {
        expect(screen.getByText('Yuki Tanaka')).toBeInTheDocument();
      });

      expect(
        screen.getByText(
          (content) =>
            content.includes('Trust:') &&
            content.includes('5') &&
            content.includes('100')
        )
      ).toBeInTheDocument();

      const progressBar = screen.getByRole('progressbar', {
        name: 'Quest progress',
      });
      expect(progressBar).toBeInTheDocument();
      expect(progressBar).toHaveAttribute('aria-valuenow', '5');
      expect(progressBar).toHaveAttribute('aria-valuemax', '100');
      expect(progressBar).toHaveAttribute('aria-valuemin', '0');
    });

    it('should clamp negative reputation to zero in progress bar', async () => {
      game.modifyRepRaw('tanaka_barnards', -10, 'test');

      render(
        <GameProvider game={game}>
          <DialoguePanel npcId="tanaka_barnards" onClose={mockOnClose} />
        </GameProvider>
      );

      await waitFor(() => {
        expect(screen.getByText('Yuki Tanaka')).toBeInTheDocument();
      });

      const progressBar = screen.getByRole('progressbar', {
        name: 'Quest progress',
      });
      expect(progressBar).toHaveAttribute('aria-valuenow', '0');
      expect(progressBar).toHaveAttribute('aria-valuemin', '0');

      const fill = progressBar.querySelector('.quest-progress-fill');
      expect(fill.style.width).toBe('0%');
    });

    it('should show actual rep in aria-valuenow when rep exceeds threshold (absolute bar)', async () => {
      game.modifyRepRaw(
        'tanaka_barnards',
        ENDGAME_CONFIG.STAGE_1_REP + 5,
        'test'
      );

      render(
        <GameProvider game={game}>
          <DialoguePanel npcId="tanaka_barnards" onClose={mockOnClose} />
        </GameProvider>
      );

      await waitFor(() => {
        expect(screen.getByText('Yuki Tanaka')).toBeInTheDocument();
      });

      const progressBar = screen.getByRole('progressbar', {
        name: 'Quest progress',
      });
      expect(progressBar).toHaveAttribute(
        'aria-valuenow',
        `${ENDGAME_CONFIG.STAGE_1_REP + 5}`
      );
      expect(progressBar).toHaveAttribute('aria-valuemax', '100');
    });

    it('should show "Ready!" label when rep meets threshold', async () => {
      game.modifyRepRaw(
        'tanaka_barnards',
        ENDGAME_CONFIG.STAGE_1_REP + 5,
        'test'
      );

      render(
        <GameProvider game={game}>
          <DialoguePanel npcId="tanaka_barnards" onClose={mockOnClose} />
        </GameProvider>
      );

      await waitFor(() => {
        expect(screen.getByText('Yuki Tanaka')).toBeInTheDocument();
      });

      expect(screen.getByText(/Ready!/)).toBeInTheDocument();
      expect(screen.queryByText(/Next:/)).not.toBeInTheDocument();

      expect(
        screen.getByText(
          (content) =>
            content.includes('Trust:') &&
            content.includes(`${ENDGAME_CONFIG.STAGE_1_REP + 5}`) &&
            content.includes('100')
        )
      ).toBeInTheDocument();
    });

    it('should show tier name instead of "Ready!" when rep meets threshold but other requirements are not met', async () => {
      game.modifyRepRaw(
        'tanaka_barnards',
        ENDGAME_CONFIG.STAGE_1_REP + 5,
        'test'
      );
      // Below the stage's engine minimum, so a non-reputation requirement is unmet
      game.state.ship.engine = ENDGAME_CONFIG.STAGE_1_ENGINE - 10;

      render(
        <GameProvider game={game}>
          <DialoguePanel npcId="tanaka_barnards" onClose={mockOnClose} />
        </GameProvider>
      );

      await waitFor(() => {
        expect(screen.getByText('Yuki Tanaka')).toBeInTheDocument();
      });

      expect(screen.queryByText(/Ready!/)).not.toBeInTheDocument();
      const questStageNames = screen.getAllByText(/Warm/);
      const questProgressLabel = questStageNames.find(
        (el) => el.className === 'quest-stage-name'
      );
      expect(questProgressLabel).toBeDefined();
      expect(questProgressLabel.textContent).toContain('(Warm)');
    });

    it('should show next stage name', async () => {
      game.modifyRepRaw('tanaka_barnards', 3, 'test');

      render(
        <GameProvider game={game}>
          <DialoguePanel npcId="tanaka_barnards" onClose={mockOnClose} />
        </GameProvider>
      );

      await waitFor(() => {
        expect(screen.getByText('Yuki Tanaka')).toBeInTheDocument();
      });

      expect(screen.getByText(/Next: Field Test at \d+/)).toBeInTheDocument();
    });
  });

  describe('Non-quest NPC (Wei Chen)', () => {
    it('should not display quest progress bar', async () => {
      render(
        <GameProvider game={game}>
          <DialoguePanel npcId="chen_barnards" onClose={mockOnClose} />
        </GameProvider>
      );

      await waitFor(() => {
        expect(screen.getByText('Wei Chen')).toBeInTheDocument();
      });

      expect(
        screen.queryByRole('progressbar', { name: 'Quest progress' })
      ).not.toBeInTheDocument();

      expect(screen.queryByText(/Trust:/)).not.toBeInTheDocument();
    });
  });
});
