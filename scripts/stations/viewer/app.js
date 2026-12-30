/** @fileoverview Shows one station by id: ?id=0&frame=phone. The game's own renderer draws it; this page adds controls, measurements, and hooks for the scripts. */
import * as THREE from 'three';
import { canPrepare } from '/station-3d/prepare.js';
import { createStationScene } from '/station-3d/station-scene.js';
import { neverSeen } from './never-seen.js';

const $ = (id) => document.getElementById(id);
// Who is there, and the system's name and distance, which show before the model loads, and beside the painting if it can't
const LIST = await (await fetch('stations.json')).json();
document.querySelector('select[name=id]').innerHTML = LIST.map(
  (s) => `<option value="${s.id}">${s.id} ${s.name}</option>`
).join('');
$('services').innerHTML = [
  ['jobs', 'Job Board'],
  ['trade', 'Trade'],
  ['refuel', 'Refuel'],
  ['repair', 'Repairs'],
  ['info_broker', 'Info Broker'],
  ['upgrades', 'Upgrades'],
  ['finance', 'Finance'],
  ['cargo', 'Cargo Manifest'],
  ['ship_status', 'Ship Status'],
]
  .map(
    ([f, n]) =>
      `<div class="card"><img alt="" src="/portraits/scene/service_${f}.webp">${n}</div>`
  )
  .join('');

// Everything the controls can set. The address bar can set the same things, for screenshots.
const q = new URLSearchParams(location.search),
  num = (k, d) => (q.has(k) && Number.isFinite(+q.get(k)) ? +q.get(k) : d),
  above0 = (k, d) => (num(k, d) > 0 ? num(k, d) : d),
  on = (k) => q.has(k) && q.get(k) !== '0';
const opt = {
  id: q.get('id') ?? '0',
  frame:
    q.get('frame') ??
    (matchMedia('(max-width: 760px)').matches ? 'phone' : 'desktop'),
  calm: q.has('calm')
    ? on('calm')
    : matchMedia('(prefers-reduced-motion: reduce)').matches,
  res: above0('res', 2),
  glow: q.get('glow') !== '0',
  msaa: above0('msaa', 4),
  shadow: q.get('shadow') ?? 'live',
  small: q.get('small') !== '0',
  fps: above0('fps', 60),
  painting: on('painting'),
};
const form = $('controls');
const syncForm = () => {
  for (const el of form.elements)
    if (el.type === 'checkbox') el.checked = opt[el.name];
    else el.value = String(opt[el.name]);
};

const station = createStationScene({
  fileUrl: (file) => `/stations/${file}`,
  isReducedMotion: () => opt.calm,
  onFailed: (error) => {
    console.error(error.message);
    failed = true;
    shown = null;
    apply();
  },
  onFrame: () => viewer.frames++,
  shape: opt.frame,
});
const { renderer, scene, camera, controls, sky, bloom, state } = station.parts;
if (on('fresh')) neverSeen(renderer);
let rejected = 0;
const reject = renderer.debug.onShaderError;
renderer.debug.onShaderError = (...args) => {
  rejected++;
  reject(...args);
};
Object.assign(station.canvas, { id: 'view', role: 'img' });
station.canvas.setAttribute('aria-label', '3D station. Drag to turn it.');

const still = q.has('t');
state.time = num('t', 0);
state.turnDeg = num('turn', 0);
let failed = false; // apart from opt.painting, which is the user's own choice
let shown = null;
const painted = () => opt.painting || failed;

/** Puts the canvas where it belongs, and tells the renderer where the square is that the shot is framed for. */
function fit() {
  // On desktop the rest of the window is drawn around the square
  const wide = opt.frame === 'desktop' && !painted(),
    home = $(wide ? 'hero' : 'stage'),
    { canvas } = station;
  $('hero').classList.toggle('wide', wide);
  document.body.classList.toggle('phone', opt.frame === 'phone');
  if (canvas.parentNode !== home) home.prepend(canvas);
  if (painted()) return;
  const s = $('stage').getBoundingClientRect(),
    o = canvas.getBoundingClientRect();
  station.resize({
    width: home.clientWidth,
    height: home.clientHeight,
    square: { left: s.left - o.left, top: s.top - o.top, side: s.width },
  });
}
/** Shows what the controls ask for. Changing the shadows, samples, or glow reaches the renderer here. */
function apply(changed) {
  $('painting').hidden = !painted();
  station.canvas.style.visibility = painted() ? 'hidden' : '';
  if (changed === 'frame') station.setShape(opt.frame);
  station.animate(); // before the quality, which may draw the only shadow map
  station.setQuality({
    pixelRatio: opt.res,
    glow: opt.glow,
    samples: opt.msaa,
    shadows: opt.shadow,
    small: opt.small,
  });
  fit();
}

