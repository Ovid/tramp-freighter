/**
 * @fileoverview Where everything on a 3D station is at a given second: what
 * turns, travels, drifts, and glows. It is worked out from the time alone, so
 * that any moment can be drawn again.
 */

import { Color, MathUtils, Vector3 } from 'three';

import { SECONDS_PER_MINUTE } from '@game/constants/game.js';
import { STATION_3D_CONFIG } from '@game/render-config.js';

/** @typedef {import('./station-model.js').StationModel} StationModel */

const { motion: MOTION, light: LIGHT } = STATION_3D_CONFIG;
const { degToRad, euclideanModulo, smoothstep } = MathUtils;
const origin = new Vector3();

/**
 * @param {number} turns
 */
const wave = (turns) => Math.cos(turns * 2 * Math.PI);

/**
 * @param {StationModel['groups'][number]} entry
 * @param {number} time
 */
function moveGroup({ group, spec }, time) {
  const { phase = 0, rpm, drift, slide, period, start = 0, steps, back } = spec;
  group.rotation.y =
    degToRad(phase) + (rpm * time * 2 * Math.PI) / SECONDS_PER_MINUTE;
  // Loose things in weightless places: a few degrees one way, and slowly back
  if (drift)
    group.rotation.y = degToRad(drift) * Math.sin(time / MOTION.driftSeconds);
  if (!slide || !period) return;
  let way = euclideanModulo(time / period + start, 1);
  if (steps) {
    // A queue: move up one place, then wait
    const place = way * steps;
    way =
      (Math.floor(place) + smoothstep(place % 1, 0, MOTION.queueMoving)) /
      steps;
  }
  if (back) way = 1 - Math.abs(2 * way - 1); // a lift: out, and home again
  // On a turning arm, the way out turns with the arm
  group.position
    .fromArray(slide)
    .multiplyScalar(way)
    .applyQuaternion(group.quaternion)
    .add(origin.fromArray(spec.at));
  if (back) return;
  // It grows from nothing and shrinks away again, so that starting over never
  // shows
  const grown = Math.min(1, MOTION.growth * way, MOTION.growth * (1 - way));
  group.scale.setScalar(Math.max(MOTION.minScale, grown));
}

/**
 * How strong the star's flare is, from 0 to 1.
 * @param {number} time
 */
function flareAt(time) {
  const { everySeconds, start, peak, end } = MOTION.flare;
  const at = euclideanModulo(time, everySeconds);
  return smoothstep(at, start, peak) * (1 - smoothstep(at, peak, end));
}

/**
 * @param {StationModel} model
 * @param {object} scene
 * @param {number} scene.time - In seconds
 * @param {boolean} scene.calm - The player asked for reduced motion
 * @param {boolean} scene.small - Whether the small things show
 * @param {import('./station-materials.js').SharedUniforms} scene.shared
 * @param {import('three').DirectionalLight} scene.sunlight
 * @param {import('./station-sky.js').Sky} scene.sky
 */
export function pose(model, { time, calm, small, shared, sunlight, sky }) {
  const { station, groups, beacons, pools } = model;
  for (const entry of groups) {
    moveGroup(entry, time);
    if (station.sway && entry.spec.name === 'dish') {
      const { deg, seconds, from, to } = MOTION.sway;
      const way = Math.abs(((time / seconds) % 2) - 1);
      entry.group.rotation.y = calm
        ? 0
        : degToRad(deg) * smoothstep(way, from, to);
    }
  }
  const { base, swing, seconds } = MOTION.beacon;
  for (const { material, late } of beacons)
    material.color.setScalar(
      calm ? 1 : base + swing * Math.cos((time * Math.PI) / seconds + late)
    );
  const [period, depth] = station.breathe ?? [1, 0];
  shared.breath.value = calm ? 1 : 1 - (depth * (1 - wave(time / period))) / 2;
  for (const { light, spec } of pools) {
    const swell = spec.swell ? shared.breath.value : 1;
    light.intensity = small || spec.keep ? LIGHT.scale * spec.power * swell : 0;
  }
  shared.signTime.value = calm ? 0 : time / MOTION.signSeconds;

  const { star } = station;
  const steady = LIGHT.scale * LIGHT.sun * star.power;
  let flare = 0;
  if (star.flare === 'steady') {
    flare = MOTION.flare.steady; // a spot that is always there, and lights nothing
  } else if (star.flare) {
    flare = calm ? 0 : flareAt(time);
    sunlight.color
      .set(star.light)
      .lerp(new Color(MOTION.flare.color), MOTION.flare.tint * flare);
    sunlight.intensity = steady * (1 + MOTION.flare.boost * flare);
  }
  sky.animate(calm ? 0 : time, flare);
}
