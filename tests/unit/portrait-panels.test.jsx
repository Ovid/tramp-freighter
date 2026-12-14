import { describe, it, expect, vi } from 'vitest';
import { render } from '@testing-library/react';
import { PirateEncounterPanel } from '../../src/features/danger/PirateEncounterPanel.jsx';
import { NegotiationPanel } from '../../src/features/danger/NegotiationPanel.jsx';
import { InspectionPanel } from '../../src/features/danger/InspectionPanel.jsx';
import { DistressCallPanel } from '../../src/features/danger/DistressCallPanel.jsx';

vi.mock('../../src/hooks/useGameEvent', () => {
  const hooks = {
    useGameEvents: () => {},
    useGameEvent: (eventName) => {
      const defaults = {
        shipConditionChanged: { hull: 100, engine: 100, lifeSupport: 100 },
        fuelChanged: 100,
        cargoChanged: [],
        hiddenCargoChanged: [],
        creditsChanged: 1000,
        upgradesChanged: [],
        quirksChanged: [],
        karmaChanged: 0,
        factionRepChanged: {
          authorities: 0,
          outlaws: 0,
          civilians: 0,
          traders: 0,
        },
        locationChanged: 0,
        intelligenceChanged: {},
        missionsChanged: { active: [] },
      };
      return defaults[eventName] ?? null;
    },
  };
  return { ...hooks, useInGameEvent: hooks.useGameEvent };
});

vi.mock('../../src/hooks/useGameAction', () => ({
  useGameAction: () => ({}),
}));

vi.mock('../../src/context/GameContext.jsx', async () => {
  const { realOddsGetters } = await import('../mock-odds.js');
  const odds = realOddsGetters();
  return {
    useGame: () => ({
      getDangerZone: () => 'safe',
      validateInspectionChoice: () => ({ valid: true, reason: null }),
      validateMechanicalFailureChoice: () => ({ valid: true, reason: null }),
      validateDistressChoice: () => ({ valid: true, reason: null }),
      ...odds,
    }),
  };
});

const noop = () => {};
const portraitSrc = (container) =>
  container.querySelector('img.portrait')?.getAttribute('src');

describe('encounter panel portraits', () => {
  it('PirateEncounterPanel shows the portrait for its threat level', () => {
    const { container } = render(
      <PirateEncounterPanel
        encounter={{ threatLevel: 'strong' }}
        onChoice={noop}
      />
    );
    expect(portraitSrc(container)).toBe('/portraits/pirate/strong.webp');
  });

  it('NegotiationPanel shows the portrait for its threat level', () => {
    const { container } = render(
      <NegotiationPanel
        encounter={{ threatLevel: 'dangerous' }}
        onChoice={noop}
      />
    );
    expect(portraitSrc(container)).toBe('/portraits/pirate/dangerous.webp');
  });

  it('InspectionPanel shows the customs inspector', () => {
    const { container } = render(
      <InspectionPanel
        inspection={{ securityLevel: 'standard' }}
        onChoice={noop}
      />
    );
    expect(portraitSrc(container)).toBe('/portraits/encounter/inspection.webp');
  });

  it('DistressCallPanel shows the mayday pilot', () => {
    const { container } = render(
      <DistressCallPanel
        distressCall={{ description: 'Help!', type: 'stranded' }}
        onChoice={noop}
      />
    );
    expect(portraitSrc(container)).toBe('/portraits/encounter/distress.webp');
  });
});
