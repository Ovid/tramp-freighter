/**
 * @fileoverview Rendering configuration for the star map, the jump animation,
 * and the code viewer's sphere; game rules live in constants/.
 */

/**
 * The background starfield's colors, by spectral class; the map's own stars use
 * STAR_SEQUENCE.
 */
export const SPECTRAL_COLORS = {
  O: 0x9bb0ff, // Hottest
  B: 0xaabfff,
  A: 0xcad7ff,
  F: 0xf8f7ff,
  G: 0xfff4ea, // Sol's class
  K: 0xffd2a1,
  M: 0xffcc6f, // Coolest that is not a brown dwarf
  L: 0xff6b6b, // Brown dwarf
  T: 0xcc5555, // Brown dwarf
  D: 0xffffff, // White dwarf
};

// The distance left after one step of the wheel, before the controls' zoomSpeed
export const ZOOM_STEP = 0.95;

export const VECTOR3_COMPONENTS = 3; // x, y, z per vertex in a BufferAttribute

/**
 * Starmap color and radius along the spectral sequence, hottest first. Each
 * entry is subclass 0 of its class; a subclass is mixed from its own class and
 * the next, so an M8 is redder and smaller than an M1.
 *
 * Radius is relative to Sol, in true order but a squeezed range: at true scale
 * an M9 would be a tenth of Sol, and too small to see. Colours are stronger than
 * the eye would see, or most stars would look alike.
 * @type {ReadonlyArray<{cls: string, color: number, radius: number}>}
 */
export const STAR_SEQUENCE = Object.freeze([
  { cls: 'O', color: 0x9bb0ff, radius: 3.0 },
  { cls: 'B', color: 0xaabfff, radius: 2.4 },
  { cls: 'A', color: 0xcad7ff, radius: 1.9 }, // Sirius A
  { cls: 'F', color: 0xf2f3ff, radius: 1.5 }, // Procyon A
  { cls: 'G', color: 0xfff1d8, radius: 1.05 }, // Sol is a G2, at 1.0
  { cls: 'K', color: 0xffd9a0, radius: 0.8 }, // Alpha Centauri B
  { cls: 'M', color: 0xffa050, radius: 0.62 }, // Red dwarfs
  { cls: 'L', color: 0xff4a20, radius: 0.4 }, // Brown dwarfs from here down
  { cls: 'T', color: 0xa02a30, radius: 0.36 },
  { cls: 'Y', color: 0x702234, radius: 0.33 },
]);
// Where the last class's subclasses lead
export const STAR_SEQUENCE_END = Object.freeze({
  color: 0x501a30,
  radius: 0.3,
});
export const SUBCLASSES_PER_CLASS = 10;
export const DEFAULT_SUBCLASS = 5; // for a type that gives none, such as "K"

/** Off the sequence: tiny but hot. A hundredth of Sol's radius in life. */
export const WHITE_DWARF_VISUALS = Object.freeze({
  color: '#e0f0ff',
  radius: 0.28,
  spikes: false,
});

// Classes bright enough to throw diffraction spikes
export const SPIKED_CLASSES = 'OBAF';

export const STAR_VISUALS_FALLBACK = Object.freeze({
  color: '#ffffff',
  radius: 1.0,
  spikes: false,
});

