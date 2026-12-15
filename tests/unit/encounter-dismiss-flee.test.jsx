import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, fireEvent } from '@testing-library/react';
import { PirateEncounterPanel } from '../../src/features/danger/PirateEncounterPanel.jsx';
import { InspectionPanel } from '../../src/features/danger/InspectionPanel.jsx';
import { DistressCallPanel } from '../../src/features/danger/DistressCallPanel.jsx';
import { CombatPanel } from '../../src/features/danger/CombatPanel.jsx';
import { NegotiationPanel } from '../../src/features/danger/NegotiationPanel.jsx';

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

describe('Encounter Panel Dismiss Triggers Flee', () => {
  let onChoice;

  beforeEach(() => {
    onChoice = vi.fn();
    vi.clearAllMocks();
  });

  it('PirateEncounterPanel close button triggers flee', () => {
    const { container } = render(
      <PirateEncounterPanel
        encounter={{ threatLevel: 'moderate', pirateType: 'raider' }}
        onChoice={onChoice}
      />
    );
    const closeBtn = container.querySelector('.close-btn');
    fireEvent.click(closeBtn);
    expect(onChoice).toHaveBeenCalledWith('flee');
  });

  it('InspectionPanel close button triggers flee', () => {
    const { container } = render(
      <InspectionPanel
        inspection={{ securityLevel: 'standard' }}
        onChoice={onChoice}
      />
    );
    const closeBtn = container.querySelector('.close-btn');
    fireEvent.click(closeBtn);
    expect(onChoice).toHaveBeenCalledWith('flee');
  });

  it('DistressCallPanel close button triggers ignore', () => {
    const { container } = render(
      <DistressCallPanel
        distressCall={{ description: 'Help!', type: 'stranded' }}
        onChoice={onChoice}
      />
    );
    const closeBtn = container.querySelector('.close-btn');
    fireEvent.click(closeBtn);
    expect(onChoice).toHaveBeenCalledWith('ignore');
  });

  it('CombatPanel close button triggers flee', () => {
    const { container } = render(
      <CombatPanel
        combat={{ threatLevel: 'moderate', pirateType: 'raider' }}
        onChoice={onChoice}
      />
    );
    const closeBtn = container.querySelector('.close-btn');
    fireEvent.click(closeBtn);
    expect(onChoice).toHaveBeenCalledWith('flee');
  });

  it('NegotiationPanel close button triggers flee', () => {
    const { container } = render(
      <NegotiationPanel
        encounter={{ threatLevel: 'moderate', pirateType: 'raider' }}
        onChoice={onChoice}
      />
    );
    const closeBtn = container.querySelector('.close-btn');
    fireEvent.click(closeBtn);
    expect(onChoice).toHaveBeenCalledWith('flee');
  });
});
