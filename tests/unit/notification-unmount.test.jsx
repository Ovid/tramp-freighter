import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useNotification } from '../../src/hooks/useNotification';

// React 18 ignores setState after unmount, so "nothing throws" can't fail;
// the pending timer count is what shows the cleanup ran
describe('useNotification unmount', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('leaves no timer pending', () => {
    const { result, unmount } = renderHook(() => useNotification());
    act(() => result.current.showError('Save failed'));

    unmount();

    expect(vi.getTimerCount()).toBe(0);
  });
});