export const VISUAL_CONFIG = {
  starSize: 40, // map units, glow included, for a star of Sol's radius
  // Star colours are multiplied by this, so the middle of the glow burns out as
  // in a photograph, near white on a hot star and paler on a cool one, and the
  // full colour shows in the halo
  starGlowGain: 1.6,
  pulseAmplitude: 0.15,
  pulseSpeed: 2.0,
  selectionRingPulseSpeed: 3.0,
  selectionColor: 0xffff00,
  currentSystemColor: 0xe9a23b,
  sectorBoundaryColor: 0xece5d3,
  defaultStarColor: 0xffffff,
  sceneBackground: 0x0a0e0b,
  ambientLightColor: 0x404040,
  directionalLightColor: 0xffffff,
  selectionRingScaleAmplitude: 0.08,
  selectionRingBaseOpacity: 0.75,
  selectionRingOpacityAmplitude: 0.25,
  selectionRingOpacityFrequency: 1.5, // multiple of selectionRingPulseSpeed
  selectionRingRotationSpeed: 0.2, // radians per second
  currentSystemScaleAmplitude: 0.1,
  currentSystemScaleFrequency: 0.8, // multiple of selectionRingPulseSpeed
  currentSystemBaseOpacity: 0.7,
  currentSystemOpacityAmplitude: 0.3,
  currentSystemRotationSpeed: 0.15, // radians per second, against the selection ring
  connectionColors: {
    default: 0x00ccff,
    sufficient: 0x00ff00,
    warning: 0xffff00,
    insufficient: 0xff0000,
  },
  connectionOpacity: {
    default: 0.6,
    active: 0.8,
  },
  // Chosen to stay apart from each other and from the fuel colours for
  // red-green colour-blind players too, as labels at full opacity and as
  // see-through lanes; no palette stays apart at LABEL_CONFIG.minOpacity
  /** @type {Readonly<Partial<Record<import('@game/state/game-state').RegionId, number>>>} */
  regionTints: {
    sol_sphere: 0x80b1f8,
    centauri_cluster: 0xcdeb96,
    sirius_compact: 0x9d68fb,
    eridani_federation: 0xcd784b,
  },
  // For lanes between regions, or touching a star with no tint
  regionNeutralLane: { color: 0x8a8676, opacity: 0.45 },
  fogDensity: 0.0003,
  ambientLightIntensity: 1.5,
  directionalLightIntensity: 0.8,
  dampingFactor: 0.05,
  zoomSpeed: 1.5,
  autoRotationDefaultSpeed: 3, // degrees per second
  autoRotationMaxSpeed: 12, // degrees per second
  autoRotationStep: 0.5,
  keyboardRotationStep: 5, // degrees per key press
  keyboardPolarMargin: 0.1, // radians kept from each pole so the camera never flips
  initialCameraDistance: 700, // from the origin; close enough to read the labels
  cameraFov: 60, // degrees
  cameraNear: 1,
  cameraFar: 10000, // beyond the starfield shell, so nothing clips
  // How long a map on screen waits for the browser to give back a lost graphics
  // context before it counts as failed
  contextLostSeconds: 5,
  zoomStepRatio: 0.1, // each zoom click moves this share of the current distance
  zoomMinStep: 10, // but never less than this, so close-in zoom still moves
  sectorBoundaryRadius: 300,
  sectorBoundarySegments: 32,
  starfieldCount: 1200,
  starfieldMinRadius: 700,
  starfieldMaxRadius: 1400,
  starfieldPointSize: 4,
  starfieldMinBrightness: 0.6,
  starfieldBrightnessRange: 0.4,
  // Share of background stars per spectral class; the weights sum to 1
  starfieldSpectralWeights: {
    O: 0.02,
    B: 0.08,
    A: 0.15,
    F: 0.2,
    G: 0.25,
    K: 0.2,
    M: 0.1,
  },
};

/**
 * Star names. A label is a fixed size on screen (STARMAP_CONFIG.LABEL_HEIGHT_PX);
 * distance only fades it, which gives depth without cluttering the view.
 */
