import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, waitFor } from '@testing-library/react';
import { GameProvider } from '../../src/context/GameContext.jsx';
import { DialoguePanel } from '../../src/features/dialogue/DialoguePanel.jsx';
import { createRealGame } from '../test-utils.js';

describe('DialoguePanel portrait', () => {
  let game;

  beforeEach(() => {
    vi.stubGlobal('console', { log: vi.fn(), error: vi.fn(), warn: vi.fn() });
    game = createRealGame();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("shows the NPC's portrait beside their dialogue", async () => {
    const { container } = render(
      <GameProvider game={game}>
        <DialoguePanel npcId="chen_barnards" onClose={vi.fn()} />
      </GameProvider>
    );

    await waitFor(() => {
      expect(container.querySelector('img.portrait')?.getAttribute('src')).toBe(
        '/portraits/npc/chen_barnards.webp'
      );
    });
  });
});
