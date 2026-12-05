import { describe, it, expect, afterEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import { NegotiationPanel } from '@features/danger/NegotiationPanel.jsx';
import { PirateEncounterPanel } from '@features/danger/PirateEncounterPanel.jsx';
import { createWrapper } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';

// A Dangerous crew can't escalate, so a failed counter-proposal costs no odds
const encounter = {
  id: 'p',
  type: 'pirate',
  systemId: 0,
  threatLevel: 'dangerous',
};

describe('counter-proposal failure line', () => {
  afterEach(cleanup);

  it('PirateEncounterPanel says a Dangerous crew costs no odds', () => {
    render(
      <PirateEncounterPanel
        encounter={encounter}
        onChoice={() => {}}
        onClose={() => {}}
      />,
      { wrapper: createWrapper(createRealGame({ navigation: true })) }
    );
    expect(
      screen.getByText('Failure: combat, no change in odds')
    ).toBeInTheDocument();
  });

  it('NegotiationPanel says a Dangerous crew costs no odds', () => {
    render(
      <NegotiationPanel
        encounter={encounter}
        onChoice={() => {}}
        onClose={() => {}}
      />,
      { wrapper: createWrapper(createRealGame({ navigation: true })) }
    );
    expect(screen.getByText('combat, no change in odds')).toBeInTheDocument();
  });
});
