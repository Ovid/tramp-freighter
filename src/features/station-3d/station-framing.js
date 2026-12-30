/**
 * @fileoverview Works out how a 3D station hangs in the picture, and how far
 * away the camera has to be for it to fill the right share.
 */

import { MathUtils, Quaternion, Vector3 } from 'three';

import { STATION_3D_CONFIG, VECTOR3_COMPONENTS } from '@game/render-config.js';

/** @typedef {'desktop' | 'phone'} FrameShape */
/** @typedef {import('./station-model.js').StationHeader} StationHeader */

const { camera: CAMERA, framing: FRAMING, sky: SKY } = STATION_3D_CONFIG;
const { degToRad } = MathUtils;
const X = new Vector3(1, 0, 0);
const Y = new Vector3(0, 1, 0);

/**
 * @param {StationHeader} station
 * @param {FrameShape} shape
 */
function cameraHeight(station, shape) {
  const { el } = station.view[shape];
  // A moon's ground can't tip, so there both cameras start low enough to see
  // the sun
  const lowered =
    el === undefined && shape === 'phone' && !station.ground
      ? FRAMING.phoneLoweredDeg
      : 0;
  const usual = station.ground
    ? FRAMING.groundElevationDeg
    : FRAMING.elevationDeg;
  return { lowered, elevation: degToRad((el ?? usual) - lowered) };
}

/**
 * The angle that the station hangs at. Where the phone's camera sits lower, the
 * station tips toward it by the difference, which keeps the opening picture as
 * it was.
 * @param {StationHeader} station
 * @param {FrameShape} shape
 */
function hangStation(station, shape) {
  const view = station.view[shape];
  const hang = degToRad(view.hang);
  const lean = degToRad(view.lean);
  const { lowered } = cameraHeight(station, shape);
  return new Quaternion()
    .setFromAxisAngle(X, degToRad(lowered))
    .multiply(
      new Quaternion().setFromUnitVectors(
        Y,
        new Vector3(
          Math.sin(hang) * Math.sin(lean),
          Math.cos(hang),
          Math.sin(hang) * Math.cos(lean)
        )
      )
    )
    .multiply(new Quaternion().setFromAxisAngle(Y, degToRad(view.roll)));
}

/**
 * The part of the square that the points cover from this far away, in shares of
 * its side from the middle.
 * @param {Float64Array} points - Across, up, and toward the camera, in turn
 * @param {number} distance
 */
function coverage(points, distance) {
  const height = 2 * Math.tan(degToRad(CAMERA.fov / 2));
  let left = Infinity;
  let right = -Infinity;
  let bottom = Infinity;
  let top = -Infinity;
  for (let i = 0; i < points.length; i += VECTOR3_COMPONENTS) {
    const depth = distance - /** @type {number} */ (points[i + 2]);
    const size = Math.max(FRAMING.minDepth, depth) * height;
    const x = /** @type {number} */ (points[i]) / size;
    const y = /** @type {number} */ (points[i + 1]) / size;
    left = Math.min(left, x);
    right = Math.max(right, x);
    bottom = Math.min(bottom, y);
    top = Math.max(top, y);
  }
  return { left, right, bottom, top };
}

/**
 * @param {Pick<import('./station-model.js').StationModel, 'station' | 'fitPoints' | 'reach'>} model
 * @param {FrameShape} shape
 */
export function frameShot({ station, fitPoints, reach }, shape) {
  const view = station.view[shape];
  const hung = hangStation(station, shape);
  const { elevation } = cameraHeight(station, shape);
  const target = new Vector3().fromArray(view.target ?? [0, 0, 0]);
  const toCamera = new Vector3(0, Math.sin(elevation), Math.cos(elevation));
  const up = new Vector3(0, Math.cos(elevation), -Math.sin(elevation));

  const seen = new Float64Array(fitPoints.length * VECTOR3_COMPONENTS);
  const at = new Vector3();
  let radius = 0;
  fitPoints.forEach((point, i) => {
    at.copy(point).applyQuaternion(hung).sub(target);
    radius = Math.max(radius, at.length());
    at.set(at.x, at.dot(up), at.dot(toCamera)).toArray(
      seen,
      i * VECTOR3_COMPONENTS
    );
  });

  let near = FRAMING.minDistance;
  let distance = FRAMING.maxDistance;
  let box = coverage(seen, distance);
  for (let step = 0; step < FRAMING.searchSteps; step += 1) {
    const middle = (near + distance) / 2;
    box = coverage(seen, middle);
    if (box.right - box.left > view.fill) near = middle;
    else distance = middle;
  }

  return {
    hung,
    target,
    toCamera,
    elevation,
    distance,
    radius,
    // The middle of the station, in shares of the square's side
    centerX: (box.left + box.right) / 2,
    centerY: (box.bottom + box.top) / 2,
    near: Math.max(
      CAMERA.minNear,
      station.near ??
        (station.ground
          ? CAMERA.groundNear
          : distance -
            Math.max(radius, reach + target.length()) -
            CAMERA.nearMargin)
    ),
    far: station.ground ? CAMERA.groundFar : distance + SKY.distance,
  };
}
/** @typedef {ReturnType<typeof frameShot>} Shot */

/**
 * How far a drag may take the camera. A phone turns it sideways only, so that
 * up and down still scroll the page.
 * @param {StationHeader} station
 * @param {FrameShape} shape
 * @param {number} elevation
 */
export function dragLimits(station, shape, elevation) {
  const level = Math.PI / 2 - elevation;
  const [highest = 0, lowest = Math.PI] = station.ground
    ? (station.polar ?? FRAMING.groundTiltDeg).map(degToRad)
    : FRAMING.tiltDeg.map(degToRad);
  // A crater wall or a cave lets the camera swing only so far each way
  const swing = degToRad(station.swing ?? Infinity);
  return {
    minPolarAngle: shape === 'phone' ? level : highest,
    maxPolarAngle: shape === 'phone' ? level : lowest,
    minAzimuthAngle: -swing,
    maxAzimuthAngle: swing,
  };
}

/**
 * Where the canvas lies in the square that the shot is framed for, as
 * PerspectiveCamera.setViewOffset() takes it. The canvas may be larger, and
 * then shows more sky around it.
 * @param {Shot} shot
 * @param {StationHeader} station
 * @param {FrameShape} shape
 * @param {{left: number, top: number, side: number}} square - From the canvas's
 *   own corner
 */
export function viewOffset(shot, station, shape, { left, top, side }) {
  const crop = shape === 'phone' ? FRAMING.phoneCrop * side : 0;
  const { cy } = station.view[shape];
  return {
    x: -left + shot.centerX * side,
    y: -top + crop - shot.centerY * side + (1 / 2 - cy) * side,
  };
}
