import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { npcName, npcTips } from '../../src/game/utils/npc-text.js';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { GameProvider } from '../../src/context/GameContext.jsx';
import { DialoguePanel } from '../../src/features/dialogue/DialoguePanel.jsx';
import { ALL_NPCS } from '../../src/game/data/npc-data.js';
import { createRealGame } from '../test-utils.js';

describe('Dialogue Tips Integration', () => {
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

  describe('Tip option visibility', () => {
    it('should show tip option when NPC has tips and meets reputation requirement', async () => {
      const npcId = 'whisper_sirius';
      const npcState = game.npcManager.ensureNPCState(npcId);
      npcState.rep = 15; // Warm tier
      npcState.lastTipDay = null; // No cooldown

      render(
        <GameProvider game={game}>
          <DialoguePanel npcId={npcId} onClose={mockOnClose} />
        </GameProvider>
      );

      await waitFor(() => {
        expect(screen.getByText('Whisper')).toBeInTheDocument();
      });

      expect(screen.getByText('Any trading tips for me?')).toBeInTheDocument();
    });

    it('should hide tip option when NPC reputation is below Warm tier', async () => {
      const npcId = 'whisper_sirius';
      const npcState = game.npcManager.ensureNPCState(npcId);
      npcState.rep = 5; // Neutral tier
      npcState.lastTipDay = null; // No cooldown

      render(
        <GameProvider game={game}>
          <DialoguePanel npcId={npcId} onClose={mockOnClose} />
        </GameProvider>
      );

      await waitFor(() => {
        expect(screen.getByText('Whisper')).toBeInTheDocument();
      });

      expect(
        screen.queryByText('Any trading tips for me?')
      ).not.toBeInTheDocument();
    });

    it('should hide tip option when NPC is on tip cooldown', async () => {
      const npcId = 'whisper_sirius';
      const npcState = game.npcManager.ensureNPCState(npcId);
      npcState.rep = 15; // Warm tier

      const currentDay = 100;
      game.state.player.daysElapsed = currentDay;
      npcState.lastTipDay = currentDay - 3; // Within the cooldown

      render(
        <GameProvider game={game}>
          <DialoguePanel npcId={npcId} onClose={mockOnClose} />
        </GameProvider>
      );

      await waitFor(() => {
        expect(screen.getByText('Whisper')).toBeInTheDocument();
      });

      expect(
        screen.queryByText('Any trading tips for me?')
      ).not.toBeInTheDocument();
    });

    it('should hide tip option when NPC has no tips', async () => {
      // Father Okonkwo's dialogue has no choice that asks for a tip
      const npcId = 'okonkwo_ross154';
      const npcState = game.npcManager.ensureNPCState(npcId);
      npcState.rep = 15; // Warm tier
      npcState.lastTipDay = null; // No cooldown

      render(
        <GameProvider game={game}>
          <DialoguePanel npcId={npcId} onClose={mockOnClose} />
        </GameProvider>
      );

      await waitFor(() => {
        expect(screen.getByText('Father Okonkwo')).toBeInTheDocument();
      });

      expect(screen.queryByText(/tips for me/)).not.toBeInTheDocument();
    });
  });

  describe('Tip content display', () => {
    it('should display actual tip content when tip option is selected', async () => {
      const npcId = 'whisper_sirius';
      const npcState = game.npcManager.ensureNPCState(npcId);
      npcState.rep = 15; // Warm tier
      npcState.lastTipDay = null; // No cooldown

      render(
        <GameProvider game={game}>
          <DialoguePanel npcId={npcId} onClose={mockOnClose} />
        </GameProvider>
      );

      await waitFor(() => {
        expect(screen.getByText('Whisper')).toBeInTheDocument();
      });

      const tipButton = screen.getByText('Any trading tips for me?');
      fireEvent.click(tipButton);

      await waitFor(() => {
        expect(
          screen.getByText(/Knowledge shared is knowledge multiplied/)
        ).toBeInTheDocument();
      });

      const whisperNPC = ALL_NPCS.find((npc) => npc.id === npcId);
      const tipTexts = npcTips(whisperNPC.id);

      const hasValidTip = tipTexts.some((tip) =>
        screen.queryByText(
          new RegExp(tip.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
        )
      );
      expect(hasValidTip).toBe(true);
    });

    it('should display different tips from different NPCs', async () => {
      const weiChenId = 'chen_barnards';
      const weiChenState = game.npcManager.ensureNPCState(weiChenId);
      weiChenState.rep = 15; // Warm tier
      weiChenState.lastTipDay = null; // No cooldown

      const { rerender } = render(
        <GameProvider game={game}>
          <DialoguePanel npcId={weiChenId} onClose={mockOnClose} />
        </GameProvider>
      );

      await waitFor(() => {
        expect(screen.getByText('Wei Chen')).toBeInTheDocument();
      });

      const weiTipButton = screen.getByText('Any dock worker tips for me?');
      fireEvent.click(weiTipButton);

      await waitFor(() => {
        expect(
          screen.getByText(/Been working these docks for years/)
        ).toBeInTheDocument();
      });

      const weiChenNPC = ALL_NPCS.find((npc) => npc.id === weiChenId);
      const weiTipTexts = npcTips(weiChenNPC.id);
      const hasWeiTip = weiTipTexts.some((tip) =>
        screen.queryByText(
          new RegExp(tip.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
        )
      );
      expect(hasWeiTip).toBe(true);

      const marcusId = 'cole_sol';
      const marcusState = game.npcManager.ensureNPCState(marcusId);
      marcusState.rep = 15; // Warm tier
      marcusState.lastTipDay = null; // No cooldown

      rerender(
        <GameProvider game={game}>
          <DialoguePanel npcId={marcusId} onClose={mockOnClose} />
        </GameProvider>
      );

      await waitFor(() => {
        expect(screen.getByText('Marcus Cole')).toBeInTheDocument();
      });

      const marcusTipButton = screen.getByText('Any financial tips for me?');
      fireEvent.click(marcusTipButton);

      await waitFor(() => {
        expect(
          screen.getByText(/Credit management is a skill/)
        ).toBeInTheDocument();
      });

      const marcusNPC = ALL_NPCS.find((npc) => npc.id === marcusId);
      const marcusTipTexts = npcTips(marcusNPC.id);
      const hasMarcusTip = marcusTipTexts.some((tip) =>
        screen.queryByText(
          new RegExp(tip.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
        )
      );
      expect(hasMarcusTip).toBe(true);
    });

    it('should update tip cooldown after tip is given', async () => {
      const npcId = 'vasquez_epsilon';
      const npcState = game.npcManager.ensureNPCState(npcId);
      npcState.rep = 15; // Warm tier
      npcState.lastTipDay = null; // No cooldown

      const currentDay = 50;
      game.state.player.daysElapsed = currentDay;

      render(
        <GameProvider game={game}>
          <DialoguePanel npcId={npcId} onClose={mockOnClose} />
        </GameProvider>
      );

      await waitFor(() => {
        expect(screen.getByText('Captain Vasquez')).toBeInTheDocument();
      });

      const tipButton = screen.getByText('Any trading tips for me?');
      fireEvent.click(tipButton);

      await waitFor(() => {
        expect(
          screen.getByText(/Always happy to share what I know/)
        ).toBeInTheDocument();
      });

      expect(npcState.lastTipDay).toBe(currentDay);

      const responseButton = screen.getByText(
        'That information is very helpful.'
      );
      fireEvent.click(responseButton);

      await waitFor(() => {
        expect(
          screen.getByText(/Good to see you're still out there making runs/)
        ).toBeInTheDocument();
      });

      expect(
        screen.queryByText('Any trading tips for me?')
      ).not.toBeInTheDocument();
    });
  });

  describe('Tip option text variations', () => {
    it('should show NPC-specific tip option text', async () => {
      const testCases = [
        { npcId: 'whisper_sirius', expectedText: 'Any trading tips for me?' },
        {
          npcId: 'chen_barnards',
          expectedText: 'Any dock worker tips for me?',
        },
        { npcId: 'cole_sol', expectedText: 'Any financial tips for me?' },
        { npcId: 'vasquez_epsilon', expectedText: 'Any trading tips for me?' },
        { npcId: 'kim_tau_ceti', expectedText: 'Any operational tips for me?' },
        {
          npcId: 'rodriguez_procyon',
          expectedText: 'Any maintenance tips for me?',
        },
        { npcId: 'osman_luyten', expectedText: 'Got any market tips for me?' },
        {
          npcId: 'kowalski_alpha_centauri',
          expectedText: 'Any station operation tips for me?',
        },
        {
          npcId: 'liu_wolf359',
          expectedText: 'Got any risk-taking tips for me?',
        },
      ];

      for (const { npcId, expectedText } of testCases) {
        if (npcId === 'okonkwo_ross154') continue;

        const npcState = game.npcManager.ensureNPCState(npcId);
        npcState.rep = 15; // Warm tier
        npcState.lastTipDay = null; // No cooldown

        const { rerender } = render(
          <GameProvider game={game}>
            <DialoguePanel npcId={npcId} onClose={mockOnClose} />
          </GameProvider>
        );

        await waitFor(() => {
          const npcData = ALL_NPCS.find((npc) => npc.id === npcId);
          expect(screen.getByText(npcName(npcData.id))).toBeInTheDocument();
        });

        expect(screen.getByText(expectedText)).toBeInTheDocument();

        rerender(<div />);
      }
    });
  });
});
