/** @fileoverview Checks what a picture can't prove: what turns, what flickers, where it is bright, and that every switch works. */
import { execFileSync } from 'node:child_process';
import { rmSync } from 'node:fs';
import { get } from 'node:http';
import { open, serve } from './cdp.mjs';
import { BUILT, SPIN as GUIDE, picked } from './ids.mjs';
const IDS = picked(),
  only = IDS !== BUILT; // some ids: skip what the viewer does alike for all of them
const p = await open({
    width: 1500,
    height: 1010,
    scale: 1,
    query: `?id=${IDS[0]}&t=0&bare=1`,
  }),
  // named for this process, because two checks may run at once
  bare = `${import.meta.dirname}/build/bare-${process.pid}.png`;
let fail = 0;
const say = (ok, t) => {
  if (!ok) fail++;
  console.log(`  ${ok ? 'ok  ' : 'FAIL'} ${t}`);
};
const set = (o) =>
  p.ev(
    `viewer.set(${JSON.stringify({ frame: 'desktop', t: 0, calm: false, shadow: 'live', ...o })}).then(() => 1)`
  );
const size = async (width, height) => {
  await p.send('Emulation.setDeviceMetricsOverride', {
    width,
    height,
    deviceScaleFactor: 1,
    mobile: false,
  });
  await p.wait(200); // the viewer fits itself to the window when it hears of the change
};
// Groups that turn at another rate than the style guide's table gives. Every other one turns at the table's rate or stands still, and STILL ones must
const SPIN = { 1: { near: -1.7, far: -1.7 }, 7: { right: -0.473 } },
  STILL = /^(still|ship|dish|drift)/;