export const LABEL_CONFIG = {
  maxFontSize: 18, // canvas font size, not screen size
  // The same as --font-family-mono in css/variables.css, which a canvas can't read
  fontFamily:
    "ui-monospace, 'SF Mono', Menlo, Consolas, 'PingFang SC', 'Microsoft YaHei', monospace",
  // Its value under :root:lang(ja): Chinese fonts draw some characters otherwise
  fontFamilyJapanese:
    "ui-monospace, 'SF Mono', Menlo, Consolas, 'Hiragino Sans', Meiryo, 'Noto Sans CJK JP', monospace",
  // White, because the material colour multiplies it: a cream text would shift
  // every region tint
  color: '#ffffff',
  // Keeps a name readable over a bright star. Black, so region tints don't
  // colour it
  outlineColor: 'rgba(0, 0, 0, 0.85)',
  outlineWidth: 4,
  renderOrder: 1, // over the stars, whose light would wash the text out
  untinted: 0xece5d3, // material colour of a label with no region tint
  maxOpacity: 1.0,
  minOpacity: 0.15,
  // The fade band covers most of the overview (initialCameraDistance +/- the star sphere's
  // radius), so front labels read bright and back labels recede
  nearDistance: 450,
  farDistance: 950,
  // A name going out clears faster than its rival comes in, so the two are
  // hardly ever readable on top of each other
  fadeInSeconds: 0.35,
  fadeOutSeconds: 0.2,
  // A shown label competes as if it were this much of its distance away, so
  // two stars at nearly the same depth don't trade places as the map turns.
  // Much lower, and faint names at the back hide brighter ones in front
  shownDepthRatio: 0.85,
  anchorCenterY: -0.3, // sprite.center.y: lifts the label above its star
  anchorCenterX: 0.5, // sprite.center.x: centered over its star
  lineHeight: 1.4, // canvas text height as a multiple of font size
  paddingX: 20, // canvas px around the text, so the outline isn't clipped
  paddingY: 10,
  glowBlur: 0,
};

/** Canvas textures drawn once at scene setup, in canvas px. */
export const STAR_TEXTURE_CONFIG = {
  size: 128,
  // Radial glow from the center out. Brightness lives in RGB, not alpha,
  // to avoid Safari's premultiplied-alpha artifacts under AdditiveBlending.
  /** @type {Array<[number, string]>} */
  glowStops: [
    [0, 'rgba(255, 255, 255, 1.0)'],
    [0.2, 'rgba(204, 204, 204, 1.0)'],
    [0.4, 'rgba(102, 102, 102, 1.0)'],
    [0.7, 'rgba(26, 26, 26, 1.0)'],
    [1, 'rgba(0, 0, 0, 1.0)'],
  ],
  // A star on the map: a small bright core in a halo that falls away fast
  /** @type {Array<[number, string]>} */
  starStops: [
    [0, 'rgba(255, 255, 255, 1.0)'],
    [0.1, 'rgba(240, 240, 240, 1.0)'],
    [0.17, 'rgba(165, 165, 165, 1.0)'],
    [0.25, 'rgba(90, 90, 90, 1.0)'],
    [0.4, 'rgba(38, 38, 38, 1.0)'],
    [0.65, 'rgba(12, 12, 12, 1.0)'],
    [1, 'rgba(0, 0, 0, 1.0)'],
  ],
  // Light along a diffraction spike, from the star outward
  /** @type {Array<[number, string]>} */
  spikeStops: [
    [0, 'rgba(120, 120, 120, 1.0)'],
    [0.4, 'rgba(60, 60, 60, 1.0)'],
    [1, 'rgba(0, 0, 0, 1.0)'],
  ],
  spikeWidth: 2,
};

export const RETICLE_TEXTURE_CONFIG = {
  // White, so the material's colour is the colour drawn
  color: '#ffffff',
  size: 256,
  radius: 80,
  lineWidth: 3,
  innerRingRatio: 0.7,
  bracketSize: 20,
  bracketGap: 10, // between the outer ring and the corner brackets
  crosshairLength: 15,
  crosshairGap: 5,
};

/**
 * Sizes on the star map in CSS pixels, so labels, reticles, and click targets
 * look the same on every screen. starmap-math.js converts them to sprite scale.
 */
export const STARMAP_CONFIG = Object.freeze({
  CLICK_DRAG_THRESHOLD_PX: 5,
  // A fingertip drifts further than a mouse during a tap, and browsers still
  // fire click within their touch slop (~15px)
  CLICK_DRAG_THRESHOLD_TOUCH_PX: 10,
  MIN_PICK_RADIUS_PX: 12,
  MIN_PICK_RADIUS_TOUCH_PX: 22,
  LABEL_HEIGHT_PX: 28,
  // Label sprites carry transparent padding around the text; overlap
  // there shouldn't hide a label, so the declutter box is inset this much
  LABEL_DECLUTTER_INSET_PX: 6,
  // A hidden label returns only once it is this far clear of shown ones;
  // otherwise labels whose edges graze each other flicker as the map turns
  LABEL_RETURN_GAP_PX: 6,
  // The most a star of Sol's radius grows to as the camera closes in, glow
  // included; others in proportion. Names keep their size, so a bigger star
  // would swallow its own
  MAX_SUN_SIZE_PX: 120,
  MIN_STAR_SIZE_PX: 14, // glow included; the bright core is about a third
  RETICLE_SIZE_PX: 96,
  CURRENT_SYSTEM_SIZE_PX: 115,
  MAX_FRAME_DT_SEC: 0.1,
});

