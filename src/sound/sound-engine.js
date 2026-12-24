/**
 * @fileoverview Plays the recipes through Web Audio. It knows nothing of the
 * player's settings beyond the volume.
 */

import { MS_PER_SECOND } from '@game/constants/game.js';
import { SeededRandom } from '@game/utils/seeded-random.js';

import {
  BACKGROUNDS,
  ENGINE_CONFIG,
  MAX_VOLUME,
  RECIPES,
  SOUND_DEFAULTS,
} from './recipes.js';

/** @typedef {'click'|'dock'|'undock'|'alert'|'jump'|'thump'} SoundName */
/** @typedef {'orbit'|'station'|'encounter'} BackgroundName */
/** @typedef {import('./recipes.js').Kit} Kit */
/** @typedef {OscillatorNode | AudioBufferSourceNode} Source */

/**
 * @typedef {object} Voice
 * @property {SoundName | BackgroundName} name
 * @property {AudioContext} context
 * @property {GainNode} out
 * @property {Map<Source, number>} sources - each with its start time
 * @property {ReturnType<typeof setTimeout>} [timer] - for a background's repeats
 */

/**
 * @param {BaseAudioContext} context
 * @param {GainNode} out
 * @param {AudioBuffer} noiseBuffer
 * @param {SeededRandom} offsets - where in the buffer each noise starts
 * @param {(source: Source, start: number) => void} onStart - told of every
 *   source as it starts
 * @returns {Kit}
 */
function createKit(context, out, noiseBuffer, offsets, onStart) {
  /** @type {Kit['gain']} */
  const gain = (value, to) => {
    const node = context.createGain();
    node.gain.value = value;
    node.connect(to);
    return node;
  };
  /** @type {Kit['filt']} */
  const filt = (type, frequency, q, to) => {
    const node = context.createBiquadFilter();
    node.type = type;
    node.frequency.value = frequency;
    node.Q.value = q;
    node.connect(to);
    return node;
  };
  /** @type {Kit['osc']} */
  const osc = (type, frequency, to, start, stop) => {
    const node = context.createOscillator();
    node.type = type;
    node.frequency.value = frequency;
    node.connect(to);
    node.start(start);
    if (stop !== undefined) node.stop(stop);
    onStart(node, start);
    return node;
  };
  /** @type {Kit['noise']} */
  const noise = (to, start, stop) => {
    const node = context.createBufferSource();
    node.buffer = noiseBuffer;
    node.loop = true;
    node.connect(to);
    node.start(start, offsets.nextFloat(0, ENGINE_CONFIG.noiseOffsetSeconds));
    if (stop !== undefined) node.stop(stop);
    onStart(node, start);
    return node;
  };
  /** @type {Kit['lfo']} */
  const lfo = (rate, depth, param, start) => {
    const node = context.createGain();
    node.gain.value = depth;
    node.connect(param);
    return osc('sine', rate, node, start);
  };
  /** @type {Kit['env']} */
  const env = (peak, t0, a, d, to) => {
    const node = gain(0, to);
    node.gain.setValueAtTime(0, t0);
    node.gain.linearRampToValueAtTime(peak, t0 + a);
    node.gain.exponentialRampToValueAtTime(
      ENGINE_CONFIG.nearSilence,
      t0 + a + d
    );
    return node;
  };
  /** @type {Kit['tone']} */
  const tone = (type, frequency, peak, t0, a, d, to = out) =>
    osc(
      type,
      frequency,
      env(peak, t0, a, d, to),
      t0,
      t0 + a + d + ENGINE_CONFIG.tailSeconds
    );
  /** @type {Kit['burst']} */
  const burst = (type, frequency, q, peak, t0, a, d, to = out) =>
    noise(
      filt(type, frequency, q, env(peak, t0, a, d, to)),
      t0,
      t0 + a + d + ENGINE_CONFIG.tailSeconds
    );
  return { out, gain, filt, osc, noise, lfo, env, tone, burst };
}

/**
 * The browser may refuse to change a context's state, which costs only sound.
 * @param {Promise<void> | undefined} change
 */
function ignoreRefusal(change) {
  change?.catch(() => {});
}

/**
 * @param {AudioContext} context
 * @param {number} volume - percent
 */
function buildAudio(context, volume) {
  const limiter = context.createDynamicsCompressor();
  limiter.threshold.value = ENGINE_CONFIG.limiter.threshold;
  limiter.ratio.value = ENGINE_CONFIG.limiter.ratio;
  const master = context.createGain();
  master.gain.value = volume / MAX_VOLUME;
  master.connect(limiter).connect(context.destination);

  const noise = context.createBuffer(
    1,
    context.sampleRate * ENGINE_CONFIG.noiseSeconds,
    context.sampleRate
  );
  const random = new SeededRandom('sound-noise');
  const samples = noise.getChannelData(0);
  for (let i = 0; i < samples.length; i++) {
    samples[i] = random.nextFloat(-1, 1);
  }
  return { context, master, noise };
}

/**
 * @param {() => AudioContext} createContext - called when sound is first
 *   needed, not here
 * @param {(error: unknown) => void} onError - told of errors thrown in timers
 *   and audio callbacks; every other error goes to the caller
 */
