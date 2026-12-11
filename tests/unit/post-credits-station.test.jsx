import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, cleanup, act } from '@testing-library/react';
import { PostCreditsStation } from '../../src/features/endgame/PostCreditsStation.jsx';
import { GameProvider } from '../../src/context/GameContext.jsx';
import { createRealGame } from '../test-utils.js';

describe('PostCreditsStation', () => {
  let game;

  beforeEach(() => {
    cleanup();
    game = createRealGame();
  });

  it('should render Return to Title button with station-btn styling', () => {
    render(
      <GameProvider game={game}>
        <PostCreditsStation onOpenPanel={() => {}} onReturnToTitle={() => {}} />
      </GameProvider>
    );

    const button = screen.getByText('Return to Title');
    expect(button.tagName).toBe('BUTTON');
    expect(button.classList.contains('station-btn')).toBe(true);
  });

  it('shows the initial-rep tier for an NPC with no stored state', () => {
    delete game.state.npcs.yumi_delta_pavonis;
    render(
      <GameProvider game={game}>
        <PostCreditsStation onOpenPanel={() => {}} onReturnToTitle={() => {}} />
      </GameProvider>
    );

    expect(screen.getByText('Yumi Tanaka')).toBeInTheDocument();
    expect(screen.getByText('Warm')).toBeInTheDocument();
  });

  it('shows the tier of an NPC with stored reputation', () => {
    game.npcManager.ensureNPCState('yumi_delta_pavonis').rep = 95;
    render(
      <GameProvider game={game}>
        <PostCreditsStation onOpenPanel={() => {}} onReturnToTitle={() => {}} />
      </GameProvider>
    );

    expect(screen.getByText('Family')).toBeInTheDocument();
  });

  it('shows the colony as a banner under the heading', () => {
    const { container } = render(
      <GameProvider game={game}>
        <PostCreditsStation onOpenPanel={() => {}} onReturnToTitle={() => {}} />
      </GameProvider>
    );

    expect(
      container.querySelector('h2 + img.endgame-hero')?.getAttribute('src')
    ).toBe('/portraits/scene/delta_pavonis_colony.webp');
  });

  // The square art's sun and moon sit near the top, so a centred crop loses them
  it('crops the colony banner toward the top of the art', () => {
    const { container } = render(
      <GameProvider game={game}>
        <PostCreditsStation onOpenPanel={() => {}} onReturnToTitle={() => {}} />
      </GameProvider>
    );

    expect(
      container.querySelector('img.endgame-hero.colony-banner')
    ).not.toBeNull();
  });

  it("shows Yumi's portrait thumbnail on her button", () => {
    render(
      <GameProvider game={game}>
        <PostCreditsStation onOpenPanel={() => {}} onReturnToTitle={() => {}} />
      </GameProvider>
    );

    const thumb = screen
      .getByText('Yumi Tanaka')
      .closest('button')
      .querySelector('img.portrait-thumb');
    expect(thumb?.getAttribute('src')).toBe(
      '/portraits/npc/yumi_delta_pavonis.webp'
    );
  });

  it('updates the tier badge when rep changes while open', () => {
    render(
      <GameProvider game={game}>
        <PostCreditsStation onOpenPanel={() => {}} onReturnToTitle={() => {}} />
      </GameProvider>
    );
    act(() => game.setNpcRep('yumi_delta_pavonis', 95));
    expect(screen.getByText('Family')).toBeInTheDocument();
  });
});
