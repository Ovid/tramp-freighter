/**
 * @fileoverview How each sound is made, and every number that tunes one. The
 * game has no recorded sounds.
 */

export const SOUND_DEFAULTS = Object.freeze({
  click: true,
  jump: true,
  docking: true,
  alert: true,
  background: false,
  volume: 50, // percent
});
export const MAX_VOLUME = 100;
export const VOLUME_STEP = 5;

/** @typedef {import('./sound-engine.js').SoundName} SoundName */
/** @typedef {import('./sound-engine.js').BackgroundName} BackgroundName */
/** @typedef {import('@game/utils/seeded-random.js').SeededRandom} SeededRandom */

/**
 * Builds one voice's nodes, each already connected to `to`. Times are in
 * seconds on the audio clock. A source without a `stop` plays until its voice
 * is stopped.
 *
 * @typedef {object} Kit
 * @property {GainNode} out - the voice's own output
 * @property {(value: number, to: AudioNode) => GainNode} gain
 * @property {(type: BiquadFilterType, frequency: number, q: number,
 *   to: AudioNode) => BiquadFilterNode} filt
 * @property {(type: OscillatorType, frequency: number, to: AudioNode,
 *   start: number, stop?: number) => OscillatorNode} osc
 * @property {(to: AudioNode, start: number, stop?: number) =>
 *   AudioBufferSourceNode} noise
 * @property {(rate: number, depth: number, param: AudioParam,
 *   start: number) => OscillatorNode} lfo - a slow sine added to `param`
 * @property {(peak: number, t0: number, a: number, d: number,
 *   to: AudioNode) => GainNode} env - rises over `a`, then dies away over `d`
 * @property {(type: OscillatorType, frequency: number, peak: number,
 *   t0: number, a: number, d: number, to?: AudioNode) => OscillatorNode} tone
 *   - `to` defaults to `out`
 * @property {(type: BiquadFilterType, frequency: number, q: number,
 *   peak: number, t0: number, a: number, d: number, to?: AudioNode) =>
 *   AudioBufferSourceNode} burst - `to` defaults to `out`
 */

/**
 * @typedef {object} Background
 * @property {number} level - gain, before the player's volume; may exceed 1
 * @property {(kit: Kit, t: number) => void} start
 * @property {{first?: number, every: number,
 *   play: (kit: Kit, now: number, random: SeededRandom) => void}} [repeat]
 *   - in seconds; `first` defaults to `every`
 */

export const ENGINE_CONFIG = Object.freeze({
  limiter: Object.freeze({ threshold: -9, ratio: 12 }), // dB, and x:1
  noiseSeconds: 4,
  // Each noise starts at a random point up to this far into the noise buffer,
  // so keep it below noiseSeconds
  noiseOffsetSeconds: 3,
  // An exponential ramp can't reach zero
  nearSilence: 0.0001,
  // Keeps a source going just past the end of its envelope, to avoid a click
  tailSeconds: 0.05,
  volumeTimeConstant: 0.05,
  // Each stop time is 8 time constants, by when the voice is inaudible
  soundFade: Object.freeze({ timeConstant: 0.05, stopAfter: 0.4 }),
  backgroundFade: Object.freeze({ timeConstant: 0.4, stopAfter: 3.2 }),
});

/** How long the Sound dialog demonstrates the background on a silent screen */
export const BACKGROUND_PREVIEW_MS = 4000;

/**
 * Seconds the volume's sample tick waits: 3 of `volumeTimeConstant`, by when
 * the new level is 95% reached
 */
export const VOLUME_PREVIEW_DELAY = 0.15;

/**
 * Seconds into the jump sound. More than ZOOM_DURATION plus MIN_TRAVEL_DURATION
 * (ANIMATION_CONFIG) would cut off the start of the sound on the shortest jumps.
 */
export const JUMP_THUMP_AT = 2;

/** @param {Kit} kit @param {number} t */
function thump(kit, t) {
  const boom = kit.tone('sine', 130, 0.5, t, 0.01, 0.8);
  // Without this the fall would begin when the sound is scheduled, not at `t`
  boom.frequency.setValueAtTime(130, t);
  boom.frequency.exponentialRampToValueAtTime(42, t + 0.4);
  kit.burst('lowpass', 700, 0.5, 0.18, t, 0.01, 0.95);
}

