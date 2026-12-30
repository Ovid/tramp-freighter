import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render as rtlRender, screen, fireEvent } from '@testing-library/react';
import { MechanicalFailurePanel } from '../../src/features/danger/MechanicalFailurePanel.jsx';
import { FAILURE_CONFIG } from '../../src/game/constants/danger.js';
import { CONDITION_DISPLAY_THRESHOLDS } from '../../src/components/ui-config.js';
import { creditText } from '../credit-text.js';
import { createWrapper } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';

let consoleSpy;
beforeEach(() => {
  consoleSpy = {
    warn: vi.spyOn(console, 'warn').mockImplementation(() => {}),
    error: vi.spyOn(console, 'error').mockImplementation(() => {}),
    log: vi.spyOn(console, 'log').mockImplementation(() => {}),
  };
});

afterEach(() => {
  consoleSpy.warn.mockRestore();
  consoleSpy.error.mockRestore();
  consoleSpy.log.mockRestore();
});

let game;
const render = (ui) => rtlRender(ui, { wrapper: createWrapper(game) });

const makeFailure = (type, severity) => ({ type, severity });

describe('MechanicalFailurePanel', () => {
  let onChoice;

  beforeEach(() => {
    game = createRealGame();
    Object.assign(game.state.ship, {
      hull: 80,
      engine: 60,
      lifeSupport: 90,
      cargo: [],
    });
    game.state.player.credits = 5000;
    onChoice = vi.fn();
  });

  it('shows a scene of the failure', () => {
    const { container } = render(
      <MechanicalFailurePanel
        failure={makeFailure('engine_failure')}
        onChoice={onChoice}
      />
    );

    expect(container.querySelector('img.portrait')?.getAttribute('src')).toBe(
      '/portraits/scene/failure_engine_failure.webp'
    );
  });

  it('renders engine failure with correct type and severity', () => {
    render(
      <MechanicalFailurePanel
        failure={makeFailure('engine_failure', undefined)}
        onChoice={onChoice}
      />
    );

    expect(screen.getByText('Engine Failure')).toBeTruthy();
    expect(screen.getByText('Critical')).toBeTruthy();
  });

  it('engine failure shows three repair options', () => {
    render(
      <MechanicalFailurePanel
        failure={makeFailure('engine_failure')}
        onChoice={onChoice}
      />
    );

    expect(screen.getByText('Emergency Restart')).toBeTruthy();
    expect(screen.getByText('Call for Help')).toBeTruthy();
    expect(screen.getByText('Jury-Rig Repair')).toBeTruthy();
  });

  it('clicking an option calls onChoice with it', () => {
    render(
      <MechanicalFailurePanel
        failure={makeFailure('engine_failure')}
        onChoice={onChoice}
      />
    );

    fireEvent.click(screen.getByText('Emergency Restart'));

    expect(onChoice).toHaveBeenCalledWith('emergency_restart');
  });

  it('Call for Help is disabled, with the reason, when the game refuses it', () => {
    vi.spyOn(game, 'validateMechanicalFailureChoice').mockImplementation(
      (_type, choice) =>
        choice === 'call_for_help'
          ? { valid: false, reason: 'Not enough credits to call for help' }
          : { valid: true, reason: null }
    );

    render(
      <MechanicalFailurePanel
        failure={makeFailure('engine_failure')}
        onChoice={onChoice}
      />
    );

    expect(
      screen.getByText('Not enough credits to call for help')
    ).toBeTruthy();

    fireEvent.click(screen.getByText('Call for Help'));
    expect(onChoice).not.toHaveBeenCalled();
  });

  it('hull breach renders info panel with Acknowledge button', () => {
    render(
      <MechanicalFailurePanel
        failure={makeFailure('hull_breach')}
        onChoice={onChoice}
      />
    );

    expect(screen.getByText('Hull Breach Damage')).toBeTruthy();
    expect(screen.getByText('Acknowledge')).toBeTruthy();
    expect(screen.getByText(/hull integrity/, { exact: false })).toBeTruthy();

    expect(screen.queryByText('Emergency Restart')).toBeNull();
  });

  // The breach empties the hold, so every job with cargo there fails
  it('hull breach names the jobs it fails', () => {
    game.state.ship.cargo = [
      { good: 'unmarked_crates', qty: 1, buyPrice: 0, missionId: 'job_1' },
    ];
    game.state.missions.active = [
      {
        id: 'job_1',
        type: 'delivery',
        missionCargo: { good: 'unmarked_crates', quantity: 1 },
        requirements: { destination: 0 },
        penalties: { failure: { faction: { traders: -2 } } },
      },
    ];
    game.state.player.factions.traders = 10;
    render(
      <MechanicalFailurePanel
        failure={makeFailure('hull_breach')}
        onChoice={onChoice}
      />
    );

    expect(screen.getByText('Jobs failed:').nextSibling.textContent).toBe(
      'Cargo Run: Unmarked Crates to Sol (-2 Traders reputation)'
    );
  });

  // The breach empties the main hold but not hidden stacks, so the preview names the hold
  it('hull breach says the main hold is lost', () => {
    render(
      <MechanicalFailurePanel
        failure={makeFailure('hull_breach')}
        onChoice={onChoice}
      />
    );

    const effects = screen.getByText('Immediate Effects:').nextSibling;
    expect(effects.textContent).toMatch(/the hold's cargo lost to space/);
  });

  it('hull breach Acknowledge calls onChoice with acknowledge', () => {
    render(
      <MechanicalFailurePanel
        failure={makeFailure('hull_breach')}
        onChoice={onChoice}
      />
    );

    fireEvent.click(screen.getByText('Acknowledge'));
    expect(onChoice).toHaveBeenCalledWith('acknowledge');
  });

  it('life support renders info panel with Acknowledge button', () => {
    render(
      <MechanicalFailurePanel
        failure={makeFailure('life_support')}
        onChoice={onChoice}
      />
    );

    // It appears twice, as the type's value and as the option's name
    const matches = screen.getAllByText('Life Support Emergency');
    expect(matches.length).toBe(2);
    expect(screen.getByText('Acknowledge')).toBeTruthy();
    expect(screen.queryByText('Emergency Restart')).toBeNull();
  });

  it('has no close button: a failure is dealt with, not dismissed', () => {
    render(
      <MechanicalFailurePanel
        failure={makeFailure('engine_failure')}
        onChoice={onChoice}
      />
    );

    expect(screen.queryByLabelText(/^Close/)).not.toBeInTheDocument();
  });

  it('ship status displays hull/engine/lifeSupport/credits correctly', () => {
    render(
      <MechanicalFailurePanel
        failure={makeFailure('engine_failure')}
        onChoice={onChoice}
      />
    );

    expect(screen.getByText('80%')).toBeTruthy();
    expect(screen.getByText('60%')).toBeTruthy();
    expect(screen.getByText('90%')).toBeTruthy();
    expect(screen.getByText(creditText(5000), { exact: false })).toBeTruthy();

    expect(screen.getByText('Hull stable')).toBeTruthy();
    expect(screen.getByText('Engine operational')).toBeTruthy();
    expect(screen.getByText('Environment stable')).toBeTruthy();
  });

  it.each([
    [90, FAILURE_CONFIG.LIFE_SUPPORT.EMERGENCY_COST],
    // Survivable damage leaves 1%
    [3, 2],
  ])(
    'names what a life support failure takes from a ship at %i%%',
    (lifeSupport, taken) => {
      game.state.ship.lifeSupport = lifeSupport;
      render(
        <MechanicalFailurePanel
          failure={makeFailure('life_support')}
          onChoice={onChoice}
        />
      );
      expect(screen.getByText(`-${taken}% life support`)).toBeInTheDocument();
    }
  );

  it('severity color mapping works for each failure type', () => {
    const { unmount: u1 } = render(
      <MechanicalFailurePanel
        failure={makeFailure('engine_failure')}
        onChoice={onChoice}
      />
    );
    const engineSeverity = screen.getByText('Critical');
    expect(engineSeverity.style.color).toBe('var(--color-critical)');
    u1();

    const { unmount: u2 } = render(
      <MechanicalFailurePanel
        failure={makeFailure('hull_breach')}
        onChoice={onChoice}
      />
    );
    const hullSeverity = screen.getByText('Serious');
    expect(hullSeverity.style.color).toBe('var(--color-serious)');
    u2();

    render(
      <MechanicalFailurePanel
        failure={makeFailure('life_support')}
        onChoice={onChoice}
      />
    );
    const lifeSeverity = screen.getByText('Emergency');
    expect(lifeSeverity.style.color).toBe('var(--color-critical)');
  });

  it('engine failure options display correct cost and chance values from constants', () => {
    render(
      <MechanicalFailurePanel
        failure={makeFailure('engine_failure')}
        onChoice={onChoice}
      />
    );

    const emergencyChance = Math.round(
      FAILURE_CONFIG.ENGINE_FAILURE.EMERGENCY_RESTART.CHANCE * 100
    );
    const emergencyCost =
      FAILURE_CONFIG.ENGINE_FAILURE.EMERGENCY_RESTART.ENGINE_COST;
    const juryRigChance = Math.round(
      FAILURE_CONFIG.ENGINE_FAILURE.JURY_RIG.CHANCE * 100
    );
    const juryRigCost = FAILURE_CONFIG.ENGINE_FAILURE.JURY_RIG.ENGINE_COST;
    const helpCost = FAILURE_CONFIG.ENGINE_FAILURE.CALL_FOR_HELP.CREDITS_COST;
    const helpDelay = FAILURE_CONFIG.ENGINE_FAILURE.CALL_FOR_HELP.DAYS_DELAY;

    expect(
      screen.getAllByText(new RegExp(`${emergencyChance}\\s*%`)).length
    ).toBeGreaterThan(0);
    expect(
      screen.getAllByText(new RegExp(`${emergencyCost}%`)).length
    ).toBeGreaterThan(0);

    expect(
      screen.getAllByText(new RegExp(`${juryRigChance}\\s*%`)).length
    ).toBeGreaterThan(0);
    expect(
      screen.getAllByText(new RegExp(`${juryRigCost}%`)).length
    ).toBeGreaterThan(0);

    // The option gives the cost in its cost row and in its outcome
    expect(
      screen.getAllByText(creditText(helpCost), { exact: false }).length
    ).toBeGreaterThan(0);
    expect(
      screen.getAllByText(new RegExp(`${helpDelay}\\s*days`)).length
    ).toBeGreaterThan(0);
  });

  it.each([
    [false, ''],
    [true, ', lower fare'],
  ])(
    'the repair cards name the days each result takes (passengers: %s)',
    (passengers, fare) => {
      if (passengers) {
        game.state.missions.active = [{ id: 'p-1', type: 'passenger' }];
      }
      render(
        <MechanicalFailurePanel
          failure={makeFailure('engine_failure')}
          onChoice={onChoice}
        />
      );

      for (const line of [
        'Engine restarted, -10% engine condition',
        `Adrift before the engine runs, +2 days delay${fare}, -10% engine condition`,
        `Engine operational, +1 day delay${fare}, -5% engine condition`,
        `Adrift before the engine runs, +3 days delay${fare}, -5% engine condition`,
      ]) {
        expect(screen.getByText(line)).toBeInTheDocument();
      }
    }
  );

  it('clicking Jury-Rig Repair calls onChoice with jury_rig', () => {
    render(
      <MechanicalFailurePanel
        failure={makeFailure('engine_failure')}
        onChoice={onChoice}
      />
    );

    fireEvent.click(screen.getByText('Jury-Rig Repair'));

    expect(onChoice).toHaveBeenCalledWith('jury_rig');
  });

  it('ship status uses condition display thresholds for CSS classes', () => {
    Object.assign(game.state.ship, {
      hull: CONDITION_DISPLAY_THRESHOLDS.EXCELLENT,
      engine: CONDITION_DISPLAY_THRESHOLDS.FAIR,
      lifeSupport: CONDITION_DISPLAY_THRESHOLDS.POOR - 1,
    });

    const { container } = render(
      <MechanicalFailurePanel
        failure={makeFailure('engine_failure')}
        onChoice={onChoice}
      />
    );

    const statusValues = container.querySelectorAll('.status-value');
    expect(statusValues[0].classList.contains('good')).toBe(true);
    expect(statusValues[1].classList.contains('fair')).toBe(true);
    expect(statusValues[2].classList.contains('critical')).toBe(true);
  });

  it('shows a lucky failure with a single Continue that sends lucky', () => {
    render(
      <MechanicalFailurePanel
        failure={{ ...makeFailure('engine_failure', 20), luckyNegated: true }}
        onChoice={onChoice}
      />
    );
    expect(screen.queryByText(/Repair Options/)).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Continue' }));
    expect(onChoice).toHaveBeenCalledWith('lucky');
  });

  // A near miss names the failure but never claims the damage happened
  it('a lucky failure replaces the damage report with the lucky outcome', () => {
    const { container } = render(
      <MechanicalFailurePanel
        failure={{ ...makeFailure('engine_failure', 20), luckyNegated: true }}
        onChoice={onChoice}
      />
    );
    expect(screen.getByText('Engine Failure')).toBeInTheDocument();
    expect(screen.queryByText(/stranded/)).not.toBeInTheDocument();
    expect(screen.queryByText(/ALERT/)).not.toBeInTheDocument();
    expect(container.querySelector('.failure-status')).toHaveTextContent(
      'Lucky ship. The fault clears itself before it does any damage.'
    );
  });
});
