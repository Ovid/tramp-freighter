import { describe, it, expect } from 'vitest';
import { readFileSync } from 'fs';
import { resolve } from 'path';

const css = readFileSync(
  resolve('src/features/navigation/SystemPanel.module.css'),
  'utf-8'
);

function rule(selector) {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const match = css.match(new RegExp(`(^|\\n)${escaped}\\s*\\{([^}]*)\\}`));
  return match ? match[2] : '';
}

describe('System panel CSS accessibility', () => {
  it('close button is a 44px target on every screen size', () => {
    const close = rule('.close-btn');
    expect(close).toMatch(/min-width:\s*44px/);
    expect(close).toMatch(/min-height:\s*44px/);
  });

  it('connection button border is at least 3:1 against the panel at rest', () => {
    // The chrome colour over --bg-panel reaches 3:1 at about a = 0.38
    const alpha = Number(
      rule('.connection-item').match(
        /border:\s*1px solid rgba\(var\(--chrome-rgb\), ([\d.]+)\)/
      )?.[1]
    );
    expect(alpha).toBeGreaterThanOrEqual(0.6);
  });

  it('focus scrolling clears the sticky header', () => {
    expect(rule('.system-panel')).toMatch(/scroll-padding-top:/);
  });

  // Chinese breaks between any two characters, so a long value beside it
  // squeezed a label to one character a line
  it('keeps a label in one piece', () => {
    expect(rule('.system-property .label')).toMatch(/word-break:\s*keep-all/);
  });

  // "Spektralklasse: G2 (Hauptreihenstern)" is wider than the panel, and
  // ran past its edge
  it('moves a value under its label when both do not fit', () => {
    expect(rule('.system-property')).toMatch(/flex-wrap:\s*wrap/);
    // A wrapped value stays right-aligned with the values above it
    expect(rule('.system-property .value')).toMatch(/margin-left:\s*auto/);
  });
});
