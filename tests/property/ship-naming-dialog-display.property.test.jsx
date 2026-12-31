import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ShipNamingDialog } from '../../src/features/title-screen/ShipNamingDialog';
import { createWrapper } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';

/**
 * Feature: react-migration, Property 56: Ship naming dialog displays
 * Validates: Requirements 48.1
 */
describe('Property: Ship naming dialog displays', () => {
  it('should display ship naming dialog with all required elements', () => {
    render(<ShipNamingDialog onSubmit={() => {}} />, {
      wrapper: createWrapper(createRealGame()),
    });

    const dialog = screen.getByRole('dialog', { name: 'New Game' });
    const input = screen.getByLabelText("Your ship's name");
    const confirm = screen.getByText('Confirm');
    expect(dialog).toContainElement(input);
    expect(dialog).toContainElement(confirm);
    expect(input.type).toBe('text');
    expect(input.placeholder).toBe('Rocinante');
    expect(confirm).toHaveClass('modal-confirm');
  });
});
