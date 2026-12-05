import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import styles from '../fixtures/css-modules/sample.module.css';

// Tests query the DOM by kebab-case class, so Vitest must keep module class
// names unhashed; production hashes them.
describe('CSS Modules under Vitest', () => {
  it('renders a kebab-case class, plus the class it composes, unhashed', () => {
    const { container } = render(<div className={styles.statusItem} />);
    expect(container.firstElementChild?.className).toBe(
      'status-item shared-thing'
    );
  });

  // Helpers build kebab-case names (`tier-${x}`), so styles[name] must work
  it('exposes kebab-case keys alongside camelCase', () => {
    expect(styles['status-item']).toBe(styles.statusItem);
  });
});
