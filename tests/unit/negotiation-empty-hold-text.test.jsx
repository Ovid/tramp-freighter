import { describe, it, expect, vi } from 'vitest';
import { creditText } from '../credit-text.js';
import { render, screen } from '@testing-library/react';
import { NegotiationPanel } from '../../src/features/danger/NegotiationPanel.jsx';
import { PirateEncounterPanel } from '../../src/features/danger/PirateEncounterPanel.jsx';
import { PIRATE_CREDIT_DEMAND_CONFIG } from '../../src/game/constants.js';

// With an empty hold the pirates demand credits, and a won counter-proposal
// costs a flat credit sum. The panel still described a 20% cargo demand cut
// to 10%, contradicting the pirate panel the player had just read.
vi.mock('../../src/hooks/useGameEvent', () => {
  const hooks = {
    useGameEvents: () => {},
    useGameEvent: (eventName) =>
      ({
        cargoChanged: [],
        karmaChanged: 0,
        factionRepChanged: { authorities: 0, outlaws: 0, civilians: 0 },
        intelligenceChanged: {},
        missionsChanged: { active: [] },
        shipConditionChanged: { hull: 100, engine: 100, lifeSupport: 100 },
        fuelChanged: 100,
        upgradesChanged: [],
        quirksChanged: [],
      })[eventName] ?? null,
  };
  return { ...hooks, useInGameEvent: hooks.useGameEvent };
});

vi.mock('../../src/context/GameContext.jsx', async () => {
  const { realOddsGetters } = await import('../mock-odds.js');
  const odds = realOddsGetters();
  return { useGame: () => odds };
});

describe('NegotiationPanel with an empty hold', () => {
  it('describes the credit demand, not a cargo demand', () => {
    const { container } = render(
      <NegotiationPanel
        encounter={{ id: 'p1', type: 'pirate', threatLevel: 'moderate' }}
        onChoice={vi.fn()}
      />
    );
    const { MIN_CREDIT_DEMAND, MAX_CREDIT_DEMAND, COUNTER_PROPOSAL_DISCOUNT } =
      PIRATE_CREDIT_DEMAND_CONFIG;
    const reduced = Math.ceil(MIN_CREDIT_DEMAND * COUNTER_PROPOSAL_DISCOUNT);

    expect(container.textContent).not.toMatch(/% of cargo/);
    expect(
      screen.getByText(
        `${creditText(MIN_CREDIT_DEMAND)}-${creditText(MAX_CREDIT_DEMAND)}`,
        {
          selector: '.demand-value',
        }
      )
    ).toBeTruthy();
    expect(container.textContent).toContain(
      `Reduced credit demand (${creditText(reduced)})`
    );
  });
});

// The pirate panel's opening line said the pirates wanted cargo even with
// an empty hold, while its own options already offered a credit demand.
describe('PirateEncounterPanel with an empty hold', () => {
  it('says the pirates are demanding credits, not cargo', () => {
    const { container } = render(
      <PirateEncounterPanel
        encounter={{ id: 'p1', type: 'pirate', threatLevel: 'moderate' }}
        onChoice={vi.fn()}
      />
    );

    expect(container.textContent).not.toMatch(/of your cargo as tribute/);
    expect(container.textContent).toContain(
      'You have too little trade cargo, so the pirates are demanding credits.'
    );
  });
});