/** @type {Record<SoundName, (kit: Kit, t: number) => void>} */
export const RECIPES = {
  click(kit, t) {
    kit.burst('bandpass', 1800, 1.5, 0.9, t, 0.002, 0.05);
  },

  // Thrusters ease off, clamps catch, pressure equalises
  dock(kit, t) {
    kit.burst('lowpass', 500, 0.5, 0.16, t, 0.08, 0.5);
    const clamp = kit.tone('sine', 95, 0.45, t + 0.5, 0.005, 0.35);
    clamp.frequency.exponentialRampToValueAtTime(50, t + 0.8);
    for (const f of [310, 497, 811]) {
      kit.tone('sine', f, 0.05, t + 0.5, 0.003, 0.4);
    }
    kit.burst('highpass', 2600, 0.5, 0.05, t + 0.8, 0.1, 0.8);
  },

  // Vent, release, push away
  undock(kit, t) {
    kit.burst('highpass', 2600, 0.5, 0.05, t, 0.05, 0.5);
    for (const f of [497, 311]) {
      kit.tone('sine', f, 0.05, t + 0.45, 0.003, 0.25);
    }
    kit.tone('sine', 80, 0.35, t + 0.45, 0.005, 0.25);
    kit.burst('lowpass', 420, 0.5, 0.22, t + 0.6, 0.3, 1.1);
  },

  // Three two-note calls
  alert(kit, t) {
    for (const d of [0, 0.28, 0.56]) {
      kit.tone('triangle', 622, 0.16, t + d, 0.01, 0.2);
      kit.tone('triangle', 440, 0.12, t + d + 0.1, 0.01, 0.16);
    }
  },

  // The engine spools up, tears through, and thumps out
  jump(kit, t) {
    const arrive = t + JUMP_THUMP_AT;
    const engine = kit.gain(0.0001, kit.out);
    engine.gain.setValueAtTime(0.0001, t);
    engine.gain.exponentialRampToValueAtTime(0.12, t + 1);
    engine.gain.exponentialRampToValueAtTime(0.3, arrive);
    engine.gain.exponentialRampToValueAtTime(0.0001, arrive + 0.25);
    const lp = kit.filt('lowpass', 200, 3, engine);
    lp.frequency.setValueAtTime(200, t);
    lp.frequency.exponentialRampToValueAtTime(2200, arrive);
    for (const m of [1, 1.01, 1.5]) {
      const o = kit.osc('sawtooth', 50 * m, kit.gain(0.3, lp), t, arrive + 0.3);
      o.frequency.setValueAtTime(50 * m, t);
      o.frequency.exponentialRampToValueAtTime(210 * m, arrive);
    }
    const bp = kit.filt('bandpass', 300, 1.2, engine);
    bp.frequency.setValueAtTime(300, t);
    bp.frequency.exponentialRampToValueAtTime(3000, arrive);
    kit.noise(bp, t, arrive + 0.3);
    thump(kit, arrive);
  },

  thump,
};

/** @type {Record<BackgroundName, Background>} */
export const BACKGROUNDS = {
  orbit: {
    level: 0.7,
    start(kit, t) {
      const lp = kit.filt('lowpass', 260, 0.7, kit.out);
      const body = kit.gain(0.16, lp);
      const air = kit.gain(0.05, kit.out);
      kit.osc('sawtooth', 55, body, t);
      kit.osc('sawtooth', 55.35, body, t);
      kit.osc('triangle', 110.2, kit.gain(0.1, kit.out), t);
      kit.lfo(0.07, 90, lp.frequency, t);
      kit.lfo(0.11, 0.015, air.gain, t);
      kit.noise(kit.filt('lowpass', 420, 0.3, air), t);
    },
  },

  station: {
    level: 2.2,
    start(kit, t) {
      kit.noise(kit.filt('lowpass', 500, 0.3, kit.gain(0.07, kit.out)), t);
      kit.osc('sine', 100, kit.gain(0.05, kit.out), t);
      kit.osc('sine', 200.4, kit.gain(0.02, kit.out), t);
      // Voices through a bulkhead: noise in speech bands, swelling out of step
      for (const { f, slow, quick } of [
        { f: 310, slow: 0.43, quick: 1.9 },
        { f: 520, slow: 0.31, quick: 2.7 },
        { f: 830, slow: 0.57, quick: 3.3 },
      ]) {
        const swell = kit.gain(0.1, kit.out);
        kit.noise(kit.filt('bandpass', f, 5, swell), t);
        kit.lfo(slow, 0.05, swell.gain, t);
        kit.lfo(quick, 0.035, swell.gain, t);
      }
    },
    // Now and then something clanks, or a distant announcement chimes
    repeat: {
      every: 4,
      play(kit, now, random) {
        const roll = random.next();
        if (roll < 0.35) {
          for (const f of [410, 663, 1071]) {
            kit.tone('sine', f, 0.012, now, 0.004, 0.7);
          }
        } else if (roll < 0.5) {
          kit.tone('sine', 660, 0.02, now, 0.02, 0.6);
          kit.tone('sine', 528, 0.02, now + 0.35, 0.02, 0.8);
        }
      },
    },
  },

  // The ship's hum a little higher
  encounter: {
    level: 0.8,
    start(kit, t) {
      const lp = kit.filt('lowpass', 340, 0.7, kit.out);
      const body = kit.gain(0.13, lp);
      kit.osc('sawtooth', 65.4, body, t);
      kit.osc('sawtooth', 65.8, body, t);
      kit.osc('triangle', 98, kit.gain(0.1, kit.out), t);
      kit.lfo(0.1, 70, lp.frequency, t);
      kit.noise(kit.filt('lowpass', 420, 0.3, kit.gain(0.04, kit.out)), t);
    },
    // A sensor ping and its echo
    repeat: {
      first: 1,
      every: 3.5,
      play(kit, now) {
        kit.tone('sine', 740, 0.05, now, 0.01, 0.9);
        kit.tone('sine', 740, 0.015, now + 0.45, 0.01, 0.7);
      },
    },
  },
};
