import { describe, it, expect } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import { useAnimationLock } from '../../src/hooks/useAnimationLock';
import { createWrapper } from '../react-test-utils.jsx';
import { createRealGame, holdJump } from '../test-utils.js';

describe('animation lock reads', () => {
  it('reports no jump before one starts', () => {
    const game = createRealGame();

    expect(game.isJumping()).toBe(false);
  });

  it('the hook reads the lock when called, not when it rendered', async () => {
    const game = createRealGame();
    const { result } = renderHook(() => useAnimationLock(), {
      wrapper: createWrapper(game),
    });

    /** @type {() => Promise<unknown>} */
    let finish = async () => {};
    act(() => {
      finish = holdJump(game);
    });
    expect(result.current.isLocked()).toBe(true);

    await act(finish);
    expect(result.current.isLocked()).toBe(false);
  });
});
