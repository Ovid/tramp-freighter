import { act, fireEvent, render, screen } from '@testing-library/react';
import { useLayoutEffect } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { NotificationList } from '@components/NotificationList.jsx';
import { NOTIFICATION_CONFIG } from '@components/ui-config.js';
import { useNotification } from '@hooks/useNotification.js';

const DURATION = 3000;
const { FADE_DURATION } = NOTIFICATION_CONFIG;

let queue;

function Toasts() {
  const notices = useNotification();
  useLayoutEffect(() => {
    queue = notices;
  });
  return <NotificationList {...notices} />;
}

const show = (...messages) =>
  act(() => messages.forEach((m) => queue.showInfo(m, DURATION)));
const wait = (ms) => act(() => vi.advanceTimersByTime(ms));
const toast = (message) => screen.queryByText(new RegExp(message));
const dismiss = () =>
  fireEvent.click(screen.getByRole('button', { name: /dismiss/i }));

beforeEach(() => {
  vi.useFakeTimers();
  render(<Toasts />);
});
afterEach(() => vi.useRealTimers());

describe('a notice the player is reading', () => {
  it.each([
    ['the pointer', fireEvent.mouseEnter, fireEvent.mouseLeave],
    ['the keyboard focus', fireEvent.focus, fireEvent.blur],
  ])(
    'stays while %s is on it, then for the time it had left',
    (_how, enter, leave) => {
      show('Cargo sold');
      wait(DURATION - 1000);
      enter(toast('Cargo sold'));
      wait(DURATION * 10);
      expect(toast('Cargo sold')).toBeInTheDocument();

      leave(toast('Cargo sold'));
      wait(999 + FADE_DURATION);
      expect(toast('Cargo sold')).toBeInTheDocument();
      wait(1 + FADE_DURATION);
      expect(toast('Cargo sold')).toBeNull();
    }
  );

  it('lets the next one show once it is left', () => {
    show('First', 'Second');
    fireEvent.mouseEnter(toast('First'));
    wait(DURATION * 10);
    expect(toast('Second')).toBeNull();

    fireEvent.mouseLeave(toast('First'));
    wait(DURATION + FADE_DURATION);
    expect(toast('First')).toBeNull();
    expect(toast('Second')).toBeInTheDocument();
  });
});

describe('a dismissed notice', () => {
  it('fades out at once, and the next one shows', () => {
    show('First', 'Second');
    dismiss();
    wait(FADE_DURATION);
    expect(toast('First')).toBeNull();
    expect(toast('Second')).toBeInTheDocument();
  });

  it('goes at once if it was already fading, and the next one shows', () => {
    show('First', 'Second');
    wait(DURATION);
    dismiss();
    expect(toast('First')).toBeNull();
    expect(toast('Second')).toBeInTheDocument();
  });

  it('can be dismissed while the pointer holds it', () => {
    show('First', 'Second');
    fireEvent.mouseEnter(toast('First'));
    dismiss();
    fireEvent.mouseLeave(toast('First'));
    wait(FADE_DURATION);
    expect(toast('Second')).toBeInTheDocument();
    wait(DURATION - 1);
    expect(toast('Second')).toBeInTheDocument();
  });
});