export function createSoundEngine(createContext, onError) {
  /** @type {ReturnType<typeof buildAudio> | null} */
  let audio = null;
  let hidden = false;
  /** @type {number} */
  let volume = SOUND_DEFAULTS.volume;
  const noiseOffsets = new SeededRandom('sound-offset');
  const repeatRandom = new SeededRandom('sound-station');
  /**
   * Those not yet told to stop
   * @type {Set<Voice>}
   */
  const voices = new Set();
  /** @type {Voice | null} */
  let background = null;

  /**
   * Nothing above a timer or audio callback would catch its error, and the
   * window's `error` listener shows the player a notice.
   * @param {() => void} callback
   */
  function guarded(callback) {
    return () => {
      try {
        callback();
      } catch (error) {
        onError(error);
      }
    };
  }

  function ensureAudio() {
    if (!audio) {
      const context = createContext();
      try {
        audio = buildAudio(context, volume);
      } catch (error) {
        // close() can't reach a context that never became `audio`
        ignoreRefusal(context.close());
        throw error;
      }
      if (hidden) ignoreRefusal(audio.context.suspend());
    }
    return audio;
  }

  /** @param {SoundName | BackgroundName} name */
  function openVoice(name) {
    const { context, master, noise } = ensureAudio();
    const out = context.createGain();
    out.connect(master);
    /** @type {Voice} */
    const voice = { name, context, out, sources: new Map() };
    voices.add(voice);
    const kit = createKit(
      context,
      out,
      noise,
      noiseOffsets,
      (source, start) => {
        voice.sources.set(source, start);
        source.onended = guarded(() => release(voice, source));
      }
    );
    return { voice, kit };
  }

  /**
   * @param {Voice} voice
   * @param {Source} source - one that has ended
   */
  function release(voice, source) {
    source.disconnect();
    voice.sources.delete(source);
    if (voice.sources.size > 0) return;
    voice.out.disconnect();
    voices.delete(voice);
  }

  /**
   * @param {Voice} voice
   * @param {{timeConstant: number, stopAfter: number}} fade - in seconds
   */
  function fadeOut(voice, fade) {
    if (!voices.delete(voice)) return;
    clearInterval(voice.timer);
    const now = voice.context.currentTime;
    voice.out.gain.cancelScheduledValues(now);
    voice.out.gain.setTargetAtTime(0, now, fade.timeConstant);
    for (const [source, start] of voice.sources) {
      // A source that hasn't started would otherwise be heard during the fade
      source.stop(start > now ? now : now + fade.stopAfter);
    }
  }

  return {
    /**
     * Lets sound start; browsers allow that only in a click or key press
     * @param {boolean} [create] - false only resumes a context that exists
     */
    unlock(create = true) {
      if (create) ensureAudio();
      if (!hidden) ignoreRefusal(audio?.context.resume());
    },

    /**
     * @param {SoundName} name
     * @param {number} [delay] - seconds
     * @returns {() => void} fades the sound out, if it is still playing
     */
    play(name, delay = 0) {
      const { voice, kit } = openVoice(name);
      RECIPES[name](kit, voice.context.currentTime + delay);
      return () => fadeOut(voice, ENGINE_CONFIG.soundFade);
    },

    /** @param {SoundName} name */
    stop(name) {
      for (const voice of voices) {
        if (voice.name === name) fadeOut(voice, ENGINE_CONFIG.soundFade);
      }
    },

    /** @param {BackgroundName | null} name */
    setBackground(name) {
      if (name === (background?.name ?? null)) return;
      if (background) fadeOut(background, ENGINE_CONFIG.backgroundFade);
      background = null;
      if (!name) return;
      const { level, start, repeat } = BACKGROUNDS[name];
      const { voice, kit } = openVoice(name);
      background = voice;
      const now = voice.context.currentTime;
      voice.out.gain.value = 0;
      voice.out.gain.setTargetAtTime(
        level,
        now,
        ENGINE_CONFIG.backgroundFade.timeConstant
      );
      start(kit, now);
      if (!repeat) return;
      const { first = repeat.every, every, play } = repeat;
      const turn = guarded(() => {
        const { context } = voice;
        // Audio time stands still while suspended, so every skipped turn would
        // land on the same moment and play together on return
        if (context.state !== 'running') return;
        play(kit, context.currentTime, repeatRandom);
      });
      voice.timer = setTimeout(() => {
        // Before the turn, because an error in it may close the engine
        voice.timer = setInterval(turn, every * MS_PER_SECOND);
        turn();
      }, first * MS_PER_SECOND);
    },

    /** @param {number} percent */
    setVolume(percent) {
      volume = percent;
      audio?.master.gain.setTargetAtTime(
        volume / MAX_VOLUME,
        audio.context.currentTime,
        ENGINE_CONFIG.volumeTimeConstant
      );
    },

    /** @param {boolean} isHidden */
    setHidden(isHidden) {
      hidden = isHidden;
      ignoreRefusal(
        hidden ? audio?.context.suspend() : audio?.context.resume()
      );
    },

    close() {
      clearInterval(background?.timer);
      background = null;
      voices.clear();
      ignoreRefusal(audio?.context.close());
      audio = null;
    },
  };
}
