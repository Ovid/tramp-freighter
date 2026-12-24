import { describe, expect, it } from 'vitest';
import codeMap from 'virtual:code-map';

import {
  layoutSphere,
  regionLinks,
} from '../../src/features/matrix/matrix-layout.js';

describe('the code sphere layout', () => {
  it('keeps each region together', () => {
    const places = layoutSphere(codeMap.files);
    const nearestIsNeighbour = codeMap.files.filter((file) => {
      const [nearest] = codeMap.files
        .filter((other) => other !== file)
        .sort(
          (a, b) =>
            places.get(a.path).distanceTo(places.get(file.path)) -
            places.get(b.path).distanceTo(places.get(file.path))
        );
      return nearest.region === file.region;
    });
    expect(nearestIsNeighbour.length / codeMap.files.length).toBeGreaterThan(
      0.6
    );
  });

  it('counts the links between each pair of regions once', () => {
    const file = (path, region, uses) => ({ path, region, uses });
    expect(
      regionLinks([
        file('a', 'trade', ['b', 'c', 'd']),
        file('b', 'trade', []),
        file('c', 'state', ['a']),
        file('d', 'people', []),
      ])
    ).toEqual([
      { from: 'trade', to: 'state', count: 2 },
      { from: 'trade', to: 'people', count: 1 },
    ]);
  });
});
