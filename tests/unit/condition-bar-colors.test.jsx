import { describe, it, expect, afterEach } from 'vitest';
import { readFileSync } from 'fs';
import { resolve } from 'path';
import { act, cleanup, render } from '@testing-library/react';
import { RepairPanel } from '@features/repair/RepairPanel.jsx';
import { ShipStatusPanel } from '@features/ship-status/ShipStatusPanel.jsx';
import { createWrapper } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';

// A gauge's colour says how worn the system is, on every screen: the text
// colour while healthy, then amber, then red. Each system used to have a
// colour of its own (blue hull, amber engine, pink life support), so a
// healthy engine looked like a warning.
describe('condition bars are coloured by condition, not by system', () => {
  afterEach(() => {
    cleanup();
  });

  it.each([
    ['Ship Status', ShipStatusPanel],
    ['Repair', RepairPanel],
  ])('%s panel', (_, Panel) => {
    const game = createRealGame();
    act(() => {
      game.updateShipCondition(100, 60, 10);
    });
    const { container } = render(<Panel onClose={() => {}} />, {
      wrapper: createWrapper(game),
    });

    const level = (bar) =>
      ['good', 'fair', 'poor', 'critical'].filter((l) =>
        container.querySelector(`.${bar}`).classList.contains(l)
      );
    expect(level('hull-bar')).toEqual(['good']);
    expect(level('engine-bar')).toEqual(['fair']);
    expect(level('life-support-bar')).toEqual(['critical']);
  });

  it('no system has a colour of its own', () => {
    const css = (path) => readFileSync(resolve(path), 'utf-8');
    expect(css('src/components/styles/condition-bar.module.css')).not.toMatch(
      /#4a9eff|#ff4a9e|--color-secondary/
    );
    expect(css('src/features/repair/RepairPanel.module.css')).not.toMatch(
      /\.(hull|engine|life-support)-bar\s*\{[^}]*(gradient|background)/
    );
    expect(css('src/features/hud/ShipStatus.module.css')).not.toMatch(
      /#4a9eff|#ff4a9e/
    );
  });
});
