import { describe, it, expect, vi } from 'vitest';
import { act, render, screen } from '@testing-library/react';
import { QuickAccessButtons } from '../../src/features/hud/QuickAccessButtons';
import { createWrapper } from '../react-test-utils.jsx';
import { createRealGame, holdJump } from '../test-utils.js';

// The game announces when a jump starts and ends, so the HUD follows it
// without polling
describe('QuickAccessButtons during a jump', () => {
  it('re-enables Dock as soon as the jump ends', async () => {
    const game = createRealGame();
    render(<QuickAccessButtons onDock={vi.fn()} />, {
      wrapper: createWrapper(game),
    });
    const dockBtn = screen.getByText('Dock');

    /** @type {() => Promise<unknown>} */
    let finish = async () => {};
    act(() => {
      finish = holdJump(game);
    });
    expect(dockBtn).toBeDisabled();

    await act(finish);
    expect(dockBtn).not.toBeDisabled();
  });
});
