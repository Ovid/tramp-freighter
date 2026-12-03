import { describe, it, expect, afterEach, vi } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import { CombatPanel } from '@features/danger/CombatPanel.jsx';
import { DistressCallPanel } from '@features/danger/DistressCallPanel.jsx';
import { InspectionPanel } from '@features/danger/InspectionPanel.jsx';
import { MechanicalFailurePanel } from '@features/danger/MechanicalFailurePanel.jsx';
import { createWrapper } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';

// The encounter panels hold no cost rule of their own, so a choice's button
// follows whatever the game's check answers, even an answer the panel could
// not predict
const refusal = { valid: false, reason: 'Refused by the game' };
const allowed = { valid: true, reason: null };

const buttonNamed = (name) => screen.getByText(name).closest('button');

describe('encounter panels follow the game checks', () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('InspectionPanel turns the bribe off, with the reason', () => {
    const game = createRealGame({ navigation: true });
    game.state.player.credits = 100000;
    vi.spyOn(game, 'validateInspectionChoice').mockImplementation((choice) =>
      choice === 'bribe' ? refusal : allowed
    );

    render(
      <InspectionPanel
        inspection={{ securityLevel: 'standard' }}
        onChoice={() => {}}
        onClose={() => {}}
      />,
      { wrapper: createWrapper(game) }
    );

    expect(buttonNamed('Attempt Bribery')).toBeDisabled();
    expect(screen.getByText('Refused by the game')).toBeInTheDocument();
  });

  it('MechanicalFailurePanel turns call for help off, with the reason', () => {
    const game = createRealGame({ navigation: true });
    game.state.player.credits = 100000;
    vi.spyOn(game, 'validateMechanicalFailureChoice').mockImplementation(
      (_type, choice) => (choice === 'call_for_help' ? refusal : allowed)
    );

    render(
      <MechanicalFailurePanel
        failure={{ type: 'engine_failure', severity: 30 }}
        onChoice={() => {}}
        onClose={() => {}}
      />,
      { wrapper: createWrapper(game) }
    );

    expect(buttonNamed('Call for Help')).toBeDisabled();
    expect(screen.getByText('Refused by the game')).toBeInTheDocument();
  });

  it('DistressCallPanel turns respond off, with the reason', () => {
    const game = createRealGame({ navigation: true });
    vi.spyOn(game, 'validateDistressChoice').mockImplementation((choice) =>
      choice === 'respond' ? refusal : allowed
    );

    render(
      <DistressCallPanel
        distressCall={{ description: 'Help!', type: 'stranded' }}
        onChoice={() => {}}
        onClose={() => {}}
      />,
      { wrapper: createWrapper(game) }
    );

    expect(buttonNamed('Respond to Distress Call')).toBeDisabled();
    expect(screen.getByText('Refused by the game')).toBeInTheDocument();
  });

  it('CombatPanel turns dump cargo off, with the reason', () => {
    const game = createRealGame({ navigation: true });
    vi.spyOn(game, 'validateCombatChoice').mockImplementation((choice) =>
      choice === 'dump_cargo' ? refusal : allowed
    );

    render(
      <CombatPanel
        combat={{ threatLevel: 'moderate', strengthModifier: 0 }}
        onChoice={() => {}}
        onClose={() => {}}
      />,
      { wrapper: createWrapper(game) }
    );

    expect(buttonNamed('Dump Cargo')).toBeDisabled();
    expect(screen.getByText('Refused by the game')).toBeInTheDocument();
  });
});
