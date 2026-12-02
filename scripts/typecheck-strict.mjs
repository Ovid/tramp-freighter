// tsc can't turn noImplicitAny on for only part of a project, and the files
// listed here import ones that aren't ready. So this runs the whole project
// with the flag and fails only on errors inside the listed paths. Add a path
// once it is clean; when every file is, move the flag into jsconfig.json.
import { execFileSync } from 'node:child_process';

const STRICT_PATHS = [
  'src/App.jsx',
  'src/components/',
  'src/context/',
  'src/error-reporting.js',
  'src/features/cargo-storage/',
  'src/features/cargo/',
  'src/features/danger/',
  'src/features/dev-admin/',
  'src/features/endgame/',
  'src/features/hud/',
  'src/features/info-broker/',
  'src/features/missions/',
  'src/features/narrative/',
  'src/features/navigation/',
  'src/features/repair/',
  'src/features/station/',
  'src/features/trade/',
  'src/features/upgrades/',
  'src/game/',
  'src/globals.d.ts',
  'src/hooks/',
  'src/main.jsx',
  'src/persistence-lifecycle.js',
  'src/view-modes.js',
];

let output = '';
try {
  execFileSync(
    'npx',
    ['tsc', '-p', 'jsconfig.json', '--noImplicitAny', '--pretty', 'false'],
    { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }
  );
} catch (error) {
  output = error.stdout ?? '';
}

const errors = output
  .split('\n')
  .filter((line) => STRICT_PATHS.some((path) => line.startsWith(path)));

if (errors.length > 0) {
  console.error(errors.join('\n'));
  console.error(`\n${errors.length} noImplicitAny error(s) in strict paths`);
  process.exit(1);
}
