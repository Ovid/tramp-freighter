import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { DOUBLE_CLICK_MS } from '@components/ui-config.js';
import { DoubleClickGuard } from '@features/danger/DoubleClickGuard.jsx';

// jsdom takes timeStamp from Date.now(), far past the guard's start, so a
// click that doesn't set its own always gets through
function clickAt(element, timeStamp, { detail = 1 } = {}) {
  const event = new MouseEvent('click', { bubbles: true, detail });
  Object.defineProperty(event, 'timeStamp', { value: timeStamp });
  fireEvent(element, event);
}

describe('DoubleClickGuard', () => {
  let onFight, onEvasive, fight, evasive, plainText;

  beforeEach(() => {
    vi.spyOn(performance, 'now').mockReturnValue(0);
    onFight = vi.fn();
    onEvasive = vi.fn();
    render(
      <DoubleClickGuard>
        <p>Pirates</p>
        <button onClick={onFight}>
          <span>Fight</span>
        </button>
        <button onClick={onEvasive}>Evasive</button>
      </DoubleClickGuard>
    );
    // The card's text, not the button, is what a pointer lands on
    fight = screen.getByText('Fight');
    evasive = screen.getByText('Evasive');
    plainText = screen.getByText('Pirates');
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('drops a pointer click that lands as the encounter opens', () => {
    clickAt(fight, DOUBLE_CLICK_MS - 1);
    expect(onFight).not.toHaveBeenCalled();
    clickAt(fight, DOUBLE_CLICK_MS);
    expect(onFight).toHaveBeenCalledTimes(1);
  });

  it('drops a second pointer click that lands within a double-click', () => {
    // Two buttons, because combat can put a different choice where the first was
    clickAt(fight, 1000);
    clickAt(evasive, 1000 + DOUBLE_CLICK_MS - 1);
    expect(onFight).toHaveBeenCalledTimes(1);
    expect(onEvasive).not.toHaveBeenCalled();
  });

  it('lets the next deliberate click through', () => {
    clickAt(fight, 1000);
    clickAt(evasive, 1000 + DOUBLE_CLICK_MS);
    expect(onEvasive).toHaveBeenCalledTimes(1);
  });

  it('never holds back the keyboard, whose clicks have detail 0', () => {
    clickAt(fight, 1, { detail: 0 });
    clickAt(evasive, 2, { detail: 0 });
    expect(onEvasive).toHaveBeenCalledTimes(1);
  });

  it('starts no wait on a click that hits no button', () => {
    clickAt(plainText, 1000);
    clickAt(fight, 1001);
    expect(onFight).toHaveBeenCalledTimes(1);
  });
});
