import { describe, expect, it } from 'vitest';

import { typeDiagnosticsFor } from '../type-diagnostics.js';

const HEADER = `import { EVENT_NAMES } from '@game/event-names.js';
/** @type {import('@game/state/managers/event-system.js').EmitFn} */
const emit = () => {};
`;

// Emitters and useGameEvent read one payload declaration, so an emitter
// whose payload drifts from what subscribers are told fails tsc.
describe('event payload types', () => {
  it('rejects a state event emitted with the wrong payload', () => {
    const errors = typeDiagnosticsFor(
      `${HEADER}emit(EVENT_NAMES.MISSIONS_CHANGED, 'oops');\n`
    );
    expect(errors.join('\n')).toMatch(/MissionState/);
  }, 60_000);

  it('rejects a direct event emitted with the wrong payload, and accepts the right one', () => {
    expect(
      typeDiagnosticsFor(`${HEADER}emit(EVENT_NAMES.SAVE_FAILED, 42);\n`).join(
        '\n'
      )
    ).toMatch(/message/);
    expect(
      typeDiagnosticsFor(
        `${HEADER}emit(EVENT_NAMES.SAVE_FAILED, { message: 'x' });\n`
      )
    ).toEqual([]);
  }, 60_000);

  it('gives useGameEvent the type its emitters send', () => {
    const errors =
      typeDiagnosticsFor(`import { EVENT_NAMES } from '@game/event-names.js';
/** @typedef {import('@game/state/managers/event-system.js').EventPayloads} P */
/** @template {string} K @typedef {import('@hooks/useGameEvent.js').EventValue<K>} V */
/** @type {V<typeof EVENT_NAMES.SAVE_FAILED>} */
const direct = null;
/** @type {P[typeof EVENT_NAMES.SAVE_FAILED] | null} */
const directBack = direct;
/** @type {V<typeof EVENT_NAMES.SAVE_FAILED>} */
const directForth = directBack;
/** @type {V<typeof EVENT_NAMES.ACHIEVEMENT_UNLOCKED>} */
const unlocked = null;
/** @type {P[typeof EVENT_NAMES.ACHIEVEMENT_UNLOCKED] | null} */
const unlockedBack = unlocked;
/** @type {V<typeof EVENT_NAMES.ACHIEVEMENT_UNLOCKED>} */
const unlockedForth = unlockedBack;
export { directForth, unlockedForth };
`);
    expect(errors).toEqual([]);
  }, 60_000);
});
