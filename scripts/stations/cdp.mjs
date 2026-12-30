/** @fileoverview Serves the viewer and drives one Chrome through its debugging port. Used by shots.mjs and measure.mjs. */
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { readFile, mkdtemp, rm } from 'node:fs/promises';
import { writeFileSync, rmSync } from 'node:fs';
import { join, extname, normalize, sep } from 'node:path';
import { networkInterfaces, tmpdir } from 'node:os';
const HERE = import.meta.dirname,
  TYPES = {
    '.html': 'text/html',
    '.js': 'text/javascript',
    '.webp': 'image/webp',
    '.png': 'image/png',
  };
// The game's own art and models, and its installed three.js, so that the viewer keeps no copies of them
const ROOT = join(HERE, '../..'),
  ELSEWHERE = {
    three: 'node_modules/three',
    portraits: 'public/portraits',
    stations: 'public/stations',
    // The renderer itself, which the game uses too
    'station-3d': 'src/features/station-3d',
    game: 'src/game',
    src: 'src',
  };
const fileFor = (p) => {
  const [, first, ...rest] = p.split('/'),
    [dir, file] = Object.hasOwn(ELSEWHERE, first)
      ? [join(ROOT, ELSEWHERE[first]), join(...rest)]
      : [join(HERE, 'viewer'), p],
    f = join(dir, file);
  if (!f.startsWith(dir + sep)) throw new Error('outside the served folders');
  return f;
};
export const serve = (port = 0, host = '127.0.0.1') =>
  new Promise((done) => {
    const s = createServer(async (req, res) => {
      try {
        const p = normalize(decodeURIComponent(req.url.split('?')[0]));
        const f = fileFor(p.endsWith('/') ? p + 'index.html' : p);
        const b = await readFile(f);
        res.writeHead(200, {
          'content-type': TYPES[extname(f)] ?? 'application/octet-stream',
          'cache-control': 'no-store',
        });
        res.end(b);
      } catch (e) {
        console.error('SERVER', req.url, e.code ?? e);
        res.writeHead(404).end();
      }
    }).listen(port, host, () => done(s));
  });
// A signal ends Node without running its exit hooks, which would leave Chrome behind
for (const s of ['SIGINT', 'SIGTERM', 'SIGHUP'])
  process.once(s, () => process.exit(1));
