import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render as rtlRender, screen, fireEvent } from '@testing-library/react';
import App from '../../src/App.jsx';
import { SystemPanel } from '../../src/features/navigation/SystemPanel.jsx';
import { createWrapper, noopStarmap } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';

let game;
const Wrapper = (props) => createWrapper(game, { starmap: noopStarmap })(props);
const render = (ui) => rtlRender(ui, { wrapper: Wrapper });

// Below the critical threshold, so every jump is refused
const damageHull = () => {
  game.state.ship.hull = 5;
};

describe('Integration: Critical Damage Jump Feedback', () => {
  beforeEach(() => {
    game = createRealGame();
    game.state.player.currentSystem = 0;
  });

  it('shows critical damage modal when viewing a target system with critical damage', () => {
    damageHull();

    render(
      <SystemPanel
        viewingSystemId={1}
        onClose={vi.fn()}
        onJumpStart={vi.fn()}
        onJumpComplete={vi.fn()}
      />
    );

    expect(screen.getByText('Ship Damaged')).toBeTruthy();
    expect(
      screen.getAllByText(/critically damaged/).length
    ).toBeGreaterThanOrEqual(1);
    expect(
      screen.getByText(
        'Dock at a station for repairs before attempting a jump.'
      )
    ).toBeTruthy();
    expect(screen.getByText('Understood')).toBeTruthy();
  });

  it('disables jump button when validation fails due to critical damage', () => {
    damageHull();

    render(
      <SystemPanel
        viewingSystemId={1}
        onClose={vi.fn()}
        onJumpStart={vi.fn()}
        onJumpComplete={vi.fn()}
      />
    );

    const jumpBtn = screen.getByText('Jump to System');
    expect(jumpBtn.disabled).toBe(true);
  });

  it('dismisses critical damage modal when Understood is clicked', () => {
    damageHull();

    render(
      <SystemPanel
        viewingSystemId={1}
        onClose={vi.fn()}
        onJumpStart={vi.fn()}
        onJumpComplete={vi.fn()}
      />
    );

    expect(screen.getByText('Ship Damaged')).toBeTruthy();

    fireEvent.click(screen.getByText('Understood'));

    expect(screen.queryByText('Ship Damaged')).toBeNull();
  });

  it('does not show critical damage modal when viewing current system', () => {
    // A real Sol-to-Sol preview fails on no_connection before it checks the
    // hull, so force critical_damage to reach the panel's current-system guard
    vi.spyOn(game, 'previewJump').mockReturnValue({
      valid: false,
      code: 'critical_damage',
      reason: 'Ship is critically damaged',
      distance: 0,
      fuelCost: 0,
      jumpTime: 0,
    });
    expect(game.previewJump(0).code).toBe('critical_damage');

    render(
      <SystemPanel
        viewingSystemId={0}
        onClose={vi.fn()}
        onJumpStart={vi.fn()}
        onJumpComplete={vi.fn()}
      />
    );

    expect(screen.queryByText('Ship Damaged')).toBeNull();
  });

  it('does not show critical damage modal when validation passes', () => {
    render(
      <SystemPanel
        viewingSystemId={1}
        onClose={vi.fn()}
        onJumpStart={vi.fn()}
        onJumpComplete={vi.fn()}
      />
    );

    expect(screen.queryByText('Ship Damaged')).toBeNull();
  });

  it('does not show critical damage modal for non-critical validation errors', () => {
    game.state.ship.fuel = 0;

    render(
      <SystemPanel
        viewingSystemId={1}
        onClose={vi.fn()}
        onJumpStart={vi.fn()}
        onJumpComplete={vi.fn()}
      />
    );

    expect(screen.queryByText('Ship Damaged')).toBeNull();
    expect(
      screen.getByText('Insufficient fuel for this jump. Refuel at a station.')
    ).toBeTruthy();
  });

  it('shows inline validation error alongside the modal for critical damage', () => {
    damageHull();

    render(
      <SystemPanel
        viewingSystemId={1}
        onClose={vi.fn()}
        onJumpStart={vi.fn()}
        onJumpComplete={vi.fn()}
      />
    );

    expect(screen.getByText('Ship Damaged')).toBeTruthy();

    const errorMessages = screen.getAllByText(/critically damaged/);
    expect(errorMessages.length).toBeGreaterThanOrEqual(2); // modal + inline
  });

  it('opens the modal for the first damaged target only', () => {
    damageHull();
    const panel = (id) => (
      <SystemPanel
        viewingSystemId={id}
        onClose={vi.fn()}
        onJumpStart={vi.fn()}
        onJumpComplete={vi.fn()}
      />
    );

    const { rerender } = render(panel(1));
    expect(screen.getByText('Ship Damaged')).toBeTruthy();

    rerender(panel(4));
    expect(screen.queryByText('Ship Damaged')).toBeNull();
    // The second target is refused for the same damage, not some other reason
    expect(screen.getByRole('alert')).toHaveTextContent(/critically damaged/);
  });
});

// SystemPanel remembers that it has warned only while App keeps it mounted
describe('Integration: the critical damage warning in the app', () => {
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

  async function orbitWithDamagedShip() {
    game = createRealGame();
    rtlRender(<App />, { wrapper: createWrapper(game) });
    fireEvent.click(screen.getByText('New Game'));
    fireEvent.click(await screen.findByText('Serendipity'));
    fireEvent.click(await screen.findByText('Confirm'));
    fireEvent.click(await screen.findByText('Skip tutorial'));
    damageHull();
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

  it('opens for the first system picked, and not for the next', async () => {
    await orbitWithDamagedShip();
    findStar(/Alpha Centauri/);
    expect(screen.getByText('Ship Damaged')).toBeTruthy();
    fireEvent.click(screen.getByText('Understood'));

    findStar(/Barnard's Star/);
    const heading = screen.getByText("Barnard's Star", { selector: 'h2' });
    expect(screen.queryByText('Ship Damaged')).toBeNull();
    expect(document.activeElement).toBe(heading);
  });

  it('hands focus to the panel when closed, though the button that picked the system is gone', async () => {
    await orbitWithDamagedShip();
    const routes = screen.getByText('Routes', { selector: 'button' });
    routes.focus();
    fireEvent.click(routes);
    const connection = screen.getByLabelText('Alpha Centauri', {
      selector: 'button',
    });
    connection.focus();
    fireEvent.click(connection);
    const understood = screen.getByText('Understood');
    expect(document.activeElement).toBe(understood);

    fireEvent.click(understood);
    expect(document.activeElement).toBe(
      screen.getByText('Alpha Centauri', { selector: 'h2' })
    );
  });

  it('shows the next system from the top, though the panel was scrolled down', async () => {
    await orbitWithDamagedShip();
    findStar(/Alpha Centauri/);
    document.querySelector('.system-panel').scrollTop = 200;

    findStar(/Barnard's Star/);
    expect(document.querySelector('.system-panel').scrollTop).toBe(0);
  });

  it('hands focus back to what opened the panel once both are closed', async () => {
    await orbitWithDamagedShip();
    const findStarBox = screen.getByLabelText('Find star system', {
      selector: '[role="combobox"]',
    });
    findStarBox.focus();
    findStar(/Alpha Centauri/);
    fireEvent.click(screen.getByText('Understood'));

    fireEvent.click(screen.getByLabelText(/^Close Alpha Centauri/));
    expect(document.activeElement).toBe(findStarBox);
  });
});
