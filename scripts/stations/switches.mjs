/** @fileoverview Proves that the glow, edge-sample, and shadow switches (steps 2 to 4 of the guide's list) change what is drawn. */
import { open } from './cdp.mjs';
// apply() rebuilds the picture buffer only when it is told that the samples changed, as the page's menu does
const p = await open({ query: '?id=0&t=3&bare=1' });
let bad = 0;
// Sirius has nothing bright enough to glow in its opening view, so every station is tried with its sun in the picture
const SUN = { 0: -114, 7: -142, 32: -120, 5: 116 },
  all = { frame: 'desktop', t: 3, glow: true, msaa: 4, shadow: 'live' };
const grab = async (o) => {
  await p.ev(
    `viewer.set(${JSON.stringify({ ...all, turn: SUN[o.id], ...o })}).then(() => { for (const n of ['glow', 'msaa', 'shadow']) viewer.apply(n); return 1; })`
  );
  await p.wait(200);
  return p.ev(
    `(() => { const r = viewer.renderer, g = r.getContext(), w = g.drawingBufferWidth, h = g.drawingBufferHeight, a = new Uint8Array(w * h * 4); viewer.render(); viewer.render(); g.bindFramebuffer(g.FRAMEBUFFER, null); g.readPixels(0, 0, w, h, g.RGBA, g.UNSIGNED_BYTE, a); const old = window.last; window.last = a; let n = 0; if (old) for (let i = 0; i < a.length; i += 4) if (Math.abs(a[i] - old[i]) + Math.abs(a[i + 1] - old[i + 1]) + Math.abs(a[i + 2] - old[i + 2]) > 0) n++; return { n, total: viewer.count().total }; })()`
  );
};
for (const id of ['0', '7', '32', '5']) {
  await grab({ id });
  const same = await grab({ id }),
    glow = await grab({ id, glow: false });
  await grab({ id });
  const two = await grab({ id, msaa: 2 });
  const full = await grab({ id }),
    once = await grab({ id, shadow: 'once' });
  const ok =
    same.n < 50 && glow.n > 500 && two.n > 200 && once.total < full.total;
  if (!ok) bad++;
  console.log(
    `${ok ? 'ok  ' : 'FAIL'} station ${id}: pixels changed by nothing ${same.n}, by glow off ${glow.n}, by 2 samples ${two.n}; triangles with live shadows ${full.total}, with shadows drawn once ${once.total}`
  );
}
console.log('console errors:', p.errors.length ? p.errors : 'none');
await p.close();
process.exit(bad || p.errors.length ? 1 : 0);
