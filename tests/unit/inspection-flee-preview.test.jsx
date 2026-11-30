import { describe, it, expect, afterEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import { InspectionPanel } from '@features/danger/InspectionPanel.jsx';
import { createWrapper } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';

// Fleeing customs became an emergency burn (fuel and hull) with no patrol
// fight, but the option still promised one.
describe('InspectionPanel flee option', () => {
  afterEach(() => {
    cleanup();
  });

  it('shows the emergency burn costs and no patrol combat', () => {
    render(
      <InspectionPanel
        inspection={{ securityLevel: 'standard' }}
        onChoice={() => {}}
        onClose={() => {}}
      />,
      { wrapper: createWrapper(createRealGame({ navigation: true })) }
    );

    expect(screen.queryByText(/patrol/i)).toBeNull();
    expect(screen.getByText('-5% fuel, -5% hull')).toBeInTheDocument();
  });
});
