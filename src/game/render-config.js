/**
 * Starmap rendering configuration: colors, sizes, textures and animation
 * timing. Only the engine, the star utilities and the UI that draws the map
 * read these; game rules live in constants/.
 */

/**
 * Spectral class color mapping for star visualization
 * Colors represent actual stellar temperatures (blue = hot, red = cool)
 */
export const SPECTRAL_COLORS = {
  O: 0x9bb0ff, // Blue (hottest)
  B: 0xaabfff, // Blue-white
  A: 0xcad7ff, // White
  F: 0xf8f7ff, // Yellow-white
  G: 0xfff4ea, // Yellow (like Sol)
  K: 0xffd2a1, // Orange
  M: 0xffcc6f, // Red-orange (coolest)
  L: 0xff6b6b, // Brown dwarf (red)
  T: 0xcc5555, // Brown dwarf (darker red)
  D: 0xffffff, // White dwarf (white)
};

export const VECTOR3_COMPONENTS = 3; // x, y, z per vertex in a BufferAttribute

/**
 * Starmap color and radius per spectral class (first letter of the type).
 * Radius is relative to Sol. White dwarfs and brown dwarfs are drawn far
 * larger than life (~0.01 and ~0.1) so they stay visible.
 */
const BROWN_DWARF_VISUALS = { color: '#9e2626', radius: 0.3 };

export const STAR_VISUALS_BY_CLASS = Object.freeze({
  O: { color: '#9bb0ff', radius: 3.0 }, // Extremely hot blue
  B: { color: '#aabfff', radius: 2.2 }, // Hot blue-white
  A: { color: '#cad7ff', radius: 1.8 }, // White (Sirius A)
  F: { color: '#f8f7ff', radius: 1.4 }, // Yellow-white (Procyon A)
  G: { color: '#fff4e8', radius: 1.0 }, // Yellow (Sol, Alpha Centauri A)
  K: { color: '#ffd2a1', radius: 0.8 }, // Orange (Alpha Centauri B)
  M: { color: '#ff4500', radius: 0.5 }, // Red dwarf (Proxima Centauri)
  D: { color: '#e0f0ff', radius: 0.35 }, // White dwarfs (DA, DB, DC, ...)
  L: BROWN_DWARF_VISUALS,
  T: BROWN_DWARF_VISUALS,
  Y: BROWN_DWARF_VISUALS,
});

export const STAR_VISUALS_FALLBACK = Object.freeze({
  color: '#ffffff',
  radius: 1.0,
});

/**
 * Visual configuration for starmap rendering
 *
 * Centralized visual constants ensure consistent appearance across the starmap.
 * Connection colors provide player feedback for jump feasibility.
 */
