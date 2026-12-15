import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render as rtlRender, fireEvent } from '@testing-library/react';
import { PirateEncounterPanel } from '../../src/features/danger/PirateEncounterPanel.jsx';
import { InspectionPanel } from '../../src/features/danger/InspectionPanel.jsx';
import { DistressCallPanel } from '../../src/features/danger/DistressCallPanel.jsx';
import { CombatPanel } from '../../src/features/danger/CombatPanel.jsx';
import { NegotiationPanel } from '../../src/features/danger/NegotiationPanel.jsx';
import { createWrapper } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';

let game;
const render = (ui) => rtlRender(ui, { wrapper: createWrapper(game) });

describe('Encounter Panel Dismiss Triggers Flee', () => {
  let onChoice;

  beforeEach(() => {
    onChoice = vi.fn();
    vi.clearAllMocks();
    game = createRealGame({ navigation: true });
    Object.assign(game.state.ship, {
      hull: 100,
      engine: 100,
      fuel: 100,
      lifeSupport: 100,
      cargo: [],
      hiddenCargo: [],
      upgrades: [],
      quirks: [],
    });
    game.state.player.credits = 1000;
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
