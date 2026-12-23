import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { createSoundEngine } from '@/sound/sound-engine.js';
import { FakeAudioContext, installFakeAudio } from '../fake-audio-context.js';

let engine;
let onError;
const ctx = () => FakeAudioContext.instances[0];

beforeEach(() => {
  vi.useFakeTimers();
  installFakeAudio();
  onError = vi.fn();
  engine = createSoundEngine(() => new AudioContext(), onError);
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe('sound engine', () => {
  it.each(['click', 'dock', 'undock', 'alert', 'jump', 'thump'])(
    '%s starts and ends',
    (name) => {
      engine.play(name);
      const { sources } = FakeAudioContext.instances[0];
      expect(sources.length).toBeGreaterThan(0);
      expect(sources.every((s) => Number.isFinite(s.stoppedAt))).toBe(true);
    }
  );

  it('makes no context until something plays', () => {
    engine.setVolume(30);
    engine.setHidden(false);
    engine.setBackground(null);
    engine.stop('jump');
    expect(FakeAudioContext.instances).toHaveLength(0);
  });

  it('uses the volume set before the first sound', () => {
    engine.setVolume(30);
    engine.play('click');
    expect(ctx().gains[0].gain.value).toBe(0.3);
  });

  it('glides to a volume set while sound is playing', () => {
    engine.play('click');
    ctx().currentTime = 1;
    engine.setVolume(80);
    expect(ctx().gains[0].gain.events).toEqual([
      { type: 'target', value: 0.8, time: 1, timeConstant: 0.05 },
    ]);
  });

  it('sends everything through a limiter', () => {
    engine.play('click');
    const [master, voice] = ctx().gains;
    expect(voice.connections).toEqual([master]);
    const [limiter] = master.connections;
    expect(limiter.threshold.value).toBe(-9);
    expect(limiter.ratio.value).toBe(12);
    expect(limiter.connections).toHaveLength(1);
    expect(limiter.connections[0]).toBe(ctx().destination);
  });

  it('delays a sound', () => {
    engine.play('jump', 1.5);
    expect(Math.min(...ctx().sources.map((s) => s.startedAt))).toBe(1.5);
  });

  it('starts each noise at its own place in the buffer', () => {
    engine.play('click');
    engine.play('click');
    const offsets = ctx().sources.map((s) => s.offset);
    expect(offsets).toHaveLength(2);
    expect(offsets[0]).not.toBe(offsets[1]);
    for (const offset of offsets) {
      expect(offset).toBeGreaterThanOrEqual(0);
      expect(offset).toBeLessThanOrEqual(3);
    }
  });

  it('puts the thump two seconds into the jump', () => {
    engine.play('jump');
    // The thump's 130 Hz sine
    expect(ctx().sources.find((s) => s.frequency === 130).startedAt).toBe(2);
  });

  it('stops one kind of sound and leaves the others', () => {
    engine.play('jump');
    const jumpSources = [...ctx().sources];
    engine.play('dock');
    const dockSources = ctx().sources.slice(jumpSources.length);
    const dockStops = dockSources.map((s) => s.stoppedAt);
    ctx().currentTime = 0.2;
    engine.stop('jump');
    expect(jumpSources.every((s) => s.stoppedAt < 1)).toBe(true);
    expect(dockSources.map((s) => s.stoppedAt)).toEqual(dockStops);
  });

  it('fades a stopped sound from the level it had reached', () => {
    engine.play('jump');
    ctx().currentTime = 0.2;
    engine.stop('jump');
    const { events, value } = ctx().gains[1].gain;
    expect(value).toBe(1);
    expect(events).toEqual([
      { type: 'target', value: 0, time: 0.2, timeConstant: 0.05 },
    ]);
  });

  it('hands back a way to fade out just that sound', () => {
    const fadeFirst = engine.play('dock');
    const first = [...ctx().sources];
    engine.play('dock');
    const secondStops = ctx()
      .sources.slice(first.length)
      .map((s) => s.stoppedAt);
    fadeFirst();
    expect(first.every((s) => s.stoppedAt < 0.5)).toBe(true);
    expect(
      ctx()
        .sources.slice(first.length)
        .map((s) => s.stoppedAt)
    ).toEqual(secondStops);
  });

  it('fades a sound out only once', () => {
    const fade = engine.play('jump');
    fade();
    const stops = ctx().sources.map((s) => s.stoppedAt);
    ctx().currentTime = 0.1;
    fade();
    expect(ctx().sources.map((s) => s.stoppedAt)).toEqual(stops);
  });

  it('never lets a sound be heard if it is stopped before it starts', () => {
    // Close enough that the start falls inside the fade
    engine.play('click', 0.1);
    engine.stop('click');
    const [click] = ctx().sources;
    expect(click.stoppedAt).toBeLessThanOrEqual(click.startedAt);
  });

  it('releases a sound when its last source ends', () => {
    engine.play('dock');
    const out = ctx().gains[1];
    const [last, ...others] = ctx().sources;
    for (const source of others) source.onended();
    expect(out.connections).toHaveLength(1);
    last.onended();
    expect(out.connections).toHaveLength(0);
  });

  it('reports a throw when a source ends instead of letting it escape', () => {
    engine.play('click');
    const error = new Error('no audio');
    ctx().gains[1].disconnect = () => {
      throw error;
    };
    expect(() => ctx().sources[0].onended()).not.toThrow();
    expect(onError.mock.calls).toEqual([[error]]);
  });

  it.each([
    ['orbit', 0.7],
    ['station', 2.2],
    ['encounter', 0.8],
  ])('fades the %s background in and keeps it going', (name, level) => {
    engine.setBackground(name);
    const { gain } = ctx().gains[1];
    expect(gain.value).toBe(0);
    expect(gain.events).toEqual([
      { type: 'target', value: level, time: 0, timeConstant: 0.4 },
    ]);
    expect(ctx().sources.length).toBeGreaterThan(0);
    expect(ctx().playing(60 * 60)).toEqual(ctx().sources);
  });

  it('does not restart the background already playing', () => {
    engine.setBackground('orbit');
    const count = ctx().sources.length;
    engine.setBackground('orbit');
    expect(ctx().sources).toHaveLength(count);
  });

  it('leaves only the last background after fast changes', () => {
    engine.setBackground('orbit');
    engine.setBackground('station');
    engine.setBackground('encounter');
    const left = ctx().playing(60);
    expect(left.some((s) => s.frequency === 65.4)).toBe(true); // encounter
    expect(left.some((s) => s.frequency === 55 || s.frequency === 100)).toBe(
      false
    );
  });

  it('drops the fade-in of a background replaced at once', () => {
    engine.setBackground('orbit');
    engine.setBackground('station');
    expect(ctx().gains[1].gain.events).toEqual([
      { type: 'target', value: 0, time: 0, timeConstant: 0.4 },
    ]);
  });

  it('pings a second into an encounter, then every 3.5 seconds', () => {
    const pings = () => ctx().sources.filter((s) => s.frequency === 740).length;
    engine.setBackground('encounter');
    vi.advanceTimersByTime(999);
    expect(pings()).toBe(0);
    vi.advanceTimersByTime(1);
    expect(pings()).toBe(2); // the ping and its echo
    vi.advanceTimersByTime(3500);
    expect(pings()).toBe(4);
  });

  it('ends the repeats with the background', () => {
    engine.setBackground('encounter');
    engine.setBackground(null);
    expect(vi.getTimerCount()).toBe(0);
  });

  it('mixes clanks, chimes, and silence into the station', () => {
    engine.setBackground('station');
    const turns = [];
    for (let i = 0; i < 100; i++) {
      const before = ctx().sources.length;
      vi.advanceTimersByTime(4000);
      turns.push(
        ctx()
          .sources.slice(before)
          .map((s) => s.frequency)
          .join()
      );
    }
    expect(new Set(turns)).toEqual(new Set(['410,663,1071', '660,528', '']));
  });

  it('reports a throw in a repeat instead of letting it escape', () => {
    engine.setBackground('encounter');
    ctx().createOscillator = () => {
      throw new Error('no audio');
    };
    expect(() => vi.advanceTimersByTime(1000)).not.toThrow();
    expect(onError).toHaveBeenCalledTimes(1);
  });

  it('stores up no clanks while the tab is hidden', () => {
    engine.setBackground('station');
    engine.setHidden(true);
    const before = ctx().sources.length;
    vi.advanceTimersByTime(10 * 60 * 1000);
    expect(ctx().sources).toHaveLength(before);
  });

  it('does not resume while hidden', () => {
    engine.setHidden(true);
    engine.unlock();
    expect(ctx().state).toBe('suspended');
    engine.unlock();
    expect(ctx().state).toBe('suspended');
    engine.setHidden(false);
    expect(ctx().state).toBe('running');
  });

  it('closes without a context, and ends everything with one', () => {
    engine.close();
    expect(FakeAudioContext.instances).toHaveLength(0);
    engine.setBackground('station');
    engine.close();
    expect(ctx().state).toBe('closed');
    expect(vi.getTimerCount()).toBe(0);
  });

  // Vitest fails the run on a rejection nobody catches
  it.each(['suspend', 'resume', 'close'])(
    'shrugs off a rejected %s',
    async (method) => {
      engine.play('click');
      const rejects = vi.fn(async () => {
        throw new Error('not allowed');
      });
      ctx()[method] = rejects;
      engine.setHidden(true);
      engine.unlock();
      engine.setHidden(false);
      engine.unlock();
      engine.close();
      expect(rejects).toHaveBeenCalled();
    }
  );

  it('closes a context it could not finish setting up', () => {
    const error = new Error('no audio');
    engine = createSoundEngine(() => {
      const context = new AudioContext();
      context.createBuffer = () => {
        throw error;
      };
      return context;
    }, onError);
    expect(() => engine.play('click')).toThrow(error);
    expect(ctx().state).toBe('closed');
  });
});