// The longest time between two frames of the page since the station was picked, whether or not the station was drawn in them
const watch = { longest: 0, last: 0, shown: 0, since: 0 };
requestAnimationFrame(function beat(now) {
  // A hidden page has no frames, and coming back to it is not a freeze
  if (watch.last && !document.hidden)
    watch.longest = Math.max(watch.longest, now - watch.last);
  watch.last = document.hidden ? 0 : now;
  if (now - watch.since >= 1000) {
    const fps = ((viewer.frames - watch.shown) * 1000) / (now - watch.since);
    Object.assign(watch, { shown: viewer.frames, since: now });
    $('stats').textContent =
      `${fps.toFixed(0)} frames a second. Longest freeze: ${watch.longest.toFixed(0)} ms. ` +
      `Rejected shaders: ${rejected}. Compiles in the background: ${canPrepare(renderer) ? 'yes' : 'no'}.`;
  }
  requestAnimationFrame(beat);
});
document.addEventListener('visibilitychange', () => (watch.last = 0));

/** Shows station opt.id. Rejects if it could not load, and then shows its painting, unless another station has been picked since. */
async function show() {
  const id = opt.id,
    p = LIST.find((s) => String(s.id) === id);
  failed = false;
  watch.longest = 0;
  $('note').textContent = 'Loading the model…';
  $('painting').src = `/portraits/scene/station_${id}.webp`;
  try {
    if (!p) throw new Error(`there is no station ${id}`);
    $('npcArt').hidden = !p.who;
    if (p.who) $('npcArt').src = `/portraits/npc/${p.who[0]}.webp`;
    $('npcName').textContent = p.who?.[1] ?? 'Nobody you know';
    $('npcRole').textContent = p.who?.[2] ?? '';
    $('title').textContent = `${p.name} Station`;
    $('hudSystem').textContent = p.name;
    $('dist').textContent = `${p.ly} LY`;
    if (shown !== id) {
      shown = null;
      state.shape = opt.frame;
      fit();
      if (!(await station.load(p.id))) return;
      shown = id;
      renderer.setAnimationLoop(loop); // the scene stops it when a frame fails
    }
    $('note').textContent = 'Drag to turn';
    apply('frame');
    document.body.dataset.ready = id;
  } catch (err) {
    if (opt.id === id) {
      $('note').textContent = 'The 3D view could not load.';
      failed = true;
      shown = null;
      apply();
    }
    throw err;
  }
}
form.addEventListener('change', ({ target: el }) => {
  if (el.name === 'frame' || el.name === 'id') state.turnDeg = 0;
  opt[el.name] =
    el.type === 'checkbox'
      ? el.checked
      : ['res', 'msaa', 'fps'].includes(el.name)
        ? +el.value
        : el.value;
  if (el.name === 'id') {
    delete document.body.dataset.ready;
    show();
  } else apply(el.name);
});
form.addEventListener('submit', (e) => e.preventDefault());
new ResizeObserver(fit).observe($('hero'));
new ResizeObserver(fit).observe($('stage'));
syncForm();
if (on('bare')) document.body.classList.add('bare');
let due = 0;
const loop = (now) => {
  if (painted() || now < due - 2) return;
  due = Math.max(due + 1000 / opt.fps, now);
  if (opt.fps >= 60) due = 0;
  station.tick(still ? 0 : now); // a clock that stands still, though dragging still draws
};
renderer.setAnimationLoop(loop);
// For the screenshot and measuring scripts
const viewer = (window.viewer = {
  frames: 0,
  apply,
  restart: () => renderer.setAnimationLoop(loop),
  set: async (o) => {
    Object.assign(opt, o);
    state.turnDeg = o.turn ?? 0;
    state.time = o.t ?? 0;
    syncForm();
    delete document.body.dataset.ready;
    await show();
    viewer.black(!!o.black);
    fit();
  },
  black: (black) => {
    viewer.sky ??= scene.background;
    scene.background = black ? new THREE.Color(0.75, 0.75, 0.72) : viewer.sky;
    for (const part of Object.values(sky.parts)) part.visible = !black;
    bloom.enabled = opt.glow && !black;
    station.parts.model.root.traverse((m) => {
      if (!m.isInstancedMesh) return;
      m.userData.mat ??= m.material;
      m.material = black ? viewer.ink : m.userData.mat;
      m.visible =
        (!m.userData.small || opt.small) && !(black && m.name === 'ground');
    });
  },
  watch,
  ink: new THREE.MeshBasicMaterial({ color: 0, side: THREE.DoubleSide }),
  renderer,
  scene,
  camera,
  opt,
  render: station.render,
  orbit: controls,
  get st() {
    return station.parts.model.station;
  },
  get time() {
    return state.time;
  },
  count: () => {
    let tris = 0,
      calls = 0;
    station.parts.model.root.traverse((m) => {
      if (m.isInstancedMesh && m.visible) {
        tris += (m.geometry.attributes.position.count / 3) * m.count;
        calls++;
      }
    });
    station.render();
    return {
      tris,
      calls,
      total: renderer.info.render.triangles,
      textures: renderer.info.memory.textures,
      pixels: renderer.domElement.width * renderer.domElement.height,
    };
  },
});
show();
