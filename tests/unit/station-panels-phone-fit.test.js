import { describe, it, expect } from 'vitest';
import { readFileSync } from 'fs';

const rule = (file, selector) =>
  readFileSync(file, 'utf-8').match(
    new RegExp(`\\.${selector}\\s*\\{[^}]*\\}`, 's')
  )?.[0];

// At 375px each panel's content box is about 314px wide. French labels are
// longer than English ones, and several rows could not shrink below their
// text, so they ran off the right edge.
describe('station panels fit a 375px phone', () => {
  it('Info Broker: tabs, rows and the rumour button give way', () => {
    const css = 'src/features/info-broker/InfoBrokerPanel.module.css';
    expect(rule(css, 'info-broker-tab')).toMatch(/min-width:\s*0/);
    expect(rule(css, 'info-broker-tab')).toMatch(/hyphens:\s*auto/);
    expect(rule(css, 'info-broker-btn')).not.toMatch(/white-space:\s*nowrap/);
    expect(rule(css, 'intelligence-item')).toMatch(/flex-wrap:\s*wrap/);
  });

  it('Finance: a value moves under its label when both do not fit', () => {
    const css = 'src/features/finance/FinancePanel.module.css';
    expect(rule(css, 'info-row')).toMatch(/flex-wrap:\s*wrap/);
    // A wrapped value stays right-aligned with the values above it
    expect(rule(css, 'value')).toMatch(/margin-left:\s*auto/);
  });

  it('Trade: the cargo capacity line wraps', () => {
    const css = 'src/features/trade/TradePanel.module.css';
    expect(rule(css, 'cargo-capacity-display')).toMatch(/flex-wrap:\s*wrap/);
  });

  it('Refuel: the amount moves under the slider rather than squeezing the label', () => {
    const css = readFileSync(
      'src/features/refuel/RefuelPanel.module.css',
      'utf-8'
    );
    expect(
      rule('src/features/refuel/RefuelPanel.module.css', 'refuel-input-group')
    ).toMatch(/flex-wrap:\s*wrap/);
    expect(css).toMatch(/\.refuel-input-group label\s*\{[^}]*flex-shrink:\s*0/);
    expect(css).toMatch(
      /\.refuel-input-group input\s*\{[^}]*flex:\s*1 1 120px/
    );
  });

  it('Repairs: an NPC status line wraps', () => {
    const css = 'src/features/repair/RepairPanel.module.css';
    expect(rule(css, 'npc-status-item')).toMatch(/flex-wrap:\s*wrap/);
  });
});