/** The sideways turns, out of every fifth degree, at which the sun is in the picture and nothing solid hides it. */
const sunTurns = (id, frame) =>
  p.ev(`(async () => {
  const T = await import('three'), ray = new T.Raycaster(), seen = [];
  for (let turn = 0; turn < 360; turn += 5) {
    await viewer.set({ id: '${id}', frame: '${frame}', turn, t: 0 });
    // Where rock is in the way, the camera stops short of the turn that was asked for
    const got = viewer.orbit.getAzimuthalAngle() * 180 / Math.PI;
    if (Math.abs(((got - turn) % 360 + 540) % 360 - 180) > .5) continue;
    const [az, up] = viewer.st.sun.map((d) => d * Math.PI / 180), to = new T.Vector3(Math.sin(az) * Math.cos(up), Math.sin(up), Math.cos(az) * Math.cos(up));
    viewer.scene.updateMatrixWorld(); viewer.camera.updateMatrixWorld();
    const at = viewer.camera.position.clone().addScaledVector(to, 400).project(viewer.camera);
    if (to.dot(viewer.camera.getWorldDirection(new T.Vector3())) < 0 || Math.abs(at.x) > .92 || Math.abs(at.y) > .92) continue;
    ray.set(viewer.camera.position, to);
    const solid = []; viewer.scene.traverse((m) => { if (m.isInstancedMesh && !m.material.transparent) solid.push(m); });
    if (!ray.intersectObjects(solid, false).length) seen.push(turn);
  }
  return seen;
})()`);
for (const id of IDS.map(String)) {
  console.log(`Station ${id}`);
  await set({ id });
  const angles = `(() => { const o = {}; viewer.scene.traverse((g) => { if (g.isGroup && g.name) o[g.name] = [g.rotation.y, g.children.map((c) => c.name)]; }); return o; })()`;
  const a = await p.ev(angles);
  await set({ id, t: 30 });
  const b = await p.ev(angles);
  for (const [n, [r, kids]] of Object.entries(b)) {
    const turn = ((r - a[n][0]) / (2 * Math.PI)) * 2;
    const want = STILL.test(n) ? 0 : (SPIN[id]?.[n] ?? GUIDE[id]);
    if (!/^(dish|drift)/.test(n))
      say(
        Math.abs(turn - want) < 1e-6,
        `${n} turns ${turn.toFixed(3)} times a minute: ${kids.join(', ')}`
      );
  }
  const turning = Object.entries(b)
    .filter(([n]) => !STILL.test(n))
    .flatMap(([, [, kids]]) => kids);
  say(
    id in GUIDE && GUIDE[id] > 0 === turning.length > 0,
    `it ${turning.length ? 'turns' : 'stands still'}, and the guide's table says ${GUIDE[id] ?? 'nothing'}`
  );
  const wrong = await p.ev(
    `(() => { const o = []; viewer.scene.traverse((m) => { if (m.isInstancedMesh && viewer.st.groups.find((g) => g.name === m.parent.name)?.rpm && (/^(dock|port|berth|tug|barge|boat|launch|lander|freighter|radiator|turret)/.test(m.name) || ['rock', 'dust'].includes(viewer.st.parts.find((q) => q.name === m.name).mat))) o.push(m.name); }); return o; })()`
  );
  say(
    !wrong.length,
    `docks, ships, radiators, turrets, and rock stand still: ${wrong.join(', ') || 'none of them turns'}`
  );
  if (id === '32')
    say(
      ['glass', 'rib', 'hoop'].every((n) => b.drum[1].includes(n)) &&
        ['rock', 'frame', 'port'].every((n) => b.still[1].includes(n)),
      'the window turns with the drum, and the rock and the dock do not'
    );
  if (id === '7') {
    const [ships, speeds, pops, pulses] = await p.ev(`(async () => {
      const at = async (t) => { await viewer.set({ id: '7', t }); const o = []; viewer.scene.traverse((g) => { if (/^ship \\d+$/.test(g.name)) o.push([g.position.clone(), g.scale.x, !!viewer.scene.getObjectByName(g.name + ' beacon')?.position.equals(g.position)]); }); return o; };
      let was = await at(0), pops = 0; const first = was, far = await at(1);
      for (let t = 1; t < 300; t += 1) { const now = await at(t); now.forEach(([q, k], i) => { if (q.distanceTo(was[i][0]) > 1 && Math.max(k, was[i][1]) > .2) pops++; }); was = now; }
      return [first.length, new Set(first.map(([q], i) => q.distanceTo(far[i][0]).toFixed(4))).size, pops, first.every((s) => s[2])];
    })()`);
    say(
      ships > 0 && ships <= 5 && speeds === ships && pulses,
      `${ships} ships in sight, at ${speeds} speeds, each with a beacon`
    );
    say(
      ships > 0 && pops === 0,
      'ships fade in and out, and never jump while in sight'
    );
    say(
      await p.ev(`(async () => {
      const ships = async (t) => { await viewer.set({ id: '7', t }); const o = []; viewer.scene.traverse((g) => { if (/^ship \\d+$/.test(g.name)) o.push([g.position.clone(), g.scale.x, viewer.st.groups.find((s) => s.name === g.name).period]); }); return o; };
      const early = await ships(-100);
      for (const [i, [at, size, period]] of early.entries()) { const [q, k] = (await ships(period - 100))[i]; if (q.distanceTo(at) > 1e-6 || Math.abs(k - size) > 1e-6) return false; }
      return early.length > 0;
    })()`),
      'ships before time 0 are where they are one trip later'
    );
  }
  // The guide's rule: a sideways turn alone brings the sun into view, on the phone too
  for (const frame of ['desktop', 'phone']) {
    const seen = await sunTurns(id, frame);
    say(
      seen.length > 0 || ['45', '50'].includes(id), // these look down into a hole
      `${frame}: the sun is in view and unhidden at ${seen.length} of 72 sideways turns: ${seen.join(', ') || 'none'}`
    );
  }
  // On a moon, dragging as far as it goes must not take the camera under the ground, or so close to something that the near plane slices it.
  // A tall window shows the most ground, and one any narrower than this gets the phone frame
  if (await p.ev('!!viewer.st.ground'))
    for (const [frame, width, height] of [
      ['desktop', 1500, 1010],
      ['desktop', 770, 1600],
      ['phone', 1500, 1010],
    ]) {
      await size(width, height);
      await set({ id, frame });
      const [under, cut, sliced] = await p.ev(`(async () => {
        const T = await import('three'), { orbit, camera, scene } = viewer, at = orbit.target, far = camera.position.distanceTo(at), start = orbit.getPolarAngle(), was = camera.position.clone(), ray = new T.Raycaster(), up = new T.Vector3(0, 1, 0), faces = [], under = [], cut = [], sliced = {};
        scene.updateMatrixWorld();
        const ground = scene.getObjectByName('ground'), M = new T.Matrix4(), v = new T.Vector3();
        scene.traverse((m) => {
          if (!m.isInstancedMesh || m.name === 'ground' || m.material.transparent) return;
          const q = m.geometry.attributes.position; // three corners to a face
          for (let i = 0; i < m.count; i++) {
            m.getMatrixAt(i, M); M.premultiply(m.matrixWorld);
            const at = Array.from({ length: q.count }, (_, k) => new T.Vector3().fromBufferAttribute(q, k).applyMatrix4(M));
            for (let k = 0; k < at.length; k += 3) faces.push([new T.Triangle(at[k], at[k + 1], at[k + 2]), m.name]);
          }
        });
        const side = ground.material.side; ground.material.side = T.DoubleSide;
        const ends = [orbit.minAzimuthAngle, orbit.maxAzimuthAngle].filter(Number.isFinite).map((a) => a * 180 / Math.PI);
        for (const turn of new Set([...ends, ...Array.from({ length: 72 }, (_, i) => i * 5 - 180)])) {
          const a = turn * Math.PI / 180;
          if (a < orbit.minAzimuthAngle - 1e-9 || a > orbit.maxAzimuthAngle + 1e-9) continue;
          for (const tip of new Set([orbit.minPolarAngle, start, orbit.maxPolarAngle])) {
            const eye = new T.Vector3().setFromSphericalCoords(far, tip, a).add(at), where = Math.round(turn) + '/' + Math.round(tip * 180 / Math.PI);
            ray.set(eye, up); ray.far = Infinity;
            if (ray.intersectObject(ground).length) under.push(where);
            for (const [f, n] of faces) if (f.closestPointToPoint(eye, v).distanceToSquared(eye) < camera.near ** 2) (sliced[n] ??= new Set()).add(where);
            // Ground between the camera and the bottom edge of its near plane isn't drawn, and leaves stars there
            camera.position.copy(eye); camera.lookAt(at); camera.updateMatrixWorld();
            for (let x = -1; x <= 1; x += .1) {
              v.set(x, -1, -1).unproject(camera).sub(eye);
              ray.far = v.length(); ray.set(eye, v.normalize());
              if (ray.intersectObject(ground).length) { cut.push(where); break; }
            }
          }
        }
        ground.material.side = side;
        camera.position.copy(was); orbit.update();
        return [under, cut, Object.entries(sliced).map(([n, w]) => n + ' at ' + [...w].slice(0, 4).join(' '))];
      })()`);
      say(
        !under.length && !cut.length && !sliced.length,
        `${frame}, ${width}x${height}: at every fifth turn and at the ends, at the lowest, first, and highest tilt, the camera is above the ground (${under.slice(0, 4).join(' ') || 'yes'}), sees no hole in it (${cut.slice(0, 4).join(' ') || 'yes'}), and is clear of everything (${sliced.join(', ') || 'yes'})`
      );
      await size(1500, 1010);
    }
  // One strip, four rooms long and one storey tall, drawn straight on with every lamp lit
  const panes = await p.ev(`(async () => {
    const T = await import('three'), r = viewer.renderer;
    let strip; viewer.scene.traverse((m) => { if (m.name === 'strip') strip ??= m; }); if (!strip) return null;
    const mat = strip.material.clone(), [x, y] = mat.uniforms.pitch.value; mat.uniforms.dark.value = 0; mat.uniforms.power.value = 1; mat.uniforms.lamp.value = new T.Color(1, 1, 1);
    const m = new T.InstancedMesh(strip.geometry, mat, 1); m.frustumCulled = false;
    m.setMatrixAt(0, new T.Matrix4().makeScale(1, y, x * 4)); m.setColorAt(0, new T.Color(1, 1, 1));
    const cam = new T.OrthographicCamera(-x * 2, x * 2, y / 2, -y / 2, 0.1, 9); cam.position.set(5, 0, 0); cam.lookAt(0, 0, 0);
    const to = new T.WebGLRenderTarget(400, 100), px = new Uint8Array(400 * 100 * 4), s = new T.Scene(); s.add(m);
    r.setRenderTarget(to); r.render(s, cam); r.readRenderTargetPixels(to, 0, 0, 400, 100, px); r.setRenderTarget(null); to.dispose(); mat.dispose();
    const at = (i, j) => px[(j * 400 + i) * 4], rooms = [50, 150, 250, 350];
    return [Math.min(...rooms.map((i) => at(i, 50))), Math.max(...rooms.flatMap((i) => [at(i, 8), at(i, 92), at(i - 45, 50), at(i + 45, 50)]))];
  })()`);
  if (panes)
    say(
      panes[0] > 2 * panes[1],
      `window panes sit in the middle of their rooms: brightness ${panes[0]} there, and ${panes[1]} at the edges`
    );
  // The same strip, 100 rooms by 80, with one window in eight meant to be dark, and then three in four
  const dark = await p.ev(`(async () => {
    const T = await import('three'), r = viewer.renderer, W = 800, H = 640;
    let strip; viewer.scene.traverse((m) => { if (m.name === 'strip') strip ??= m; }); if (!strip) return null;
    const mat = strip.material.clone(), [x, y] = mat.uniforms.pitch.value; mat.uniforms.power.value = 1; mat.uniforms.lamp.value = new T.Color(1, 1, 1);
    const m = new T.InstancedMesh(strip.geometry, mat, 1); m.frustumCulled = false;
    m.setMatrixAt(0, new T.Matrix4().makeScale(1, y * 80, x * 100)); m.setColorAt(0, new T.Color(1, 1, 1));
    const cam = new T.OrthographicCamera(-x * 50, x * 50, y * 40, -y * 40, 0.1, 9); cam.position.set(5, 0, 0); cam.lookAt(0, 0, 0);
    const to = new T.WebGLRenderTarget(W, H), px = new Uint8Array(W * H * 4), s = new T.Scene(), out = [], lit = []; s.add(m);
    for (const share of [0, .125, .75]) {
      mat.uniforms.dark.value = share;
      r.setRenderTarget(to); r.render(s, cam); r.readRenderTargetPixels(to, 0, 0, W, H, px); r.setRenderTarget(null);
      let n = 0; for (let j = 0; j < 80; j++) for (let i = 0; i < 100; i++) { const k = j * 100 + i, v = px[((j * 8 + 4) * W + i * 8 + 4) * 4]; if (!share) lit[k] = v; else if (v < lit[k] / 2) n++; }
      if (share) out.push(n / 80);
    }
    to.dispose(); mat.dispose();
    return out;
  })()`);
  if (dark)
    say(
      Math.abs(dark[0] - 12.5) < 4 && Math.abs(dark[1] - 75) < 6,
      `dark windows: ${dark[0].toFixed(1)} percent when an eighth is asked for, and ${dark[1].toFixed(1)} for three quarters`
    );
  // Two faces at the same height swap when the depth range moves a little. Nothing else in the picture should change
  let worst = 0;
  for (const turn of [0, 47, 95, 140, 180, 233, 290]) {
    await set({ id, turn, t: 3, small: true });
    const n =
      await p.ev(`(() => { const r = viewer.renderer, g = r.getContext(), w = g.drawingBufferWidth, h = g.drawingBufferHeight, grab = () => { viewer.render(); const a = new Uint8Array(w * h * 4); g.bindFramebuffer(g.FRAMEBUFFER, null); g.readPixels(0, 0, w, h, g.RGBA, g.UNSIGNED_BYTE, a); return a; };
      const near = viewer.camera.near, a = grab(); viewer.camera.near = near * .83; viewer.camera.updateProjectionMatrix(); const b = grab(); viewer.camera.near = near; viewer.camera.updateProjectionMatrix(); let n = 0; for (let i = 0; i < a.length; i += 4) if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) > 36) n++; return n; })()`);
    worst = Math.max(worst, n);
  }
  say(
    worst < 40,
    `flicker: at most ${worst} of 1,515,000 pixels change when the depth range moves, over seven angles`
  );
  // Where the nearest surface is the back of a one-sided face, the picture has a hole. A few pixels along edges are only rounding
  let hole = [0, 'none'];
  for (const turn of [0, 45, 90, 135, 180, 225, 270, 315]) {
    await set({ id, turn, t: 3 });
    const found = await p.ev(`(async () => {
      const T = await import('three'), r = viewer.renderer, s = viewer.scene, W = 1500, H = 1010, to = new T.WebGLRenderTarget(W, H), px = new Uint8Array(W * H * 4), was = [], names = [''], sky = s.background;
      s.background = null;
      s.traverse((m) => {
        if (!m.isMesh && !m.isPoints) return;
        was.push([m, m.material, m.visible]);
        if (!m.isInstancedMesh || m.material.transparent) { m.visible = false; return; }
        const back = m.material.side === T.DoubleSide ? 0 : names.push(m.name) - 1;
        m.material = new T.ShaderMaterial({ side: T.DoubleSide, vertexShader: 'void main(){ gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.); }',
          fragmentShader: 'void main(){ gl_FragColor = vec4(gl_FrontFacing ? 0. : ' + (back / 255).toFixed(6) + ', 0., 0., 1.); }' });
      });
      r.setRenderTarget(to); r.clear(); r.render(s, viewer.camera); r.readRenderTargetPixels(to, 0, 0, W, H, px); r.setRenderTarget(null); to.dispose();
      s.background = sky; for (const [m, mat, v] of was) { if (m.material !== mat) m.material.dispose(); m.material = mat; m.visible = v; }
      const n = {}; for (let i = 0; i < px.length; i += 4) if (px[i]) { const k = names[px[i]]; n[k] = (n[k] ?? 0) + 1; }
      return Object.entries(n).map(([k, v]) => [v, k]);
    })()`);
    for (const f of found) if (f[0] > hole[0]) hole = [...f, turn];
  }
  say(
    hole[0] < 150,
    `holes: at most ${hole[0]} pixels look through the back of a part (${hole[1]}), over eight angles`
  );
  await set({ id, t: 3 });
  await p.wait(200);
  await p.snap(bare);
  for (const [n, box] of [
    ['left panel', '280x390+20+20'],
    ['title', '330x75+580+15'],
    ['right panel', '300x815+1180+20'],
  ]) {
    const [mean, max] = execFileSync('magick', [
      bare,
      '-crop',
      box,
      '+repage',
      '-colorspace',
      'gray',
      '-blur',
      '0x4',
      '-format',
      '%[fx:mean] %[fx:maxima]',
      'info:',
    ])
      .toString()
      .split(' ')
      .map(Number);
    say(
      max < 0.45,
      `behind the ${n}: brightness ${(mean * 100).toFixed(0)}% on average, ${(max * 100).toFixed(0)}% at most`
    );
  }
  rmSync(bare);
  const tris = {};
  for (const [n, o] of Object.entries({
    'all on': {},
    'resolution 0.75': { res: 0.75 },
    'no glow': { glow: false },
    '2 samples': { msaa: 2 },
    'shadows once': { shadow: 'once' },
    'no small things': { small: false },
    '20 frames': { fps: 20 },
    'reduced motion': { calm: true },
    painting: { painting: true },
  })) {
    await set({
      id,
      res: 2,
      glow: true,
      msaa: 4,
      shadow: 'live',
      small: true,
      fps: 60,
      calm: false,
      painting: false,
      ...o,
    });
    await p.ev('viewer.apply()');
    if (n === 'painting') {
      say(
        await p.ev(
          '!document.getElementById("painting").hidden && document.getElementById("view").style.visibility === "hidden"'
        ),
        'step 7 shows the painting'
      );
      await set({ id, painting: false });
      await p.ev('viewer.apply()');
    } else {
      const c = await p.ev('viewer.count()');
      tris[n] =
        `${c.tris} triangles, ${(c.pixels / 1e6).toFixed(2)} million pixels`;
    }
  }
  say(
    parseInt(tris['no small things']) < parseInt(tris['all on']),
    `step 5 cuts ${tris['all on'].split(' tri')[0]} triangles to ${tris['no small things'].split(' tri')[0]}`
  );
  say(
    tris['resolution 0.75'] !== tris['all on'],
    `step 1 goes to ${tris['resolution 0.75'].split(', ')[1]}`
  );
  if (id === '7') {
    const gaps = await p.ev(`(async () => {
      const T = await import('three'), r = viewer.renderer, g = r.getContext(), w = g.drawingBufferWidth, h = g.drawingBufferHeight, grab = () => { viewer.render(); const a = new Uint8Array(w * h * 4); g.bindFramebuffer(g.FRAMEBUFFER, null); g.readPixels(0, 0, w, h, g.RGBA, g.UNSIGNED_BYTE, a); return a; };
      await viewer.set({ id: '7', turn: 225, t: 3, calm: false, black: true });
      const ink = viewer.ink, was = ink.side, a = grab(); ink.side = T.DoubleSide; ink.needsUpdate = true; const b = grab(); ink.side = was; ink.needsUpdate = true;
      let n = 0; for (let i = 0; i < a.length; i += 4) if (a[i] - b[i] > 60) n++;
      viewer.black(false);
      return n;
    })()`);
    say(gaps === 0, `the black shape has no holes: ${gaps} pixels`);
  }
  if (id === '5')
    say(
      await p.ev(
        `viewer.set({ id: '5', shadow: 'once' }).then(() => { const s = viewer.scene, dish = s.getObjectByName('dish'), was = dish.rotation.y; let drawn; s.onBeforeRender = () => { drawn ??= dish.rotation.y; }; viewer.opt.calm = true; viewer.apply('calm'); s.onBeforeRender = () => {}; return was > 0.1 && drawn === 0; })`
      ),
      'reduced motion moves the dish before its last shadow is drawn'
    );
}
if (only) {
  await p.close();
  say(
    !p.errors.length,
    `console errors: ${p.errors.slice(0, 4).join(' | ') || 'none'}`
  );
  console.log(fail ? `${fail} checks failed` : 'All checks passed');
  process.exit(fail ? 1 : 0);
}
// A moon whose page gives no camera height. Tipping the ground would slope the horizon, and put the camera underneath it
await set({ id: '5' });
await p.ev('for (const v of Object.values(viewer.st.view)) delete v.el; 1');
for (const frame of ['desktop', 'phone']) {
  await set({ id: '5', frame });
  const level = await p.ev(
    `(async () => { const T = await import('three'), g = viewer.scene.getObjectByName('still'); g.updateWorldMatrix(true, false); return new T.Vector3(0, 1, 0).transformDirection(g.matrixWorld).y; })()`
  );
  const seen = await sunTurns('5', frame);
  say(
    level > 1 - 1e-6 && seen.length > 0,
    `${frame}, a moon with no camera height of its own: the ground is ${((Math.acos(Math.min(1, level)) * 180) / Math.PI).toFixed(1)} degrees off level, and the sun is in view at ${seen.length} turns`
  );
}
// Reduced motion and the frame limit need a running clock
await p.close();
const q = await open({ width: 1200, height: 900, query: '?id=32&calm=1' });
const t0 = await q.ev('viewer.time');
await q.wait(900);
say(
  (await q.ev('viewer.time')) === t0,
  'reduced motion: the clock stands still'
);
await q.ev('viewer.opt.calm = false; 1');
await q.wait(900);
say((await q.ev('viewer.time')) > t0, 'and it runs again when switched off');
await q.ev('viewer.opt.fps = 20; viewer.frames = 0; 1');
await q.wait(3000);
const fps = (await q.ev('viewer.frames')) / 3;
say(
  fps > 17 && fps < 22,
  `step 6: ${fps.toFixed(1)} frames a second when limited to 20`
);
const az = () => q.ev('viewer.orbit.getAzimuthalAngle()'),
  a0 = await az();
