// tsc can't turn noImplicitAny on for only part of a project, and the files
// listed here import ones that aren't ready. So this runs the whole project
// with the flag and fails only on errors inside the listed paths. Add a path
// once it is clean; when every file is, move the flag into jsconfig.json.
import { execFileSync } from 'node:child_process';

const STRICT_PATHS = [
  'src/game/state/capabilities.js',
  'src/game/state/event-state-map.js',
  'src/game/state/game-coordinator.js',
  'src/game/state/game-state.d.ts',
  'src/game/state/read-only-view.js',
  'src/game/state/save-load.js',
  'src/game/state/state-validators.js',
  'src/game/state/managers/achievements.js',
  'src/game/state/managers/base-manager.js',
  'src/game/state/managers/combat.js',
  'src/game/state/managers/danger.js',
  'src/game/state/managers/debt.js',
  'src/game/state/managers/dialogue.js',
  'src/game/state/managers/distress.js',
  'src/game/state/managers/encounter-trigger.js',
  'src/game/state/managers/event-engine.js',
  'src/game/state/managers/event-system.js',
  'src/game/state/managers/events.js',
  'src/game/state/managers/info-broker.js',
  'src/game/state/managers/initialization.js',
  'src/game/state/managers/inspection.js',
  'src/game/state/managers/mechanical-failure.js',
  'src/game/state/managers/mission.js',
  'src/game/state/managers/navigation.js',
  'src/game/state/managers/negotiation.js',
  'src/game/state/managers/npc.js',
  'src/game/state/managers/outcome.js',
  'src/game/state/managers/quest-manager.js',
  'src/game/state/managers/refuel.js',
  'src/game/state/managers/repair.js',
  'src/game/state/managers/save-load.js',
  'src/game/state/managers/ship.js',
  'src/game/state/managers/state.js',
  'src/game/state/managers/trading.js',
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
