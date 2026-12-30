import { describe, expect, it } from 'vitest';

import * as THREE from 'three';

import { LABEL_CONFIG, VISUAL_CONFIG } from '../../src/game/render-config.js';
import {
  laneTint,
  regionLegend,
  regionTint,
} from '../../src/game/engine/region-tint.js';

const TINTS = VISUAL_CONFIG.regionTints;

// Full-severity simulations from Machado, Oliveira, and Fernandes (2009), on
// linear RGB
const VISION = {
  normal: [
    [1, 0, 0],
    [0, 1, 0],
    [0, 0, 1],
  ],
  deuteranopia: [
    [0.367322, 0.860646, -0.227968],
    [0.280085, 0.672501, 0.047413],
    [-0.01182, 0.04294, 0.968881],
  ],
  protanopia: [
    [0.152286, 1.052583, -0.204868],
    [0.114503, 0.786281, 0.099216],
    [-0.003882, -0.048116, 1.051998],
  ],
};

/** A lane's colour once its opacity mixes it with the background */
function asDrawn({ color, opacity }) {
  const channels = (hex) => [16, 8, 0].map((shift) => (hex >> shift) & 0xff);
  const behind = channels(VISUAL_CONFIG.sceneBackground);
  return channels(color).reduce(
    (hex, c, i) =>
      (hex << 8) | Math.round(c * opacity + behind[i] * (1 - opacity)),
    0
  );
}

/** A label's colour on the map: its material colour times its text's */
function labelAsDrawn(tint) {
  const text = parseInt(LABEL_CONFIG.color.slice(1), 16);
  return [16, 8, 0].reduce((hex, shift) => {
    const product = ((tint >> shift) & 0xff) * ((text >> shift) & 0xff);
    return (hex << 8) | Math.round(product / 0xff);
  }, 0);
}

/** CIELAB of a colour as a player with that vision sees it */
function seenAs(hex, vision) {
  const linear = new THREE.Color()
    .setHex(hex, THREE.LinearSRGBColorSpace)
    .convertSRGBToLinear()
    .toArray();
  const [r, g, b] = VISION[vision].map((row) => {
    const v = row.reduce((sum, k, i) => sum + k * linear[i], 0);
    return Math.min(1, Math.max(0, v));
  });
  const f = (t) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
  const x = f((0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.95047);
  const y = f(0.2126 * r + 0.7152 * g + 0.0722 * b);
  const z = f((0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.08883);
  return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
}

const distance = (a, b, vision) => {
  const other = seenAs(b, vision);
  return Math.hypot(...seenAs(a, vision).map((v, i) => v - other[i]));
};

describe('region tints', () => {
  it('tints a star by its region', () => {
    expect(regionTint({ id: 0 })).toBe(TINTS.sol_sphere); // Sol
    expect(regionTint({ id: 1 })).toBe(TINTS.centauri_cluster); // Alpha Centauri
    expect(regionTint({ id: 7 })).toBe(TINTS.sirius_compact); // Sirius
    expect(regionTint({ id: 13 })).toBe(TINTS.eridani_federation); // Epsilon Eridani
  });

  it('leaves the Outer Reach and a star in no region untinted', () => {
    expect(regionTint({ id: 51 })).toBeUndefined(); // L 143-23
    expect(regionTint({ id: 99999 })).toBeUndefined();
  });

  it("gives a companion its primary's tint", () => {
    expect(regionTint({ id: 99999, primary: 1 })).toBe(TINTS.centauri_cluster);
  });

  it('tints a lane only when both ends share a tinted region', () => {
    expect(laneTint({ id: 0 }, { id: 4 })).toBe(TINTS.sol_sphere); // Sol to Barnard's Star
    expect(laneTint({ id: 0 }, { id: 1 })).toBeUndefined(); // Sol to Alpha Centauri
    expect(laneTint({ id: 0 }, { id: 51 })).toBeUndefined(); // into the Outer Reach
    expect(laneTint({ id: 51 }, { id: 55 })).toBeUndefined(); // inside the Outer Reach
    expect(laneTint({ id: 99999 }, { id: 99998 })).toBeUndefined(); // no region
  });

  it('lists every region for the legend, with the Outer Reach untinted', () => {
    expect(regionLegend()).toEqual([
      { region: 'sol_sphere', css: '#80b1f8' },
      { region: 'centauri_cluster', css: '#cdeb96' },
      { region: 'sirius_compact', css: '#9d68fb' },
      { region: 'eridani_federation', css: '#cd784b' },
      { region: 'outer_reach', css: null },
    ]);
  });

  it('uses four different tints, none of them a lane colour already in use', () => {
    const tints = Object.values(TINTS);
    expect(new Set(tints).size).toBe(4);
    for (const used of Object.values(VISUAL_CONFIG.connectionColors)) {
      expect(tints).not.toContain(used);
    }
  });

  const MIN_DISTANCE = 18; // colours this far apart differ at a glance
  /** Pairs too close to tell apart: among the tints, or tint against other */
  const tooClose = (tints, others, vision) => {
    const entries = Object.entries(tints);
    return entries.flatMap(([name, tint], i) =>
      [...entries.slice(i + 1), ...Object.entries(others)]
        .filter(([, other]) => distance(tint, other, vision) < MIN_DISTANCE)
        .map(([otherName]) => `${name} / ${otherName}`)
    );
  };
  const drawnAt = (colors, opacity) =>
    Object.fromEntries(
      Object.entries(colors).map(([name, color]) => [
        name,
        asDrawn({ color, opacity }),
      ])
    );
  const { sufficient, warning, insufficient } = VISUAL_CONFIG.connectionColors;
  const FUEL = { sufficient, warning, insufficient };

  // Full opacity only: a distant label fades until some pairs look alike
  it.each(Object.keys(VISION))(
    'keeps the near label tints apart from each other and from fuel colours: %s vision',
    (vision) => {
      const labels = Object.fromEntries(
        Object.entries(TINTS).map(([name, tint]) => [name, labelAsDrawn(tint)])
      );
      expect(tooClose(labels, FUEL, vision)).toEqual([]);
    }
  );

  // Lanes are see-through, which pulls every colour toward the background
  it.each(Object.keys(VISION))(
    'keeps the lanes apart as drawn, neutral lanes included: %s vision',
    (vision) => {
      const { default: laneOpacity, active } = VISUAL_CONFIG.connectionOpacity;
      expect(
        tooClose(
          drawnAt(TINTS, laneOpacity),
          {
            ...drawnAt(FUEL, active),
            neutral: asDrawn(VISUAL_CONFIG.regionNeutralLane),
          },
          vision
        )
      ).toEqual([]);
    }
  );
});