export const ANIMATION_CONFIG = {
  ZOOM_DURATION: 1.0, // seconds

  MIN_TRAVEL_DURATION: 1.0, // seconds, so a short jump can still be seen
  MAX_TRAVEL_DURATION: 3.0, // seconds, so a long jump isn't tedious

  // Light years; a jump between them takes a travel duration in proportion, and
  // a longer one takes the maximum
  MIN_DISTANCE: 0,
  MAX_DISTANCE: 20,

  SIDE_VIEW_DISTANCE_MULTIPLIER: 1.5, // of star separation, from the midpoint
  MIN_SIDE_VIEW_DISTANCE: 100, // keeps the camera back from a short lane
  // The most of the screen's width the lane may span. Only a screen narrower
  // than it is tall reaches this, and the camera backs off to keep to it.
  SIDE_VIEW_MAX_LANE_WIDTH: 0.7,

  // How far the camera swings round the lane toward the destination in flight,
  // so near stars slide past far ones
  TRAVEL_DRIFT_ANGLE: 0.14, // radians

  // A cross product with a smaller squared length means parallel vectors
  VECTOR_EPSILON: 0.0001,

  ENCOUNTER_REVEAL_PROGRESS: 0.75, // share of the travel before an encounter shows

  // Where on the lane a jump that loses the ship may end: far enough from both
  // stars to look like neither a failed departure nor an arrival
  MIN_LOSS_REACH: 0.3,
  MAX_LOSS_REACH: 0.85,
};

/**
 * What a jump draws along the lane: the ship, its trail, the lit wormhole, the
 * flash as it leaves, and the ring as it arrives. Sizes are map units seen from
 * REFERENCE_DISTANCE; a wider view scales them up, so a long jump's ship looks
 * no smaller than a short one's. Lengths are fractions of the lane.
 */
export const JUMP_EFFECTS_CONFIG = {
  REFERENCE_DISTANCE: 100,
  RENDER_ORDER: 0.5, // over the lanes (0), under the names (LABEL_CONFIG)

  SHIP_CORE_SIZE: 3.2,
  SHIP_CORE_COLOR: 0xfff6e6,
  SHIP_HALO_SIZE: 11,
  SHIP_HALO_COLOR: 0xf0a030,

  TRAIL_LENGTH: 0.35,
  TRAIL_HALF_WIDTH: 1,
  TRAIL_COLOR: 0xffb454,

  LANE_AHEAD_LENGTH: 0.25,
  LANE_BEHIND_LENGTH: 0.6,
  LANE_LIGHT_HALF_WIDTH: 0.9,
  // Cool against the ship's amber, and unlike the fuel colours of the lane
  // under it
  LANE_LIGHT_COLOR: 0xa9d4ff,

  // Shorter than the shortest travel (ANIMATION_CONFIG.MIN_TRAVEL_DURATION)
  DEPARTURE_DURATION: 0.5, // seconds
  FLASH_SIZE: 34,
  FLASH_COLOR: 0xcfe6ff,

  // Plays over the zoom back out, so it must be shorter than
  // ANIMATION_CONFIG.ZOOM_DURATION
  ARRIVAL_DURATION: 0.8, // seconds
  RING_SIZE: 44,
  RING_COLOR: 0xcfe6ff,
  // Brightness lives in RGB for the same reason as STAR_TEXTURE_CONFIG's
  /** @type {Array<[number, string]>} */
  RING_STOPS: [
    [0, 'rgba(0, 0, 0, 1.0)'],
    [0.7, 'rgba(0, 0, 0, 1.0)'],
    [0.88, 'rgba(110, 110, 110, 1.0)'],
    [0.93, 'rgba(255, 255, 255, 1.0)'],
    [1, 'rgba(0, 0, 0, 1.0)'],
  ],
};

