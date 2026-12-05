import { describe, it, expect } from 'vitest';
import { readFileSync } from 'fs';
import { resolve } from 'path';

// A sticky header pulled into its panel's padding with a negative margin
// must also stick at that negative offset. With `top: 0` Chrome holds it
// at the content edge, a padding's width below the panel's top, so the
// header drops over the first section and leaves a gap above the title.
const rule = (file, selector) => {
  const css = readFileSync(resolve(file), 'utf-8');
  const escaped = selector.replace(/[.#]/g, '\\$&');
  const match = css.match(new RegExp(`${escaped}\\s*\\{([^}]*)\\}`));
  expect(match).not.toBeNull();
  return match[1];
};

describe('sticky panel headers that bleed into the panel padding', () => {
  it('station header sticks at minus the station padding', () => {
    const body = rule(
      'src/features/station/StationMenu.module.css',
      '.station-header'
    );
    expect(body).toMatch(/margin:\s*-20px/);
    expect(body).toMatch(/top:\s*-20px/);
  });

  it('dev admin header sticks at minus the panel padding', () => {
    const body = rule(
      'src/features/dev-admin/DevAdminPanel.module.css',
      '.dev-admin-header'
    );
    expect(body).toMatch(/margin:\s*calc\(-1 \* var\(--panel-padding\)\)/);
    expect(body).toMatch(/top:\s*calc\(-1 \* var\(--panel-padding\)\)/);
  });
});
