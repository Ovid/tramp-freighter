/** @fileoverview Prints the size table, then checks the budget. With --fps it also times frames at full size on this machine. */
import { statSync, readFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { execFileSync, execSync } from 'node:child_process';
import { open } from './cdp.mjs';
import { picked } from './ids.mjs';
const D = `${import.meta.dirname}/../../public/stations/`,
  size = (f) => statSync(D + f).size,
  dim = (f) =>
    execFileSync('magick', ['identify', '-format', '%wx%h', D + f]).toString(),
  kb = (n) => (n / 1000).toFixed(1),
  IDS = picked(),
  bad = [];
const stored = (id) => {
  const b = readFileSync(`${D}station_${id}.bin`),
    h = JSON.parse(b.subarray(4, 4 + b.readUInt32LE(0)));
  return h.parts.reduce((n, p) => n + p.ni / 3, 0);
};
const limit = (what, v, max) => {
  if (!(v > 0)) bad.push(`${what}: ${v}, so nothing was measured`);
  else if (v > max) bad.push(`${what}: ${v} is over ${max}`);
  return v;
};
const p = await open({
    width: 1500,
    height: 1010,
    scale: 2,
    query: `?id=${IDS[0]}&t=3`,
  }),
  rows = [];
for (const id of IDS) {
  const n = {};
  for (const frame of ['desktop', 'phone']) {
    await p.ev(
      `viewer.set({ id: '${id}', frame: '${frame}', t: 3 }).then(() => 1)`
    );
    await p.wait(300);
    n[frame] = await p.ev('viewer.count()');
  }
  const m = size(`station_${id}.bin`),
    t = size(`station_${id}.webp`),
    s = stored(id);
  const texture = dim(`station_${id}.webp`),
    before = bad.length;
  limit(`${id} download`, m + t, 150000);
  limit(`${id} texture`, Math.max(...texture.split('x')), 1024);
  limit(`${id} stored`, s, 2500);
  limit(`${id} desktop`, n.desktop.total, 60000);
  limit(`${id} phone`, n.phone.total, 25000);
  rows.push({
    station: id,
    over: bad.length > before ? 'OVER' : '',
    'model KB': kb(m),
    'texture KB': kb(t),
    'total KB': kb(m + t),
    'model gzip KB': kb(gzipSync(readFileSync(`${D}station_${id}.bin`)).length),
    'stored tris': s,
    'desktop: model': n.desktop.tris,
    'desktop: all passes': n.desktop.total,
    'phone: model': n.phone.tris,
    'phone: all passes': n.phone.total,
    'draw calls': n.desktop.calls,
    texture,
  });
}
console.table(rows);
const tiles = ['hull', 'rock', 'dust'].map((n) => ({
  tile: n,
  KB: kb(size(`tile_${n}.webp`)),
  texture: dim(`tile_${n}.webp`),
}));
console.table(tiles);
const all = ['hull', 'rock', 'dust'].reduce(
  (n, t) => n + size(`tile_${t}.webp`),
  0
);
limit('tiles', all, 150000);
console.log(
  `Tiles together: ${kb(all)} KB. "All passes" adds the shadow map, sky, and glow to the model.`
);
console.log(
  bad.length
    ? `OVER BUDGET: ${bad.join('; ')}`
    : 'Everything is inside the budget.',
  'Console errors:',
  p.errors.length ? p.errors : 'none'
);
await p.close();
if (process.argv.includes('--fps')) {
  console.log(
    `\nMachine: ${execSync('sysctl -n machdep.cpu.brand_string hw.model').toString().trim().replace('\n', ', ')}, macOS ${execSync('sw_vers -productVersion').toString().trim()}, ${execSync('"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --version').toString().trim()}`
  );
  for (const [label, w, h, scale] of [
    [
      '2575 x 1410 window at 2x, the size the mockup was timed at',
      2575,
      1410,
      2,
    ],
    ['1500 x 1010 window at 2x', 1500, 1010, 2],
  ]) {
    const f = await open({
        width: w,
        height: h,
        scale,
        query: `?id=${IDS[0]}`,
      }),
      out = [];
    const gpu = await f.ev(
      `(() => { const g = viewer.renderer.getContext(), e = g.getExtension('WEBGL_debug_renderer_info'); return g.getParameter(e ? e.UNMASKED_RENDERER_WEBGL : g.RENDERER); })()`
    );
    for (const id of IDS) {
      await f.ev(`viewer.set({ id: '${id}', frame: 'desktop' }).then(() => 1)`);
      await f.wait(1500);
      const live = await f.ev(
        'new Promise((r) => { let n = 0; const t = performance.now(); (function k() { n++; performance.now() - t < 4000 ? requestAnimationFrame(k) : r(n / (performance.now() - t) * 1000); })(); })'
      );
      // Full cost of a frame: draw, then read one pixel back so that the GPU has to finish
      const ms = await f.ev(
        `(() => { const g = viewer.renderer.getContext(), px = new Uint8Array(4), go = () => { viewer.render(); g.bindFramebuffer(g.FRAMEBUFFER, null); g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, px); }; viewer.renderer.setAnimationLoop(null); viewer.opt.shadow = 'live'; for (let i = 0; i < 20; i++) go(); const t = performance.now(); for (let i = 0; i < 150; i++) go(); const d = (performance.now() - t) / 150; viewer.restart(); return d; })()`
      );
      out.push({
        station: id,
        'million pixels': +(
          (await f.ev('viewer.count().pixels')) / 1e6
        ).toFixed(2),
        'live fps': +live.toFixed(1),
        'ms per frame, uncapped': +ms.toFixed(2),
        'uncapped fps': +(1000 / ms).toFixed(0),
      });
    }
    console.log(`\n${label}. GPU: ${gpu}`);
    console.table(out);
    if (f.errors.length) console.log('Console errors:', f.errors);
    p.errors.push(...f.errors);
    await f.close();
  }
}
process.exit(bad.length || p.errors.length ? 1 : 0);
