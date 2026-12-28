import { describe, it, expect, beforeEach } from 'vitest';
import {
  render,
  screen,
  cleanup,
  act,
  fireEvent,
} from '@testing-library/react';
import { PostCreditsStation } from '../../src/features/endgame/PostCreditsStation.jsx';
import { createWrapper } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';

describe('PostCreditsStation', () => {
  let game;

  beforeEach(() => {
    cleanup();
    game = createRealGame();
  });

  it('should render Return to Title button with station-btn styling', () => {
    render(
      <PostCreditsStation onOpenPanel={() => {}} onReturnToTitle={() => {}} />,
      { wrapper: createWrapper(game) }
    );

    const button = screen.getByText('Return to Title');
    expect(button.tagName).toBe('BUTTON');
    expect(button.classList.contains('station-btn')).toBe(true);
  });

  it('shows the initial-rep tier for an NPC with no stored state', () => {
    delete game.state.npcs.yumi_delta_pavonis;
    render(
      <PostCreditsStation onOpenPanel={() => {}} onReturnToTitle={() => {}} />,
      { wrapper: createWrapper(game) }
    );

    expect(screen.getByText('Yumi Tanaka')).toBeInTheDocument();
    expect(screen.getByText('Warm')).toBeInTheDocument();
  });

  it('shows the tier of an NPC with stored reputation', () => {
    game.npcManager.ensureNPCState('yumi_delta_pavonis').rep = 95;
    render(
      <PostCreditsStation onOpenPanel={() => {}} onReturnToTitle={() => {}} />,
      { wrapper: createWrapper(game) }
    );

    expect(screen.getByText('Family')).toBeInTheDocument();
  });

  it('shows the colony as a banner under the heading', () => {
    const { container } = render(
      <PostCreditsStation onOpenPanel={() => {}} onReturnToTitle={() => {}} />,
      { wrapper: createWrapper(game) }
    );

    expect(
      container.querySelector('h2 + img.endgame-hero')?.getAttribute('src')
    ).toBe('/portraits/scene/delta_pavonis_colony.webp');
  });

  // The square art's sun and moon sit near the top, so a centred crop loses them
  it('crops the colony banner toward the top of the art', () => {
    const { container } = render(
      <PostCreditsStation onOpenPanel={() => {}} onReturnToTitle={() => {}} />,
      { wrapper: createWrapper(game) }
    );

    expect(
      container.querySelector('img.endgame-hero.colony-banner')
    ).not.toBeNull();
  });

  it("shows Yumi's portrait thumbnail on her button", () => {
    render(
      <PostCreditsStation onOpenPanel={() => {}} onReturnToTitle={() => {}} />,
      { wrapper: createWrapper(game) }
    );

    const thumb = screen
      .getByText('Yumi Tanaka')
      .closest('button')
      .querySelector('img');
    expect(thumb?.getAttribute('src')).toBe(
      '/portraits/npc/yumi_delta_pavonis.webp'
    );
  });

  it('updates the tier badge when rep changes while open', () => {
    render(
      <PostCreditsStation onOpenPanel={() => {}} onReturnToTitle={() => {}} />,
      { wrapper: createWrapper(game) }
    );
    act(() => game.setNpcRep('yumi_delta_pavonis', 95));
    expect(screen.getByText('Family')).toBeInTheDocument();
  });

  // A phone's colony covers the settings toolbar, and the title screen has
  // neither control
  it.each([
    [true, 1],
    [false, 0],
  ])(
    'offers sound and the form of address where settings is hidden (phone: %s)',
    (isMobile, count) => {
      render(
        <PostCreditsStation
          onOpenPanel={() => {}}
          onReturnToTitle={() => {}}
        />,
        { wrapper: createWrapper(game, { isMobile }) }
      );
      expect(screen.queryAllByRole('radiogroup')).toHaveLength(count);
      const sound = screen.queryAllByRole('button', { name: 'Sound...' });
      expect(sound).toHaveLength(count);
      if (!isMobile) return;
      fireEvent.click(sound[0]);
      expect(screen.getByRole('slider', { name: 'Volume' })).toBeVisible();
    }
  );
});
