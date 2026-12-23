import { vi } from 'vitest';

// Small, because filling a real-rate noise buffer for every test is slow
const SAMPLE_RATE = 100;

// Records what is scheduled on it. `value` is only ever what was assigned:
// nothing here renders automation.
class FakeAudioParam {
  events = [];
  constructor(value = 0) {
    this.value = value;
  }
  setValueAtTime(value, time) {
    this.events.push({ type: 'set', value, time });
    return this;
  }
  linearRampToValueAtTime(value, time) {
    this.events.push({ type: 'linear', value, time });
    return this;
  }
  exponentialRampToValueAtTime(value, time) {
    // The browser throws on this too
    if (value === 0) throw new RangeError('exponential ramp to zero');
    this.events.push({ type: 'exponential', value, time });
    return this;
  }
  setTargetAtTime(value, time, timeConstant) {
    this.events.push({ type: 'target', value, time, timeConstant });
    return this;
  }
  cancelScheduledValues(time) {
    this.events = this.events.filter((event) => event.time < time);
    return this;
  }
}

class FakeAudioNode {
  connections = [];
  connect(to) {
    this.connections.push(to);
    return to;
  }
  disconnect() {
    this.connections = [];
  }
}

export class FakeAudioContext {
  static instances = [];
  static reset() {
    FakeAudioContext.instances = [];
  }

  currentTime = 0;
  state = 'running';
  sampleRate = SAMPLE_RATE;
  destination = new FakeAudioNode();
  sources = [];
  // In creation order, so the engine's master gain comes first
  gains = [];

  constructor() {
    FakeAudioContext.instances.push(this);
  }

  async suspend() {
    this.state = 'suspended';
  }
  async resume() {
    this.state = 'running';
  }
  async close() {
    this.state = 'closed';
  }

  createGain() {
    const node = Object.assign(new FakeAudioNode(), {
      gain: new FakeAudioParam(1),
    });
    this.gains.push(node);
    return node;
  }
  createBiquadFilter() {
    return Object.assign(new FakeAudioNode(), {
      type: 'lowpass',
      frequency: new FakeAudioParam(350),
      Q: new FakeAudioParam(1),
    });
  }
  createDynamicsCompressor() {
    return Object.assign(new FakeAudioNode(), {
      threshold: new FakeAudioParam(-24),
      ratio: new FakeAudioParam(12),
    });
  }
  createBuffer(_channels, length) {
    const data = new Float32Array(length);
    return { length, getChannelData: () => data };
  }
  createOscillator() {
    return this.#source('osc', {
      type: 'sine',
      frequency: new FakeAudioParam(440),
    });
  }
  createBufferSource() {
    return this.#source('noise', { buffer: null, loop: false });
  }

  #source(kind, fields) {
    const node = Object.assign(new FakeAudioNode(), fields, { onended: null });
    const record = {
      kind,
      get type() {
        return node.type;
      },
      get frequency() {
        return node.frequency?.value;
      },
      get onended() {
        return node.onended;
      },
      startedAt: undefined,
      offset: undefined,
      stoppedAt: undefined,
    };
    node.start = (when = 0, offset = undefined) => {
      record.startedAt = when;
      record.offset = offset;
    };
    node.stop = (when = 0) => {
      // The browser throws on this too
      if (record.startedAt === undefined) throw new Error('never started');
      record.stoppedAt = when;
    };
    this.sources.push(record);
    return node;
  }

  playing(at = this.currentTime) {
    if (this.state === 'closed') return [];
    return this.sources.filter(
      (s) => s.startedAt <= at && !(s.stoppedAt <= at)
    );
  }
}

export function installFakeAudio() {
  vi.stubGlobal('AudioContext', FakeAudioContext);
  FakeAudioContext.reset();
}

/**
 * Loads modules afresh, since the sound modules keep state between tests.
 * @template T
 * @param {() => Promise<T>} importAll
 * @returns {Promise<T>}
 */
export async function loadWithFakeAudio(importAll) {
  installFakeAudio();
  vi.resetModules();
  return importAll();
}
