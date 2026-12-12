import { describe, it, expect, vi } from 'vitest';
import { renderHook } from '@testing-library/react';
import { useAnimationLock } from '../../src/hooks/useAnimationLock';
import { createWrapper } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';

function lockedSystem() {
  return {
    isAnimating: true,
    inputLockManager: { isInputLocked: vi.fn(() => true) },
  };
}

describe('animation lock reads', () => {
  it('reports no lock and no animation before the star map attaches', () => {
    const game = createRealGame();

    expect(game.isInputLocked()).toBe(false);
    expect(game.isAnimating()).toBe(false);
  });

  it('reports the attached animation system', () => {
    const game = createRealGame();
    game.setAnimationSystem(lockedSystem());

    expect(game.isInputLocked()).toBe(true);
    expect(game.isAnimating()).toBe(true);
  });

  it('the hook sees a system attached after it rendered', () => {
    const game = createRealGame();
    const { result } = renderHook(() => useAnimationLock(), {
      wrapper: createWrapper(game),
    });

    game.setAnimationSystem(lockedSystem());

    expect(result.current.isLocked()).toBe(true);
    expect(result.current.isAnimating()).toBe(true);
  });
});