export async function open({
  width = 1500,
  height = 1010,
  scale = 1,
  query = '',
  flags = [],
  headless = true,
} = {}) {
  const server = await serve(),
    dir = await mkdtemp(join(tmpdir(), 'viewer-'));
  const c = spawn(
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    [
      ...(headless ? ['--headless=new'] : []),
      '--use-angle=metal',
      '--no-first-run',
      '--no-default-browser-check',
      `--user-data-dir=${dir}`,
      '--remote-debugging-port=0',
      `--window-size=${width},${height}`,
      ...flags,
      'about:blank',
    ],
    { stdio: 'ignore' }
  );
  const gone = new Promise((r) => c.once('exit', r));
  // A script that throws never reaches close()
  process.once('exit', () => {
    c.kill('SIGKILL'); // stopped politely, it would go on writing the profile while that is deleted
    rmSync(dir, { recursive: true, force: true, maxRetries: 5 });
  });
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  let t;
  for (let i = 0; i < 80 && !t; i++) {
    await wait(150);
    t = await readFile(join(dir, 'DevToolsActivePort'), 'utf8')
      .then((f) => fetch(`http://127.0.0.1:${f.split('\n')[0]}/json`))
      .then((r) => r.json())
      .then((l) => l.find((x) => x.type === 'page'))
      .catch(() => 0);
  }
  if (!t) throw new Error('Chrome did not start');
  const ws = new WebSocket(t.webSocketDebuggerUrl);
  await new Promise((ok, no) => {
    ws.onopen = ok;
    ws.onerror = () => no(new Error('Chrome refused the connection'));
  });
  let n = 0,
    why = 'Chrome closed the connection';
  const wants = new Map(),
    errors = [];
  ws.onmessage = (e) => {
    const m = JSON.parse(e.data);
    if (m.method === 'Inspector.targetCrashed') {
      // The socket stays open, but nothing sent to a dead page is ever answered
      why = 'The page crashed';
      errors.push(why);
      ws.close();
    } else if (m.error) wants.get(m.id).no(new Error(m.error.message));
    else if (m.id) wants.get(m.id).ok(m.result);
    else if (m.method === 'Runtime.exceptionThrown')
      errors.push(
        m.params.exceptionDetails.exception?.description ??
          m.params.exceptionDetails.text
      );
    else if (
      m.method === 'Runtime.consoleAPICalled' &&
      /error|warn/.test(m.params.type)
    )
      errors.push(
        m.params.args
          .map((a) => a.value ?? a.description)
          .join(' ')
          .slice(0, 900)
      );
    else if (m.method === 'Log.entryAdded' && m.params.entry.level === 'error')
      errors.push(m.params.entry.text + ' ' + (m.params.entry.url ?? ''));
  };
  const lost = () => new Error(why);
  ws.onclose = () => wants.forEach(({ no }) => no(lost()));
  const send = (method, params = {}) =>
    new Promise((ok, no) => {
      if (ws.readyState !== WebSocket.OPEN) return no(lost()); // send() would drop it without a word
      wants.set(++n, { ok, no });
      ws.send(JSON.stringify({ id: n, method, params }));
    });
  const ev = async (x) => {
    const r = await send('Runtime.evaluate', {
      expression: x,
      returnByValue: true,
      awaitPromise: true,
    });
    if (r.exceptionDetails)
      throw new Error(
        r.exceptionDetails.exception?.description ?? r.exceptionDetails.text
      );
    return r.result.value;
  };
  await send('Runtime.enable');
  await send('Log.enable');
  await send('Page.enable');
  if (headless)
    await send('Emulation.setDeviceMetricsOverride', {
      width,
      height,
      deviceScaleFactor: scale,
      mobile: false,
    });
  await send('Page.navigate', {
    url: `http://127.0.0.1:${server.address().port}/${query}`,
  });
  let ready;
  for (let i = 0; i < 150 && !ready; i++) {
    await wait(100);
    ready = await ev('document.body?.dataset.ready ?? ""').catch(() => '');
  }
  if (!ready)
    throw new Error(`The viewer never got ready. ${errors.join(' | ')}`);
  return {
    send,
    ev,
    wait,
    errors,
    snap: async (f, clip) =>
      writeFileSync(
        f,
        Buffer.from(
          (
            await send('Page.captureScreenshot', {
              // Node drops a message over 4 MB, and a busy picture of the whole window passes that as a PNG
              ...(f.endsWith('.webp') ? { format: 'webp', quality: 95 } : {}),
              ...(clip ? { clip: { ...clip, scale: 1 } } : {}),
            })
          ).data,
          'base64'
        )
      ),
    close: async () => {
      ws.close();
      c.kill();
      await gone;
      server.close();
      await wait(300);
      await rm(dir, { recursive: true, force: true }).catch(() => {});
    },
  };
}
if (process.argv[1] === import.meta.filename) {
  const [port = 8790] = process.argv.slice(2).filter((a) => /^\d+$/.test(a)),
    lan = process.argv.includes('--lan'); // off by default, because anyone on the network can then open the page
  const s = await serve(+port, lan ? '0.0.0.0' : undefined);
  const hosts = lan
    ? Object.values(networkInterfaces())
        .flat()
        .filter((a) => a.family === 'IPv4' && !a.internal)
        .map((a) => a.address)
    : ['127.0.0.1'];
  for (const h of hosts)
    console.log(`Viewer: http://${h}:${s.address().port}/?id=0`);
}
