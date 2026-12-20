import {
  describe,
  it,
  expect,
  vi,
  beforeAll,
  beforeEach,
  afterEach,
} from 'vitest';
import {
  render as rtlRender,
  screen,
  fireEvent,
  act,
} from '@testing-library/react';
import { Epilogue } from '../../src/features/endgame/Epilogue.jsx';
import { CREDITS_CONFIG } from '../../src/components/ui-config.js';
import { createRealGame } from '../test-utils.js';
import { createWrapper } from '../react-test-utils.jsx';

const render = (ui) => {
  const game = createRealGame();
  vi.spyOn(game, 'getEpilogueData').mockImplementation(() => [
    { id: 'arrival', text: 'Test arrival text' },
    {
      id: 'tanaka',
      text: 'Test Tanaka text',
      art: 'npc/tanaka_barnards_arrived',
    },
    {
      id: 'reflection',
      text: 'Test reflection text',
      art: 'keyart/epilogue_good',
    },
  ]);
  vi.spyOn(game, 'getEpilogueStats').mockImplementation(() => ({
    daysElapsed: 100,
    systemsVisited: 5,
    creditsEarned: 10000,
    missionsCompleted: 3,
    trustedNPCs: 1,
    cargoHauled: 200,
    jumpsCompleted: 50,
  }));
  game.updateShipName('Test Ship');
  return rtlRender(ui, { wrapper: createWrapper(game) });
};

beforeAll(() => {
  Element.prototype.animate = vi.fn(() => ({
    onfinish: null,
    cancel: vi.fn(),
  }));
});

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});

describe('Epilogue art', () => {
  it('leads with the karma hero art', () => {
    const { container } = render(<Epilogue onCreditsComplete={vi.fn()} />);
    const first = container.querySelector('.endgame-panel img');
    expect(first?.getAttribute('src')).toBe(
      '/portraits/keyart/epilogue_good.webp'
    );
    expect(first?.className).toBe('endgame-hero');
  });

  it("shows Tanaka's portrait with her section", () => {
    render(<Epilogue onCreditsComplete={vi.fn()} />);
    const tanaka = screen.getByText('Test Tanaka text');
    expect(tanaka.previousElementSibling?.getAttribute('src')).toBe(
      '/portraits/npc/tanaka_barnards_arrived.webp'
    );
  });
});

describe('Epilogue voyage statistics', () => {
  it('counts completed jobs', () => {
    render(<Epilogue onCreditsComplete={vi.fn()} />);

    fireEvent.click(screen.getByText('Continue'));

    expect(screen.getByText('Jobs completed:')).toBeTruthy();
    expect(screen.queryByText(/Mission/)).toBeNull();
  });
});

describe('Epilogue credits phase', () => {
  it('renders EndCredits component when navigating to credits phase', () => {
    const onCreditsComplete = vi.fn();
    render(<Epilogue onCreditsComplete={onCreditsComplete} />);

    fireEvent.click(screen.getByText('Continue'));
    fireEvent.click(screen.getByText('Credits'));
    act(() => {
      vi.advanceTimersByTime(
        CREDITS_CONFIG.FADE_OUT_MS + CREDITS_CONFIG.FADE_HOLD_MS
      );
    });

    expect(screen.getByText('TRAMP FREIGHTER BLUES')).toBeTruthy();
  });

  it('disables Credits button during fade transition', () => {
    const onCreditsComplete = vi.fn();
    render(<Epilogue onCreditsComplete={onCreditsComplete} />);

    fireEvent.click(screen.getByText('Continue'));
    fireEvent.click(screen.getByText('Credits'));

    expect(screen.getByText('Credits').disabled).toBe(true);
  });

  it('EndCredits calls onCreditsComplete when skipped', () => {
    const onCreditsComplete = vi.fn();
    render(<Epilogue onCreditsComplete={onCreditsComplete} />);

    fireEvent.click(screen.getByText('Continue'));
    fireEvent.click(screen.getByText('Credits'));
    act(() => {
      vi.advanceTimersByTime(
        CREDITS_CONFIG.FADE_OUT_MS + CREDITS_CONFIG.FADE_HOLD_MS
      );
    });

    fireEvent.click(screen.getByLabelText('Skip credits'));
    expect(onCreditsComplete).toHaveBeenCalledOnce();
  });
});
