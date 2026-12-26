import { StrictMode } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import '../../src/components/first-click.js';
import { FakeAudioContext, loadWithFakeAudio } from '../fake-audio-context.js';
import { clickAt } from '../react-test-utils.jsx';

let useGameSound;
let VIEW_MODES;
let setSoundSetting;
let game;

const sources = () => FakeAudioContext.instances.flatMap((c) => c.sources);
// A tick is one burst of noise
const ticks = () => sources().filter((s) => s.kind === 'noise').length;
const heard = (frequency) => sources().some((s) => s.frequency === frequency);

// A background has no stop time until it is told to fade
const lasting = () =>
  sources()
    .filter((s) => s.stoppedAt === undefined)
    .map((s) => s.frequency);

const CLAMP_HZ = 95; // docking
const PUSH_HZ = 80; // undocking

function Harness({ viewMode, children }) {
  useGameSound(game, viewMode);
  return children ?? null;
}

const mount = (children, options) =>
  render(<Harness viewMode={VIEW_MODES.TITLE}>{children}</Harness>, options);

beforeEach(async () => {
  const [hook, viewModes, sound, testUtils] = await loadWithFakeAudio(() =>
    Promise.all([
      import('@hooks/useGameSound.js'),
      import('@/view-modes.js'),
      import('@/sound/index.js'),
      import('../test-utils.js'),
    ])
  );
  ({ useGameSound } = hook);
  ({ VIEW_MODES } = viewModes);
  ({ setSoundSetting } = sound);
  game = testUtils.createRealGame();
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('useGameSound', () => {
  it('ticks once for a button, and once for a switch clicked by its label', () => {
    mount(
      <>
        <button>Trade</button>
        <label>
          <input type="checkbox" /> Jumps
        </label>
      </>
    );
    fireEvent.click(screen.getByText('Trade'));
    expect(ticks()).toBe(1);
    fireEvent.click(screen.getByText('Jumps'));
    expect(ticks()).toBe(2);
  });

  it('ticks when a handler stops propagation', () => {
    mount(<button>Buy</button>);
    screen
      .getByText('Buy')
      .addEventListener('click', (e) => e.stopPropagation());
    fireEvent.click(screen.getByText('Buy'));
    expect(ticks()).toBe(1);
  });

  it('ticks for a second click that the app-wide filter drops', () => {
    const act = vi.fn();
    mount(<button onClick={act}>Under</button>);
    const cover = document.body.appendChild(document.createElement('button'));
    cover.addEventListener('click', () => cover.remove());

    // Away from the clicks of other tests, which jsdom times by its own clock
    clickAt(cover, { x: 1000 });
    clickAt(screen.getByText('Under'), { after: 100, x: 1000 });

    expect(act).not.toHaveBeenCalled();
    expect(ticks()).toBe(2);
  });

  it('does not tick for plain text, a disabled button, or a canvas', () => {
    mount(
      <>
        <button aria-disabled="true">Status</button>
        <p>Plain</p>
        <button disabled>Refuel</button>
        <canvas data-testid="map" />
      </>
    );
    fireEvent.click(screen.getByText('Plain'));
    fireEvent.click(screen.getByText('Refuel'));
    fireEvent.click(screen.getByText('Status'));
    fireEvent.click(screen.getByTestId('map'));
    expect(ticks()).toBe(0);
  });

  it('takes a click on the document itself', () => {
    const onError = vi.fn((event) => event.preventDefault());
    window.addEventListener('error', onError);
    mount();
    fireEvent.click(document);
    window.removeEventListener('error', onError);
    expect(onError).not.toHaveBeenCalled();
    expect(ticks()).toBe(0);
  });

  it('lets sound start on a key press', () => {
    mount(<button>Trade</button>);
    fireEvent.click(screen.getByText('Trade'));
    const [context] = FakeAudioContext.instances;
    context.state = 'suspended';
    fireEvent.keyDown(document.body, { key: 'Tab' });
    expect(context.state).toBe('running');
    expect(ticks()).toBe(1);
  });

  // Dragging a slider by touch ends in no click
  it('lets sound start when a finger lifts', () => {
    mount(<button>Trade</button>);
    fireEvent.click(screen.getByText('Trade'));
    const [context] = FakeAudioContext.instances;
    context.state = 'suspended';
    fireEvent.pointerUp(document.body);
    expect(context.state).toBe('running');
    expect(ticks()).toBe(1);
  });

  it('plays the docking and undocking sounds', () => {
    mount();
    game.undock();
    expect(heard(PUSH_HZ)).toBe(true);
    expect(heard(CLAMP_HZ)).toBe(false);
    game.dock();
    expect(heard(CLAMP_HZ)).toBe(true);
  });

  it('plays no undocking sound when a jump leaves the dock', () => {
    mount();
    game.setJumpAnimator(() => new Promise(() => {}));
    game.executeJump(1);
    expect(game.isDocked()).toBe(false);
    expect(heard(PUSH_HZ)).toBe(false);
  });

  it('works after StrictMode mounts it twice', () => {
    mount(<button>Trade</button>, { wrapper: StrictMode });
    fireEvent.click(screen.getByText('Trade'));
    expect(ticks()).toBe(1);
    game.undock();
    expect(sources().filter((s) => s.frequency === PUSH_HZ)).toHaveLength(1);
  });

  it('pauses while the tab is hidden', () => {
    const hidden = vi.spyOn(document, 'hidden', 'get').mockReturnValue(false);
    mount(<button>Trade</button>);
    fireEvent.click(screen.getByText('Trade'));
    const [context] = FakeAudioContext.instances;

    hidden.mockReturnValue(true);
    fireEvent(document, new Event('visibilitychange'));
    expect(context.state).toBe('suspended');

    hidden.mockReturnValue(false);
    fireEvent(document, new Event('visibilitychange'));
    expect(context.state).toBe('running');
  });

  it('stays silent when it mounts in a hidden tab', () => {
    vi.spyOn(document, 'hidden', 'get').mockReturnValue(true);
    mount();
    game.dock();
    expect(FakeAudioContext.instances[0].state).toBe('suspended');
  });

  it('plays the background of the screen the player is on', () => {
    setSoundSetting('background', true);
    const { rerender } = mount();
    expect(FakeAudioContext.instances).toHaveLength(0);
    for (const [viewMode, hum] of [
      [VIEW_MODES.ORBIT, 55],
      [VIEW_MODES.STATION, 200.4],
      [VIEW_MODES.ENCOUNTER, 65.4],
    ]) {
      rerender(<Harness viewMode={viewMode} />);
      expect(lasting()).toContain(hum);
    }
    rerender(<Harness viewMode={VIEW_MODES.EPILOGUE} />);
    expect(lasting()).toEqual([]);
  });

  it('removes its listeners on unmount', () => {
    setSoundSetting('background', true);
    const { unmount } = render(<Harness viewMode={VIEW_MODES.ORBIT} />);
    expect(lasting()).not.toEqual([]);
    unmount();
    expect(lasting()).toEqual([]);

    const before = sources().length;
    const button = document.body.appendChild(document.createElement('button'));
    fireEvent.click(button);
    button.remove();
    game.undock();
    game.dock();
    expect(sources()).toHaveLength(before);
    vi.spyOn(document, 'hidden', 'get').mockReturnValue(true);
    fireEvent(document, new Event('visibilitychange'));
    expect(FakeAudioContext.instances[0].state).toBe('running');
  });
});
