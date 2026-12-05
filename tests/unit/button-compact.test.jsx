import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Button } from '../../src/components/Button.jsx';

// Pavonis Run's YES / NOT YET sit side by side, so they size to their label
// instead of filling the row
describe('Button compact variant', () => {
  it('adds the compact class only when asked', () => {
    render(
      <>
        <Button compact>A</Button>
        <Button>B</Button>
      </>
    );
    const a = screen.getByText('A');
    expect(a.classList.contains('compact')).toBe(true);
    expect(a.hasAttribute('compact')).toBe(false);
    expect(screen.getByText('B').classList.contains('compact')).toBe(false);
  });
});
