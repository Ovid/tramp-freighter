import { describe, it, expect } from 'vitest';
import { readFileSync } from 'fs';
import { render, screen } from '@testing-library/react';
import { NotificationContainer } from '../../src/components/NotificationContainer.jsx';
import { NotificationList } from '../../src/components/NotificationList.jsx';

describe('NotificationContainer', () => {
  it('returns null when context is null', () => {
    const { container } = render(<NotificationContainer />);
    expect(container.innerHTML).toBe('');
  });

  it('returns null when notifications array is empty', () => {
    const notifications = [];
    const { container } = render(
      <NotificationList notifications={notifications} />
    );
    expect(container.innerHTML).toBe('');
  });

  it('renders notifications with correct messages', () => {
    const notifications = [
      { id: '1', type: 'info', message: 'Fuel purchased', fadeOut: false },
      { id: '2', type: 'info', message: 'Cargo sold', fadeOut: false },
    ];
    render(<NotificationList notifications={notifications} />);

    expect(screen.getByText(/Fuel purchased/)).toBeDefined();
    expect(screen.getByText(/Cargo sold/)).toBeDefined();
  });

  it('applies correct type class for each notification type', () => {
    const notifications = [
      { id: '1', type: 'info', message: 'Info msg', fadeOut: false },
      { id: '2', type: 'error', message: 'Error msg', fadeOut: false },
      { id: '3', type: 'success', message: 'Success msg', fadeOut: false },
    ];
    const { container } = render(
      <NotificationList notifications={notifications} />
    );

    const items = container.querySelectorAll('.notification');
    expect(items[0].className).toContain('notification-info');
    expect(items[1].className).toContain('notification-error');
    expect(items[2].className).toContain('notification-success');
  });

  it('applies fade-out class when notification.fadeOut is true', () => {
    const notifications = [
      { id: '1', type: 'info', message: 'Fading', fadeOut: true },
      { id: '2', type: 'info', message: 'Staying', fadeOut: false },
    ];
    const { container } = render(
      <NotificationList notifications={notifications} />
    );

    const items = container.querySelectorAll('.notification');
    expect(items[0].className).toContain('fade-out');
    expect(items[1].className).not.toContain('fade-out');
  });

  it('has aria-live="polite" for accessibility', () => {
    const notifications = [
      { id: '1', type: 'info', message: 'Test', fadeOut: false },
    ];
    const { container } = render(
      <NotificationList notifications={notifications} />
    );

    const wrapper = container.querySelector('.notification-container');
    expect(wrapper.getAttribute('aria-live')).toBe('polite');
  });
});

// left: 50% leaves half the screen to shrink into, which on a phone stood a
// long notice in a tall column over the title screen's buttons
describe('notification toast width', () => {
  it('takes the width of its text, up to the screen', () => {
    const css = readFileSync(
      'src/components/NotificationContainer.module.css',
      'utf-8'
    );
    const container = css.match(
      /\n\.notification-container\s*\{([^}]*)\}/
    )?.[1];
    expect(container).toMatch(/\n\s*width:\s*max-content;/);
    expect(container).toMatch(/max-width:\s*90%;/);
  });
});
