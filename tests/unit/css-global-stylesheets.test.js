import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

// Every other stylesheet is a CSS Module, so one component's class names
// can't restyle another's.
const GLOBAL = ['css/variables.css', 'css/base.css'];

describe('global stylesheets', () => {
  it('are only variables.css and base.css', () => {
    const offenders = ['css', 'src']
      .flatMap((dir) =>
        readdirSync(dir, { recursive: true }).map((f) => join(dir, String(f)))
      )
      .filter(
        (f) =>
          f.endsWith('.css') &&
          !f.endsWith('.module.css') &&
          !GLOBAL.includes(f)
      );
    expect(offenders).toEqual([]);
  });
});
