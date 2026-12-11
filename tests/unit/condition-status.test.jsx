// @vitest-environment jsdom
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ConditionStatus } from '@features/danger/ConditionStatus.jsx';

const styles = {
  statusItem: 'item',
  statusLabel: 'label',
  statusValue: 'value',
  poor: 'poor-class',
};

describe('ConditionStatus', () => {
  it('rounds the condition and colours it', () => {
    render(<ConditionStatus styles={styles} label="Hull:" value={30.4} />);
    expect(screen.getByText('30%')).toHaveClass('value', 'poor-class');
  });

  it('shows a missing condition as 100%', () => {
    render(
      <ConditionStatus styles={styles} label="Engine:" value={undefined} />
    );
    expect(screen.getByText('100%')).toBeInTheDocument();
  });
});
