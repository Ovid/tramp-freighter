// @vitest-environment jsdom
import { describe, it, expect, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useOptionChoice } from '@features/danger/useOptionChoice.js';

describe('useOptionChoice', () => {
  it('confirms only a selected option, and cancel clears it', () => {
    const onChoice = vi.fn();
    const { result } = renderHook(() => useOptionChoice(onChoice));

    act(() => result.current.confirm());
    expect(onChoice).not.toHaveBeenCalled();

    act(() => result.current.select('flee'));
    expect(result.current.selected).toBe('flee');
    act(() => result.current.confirm());
    expect(onChoice).toHaveBeenCalledWith('flee');

    act(() => result.current.cancel());
    expect(result.current.selected).toBeNull();
  });
});
