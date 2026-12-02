// tsc can't turn noImplicitAny on for only part of a project, and the files
// listed here import ones that aren't ready. So this runs the whole project
// with the flag and fails only on errors inside the listed paths. Add a path
// once it is clean; when every file is, move the flag into jsconfig.json.
import { execFileSync } from 'node:child_process';

const STRICT_PATHS = [
  'src/game/data/dialogue/',
  'src/game/engine/',
  'src/game/event-conditions.js',
  'src/game/game-dialogue.js',
  'src/game/game-events.js',
  'src/game/game-information-broker.js',
  'src/game/game-navigation.js',
  'src/game/game-npcs.js',
  'src/game/game-trading.js',
  'src/game/mission-generator.js',
  'src/game/state/',
  'src/game/utils/',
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