for (const [type, x] of [
  ['mousePressed', 500],
  ['mouseMoved', 560],
  ['mouseMoved', 640],
  ['mouseReleased', 640],
])
  await q.send('Input.dispatchMouseEvent', {
    type,
    x,
    y: 400,
    button: 'left',
    buttons: 1,
    clickCount: 1,
  });
await q.wait(500);
say(
  Math.abs((await az()) - a0) > 0.1,
  `dragging 140 pixels turns the view ${(((await az()) - a0) * 57.3).toFixed(0)} degrees`
);
await q.close();
// What the address asks for, on a page that viewer.set() has not touched
const r = await open({ query: '?id=7&t=30&calm=0&painting=0&res=0.75' });
say(
  await r.ev(
    'Math.abs(viewer.scene.getObjectByName("left").rotation.y - (30 + 0.473 * 6 * 30) * Math.PI / 180) < 1e-6'
  ),
  '?t=30 opens on the station as it stands at 30 seconds'
);
const drawn = await r.ev('viewer.frames');
await r.wait(300);
say(
  (await r.ev('viewer.frames')) > drawn && (await r.ev('viewer.time')) === 30,
  'and it still redraws for dragging, with the clock stopped'
);
say(
  await r.ev(
    '!viewer.opt.calm && !viewer.opt.painting && document.querySelector("[name=res]").value !== ""'
  ),
  '=0 switches an option off, and a resolution of 0.75 shows in its menu'
);
await r.ev('viewer.set({ id: "0", frame: "phone" })');
say(
  await r.ev(
    'getComputedStyle(viewer.renderer.domElement).touchAction === "pan-y pinch-zoom" && viewer.orbit.minPolarAngle === viewer.orbit.maxPolarAngle'
  ),
  'phone: dragging turns sideways only, and leaves up and down to the page'
);
await r.send('Page.navigate', {
  url:
    (await r.ev('location.origin')) +
    '/?id=0&calm=0&fps=0&res=abc&msaa=abc&t=abc&turn=abc',
});
await r.wait(2500);
say(
  await r.ev(
    'viewer.frames > 5 && viewer.renderer.domElement.width > 0 && viewer.opt.fps === 60 && viewer.opt.res === 2 && viewer.opt.msaa === 4 && viewer.time === 0 && Number.isFinite(viewer.camera.position.x)'
  ),
  'a frame limit, resolution, sample count, time, or turn that makes no sense is ignored'
);
await r.ev('viewer.set({ id: "0", frame: "phone" })');
const before = [...r.errors]; // after this, loads are made to fail
const shown = (id) =>
  r.ev(
    `viewer.set({ id: '${id}', frame: 'desktop' }).then(() => 'loaded', (e) => e.message)`
  );
