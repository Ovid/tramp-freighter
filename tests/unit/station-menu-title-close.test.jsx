import { describe, it, expect, afterEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import { StationMenu } from '@features/station/StationMenu.jsx';
import { createWrapper } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';

// The shared `.close-btn + h2` rule keeps a title clear of the pinned ×.
// The station put its × after the title, so the rule never matched and
// "DENIS 1048-39 Station" ran under the ×.
describe('Station menu title and close button', () => {
  afterEach(() => {
    cleanup();
  });

  it('puts the × just before the title like every other panel', () => {
    render(<StationMenu onOpenPanel={() => {}} onUndock={() => {}} />, {
      wrapper: createWrapper(createRealGame()),
    });

    const close = screen.getByRole('button', { name: 'Close station menu' });
    expect(close.nextElementSibling?.tagName).toBe('H2');
  });
});
