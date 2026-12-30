import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { FakeAudioContext, loadWithFakeAudio } from '../fake-audio-context.js';

let sound;
let warned;
const ctx = () => FakeAudioContext.instances[0];
const frequencies = (at) =>
  ctx()
    .playing(at)
    .map((s) => s.frequency);
const noises = () => ctx().sources.filter((s) => s.kind === 'noise');

beforeEach(async () => {
  vi.useFakeTimers();
  localStorage.clear();
  sound = await loadWithFakeAudio(() => import('@/sound/index.js'));
  warned = vi.spyOn(console, 'warn').mockImplementation(() => {});
});

afterEach(() => {
  warned.mockRestore();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe('sound module', () => {
  it('plays nothing for a switch that is off', () => {
    sound.setSoundSetting('jump', false);
    sound.playSound('jump');
    sound.playSound('thump');
    expect(FakeAudioContext.instances).toHaveLength(0);
  });

  it('makes no context when every switch is off', () => {
    for (const key of ['click', 'jump', 'docking', 'alert', 'background']) {
      sound.setSoundSetting(key, false);
    }
    sound.unlockSound();
    for (const name of ['click', 'jump', 'thump', 'dock', 'undock', 'alert']) {
      sound.playSound(name);
    }
    expect(FakeAudioContext.instances).toHaveLength(0);
  });

  it('makes no context at volume 0', () => {
    sound.setSoundSetting('volume', 0);
    sound.unlockSound();
    sound.playSound('click');
    expect(FakeAudioContext.instances).toHaveLength(0);
  });

  it('starts a remembered background on the first click', async () => {
    localStorage.setItem(
      'trampFreighterSound',
      JSON.stringify({
        click: false,
        jump: false,
        docking: false,
        alert: false,
        background: true,
      })
    );
    sound = await loadWithFakeAudio(() => import('@/sound/index.js'));
    sound.setSoundScreen('orbit');
    ctx().state = 'suspended'; // the browser is waiting for a click
    sound.unlockSound();
    expect(ctx().state).toBe('running');
    expect(ctx().playing().length).toBeGreaterThan(0);
  });

  it('keeps the background off by default', () => {
    sound.setSoundScreen('orbit');
    expect(FakeAudioContext.instances).toHaveLength(0);
  });

  it('follows the screen once background is on', () => {
    sound.setSoundSetting('background', true);
    sound.setSoundScreen('orbit');
    sound.setSoundScreen('station');
    expect(frequencies(60)).toContain(100);
    expect(frequencies(60)).not.toContain(55);
  });
  it('brings the background back when it can be heard again', () => {
    sound.setSoundScreen('station');
    sound.setSoundSetting('background', true);
    expect(frequencies(60)).toContain(100);
    sound.setSoundSetting('volume', 0);
    expect(frequencies(60)).toEqual([]);
    sound.setSoundSetting('volume', 30);
    expect(frequencies(60)).toContain(100);
  });

  it('stops a sound when its switch goes off', () => {
    sound.playSound('jump', 5);
    sound.setSoundSetting('jump', false);
    expect(ctx().playing(6)).toEqual([]);
  });

  it('previews the background on a silent screen for four seconds', () => {
    sound.setSoundSetting('background', true);
    sound.previewSound('background');
    expect(frequencies()).toContain(55);
    vi.advanceTimersByTime(4000);
    expect(frequencies(60)).toEqual([]);
  });

  it('keeps the background preview going through a volume change', () => {
    sound.setSoundSetting('background', true);
    sound.previewSound('background');
    vi.advanceTimersByTime(3000);
    sound.setSoundSetting('volume', 80);
    expect(frequencies(60)).toContain(55);
    // Four seconds from its start, not from the change
    vi.advanceTimersByTime(1000);
    expect(frequencies(60)).toEqual([]);
  });

  it.each([
    ['Background is off', 'background', false],
    ['the volume is 0', 'volume', 0],
  ])('ends the background preview when %s', (_when, key, value) => {
    sound.setSoundSetting('background', true);
    sound.previewSound('background');
    sound.setSoundSetting(key, value);
    expect(frequencies(60)).toEqual([]);
    expect(vi.getTimerCount()).toBe(0);
  });

  it('cancels the background preview when a screen takes over', () => {
    sound.setSoundSetting('background', true);
    sound.previewSound('background');
    sound.setSoundScreen('station');
    // Before the old timer would have fired, so only a cancel explains this
    expect(vi.getTimerCount()).toBe(1); // the station's own repeat
    vi.advanceTimersByTime(4000);
    expect(frequencies(60)).toContain(100);
  });

  it('ticks for the volume even with clicks off, but not at 0', () => {
    sound.setSoundSetting('click', false);
    sound.previewSound('volume');
    expect(noises()).toHaveLength(1);
    sound.setSoundSetting('volume', 0);
    sound.previewSound('volume');
    expect(noises()).toHaveLength(1);
  });

  // The browser suspends a context made outside a click, and on it every tick
  // would wait for the same moment
  it('keeps only the last volume tick while the context is suspended', () => {
    sound.previewSound('volume');
    ctx().state = 'suspended';
    sound.previewSound('volume');
    sound.previewSound('volume');
    expect(ctx().playing(0.15)).toHaveLength(1);
  });

  it('unlocks the volume tick with every switch off', () => {
    for (const key of ['click', 'jump', 'docking', 'alert', 'background']) {
      sound.setSoundSetting(key, false);
    }
    sound.previewSound('volume');
    ctx().state = 'suspended';
    sound.unlockSound();
    expect(ctx().state).toBe('running');
  });

  it.each([
    ['click', 'click'],
    ['jump', 'jump'],
    ['docking', 'dock'],
    ['alert', 'alert'],
  ])('previews the %s switch with the %s sound', (key, name) => {
    const played = () => ctx().sources.map((s) => [s.kind, s.type]);
    sound.playSound(name);
    const expected = played();
    ctx().sources.length = 0;
    sound.previewSound(key);
    expect(played()).toEqual(expected);
  });

  it('stops everything after a failure', () => {
    sound.setSoundSetting('background', true);
    sound.setSoundScreen('station');
    ctx().createOscillator = () => {
      throw new Error('no audio');
    };
    expect(() => sound.playSound('alert')).not.toThrow();
    expect(ctx().playing(60)).toEqual([]);
    expect(vi.getTimerCount()).toBe(0);
    sound.playSound('click');
    expect(FakeAudioContext.instances).toHaveLength(1);
    expect(warned).toHaveBeenCalledOnce();
  });

  it.each(['missing', 'throwing'])(
    'stays quiet when AudioContext is %s',
    (how) => {
      vi.stubGlobal(
        'AudioContext',
        how === 'missing'
          ? undefined
          : class {
              constructor() {
                throw new Error('no audio');
              }
            }
      );
      expect(() => {
        sound.unlockSound();
        sound.playSound('click')();
      }).not.toThrow();
    }
  );

  it('returns a function that stops the sound and never throws', () => {
    const stop = sound.playSound('jump', 5);
    stop();
    expect(ctx().playing(6)).toEqual([]);
    const stopBroken = sound.playSound('click');
    ctx().gains.forEach((node) => {
      node.gain.setTargetAtTime = () => {
        throw new Error('no audio');
      };
    });
    expect(stopBroken).not.toThrow();
    expect(ctx().state).toBe('closed');
    // Refused because sound has failed, not because the switch is off
    sound.playSound('click')();
    expect(FakeAudioContext.instances).toHaveLength(1);
  });

  it('suspends the sound while hidden', () => {
    sound.playSound('click');
    sound.setSoundHidden(true);
    expect(ctx().state).toBe('suspended');
    sound.setSoundHidden(false);
    expect(ctx().state).toBe('running');
  });

  it('gives up when a timer throws, even if closing throws too', () => {
    sound.setSoundSetting('background', true);
    sound.setSoundScreen('encounter');
    const throws = () => {
      throw new Error('no audio');
    };
    ctx().createOscillator = throws;
    ctx().close = throws;
    expect(() => vi.advanceTimersByTime(1000)).not.toThrow();
    expect(warned.mock.calls.map(([message]) => message)).toEqual([
      'Sound is off after an error',
      'Sound did not close',
    ]);
    expect(vi.getTimerCount()).toBe(0);
    sound.playSound('click');
    expect(FakeAudioContext.instances).toHaveLength(1);
  });
});
