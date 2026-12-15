import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render as rtlRender, screen, fireEvent } from '@testing-library/react';
import { SystemPanel } from '../../src/features/navigation/SystemPanel.jsx';
import { StarmapProvider } from '../../src/context/StarmapContext.jsx';
import { createWrapper, noopStarmap } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';

let game;
const GameWrapper = (props) => createWrapper(game)(props);
const Wrapper = ({ children }) => (
  <GameWrapper>
    <StarmapProvider value={noopStarmap}>{children}</StarmapProvider>
  </GameWrapper>
);
const render = (ui) => rtlRender(ui, { wrapper: Wrapper });

// Hull at 5% is below the critical threshold, so every jump is refused
const damageHull = () => {
  game.state.ship.hull = 5;
};

describe('Integration: Critical Damage Jump Feedback', () => {
  beforeEach(() => {
    game = createRealGame({ navigation: true });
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
    // The inline error should still show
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

    // Modal shows
    expect(screen.getByText('Ship Damaged')).toBeTruthy();

    // Inline validation message also shows (in the panel behind the modal)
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