await r.ev(
  `{ const src = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, 'src'); Object.defineProperty(HTMLImageElement.prototype, 'src', { ...src, set(v) { src.set.call(this, String(v).replace('stations/station_32', 'stations/missing')); } }); window.mend = () => Object.defineProperty(HTMLImageElement.prototype, 'src', src); } 1`
);
const lostTexture = await shown(32);
say(
  /station_32\.webp/.test(lostTexture),
  `a texture that can't load is named: ${lostTexture}`
);
await r.ev(
  `{ mend(); const add = viewer.scene.add; viewer.scene.add = function () { viewer.scene.add = add; throw new Error('made to fail late'); }; } 1`
);
const late = await shown(32);
say(
  late === 'made to fail late',
  `a failure after the files have loaded is reported as itself: ${late}`
);
// Station 5 fails after a second, and 99 does not exist
await r.ev(
  '{ const real = fetch; window.fetch = (u) => /station_5/.test(u) ? new Promise((_, no) => setTimeout(no, 1000, new Error("made to fail"))) : real(u); } 1'
);
const painting = '!document.getElementById("painting").hidden',
  load = (id) =>
    r.ev(
      `viewer.set({ id: '${id}', frame: 'desktop' }).then(() => 'loaded', () => 'failed')`
    );
say(
  (await load(5)) === 'failed' && (await r.ev(painting)),
  'a failed load is reported, and shows the painting'
);
const names = await r.ev(
  '["title", "hudSystem", "dist"].map((i) => document.getElementById(i).textContent).join(", ")'
);
say(
  names === 'Wolf 359 Station, Wolf 359, 7.8 LY',
  `the painting has its own station's name, system, and distance: ${names}`
);
say(
  (await load(0)) === 'loaded' && !(await r.ev(painting)),
  'the next station shows its model again'
);
await r.ev(
  `{ const { scene } = viewer, was = scene.onBeforeRender; scene.onBeforeRender = () => { scene.onBeforeRender = was; throw new Error('made to fail in a frame'); }; } 1`
);
await r.wait(500);
const stopped = await r.ev(painting);
await load(7);
const drawnAt = await r.ev('viewer.frames');
await r.wait(500);
say(
  stopped && (await r.ev('viewer.frames')) > drawnAt,
  'the station after a frame that failed keeps drawing'
);
await r.ev('viewer.set({ id: "5" }).catch(() => {}); 1');
await load(32);
await r.wait(1300);
say(
  !(await r.ev(painting)),
  'a failure that arrives late leaves the station on screen alone'
);
say((await load(99)) === 'failed', 'a station that does not exist is reported');
// The very first load fails, so there is no model at all
await r.send('Page.navigate', {
  url: (await r.ev('location.origin')) + '/?id=99',
});
await r.wait(1500);
say(
  await r.ev(
    `(() => { const wide = document.getElementById('hero').classList.contains('wide'), menu = document.querySelector('[name=frame]'); menu.value = 'phone'; menu.dispatchEvent(new Event('change', { bubbles: true })); return !wide && document.body.classList.contains('phone'); })()`
  ),
  'with no model at all, the painting stays in its frame and the Frame menu still works'
);
await r.close();
const l = await open({ query: '?id=0&t=3' });
await l.ev(
  'viewer.renderer.getContext().getExtension("WEBGL_lose_context").loseContext()'
);
await l.wait(300);
say(
  l.errors.some((e) => /WebGL context/.test(e)),
  'a lost WebGL context is reported as an error'
);
await l.close();
const z = await open({ query: '?id=0' });
z.send('Page.crash').catch(() => {});
const crashed = await Promise.race([
  z.ev('new Promise(() => {})').then(
    () => 'answered',
    (e) => e.message
  ),
  z.wait(5000).then(() => 'nothing, for 5 seconds'),
]);
say(
  /page crashed/.test(crashed) && z.errors.some((e) => /page crashed/.test(e)),
  `a crashed page stops the script, which says: ${crashed}`
);
await z.close();
const server = await serve(),
  status = (path) =>
    new Promise((done) =>
      get({ port: server.address().port, host: '127.0.0.1', path }, (res) => {
        res.resume();
        done(res.statusCode);
      })
    );
say(
  (await status('http://a/../../../../../package.json')) === 404 &&
    (await status('/%2e%2e/check.mjs')) === 404 &&
    (await status('/three/%2e%2e/vite/package.json')) === 404 &&
    (await status('/three/package.json')) === 200,
  'the server hands out only the viewer, three.js, the models, and the portraits'
);
server.close();
const errs = [...p.errors, ...q.errors, ...before];
say(
  !errs.length,
  `console errors: ${errs.length ? errs.slice(0, 4).join(' | ') : 'none'}`
);
console.log(fail ? `${fail} checks failed` : 'All checks passed');
process.exit(fail ? 1 : 0);