/**
 * The code viewer's sphere (src/features/matrix/). Distances are in the star
 * map's units, and the sphere is about the star map's size, so that the labels
 * and star sizes made for the map suit it too.
 */
export const MATRIX_CONFIG = {
  radius: 280,
  goldenRoot: 5, // the golden ratio is (1 + sqrt(5)) / 2
  // While a region is open, the other regions' stars shrink toward the centre
  // to this share of the radius
  recededRadius: 0.45,
  // A file of this many lines is drawn as large as Sol is on the star map;
  // others by the square root, so area follows length
  linesOfSunSize: 500,
  minStarRadius: 0.15, // a length shorter than any file here
  maxStarRadius: 1.8,
  // Glow included. Smaller than the star map's, which on a phone would draw
  // most files at one size, and size is how a star shows a file's length.
  minStarSizePx: 5,
  dimmed: 0.22, // brightness of a star that isn't part of the current level
  // Tighter and less boosted than the star map's, whose wide halos make this
  // many stars garish and busy
  /** @type {Array<[number, string]>} */
  starStops: [
    [0, 'rgba(255, 255, 255, 1.0)'],
    [0.14, 'rgba(235, 235, 235, 1.0)'],
    [0.2, 'rgba(100, 100, 100, 1.0)'],
    [0.28, 'rgba(34, 34, 34, 1.0)'],
    [0.45, 'rgba(9, 9, 9, 1.0)'],
    [1, 'rgba(0, 0, 0, 1.0)'],
  ],
  starGain: 0.85,
  // Muted, so that green is left to the code and the lanes. By region id from scripts/code-map-regions.js; a region missing here gets
  // VISUAL_CONFIG.defaultStarColor
  /** @type {Record<string, number>} */
  regionColors: {
    encounters: 0xd9786a,
    people: 0xd9a56c,
    travel: 0x8fa6d9,
    trade: 0xd9c79a,
    language: 0xae93d1,
    state: 0x8cc7a8,
    rules: 0xc4c9d1,
    screens: 0x74b4c4,
  },
  // The two colours of old terminals
  laneColors: { uses: 0x2bff6a, usedBy: 0xffa630 },
  laneOpacity: 0.2, // faint, so that the code running along it stands out
  restingBeamOpacity: 0.06, // between regions, until one is pointed at
  laneSides: 8,
  laneMinRadius: 0.4,
  laneMaxRadius: 1.5,
  fileLaneRadius: 1,
  // How far out a beam between regions bends: 1 is a straight line, less
  // bends it toward the centre, and more bends it out over the stars
  arcPull: 0.8,
  arcSegments: 48,
  // The code, in the rain's glyphs, that runs along the lanes of the file, or
  // the beams of the region, pointed at
  code: {
    color: 0x2bff6a, // the rain's green, deeper: these are small and overlap
    minSize: 11, // glyph height on the thinnest beam
    maxSize: 15, // and on the thickest
    fileSize: 11,
    spacing: 1.1, // from one glyph to the next, as a share of its height
    // The sheet the glyphs are drawn on once is square
    sheetColumns: 8,
    cellPx: 64,
    fontPx: 46,
    glowPx: 9, // like the phosphor of an old screen
    // Units each beam's code starts ahead of the last one's, so that they
    // don't pulse together
    stagger: 105,
  },
  ringSizePx: 144, // wide enough to clear the core of the largest star
  ringColor: 0xe9a23b,
  ringSeconds: 4,
  travelSeconds: 1.2, // from one level to the next
  facingOffset: 0.5, // radians; an open file sits this far to one side
  turnDegPerSec: 2,
  minDistance: 120,
  maxDistance: 1600,
  fitMargin: 1.2, // the radius the view fits, as a multiple of the sphere's
  // More pixels than this cost frames and can't be seen
  maxPixelRatio: 2,
  rain: {
    seconds: 2,
    fadeSeconds: 0.5, // the last part, when nothing new falls
    stepSeconds: 0.02,
    glyphPx: 16,
    fade: 0.12, // share of each glyph's brightness lost per step
    color: '#8dffa8',
    // Half-width katakana
    firstGlyph: 0xff66,
    glyphCount: 56,
    // In heights of the view, over the time that new glyphs fall
    maxHeadStart: 0.5,
    minFall: 1.5,
    maxFall: 2.5,
  },
};