export const VISUAL_CONFIG = {
  starSize: 30,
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
  // Selection ring animation parameters
  selectionRingScaleAmplitude: 0.08, // Scale variation for pulse effect (8%)
  selectionRingBaseOpacity: 0.75, // Base opacity for selection ring
  selectionRingOpacityAmplitude: 0.25, // Opacity variation for scanning effect
  selectionRingOpacityFrequency: 1.5, // Frequency multiplier for opacity pulse
  selectionRingRotationSpeed: 0.2, // Rotation speed in radians per second
  // Current system indicator animation parameters
  currentSystemScaleAmplitude: 0.1, // Scale variation for pulse effect (10%)
  currentSystemScaleFrequency: 0.8, // Frequency multiplier for scale pulse
  currentSystemBaseOpacity: 0.7, // Base opacity for current system indicator
  currentSystemOpacityAmplitude: 0.3, // Opacity variation for pulse effect
  currentSystemRotationSpeed: 0.15, // Rotation speed in radians per second (opposite direction)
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
  // red-green colour-blind players too, both as labels at full opacity and as
  // see-through lanes; region-tint.test.js measures it. Labels fade with
  // distance, and no palette stays apart at LABEL_CONFIG.minOpacity.
  /** @type {Readonly<Partial<Record<import('@game/state/game-state').RegionId, number>>>} */
  regionTints: {
    sol_sphere: 0x80b1f8,
    centauri_cluster: 0xcdeb96,
    sirius_compact: 0x9d68fb,
    eridani_federation: 0xcd784b,
  },
  // Regions view: lanes between regions, or touching the Outer Reach
  regionNeutralLane: { color: 0x8a8676, opacity: 0.45 },
  // Scene atmosphere
  fogDensity: 0.0003,
  ambientLightIntensity: 1.5,
  directionalLightIntensity: 0.8,
  // Camera controls
  dampingFactor: 0.05,
  zoomSpeed: 1.5,
  autoRotationDefaultSpeed: 3, // degrees per second
  autoRotationMaxSpeed: 12, // degrees per second (old 0.2°/frame at 60Hz)
  autoRotationStep: 0.5,
  keyboardRotationStep: 5, // Degrees per key press for camera orbit
  keyboardPolarMargin: 0.1, // Radians kept from each pole so the camera never flips
  // Initial camera position (slightly closer view for better label visibility)
  initialCameraDistance: 700, // Distance from origin (0,0,0) - equivalent to ~2 zoom clicks from default
  cameraFov: 60, // degrees
  cameraNear: 1,
  cameraFar: 10000, // beyond the starfield shell, so nothing clips
  zoomStepRatio: 0.1, // each zoom click moves this share of the current distance
  zoomMinStep: 10, // but never less than this, so close-in zoom still moves
  // Sector boundary
  sectorBoundaryRadius: 300,
  sectorBoundarySegments: 32,
  // Background starfield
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
 * Label configuration for star system names
 *
 * Labels are a fixed size on screen (STARMAP_CONFIG.LABEL_HEIGHT_PX); distance
 * only fades them, which gives depth without cluttering the view.
 */
export const LABEL_CONFIG = {
  maxFontSize: 18, // canvas font size; screen size comes from LABEL_HEIGHT_PX
  fontFamily: "ui-monospace, 'SF Mono', Menlo, Consolas, monospace",
  // Text and its glow. White, because the material colour multiplies it: a
  // cream text would shift every region tint
  color: '#ffffff',
  untinted: 0xece5d3, // material colour of a label with no region tint
  maxOpacity: 1.0,
  minOpacity: 0.15,
  // The fade band spans the overview (initialCameraDistance ± the ~280-unit
  // star sphere), so front labels read bright and back labels recede
  nearDistance: 450,
  farDistance: 950,
  hideDistance: 60, // labels nearer the camera than this hide (they obscure lanes)
  anchorCenterY: -0.3, // sprite.center.y: lifts the label above its star
  anchorCenterX: 0.5, // sprite.center.x: centered over its star
  lineHeight: 1.4, // canvas text height as a multiple of font size
  paddingX: 20, // canvas px around the text, so the glow isn't clipped
  paddingY: 10,
  glowBlur: 0,
};

/**
 * Canvas textures drawn once at scene setup, in canvas px.
 */
export const STAR_TEXTURE_CONFIG = {
  size: 64,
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
 * Star map screen-space configuration.
 *
 * Sizes are CSS pixels so labels, reticles and click targets look the same
 * on every screen. starmap-math.js converts px to sprite scale.
 */
export const STARMAP_CONFIG = Object.freeze({
  CLICK_DRAG_THRESHOLD_PX: 5,
  // A fingertip drifts further than a mouse during a tap, and browsers still
  // fire click within their touch slop (~15px)
  CLICK_DRAG_THRESHOLD_TOUCH_PX: 10,
  MIN_PICK_RADIUS_PX: 12,
  MIN_PICK_RADIUS_TOUCH_PX: 22,
  LABEL_HEIGHT_PX: 28,
  // Label sprites carry transparent padding and glow around the text; overlap
  // there shouldn't hide a label, so the declutter box is inset this much
  LABEL_DECLUTTER_INSET_PX: 6,
  RETICLE_SIZE_PX: 96,
  CURRENT_SYSTEM_SIZE_PX: 115,
  MAX_FRAME_DT_SEC: 0.1,
});

/**
 * Jump animation configuration
 *
 * Controls timing and visual properties for the jump animation sequence.
 * Durations are calibrated to provide excitement without tedium.
 */
export const ANIMATION_CONFIG = {
  // Zoom transition durations
  ZOOM_DURATION: 1.0, // seconds - fixed duration for camera transitions

  // Travel duration range
  MIN_TRAVEL_DURATION: 1.0, // seconds - minimum for short jumps to ensure visibility
  MAX_TRAVEL_DURATION: 3.0, // seconds - maximum for long jumps to prevent tedium

  // Distance scaling for travel duration
  MIN_DISTANCE: 0, // light years - minimum jump distance
  MAX_DISTANCE: 20, // light years - anything longer also takes the maximum

  // Camera positioning for side view
  SIDE_VIEW_DISTANCE_MULTIPLIER: 1.5, // Distance from midpoint as multiple of star separation
  MIN_SIDE_VIEW_DISTANCE: 100, // Minimum camera distance to prevent clipping
  // The most of the screen's width the lane may span. Only a screen narrower
  // than it is tall reaches this, and the camera backs off to keep to it.
  SIDE_VIEW_MAX_LANE_WIDTH: 0.7,

  // How far the camera swings round the lane toward the destination in flight,
  // so near stars slide past far ones
  TRAVEL_DRIFT_ANGLE: 0.14, // radians, about 8 degrees

  // Floating-point comparison epsilon
  VECTOR_EPSILON: 0.0001, // Threshold for detecting parallel vectors in cross product

  // Encounter reveal timing during jump animation
  ENCOUNTER_REVEAL_PROGRESS: 0.75, // fraction of ship travel before encounter panel appears
};

/**
 * What a jump draws along the lane: the ship, its trail, the lit wormhole, the
 * flash as it leaves and the ring as it arrives. Sizes are map units seen from
 * REFERENCE_DISTANCE; a wider view scales them up, so a long jump's ship looks
 * no smaller than a short one's. Lengths are fractions of the lane.
 */
export const JUMP_EFFECTS_CONFIG = {
  REFERENCE_DISTANCE: 100,

  SHIP_CORE_SIZE: 3.2,
  SHIP_CORE_COLOR: 0xfff6e6,
  SHIP_HALO_SIZE: 11,
  SHIP_HALO_COLOR: 0xf0a030,

  TRAIL_LENGTH: 0.35,
  TRAIL_HALF_WIDTH: 1,
  TRAIL_COLOR: 0xffb454,

  // Cool against the ship's amber, and unlike any lane colour
  LANE_AHEAD_LENGTH: 0.25,
  LANE_BEHIND_LENGTH: 0.6,
  LANE_LIGHT_HALF_WIDTH: 0.9,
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
