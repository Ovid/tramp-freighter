import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { OutcomePanel } from '../../src/features/danger/OutcomePanel.jsx';
import { GameProvider } from '../../src/context/GameContext.jsx';
import { transformOutcomeForDisplay } from '../../src/hooks/encounter-outcome-display.js';
import { createTestGame } from '../test-utils.js';

// Mock GameCoordinator
const mockGameCoordinator = {
  getState: vi.fn(() => ({
    player: {
      karma: 0,
      factions: { authorities: 0, traders: 0, outlaws: 0, civilians: 0 },
    },
    ship: { hull: 100, engine: 100, fuel: 100, lifeSupport: 100 },
  })),
  on: vi.fn(),
  off: vi.fn(),
  emit: vi.fn(),
};

// Mock useGameEvent hook
vi.mock('../../src/hooks/useGameEvent', () => {
  const hooks = {
    useGameEvent: vi.fn((eventName) => {
      switch (eventName) {
        case 'karmaChanged':
          return 0;
        case 'factionRepChanged':
          return { authorities: 0, traders: 0, outlaws: 0, civilians: 0 };
        default:
          return null;
      }
    }),
  };
  return { ...hooks, useInGameEvent: hooks.useGameEvent };
});

describe('OutcomePanel', () => {
  const defaultOutcome = {
    success: true,
    encounterType: 'pirate',
    choiceMade: 'negotiate',
    explanation:
      'You successfully negotiated with the pirates and avoided combat.',
    consequences: {},
    karmaChanges: [
      {
        amount: 1,
      },
    ],
    reputationChanges: [
      {
        faction: 'outlaws',
        amount: 5,
      },
    ],
    resourceChanges: {
      fuel: -10,
      credits: -100,
    },
  };

  const defaultProps = {
    outcome: defaultOutcome,
    onClose: vi.fn(),
    onContinue: vi.fn(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  const renderWithContext = (props = {}) => {
    return render(
      <GameProvider game={mockGameCoordinator}>
        <OutcomePanel {...defaultProps} {...props} />
      </GameProvider>
    );
  };

  it('should display outcome panel title', () => {
    renderWithContext();
    expect(screen.getByText('Encounter Outcome')).toBeInTheDocument();
  });

  it('shows the pirate the player just faced', () => {
    const { container } = renderWithContext({
      encounter: { type: 'pirate', encounter: { threatLevel: 'weak' } },
    });
    expect(container.querySelector('img.portrait')?.getAttribute('src')).toBe(
      '/portraits/pirate/weak.webp'
    );
  });

  it('shows a tierless pirate with the default face', () => {
    const { container } = renderWithContext({
      encounter: { type: 'pirate', encounter: {} },
    });
    expect(container.querySelector('img.portrait')?.getAttribute('src')).toBe(
      '/portraits/pirate/moderate.webp'
    );
  });

  it('shows the result scene in place of the face when there is one', () => {
    const { container } = renderWithContext({
      outcome: { ...defaultOutcome, outcomeKey: 'pirate_escaped' },
      encounter: { type: 'pirate', encounter: { threatLevel: 'weak' } },
    });
    expect(container.querySelector('img.portrait')?.getAttribute('src')).toBe(
      '/portraits/scene/outcome_pirate_escaped.webp'
    );
  });

  it.each([
    ['inspection', '/portraits/encounter/inspection.webp'],
    ['distress_call', '/portraits/encounter/distress.webp'],
    ['mechanical_failure', undefined],
  ])('shows the right face, if any, after a %s', (type, src) => {
    const { container } = renderWithContext({
      encounter: { type, encounter: {} },
    });
    expect(container.querySelector('img.portrait')?.getAttribute('src')).toBe(
      src
    );
  });

  it('should display encounter result status', () => {
    renderWithContext();
    expect(screen.getByText('Success')).toBeInTheDocument();
    expect(screen.getByText('Pirate Encounter')).toBeInTheDocument();
  });

  it('should display the choice made by player', () => {
    renderWithContext();
    expect(screen.getByText('Your Choice:')).toBeInTheDocument();
    expect(screen.getByText('Negotiate')).toBeInTheDocument();
  });

  // Luck undoing a mechanical failure is not something the player chose
  it('names no choice for a failure luck undid', () => {
    renderWithContext({
      outcome: {
        ...defaultOutcome,
        encounterType: 'mechanical_failure',
        choiceMade: 'lucky',
      },
    });
    expect(screen.queryByText('Your Choice:')).not.toBeInTheDocument();
  });

  it('should display outcome explanation', () => {
    renderWithContext();
    expect(
      screen.getByText(
        'You successfully negotiated with the pirates and avoided combat.'
      )
    ).toBeInTheDocument();
  });

  it('should display karma changes', () => {
    renderWithContext();
    expect(screen.getByText('Moral Standing')).toBeInTheDocument();
    expect(screen.getByText('Karma:')).toBeInTheDocument();
    expect(screen.getByText('+1')).toBeInTheDocument();
  });

  it('should display reputation changes', () => {
    renderWithContext();
    expect(screen.getByText('Faction Standing')).toBeInTheDocument();
    expect(screen.getAllByText('Outlaws:')).toHaveLength(2); // One in changes, one in current standings
    expect(screen.getByText('+5')).toBeInTheDocument();
  });

  it('should display resource changes', () => {
    renderWithContext();
    expect(screen.getByText('Ship & Resources')).toBeInTheDocument();
    expect(screen.getByText('Fuel:')).toBeInTheDocument();
    expect(screen.getByText('-10 fuel')).toBeInTheDocument();
    expect(screen.getByText('Credits:')).toBeInTheDocument();
    expect(screen.getByText('-₡100')).toBeInTheDocument();
  });

  it('should display current karma and faction standings', () => {
    renderWithContext();
    expect(screen.getByText('Current Karma:')).toBeInTheDocument();
    expect(screen.getByText('Current Standing:')).toBeInTheDocument();
    expect(screen.getByText('Authorities:')).toBeInTheDocument();
    expect(screen.getByText('Traders:')).toBeInTheDocument();
    expect(screen.getByText('Civilians:')).toBeInTheDocument();
  });

  it('should handle failure outcomes', () => {
    const failureOutcome = {
      ...defaultOutcome,
      success: false,
      explanation: 'The negotiation failed and combat ensued.',
    };

    renderWithContext({ outcome: failureOutcome });
    expect(screen.getByText('Failure')).toBeInTheDocument();
    expect(
      screen.getByText('The negotiation failed and combat ensued.')
    ).toBeInTheDocument();
  });

  it('should call onContinue when continue button is clicked', () => {
    const onContinue = vi.fn();
    renderWithContext({ onContinue });

    const continueButton = screen.getByText('Continue');
    fireEvent.click(continueButton);

    expect(onContinue).toHaveBeenCalledTimes(1);
  });

  it('should call onClose when close button is clicked', () => {
    const onClose = vi.fn();
    renderWithContext({ onClose });

    const closeButton = screen.getByText('×');
    fireEvent.click(closeButton);

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('should handle empty outcome gracefully', () => {
    renderWithContext({ outcome: null });
    // Component should not render anything when outcome is null
    expect(screen.queryByText('Encounter Outcome')).not.toBeInTheDocument();
  });

  it('should display additional effects when present', () => {
    const outcomeWithEffects = {
      ...defaultOutcome,
      consequences: {
        additionalEffects: [
          "Your ship's reputation precedes you in this sector.",
          'Pirates in this area will be more cautious around you.',
        ],
      },
    };

    renderWithContext({ outcome: outcomeWithEffects });
    expect(screen.getByText('Additional Effects')).toBeInTheDocument();
    expect(
      screen.getByText("Your ship's reputation precedes you in this sector.")
    ).toBeInTheDocument();
    expect(
      screen.getByText('Pirates in this area will be more cautious around you.')
    ).toBeInTheDocument();
  });

  it('should hide Consequences section when no resource, karma, reputation, or additional effects', () => {
    const emptyConsequencesOutcome = {
      ...defaultOutcome,
      consequences: {},
      karmaChanges: [],
      reputationChanges: [],
      resourceChanges: {},
    };

    renderWithContext({ outcome: emptyConsequencesOutcome });
    expect(screen.queryByText('Consequences')).not.toBeInTheDocument();
  });

  it('should format different resource types correctly', () => {
    const outcomeWithVariousResources = {
      ...defaultOutcome,
      resourceChanges: {
        hull: -20,
        engine: -5,
        fuel: -15,
        lifeSupport: -10,
        credits: 500,
        cargo: -2,
        days: 3,
      },
    };

    renderWithContext({ outcome: outcomeWithVariousResources });
    expect(screen.getByText('Hull Integrity:')).toBeInTheDocument();
    expect(screen.getByText('Engine Condition:')).toBeInTheDocument();
    expect(screen.getByText('Life Support:')).toBeInTheDocument();
    expect(screen.getByText('+₡500')).toBeInTheDocument();
    expect(screen.getByText('-15 fuel')).toBeInTheDocument();
    expect(screen.getByText('-2% cargo')).toBeInTheDocument();
    expect(screen.getByText('+3 days')).toBeInTheDocument();
  });

  // A hull breach or failed Return Fire empties only the hold; hidden
  // compartment cargo survives
  it('says the hold was lost, not all cargo', () => {
    renderWithContext({
      outcome: { ...defaultOutcome, resourceChanges: { cargo: -100 } },
    });
    expect(screen.getByText("The hold's cargo lost")).toBeInTheDocument();
  });

  it('shows a fuel gain in units', () => {
    renderWithContext({
      outcome: { ...defaultOutcome, resourceChanges: { fuel: 10 } },
    });
    expect(screen.getByText('+10 fuel')).toBeInTheDocument();
  });

  it('shows the part of a fine that went onto the debt as credits', () => {
    renderWithContext({
      outcome: {
        ...defaultOutcome,
        resourceChanges: { credits: -355, debt: 645 },
      },
    });
    expect(screen.getByText('Added to Debt:')).toBeInTheDocument();
    expect(screen.getByText('+₡645')).toHaveClass('negative');
  });

  it('names no internal encounter id beside a karma or reputation change', () => {
    const outcome = transformOutcomeForDisplay(
      {
        success: true,
        description: 'You helped.',
        costs: {},
        rewards: { karma: -1, factionRep: { authorities: 5 } },
      },
      'distress_call',
      'ignore'
    );
    const { container } = renderWithContext({ outcome });
    expect(container.textContent).not.toContain('(distress_call)');
  });

  it('shows ignoring a distress call as neither a success nor a failure', () => {
    const raw = createTestGame().distressManager.resolveDistressCallEncounter(
      { id: 'd', type: 'civilian_distress', description: '' },
      'ignore'
    );
    renderWithContext({
      outcome: transformOutcomeForDisplay(raw, 'distress_call', 'ignore'),
    });
    expect(screen.queryByText('Failure')).toBeNull();
    expect(screen.queryByText('Success')).toBeNull();
    expect(screen.getByText('Pragmatic')).toBeInTheDocument();
  });
});