const STATION_SKY_DISTANCE = 150;

/**
 * The docked screen's 3D stations. Every value was tuned by eye against the
 * paintings, together with the shaders in features/station-3d. What belongs to
 * one station is in its model file, not here.
 */
export const STATION_3D_CONFIG = {
  // How scripts/stations/kit.py packs a model. Change both together.
  file: {
    headerStart: 4, // after the header's length
    positionUnit: 32767,
    normalUnit: 127,
    uvUnit: 65535,
    tintUnit: 128, // a tint of 128 leaves the texture as it is
    // Each copy of a part: position, then quaternion, then scale
    copyStride: 10,
    copyTurn: 3,
    copyScale: 7,
    // Each copy's red, green, and blue, then its group. The top bit marks a
    // small thing.
    tintStride: 4,
    tintGroup: 3,
    groupMask: 127,
    smallBit: 128,
  },
  shape: {
    weldSteps: 4000, // corners this close, per unit, are one corner
    creaseDeg: 33, // faces that meet at less than this are smoothed
    softCreaseDeg: 75, // the same, for rock and dust
    fitStride: 9, // the framing reads one corner of each face
  },
  // Spreads the copies' random seeds, so that neighbours don't match
  seed: { step: 7919, offset: 13, count: 1009 },
  loadSliceMs: 8, // how long building a model may hold up the page at a time
  fencePollMs: 10,
  // A download that takes longer than this counts as failed. Each is under
  // 100 KB.
  downloadTimeoutMs: 20000,
  // How long a launch that finds a crash marker, in a browser without Web
  // Locks, waits for another window to say that it is drawing. That window
  // can't answer while it is busy, and it is busiest as a station starts.
  crashAnswerMs: 1000,
  camera: {
    fov: 32,
    near: 1,
    far: 400,
    minNear: 0.5,
    nearMargin: 1.5,
    groundNear: 3,
    groundFar: 700,
  },
  framing: {
    elevationDeg: 10, // how far the camera sits above the station
    groundElevationDeg: 5,
    // The phone's crop cuts off a sun seen from higher up, and no sideways
    // drag can reach it, so its camera sits this much lower
    phoneLoweredDeg: 8,
    minDistance: 5,
    maxDistance: 300,
    searchSteps: 24,
    phoneCrop: 0.1875, // share of the square cut off above and below: 16:10
    minDepth: 0.1,
    // How far up and down a drag can go
    tiltDeg: [25, 155],
    groundTiltDeg: [60, 85],
  },
  light: {
    // Three.js now divides every light by pi, and these were tuned before that
    scale: Math.PI,
    sun: 1.85,
    skyColor: 0x9db8a4,
    groundColor: 0x2a3326,
    fillColor: 0x7fa892,
    fill: 0.35,
    fillPosition: [10, 5, 12],
    poolDecay: 1.6,
  },
  shadow: {
    size: { desktop: 4096, phone: 2048 },
    margin: 1.04, // over the station's own radius
    sunDistance: 1.2, // in shadow radii
    groundSunDistance: 2.5,
    near: 0.1,
    far: 2.5,
    groundFar: 6,
    bias: -0.0004,
    normalBias: 4.4,
    softness: 1.6,
    airSoftness: 4,
    slowSeconds: 1,
  },
  glow: {
    // Tuned at 0.42, but the old three.js multiplied by the strength twice
    strength: 0.42 ** 2,
    radius: 0.45,
    threshold: 1,
    firstSize: 4, // until the first resize
  },
  maxPixelRatio: { desktop: 2, phone: 1.5 },
  // What a station starts with, before any of the slow steps
  full: { resolution: 1, glow: true, samples: 4, shadows: 'live', small: true },
  // Below this rate, a station gives up the next of the steps, and after the
  // last one, the model. Under 30, because an iPhone seems to hold itself to
  // about that in Low Power Mode.
  slow: {
    minFps: 24,
    ignoreMs: 1000, // the first frames of a new model are slow anywhere
    measureMs: 3000,
    steps: [
      { resolution: 0.7 }, // half the pixels
      { glow: false },
      { samples: 0 },
      { shadows: 'off' },
    ],
  },
  maxPixels: 8e6,
  anisotropy: 8,
  sky: {
    distance: STATION_SKY_DISTANCE,
    sunQuad: 24,
    sunScale: STATION_SKY_DISTANCE / 46,
    sunRadius: 0.5,
    ball: { widthSegments: 32, heightSegments: 24 },
    beltWidth: 0.05,
    companions: 3, // the most that any system has
    companionColor: '#f6f8ff',
    companionSize: 9,
    galaxyPole: [0.75, 0.48, -0.46],
    galaxyPixels: 512,
    galaxyBox: 10,
    galaxyNear: 0.1,
    galaxyFar: 50,
    stars: {
      count: 4200,
      // The Park-Miller generator, so that the sky is the same on every visit
      seed: 11,
      multiplier: 16807,
      modulus: 2147483647,
      minLength: 0.1,
      // How thickly stars gather along the galaxy
      sparse: 0.3,
      dense: 0.7,
      bandSharpness: 14,
      magnitudePower: 7,
      dimmest: 0.2,
      brightness: 0.75,
      minSize: 1.6,
      size: 2.2,
      // Each color, and the share of stars up to and including it
      tints: [
        { color: 0xcad7ff, upTo: 0.18 },
        { color: 0xf2f3ff, upTo: 0.4 },
        { color: 0xfff1d8, upTo: 0.62 },
        { color: 0xffd9a0, upTo: 0.84 },
        { color: 0xffa050, upTo: 1 },
      ],
    },
  },
  // What each part is made of. `tile` is its shared texture, `tileMix` how much
  // of that shows, and `emit` how much it glows by itself.
  materials: {
    base: { bump: 1, tile: 'hull', scale: 1, relief: 0.035, tileMix: 1 },
    kinds: {
      hull: { rough: 0.85, metal: 0.08 },
      steel: { rough: 0.75, metal: 0.25 },
      dark: { rough: 0.8, metal: 0.3 },
      brass: { rough: 0.55, metal: 0.6 },
      mirror: { rough: 0.42, metal: 0.35, bump: 0 },
      frost: { rough: 0.9, metal: 0, bump: 0 },
      rock: { rough: 1, metal: 0, tile: 'rock', dusty: true, tileMix: 0.6 },
      dust: { rough: 1, metal: 0, tile: 'dust', dusty: true },
      fabric: { rough: 0.95, metal: 0, tileMix: 0.35 },
      tank: { rough: 0.9, metal: 0, tileMix: 0.45 },
      ice: { rough: 0.8, metal: 0, tile: 'rock', dusty: true, tileMix: 0.45 },
      // Frosted glass with lamps and crops behind it
      grow: { rough: 0.9, metal: 0, bump: 0, tileMix: 0.3, emit: 1 },
      garden: { rough: 1, metal: 0, lit: 'axle', bump: 0 },
      land: { rough: 1, metal: 0, lit: 'axle', bump: 0 },
    },
    glassTint: 0x9fae9f,
    glassOrder: 2, // drawn after the rest
    windowBack: '#1c1c1a',
  },
  motion: {
    maxStepSeconds: 0.1, // after a pause, so that nothing leaps
    driftSeconds: 17,
    queueMoving: 0.15, // the share of each wait that a queue spends moving
    growth: 12,
    minScale: 0.001,
    beacon: { base: 0.55, swing: 0.45, seconds: 1.6 },
    signSeconds: 5,
    // Once a minute: brighter over three seconds, and gone eight seconds later
    flare: {
      everySeconds: 60,
      start: 20,
      peak: 23,
      end: 31,
      color: '#bfd4ff',
      tint: 0.4,
      boost: 0.5,
      steady: 0.5,
    },
    sway: { deg: 7, seconds: 24, from: 0.35, to: 0.65 },
  },
};
