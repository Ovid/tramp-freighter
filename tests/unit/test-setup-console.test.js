import { describe, it, expect, vi } from 'vitest';

// Tests run in order within a file, so the second sees what the first left.
describe('console safety net in tests/setup.js', () => {
  it('lets a test silence console.error', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    console.error('expected');
  });
  it('restores the safety net for the next test', () => {
    expect(vi.isMockFunction(console.error)).toBe(false);
  });
});
