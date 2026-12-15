import { describe, it, expect, beforeEach } from 'vitest';
import { render as rtlRender } from '@testing-library/react';
import { PirateEncounterPanel } from '../../src/features/danger/PirateEncounterPanel.jsx';
import { NegotiationPanel } from '../../src/features/danger/NegotiationPanel.jsx';
import { InspectionPanel } from '../../src/features/danger/InspectionPanel.jsx';
import { DistressCallPanel } from '../../src/features/danger/DistressCallPanel.jsx';
import { createWrapper } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';

let game;
const render = (ui) => rtlRender(ui, { wrapper: createWrapper(game) });

const noop = () => {};
const portraitSrc = (container) =>
  container.querySelector('img.portrait')?.getAttribute('src');

describe('encounter panel portraits', () => {
  beforeEach(() => {
    game = createRealGame();
  });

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
