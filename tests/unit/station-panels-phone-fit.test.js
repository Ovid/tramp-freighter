import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync } from 'fs';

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

  it('Finance: a payment label keeps clear of the button border', () => {
    const css = 'src/features/finance/FinancePanel.module.css';
    expect(rule(css, 'finance-btn')).toMatch(/padding:\s*\d+px [1-9]\d*px/);
  });

  // Beside the Buy buttons the note ran a word or two per line on a desktop too
  it('Trade: the restriction note gets its own row at every width', () => {
    const css = readFileSync(
      'src/features/trade/TradePanel.module.css',
      'utf-8'
    ).split('@media')[0];
    expect(css).toMatch(
      /\.good-info:has\(\.restricted-hint\) \{\s*flex-basis: 100%;/
    );
  });

  // Spanish Buy buttons are wide enough to push "Electrónica" under its icon;
  // the buttons should wrap instead
  it('Trade: a good keeps its icon and name on one line', () => {
    const css = 'src/features/trade/TradePanel.module.css';
    expect(rule(css, 'good-name')).toMatch(/white-space:\s*nowrap/);
    expect(rule(css, 'good-item')).toMatch(/flex-wrap:\s*wrap/);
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

  // On one line, a donor's name and slider or the free-repair button made the
  // whole panel scroll sideways, in every language
  it('Repairs: donor rows, repair buttons and free repairs wrap', () => {
    const css = 'src/features/repair/RepairPanel.module.css';
    expect(rule(css, 'donor-row')).toMatch(/flex-wrap:\s*wrap/);
    expect(rule(css, 'donor-row label')).not.toMatch(/nowrap/);
    expect(rule(css, 'repair-btn')).not.toMatch(/nowrap/);
    expect(rule(css, 'free-repair-option')).toMatch(/flex-wrap:\s*wrap/);
    expect(rule(css, 'free-repair-btn')).not.toMatch(/nowrap/);
  });

  // Four across was wider than the panel even on a desktop, in every language
  it('Repairs: the four repair buttons sit two by two at every width', () => {
    const css = readFileSync(
      'src/features/repair/RepairPanel.module.css',
      'utf-8'
    );
    const grids = [...css.matchAll(/\.repair-buttons\s*\{([^}]*)\}/g)];
    expect(grids).toHaveLength(1);
    expect(grids[0]?.[1]).toMatch(/repeat\(2, 1fr\)/);
  });

  // Encounter panels lay out "label … value" rows with space-between; on a
  // phone a French label and its value did not fit side by side
  it('encounter panels: every label-and-value row wraps', () => {
    const dir = 'src/features/danger';
    const stuck = readdirSync(dir)
      .filter((name) => name.endsWith('.css'))
      .flatMap((name) =>
        [
          ...readFileSync(`${dir}/${name}`, 'utf-8').matchAll(
            /([^{}]+)\{([^{}]*)\}/g
          ),
        ]
          .filter(
            ([, , body]) =>
              /display:\s*flex/.test(body) &&
              /justify-content:\s*space-between/.test(body) &&
              !/flex-direction:\s*column/.test(body) &&
              !/flex-wrap:\s*wrap/.test(body)
          )
          .map(([, selector]) => `${name} ${selector.trim()}`)
      );
    expect(stuck).toEqual([]);
  });

  // "Cargaison : -20 % de cargaison" could not shrink, and the phone layout's
  // single 1fr column grew to fit it
  it('Outcome: a consequence line wraps', () => {
    const css = 'src/features/danger/OutcomePanel.module.css';
    expect(rule(css, 'change-item')).toMatch(/flex-wrap:\s*wrap/);
  });

  it('Ship naming: the suggestions scroll, so Confirm stays on screen', () => {
    const css = 'src/features/title-screen/ShipNamingDialog.module.css';
    expect(rule(css, 'ship-name-suggestions')).toMatch(/overflow-y:\s*auto/);
  });

  // On a phone held sideways the list alone shrank to nothing
  it('Ship naming: on a short screen the whole dialog scrolls instead', () => {
    const css = readFileSync(
      'src/features/title-screen/ShipNamingDialog.module.css',
      'utf-8'
    ).split('@media (max-height: 500px)')[1];
    expect(css).toMatch(/\.ship-naming-content \{\s*overflow-y: auto;/);
    expect(css).toMatch(/\.ship-name-suggestions \{\s*overflow-y: visible;/);
    expect(
      readFileSync('src/features/title-screen/ShipNamingDialog.jsx', 'utf-8')
    ).toContain('styles.shipNamingContent');
  });

  it('Encounters: a value moves under its label when both do not fit', () => {
    const inspection = 'src/features/danger/InspectionPanel.module.css';
    expect(rule(inspection, 'inspection-severity')).toMatch(
      /flex-wrap:\s*wrap/
    );
    const distress = 'src/features/danger/DistressCallPanel.module.css';
    expect(rule(distress, 'signal-strength')).toMatch(/flex-wrap:\s*wrap/);
    expect(rule(distress, 'call-type')).toMatch(/flex-wrap:\s*wrap/);
  });

  it('Endgame: the panel gives its padding to the statistics', () => {
    const css = readFileSync(
      'src/features/endgame/endgame.module.css',
      'utf-8'
    );
    expect(css).toMatch(
      /@media \(max-width: 600px\) \{\s*\.endgame-panel \{\s*padding: 40px 16px;/
    );
  });

  it('Epilogue: a statistic wraps and the panel can shrink to the phone', () => {
    const css = 'src/features/endgame/Epilogue.module.css';
    expect(rule(css, 'epilogue-panel')).toMatch(/min-width:\s*0/);
    expect(rule(css, 'stat-row')).toMatch(/flex-wrap:\s*wrap/);
  });

  // `gap` also spaces the wrapped lines, which left a blank line between a long
  // Spanish label and its value
  it('Epilogue: a wrapped value sits right under its label', () => {
    const css = 'src/features/endgame/Epilogue.module.css';
    expect(rule(css, 'stat-row')).toMatch(/column-gap:/);
    expect(rule(css, 'stat-row')).not.toMatch(/(?<!column-)gap:/);
  });

  // "Jefe de estación Kowalski … Jefe de estación" needs about 620px, inside
  // 40px of padding on each side
  it('End credits: the desktop column holds a long name and role', () => {
    const css = 'src/features/endgame/EndCredits.module.css';
    const width = rule(css, 'credits-center')?.match(
      /max-width:\s*(\d+)px/
    )?.[1];
    expect(Number(width)).toBeGreaterThanOrEqual(720);
    expect(rule(css, 'credits-cast')).not.toMatch(/max-width/);
  });

  // On a phone the names scroll under the Pause and Skip buttons
  it('End credits: the controls hide the text behind them', () => {
    const css = readFileSync(
      'src/features/endgame/EndCredits.module.css',
      'utf-8'
    );
    expect(css).toMatch(/\.credits-pause-btn \{\s*background: black;/);
  });

  it('End credits: a role moves under its name', () => {
    const phone = readFileSync(
      'src/features/endgame/EndCredits.module.css',
      'utf-8'
    ).split('@media (max-width: 600px)')[1];
    expect(phone).toMatch(/\.credits-cast-row \{\s*flex-wrap: wrap;/);
  });
});
