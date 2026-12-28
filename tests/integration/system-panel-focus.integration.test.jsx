import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render as rtlRender, screen, fireEvent } from '@testing-library/react';
import App from '../../src/App.jsx';
import { createWrapper } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';

describe('Integration: focus and scroll in the system panel', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.spyOn(console, 'log').mockImplementation(() => {});
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    // jsdom has no WebGL, so the map crashes, and Find Star picks the systems
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  async function orbitWithSettingsOpen() {
    rtlRender(<App />, { wrapper: createWrapper(createRealGame()) });
    fireEvent.click(screen.getByText('New Game'));
    fireEvent.click(await screen.findByText('Confirm'));
    fireEvent.click(await screen.findByText('Skip tutorial'));
    fireEvent.click(screen.getByLabelText('Toggle settings'));
  }

  function findStar(name) {
    fireEvent.click(
      screen.getByLabelText('Find star system', {
        selector: '[role="combobox"]',
      })
    );
    fireEvent.click(screen.getByText(name, { selector: '[role="option"]' }));
  }

  it('focuses the heading, though the button that picked the system is gone', async () => {
    await orbitWithSettingsOpen();
    const routes = screen.getByText('Routes', { selector: 'button' });
    routes.focus();
    fireEvent.click(routes);
    const connection = screen.getByLabelText('Alpha Centauri', {
      selector: 'button',
    });
    connection.focus();
    fireEvent.click(connection);

    expect(document.activeElement).toBe(
      screen.getByText('Alpha Centauri', { selector: 'h2' })
    );
  });

  it('shows the next system from the top, though the panel was scrolled down', async () => {
    await orbitWithSettingsOpen();
    findStar(/Alpha Centauri/);
    document.querySelector('.system-panel').scrollTop = 200;

    findStar(/Barnard's Star/);
    expect(document.querySelector('.system-panel').scrollTop).toBe(0);
  });

  it('hands focus back to what opened the panel once it is closed', async () => {
    await orbitWithSettingsOpen();
    const findStarBox = screen.getByLabelText('Find star system', {
      selector: '[role="combobox"]',
    });
    findStarBox.focus();
    findStar(/Alpha Centauri/);

    fireEvent.click(screen.getByLabelText(/^Close Alpha Centauri/));
    expect(document.activeElement).toBe(findStarBox);
  });
});
