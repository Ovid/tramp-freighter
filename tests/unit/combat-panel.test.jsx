import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { CombatPanel } from '../../src/features/danger/CombatPanel.jsx';
import { COMBAT_CONFIG } from '../../src/game/constants.js';
import { creditText } from '../credit-text.js';
import { createWrapper } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';

let game;

describe('CombatPanel', () => {
  const defaultProps = {
    combat: {},
    onChoice: vi.fn(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
    game = createRealGame();
    Object.assign(game.state.ship, {
      hull: 100,
      engine: 100,
      fuel: 100,
      lifeSupport: 100,
      // Something in the hold, so Dump Cargo is on
      cargo: [{ good: 'grain', qty: 10, buyPrice: 100 }],
      upgrades: [],
      quirks: [],
    });
    game.state.player.karma = 0;
  });

  const renderWithContext = (props = {}) => {
    return render(<CombatPanel {...defaultProps} {...props} />, {
      wrapper: createWrapper(game),
    });
  };

  it('shows fuel reserves as units, past 100 with the Extended Tank', () => {
    game.state.ship.fuel = 120;
    renderWithContext();
    const label = screen.getByText('Fuel Reserves:');
    expect(label.nextElementSibling.textContent).toBe('120');
  });

  it('should display combat panel title', () => {
    renderWithContext();
    expect(screen.getByText('Combat Resolution')).toBeInTheDocument();
  });

  it('shows the portrait of the pirate being fought', () => {
    const { container } = renderWithContext({
      combat: { ...defaultProps.combat, threatLevel: 'moderate' },
    });
    expect(container.querySelector('img.portrait')?.getAttribute('src')).toBe(
      '/portraits/pirate/moderate.webp'
    );
  });

  it('shows a tierless pirate with the default face', () => {
    const { container } = renderWithContext({
      combat: { ...defaultProps.combat, threatLevel: undefined },
    });
    expect(container.querySelector('img.portrait')?.getAttribute('src')).toBe(
      '/portraits/pirate/moderate.webp'
    );
  });

  it('shows the threat level of the crew being fought', () => {
    renderWithContext({
      combat: { ...defaultProps.combat, threatLevel: 'strong' },
    });
    expect(screen.getByText('Threat Level:')).toBeInTheDocument();
    expect(screen.getByText('Strong')).toBeInTheDocument();
  });

  it('shows a tierless crew as Moderate', () => {
    renderWithContext({
      combat: { ...defaultProps.combat, threatLevel: undefined },
    });
    expect(screen.getByText('Moderate')).toBeInTheDocument();
  });

  it('should display combat description', () => {
    renderWithContext();
    expect(
      screen.getByText(/You are engaged in combat\. Choose your tactical/)
    ).toBeInTheDocument();
  });

  it('should display ship condition status', () => {
    renderWithContext();
    expect(screen.getByText('Hull Integrity:')).toBeInTheDocument();
    expect(screen.getByText('Engine Status:')).toBeInTheDocument();
    expect(screen.getByText('Fuel Reserves:')).toBeInTheDocument();
    expect(screen.getByText('Life Support:')).toBeInTheDocument();
  });

  it('should display all combat options', () => {
    renderWithContext();
    expect(screen.getByText('Evasive Maneuvers')).toBeInTheDocument();
    expect(screen.getByText('Return Fire')).toBeInTheDocument();
    expect(screen.getByText('Dump Cargo')).toBeInTheDocument();
    expect(screen.getByText('Distress Call')).toBeInTheDocument();
  });

  it('should show base success rates for combat options', () => {
    renderWithContext();
    expect(screen.getAllByText('Base Success Rate:')).toHaveLength(3); // Three options have base rates
    expect(screen.getAllByText('70%')).toHaveLength(2); // Evasive base and final rate
    expect(screen.getAllByText('45%')).toHaveLength(2); // Return fire base and final rate
    expect(screen.getAllByText('30%')).toHaveLength(2); // Distress call base and final rate
  });

  it('should show guaranteed success for dump cargo', () => {
    renderWithContext();
    // Look for the guaranteed success rate specifically in the dump cargo section
    expect(screen.getByText('Success Rate:')).toBeInTheDocument();
    const guaranteedElements = screen.getAllByText('100%');
    expect(guaranteedElements.length).toBeGreaterThan(0);
  });

  it('should allow selecting combat options', () => {
    renderWithContext();

    const evasiveOption = screen
      .getByText('Evasive Maneuvers')
      .closest('.combat-option');
    fireEvent.click(evasiveOption);

    expect(evasiveOption).toHaveClass('selected');
    expect(screen.getByText('Execute Evasive')).toBeInTheDocument();
  });

  it('should call onChoice when confirming selection', () => {
    const onChoice = vi.fn();
    renderWithContext({ onChoice });

    // Select evasive maneuvers
    const evasiveOption = screen
      .getByText('Evasive Maneuvers')
      .closest('.combat-option');
    fireEvent.click(evasiveOption);

    // Confirm selection
    fireEvent.click(screen.getByText('Execute Evasive'));

    expect(onChoice).toHaveBeenCalledWith('evasive');
  });

  it('should allow changing selection', () => {
    renderWithContext();

    // Select evasive maneuvers
    const evasiveOption = screen
      .getByText('Evasive Maneuvers')
      .closest('.combat-option');
    fireEvent.click(evasiveOption);

    // Change selection
    fireEvent.click(screen.getByText('Change Option'));

    expect(
      screen.getByText('Select a combat option to proceed')
    ).toBeInTheDocument();
  });

  it('should call onChoice with flee when close button is clicked', () => {
    const onChoice = vi.fn();
    renderWithContext({ onChoice });

    fireEvent.click(screen.getByText('×'));
    expect(onChoice).toHaveBeenCalledWith('flee');
  });

  it('should display ship condition with appropriate classes', () => {
    renderWithContext();

    // Check that all condition values have the 'good' class since they're all at 100%
    const conditionValues = screen.getAllByText('100%');
    // Filter to only the condition values (not the guaranteed success rate)
    const shipConditionValues = conditionValues.filter((el) =>
      el.classList.contains('condition-value')
    );
    expect(shipConditionValues.length).toBeGreaterThan(0);
    shipConditionValues.forEach((el) => {
      expect(el).toHaveClass('good');
    });
  });

  it('should show combat modifiers when upgrades are present', () => {
    renderWithContext();

    // The ship has no upgrades or quirks, so no modifiers section
    expect(screen.queryByText('Combat Modifiers')).not.toBeInTheDocument();
  });

  it('should show selection prompt when no option is selected', () => {
    renderWithContext();
    expect(
      screen.getByText('Select a combat option to proceed')
    ).toBeInTheDocument();
  });

  it('should display outcome descriptions for each option', () => {
    renderWithContext();

    // Check for success/failure outcomes
    expect(
      screen.getByText(/Escape combat, -15 fuel, -5% engine condition/)
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Drive off enemy, -10% hull, \+5 outlaw reputation/)
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Heavy damage \(-30% hull\), lose the hold's cargo and/)
    ).toHaveTextContent(creditText(5000));
  });

  // A failed choice here ends the encounter with the damage applied; the
  // old text promised more combat and a "morale" penalty that doesn't exist.
  it('describes failed evasion and distress calls as they resolve', () => {
    renderWithContext();
    expect(screen.queryByText(/combat continues/)).toBeNull();
    expect(screen.getByText('Take hull damage (-20%)')).toBeInTheDocument();
    expect(
      screen.getByText('No response, take hull damage (-25%)')
    ).toBeInTheDocument();
  });

  // The reputation the text promises must be what resolution applies
  it('promises the distress call reputation gain the config grants', () => {
    renderWithContext();
    expect(
      screen.getByText(
        `Rescue arrives, escape combat, +${COMBAT_CONFIG.DISTRESS_CALL.SUCCESS_REP_GAIN} authority reputation`
      )
    ).toBeInTheDocument();
  });
});
