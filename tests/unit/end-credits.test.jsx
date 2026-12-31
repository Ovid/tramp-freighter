import { describe, it, expect, vi, beforeAll, beforeEach } from 'vitest';
import {
  act,
  render as rtlRender,
  screen,
  fireEvent,
} from '@testing-library/react';
import { EndCredits } from '../../src/features/endgame/EndCredits.jsx';
import { ALL_NPCS } from '../../src/game/data/npc-data.js';
import { createRealGame } from '../test-utils.js';
import { createWrapper } from '../react-test-utils.jsx';

const render = (ui) => {
  const game = createRealGame();
  game.updateShipName('The Rusty Bucket');
  return rtlRender(ui, { wrapper: createWrapper(game) });
};

// jsdom doesn't support Element.animate
beforeAll(() => {
  Element.prototype.animate = vi.fn(() => ({
    onfinish: null,
    cancel: vi.fn(),
  }));
});

describe('EndCredits', () => {
  const onCreditsComplete = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders the game title', () => {
    render(<EndCredits onCreditsComplete={onCreditsComplete} />);
    expect(screen.getByText('TRAMP FREIGHTER BLUES')).toBeTruthy();
  });

  it('shows a portrait thumbnail for each cast member', () => {
    const { container } = render(
      <EndCredits onCreditsComplete={onCreditsComplete} />
    );
    const srcs = [
      ...container.querySelectorAll('.credits-cast-row img.portrait-thumb'),
    ].map((img) => img.getAttribute('src'));
    expect(srcs).toEqual(
      ALL_NPCS.map((npc) => `/portraits/npc/${npc.id}.webp`)
    );
  });

  it('renders NPC cast members', () => {
    render(<EndCredits onCreditsComplete={onCreditsComplete} />);
    expect(screen.getByText(/Wei Chen/)).toBeTruthy();
    expect(screen.getByText(/Marcus Cole/)).toBeTruthy();
  });

  it('renders the player ship name', () => {
    render(<EndCredits onCreditsComplete={onCreditsComplete} />);
    expect(screen.getByText('The Rusty Bucket')).toBeTruthy();
    expect(screen.getByText('as itself')).toBeTruthy();
  });

  it('credits both concept artists', () => {
    render(<EndCredits onCreditsComplete={onCreditsComplete} />);
    expect(screen.getByText('ChatGPT')).toBeTruthy();
    expect(screen.getByText('Gemini')).toBeTruthy();
  });

  it('renders skip button', () => {
    render(<EndCredits onCreditsComplete={onCreditsComplete} />);
    expect(screen.getByLabelText('Skip credits')).toBeTruthy();
  });

  it('calls onCreditsComplete when skip is clicked', () => {
    render(<EndCredits onCreditsComplete={onCreditsComplete} />);
    fireEvent.click(screen.getByLabelText('Skip credits'));
    expect(onCreditsComplete).toHaveBeenCalledOnce();
  });

  it('renders disclaimer text', () => {
    render(<EndCredits onCreditsComplete={onCreditsComplete} />);
    expect(screen.getByText(/fictitious/)).toBeTruthy();
  });

  it('renders a pause button for pausing the credits scroll', () => {
    render(<EndCredits onCreditsComplete={onCreditsComplete} />);
    const pauseBtn = screen.getByRole('button', { name: /pause/i });
    expect(pauseBtn).toBeInTheDocument();
  });

  it('completes once when the credits scroll to the end', () => {
    const animation = { onfinish: null, cancel: vi.fn() };
    Element.prototype.animate = vi.fn(() => animation);

    render(<EndCredits onCreditsComplete={onCreditsComplete} />);
    expect(onCreditsComplete).not.toHaveBeenCalled();
    act(() => animation.onfinish());

    expect(onCreditsComplete).toHaveBeenCalledOnce();
  });

  it('stops and restarts the scroll with the pause button', () => {
    const animation = {
      onfinish: null,
      cancel: vi.fn(),
      pause: vi.fn(),
      play: vi.fn(),
      playState: 'running',
    };
    Element.prototype.animate = vi.fn(() => animation);

    render(<EndCredits onCreditsComplete={onCreditsComplete} />);
    fireEvent.click(screen.getByRole('button', { name: /pause/i }));
    expect(animation.pause).toHaveBeenCalledOnce();
    expect(animation.play).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: /play|resume/i }));
    expect(animation.pause).toHaveBeenCalledOnce();
    expect(animation.play).toHaveBeenCalledOnce();
    expect(screen.getByRole('button', { name: /pause/i })).toBeInTheDocument();
  });

  it('toggles pause/play on Space key', () => {
    Element.prototype.animate = vi.fn(() => ({
      onfinish: null,
      cancel: vi.fn(),
      pause: vi.fn(),
      play: vi.fn(),
      playState: 'running',
    }));

    render(<EndCredits onCreditsComplete={onCreditsComplete} />);

    fireEvent.keyDown(window, { key: ' ' });
    expect(
      screen.getByRole('button', { name: /play|resume/i })
    ).toBeInTheDocument();

    fireEvent.keyDown(window, { key: ' ' });
    expect(screen.getByRole('button', { name: /pause/i })).toBeInTheDocument();
  });
});
