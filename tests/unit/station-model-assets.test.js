import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync } from 'fs';
import { STAR_DATA } from '@game/data/star-data.js';
import { WORMHOLE_DATA } from '@game/data/wormhole-data.js';
import { isWormholeConnected } from '@game/utils/wormhole-graph.js';

const file = (name) => `public/stations/${name}`;
const dockable = STAR_DATA.filter(
  (s) => s.st > 0 && isWormholeConnected(s.id, STAR_DATA, WORMHOLE_DATA)
);

describe('station model assets', () => {
  it.each(dockable.map((star) => star.id))(
    'has a model and a texture for station %i',
    (id) => {
      const model = readFileSync(file(`station_${id}.bin`));
      const header = JSON.parse(
        model.subarray(4, 4 + model.readUInt32LE(0)).toString()
      );
      expect(header.id).toBe(id);
      expect(existsSync(file(`station_${id}.webp`))).toBe(true);
    }
  );

  it.each(['hull', 'rock', 'dust'])('has the shared %s texture', (tile) => {
    expect(existsSync(file(`tile_${tile}.webp`))).toBe(true);
  });
});
