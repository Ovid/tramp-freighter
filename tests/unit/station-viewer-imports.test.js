import { afterAll, beforeAll, expect, it } from 'vitest';

import { serve } from '../../scripts/stations/cdp.mjs';

let server;
let origin;
beforeAll(async () => {
  server = await serve();
  origin = `http://127.0.0.1:${server.address().port}`;
});
afterAll(() => server.close());

// As a browser does: the longest import-map key that matches wins
const resolve = (specifier, from, map) => {
  if (/^(\/|\.\.?\/)/.test(specifier)) return new URL(specifier, from).href;
  const key = Object.keys(map)
    .filter((k) =>
      k.endsWith('/') ? specifier.startsWith(k) : specifier === k
    )
    .sort((a, b) => b.length - a.length)[0];
  return key && new URL(map[key] + specifier.slice(key.length), origin).href;
};

it('finds everything the station viewer imports, though no build resolves it', async () => {
  const page = await (await fetch(`${origin}/`)).text();
  const map = JSON.parse(
    /<script type="importmap">([^<]*)</.exec(page)[1]
  ).imports;
  const missing = [];
  const seen = new Set([`${origin}/app.js`]);
  // A Set's loop also visits what is added while it runs
  for (const url of seen) {
    const response = await fetch(url);
    if (!response.ok) {
      missing.push(url);
      continue;
    }
    // three.js imports only its own files
    if (url.startsWith(`${origin}/three/`)) continue;
    const code = (await response.text()).replace(/\/\*[^]*?\*\//g, '');
    for (const [, specifier] of code.matchAll(
      /^(?:import\s+|(?:import|export|\})[^;'"]*\sfrom\s+)['"]([^'"]+)['"];/gm
    )) {
      const found = resolve(specifier, url, map);
      if (found) seen.add(found);
      else missing.push(`${specifier} in ${url}`);
    }
  }
  expect(missing).toEqual([]);
  expect(seen).toContain(`${origin}/station-3d/station-scene.js`);
  expect(seen).toContain(`${origin}/game/render-config.js`);
});
