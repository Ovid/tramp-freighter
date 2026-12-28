import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync } from 'fs';

import EN from '@i18n/locales/en/index.js';

import { TRANSLATIONS } from '../translations.js';

const rule = (file, selector) =>
  readFileSync(file, 'utf-8').match(
    new RegExp(`\\.${selector}\\s*\\{[^}]*\\}`, 's')
  )?.[0];

// French labels are longer than English ones, so on a phone a row that can't
// shrink runs off the panel's right edge.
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

  // These labels never break (see .label), so a longer one leaves its box
  it.each(
    [
      'outstanding',
      'withholding',
      'interest',
      'nextInterest',
      'coleAttention',
      'nextCheckIn',
    ].map((id) => `finance.panel.${id}`)
  )('Finance: %s fits its box in every language', (key) => {
    const tooLong = [EN, ...Object.values(TRANSLATIONS)]
      .map((catalog) => catalog[key])
      .filter((label) => label.length > 20);
    expect(tooLong).toEqual([]);
  });

  it('Finance: a payment label keeps clear of the button border', () => {
    const css = 'src/features/finance/FinancePanel.module.css';
    expect(rule(css, 'finance-btn')).toMatch(/padding:\s*\d+px [1-9]\d*px/);
  });

  // Beside the Buy buttons the note runs a word or two per line, on a desktop too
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

  // A French amount can't break, and a Chinese label breaks between any two
  // characters
  it('Negotiation: the demand moves under its label when both do not fit', () => {
    const css = 'src/features/danger/NegotiationPanel.module.css';
    expect(rule(css, 'pirate-demand')).toMatch(/flex-wrap:\s*wrap/);
  });

  it('Pavonis Run: the confirm buttons stack when both do not fit', () => {
    const css = 'src/features/endgame/PavonisRun.module.css';
    expect(rule(css, 'endgame-choices')).toMatch(/flex-wrap:\s*wrap/);
  });

  it('Pavonis Run: a panel taller than the screen scrolls from its top', () => {
    const run = 'src/features/endgame/PavonisRun.module.css';
    expect(rule(run, 'pavonis-run')).toMatch(/overflow-y:\s*auto/);
    // Centring with it would put the top out of scroll reach
    expect(rule(run, 'pavonis-run')).not.toMatch(/align-items:\s*center/);
    const shared = 'src/features/endgame/endgame.module.css';
    expect(rule(shared, 'endgame-panel')).toMatch(/margin-block:\s*auto/);
  });

  // With a passenger aboard, the manifest's line holds a third part
  it.each([
    'src/features/trade/TradePanel.module.css',
    'src/features/cargo/CargoManifestPanel.module.css',
  ])('%s: the cargo capacity line wraps, and stays left-aligned', (css) => {
    expect(rule(css, 'cargo-capacity-display')).toMatch(/flex-wrap:\s*wrap/);
    // Centred, a part that breaks in two is out of line with the parts above
    expect(rule(css, 'cargo-capacity-display')).not.toMatch(/text-align:/);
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

  it('Refuel: the total moves under its label when both do not fit', () => {
    const css = 'src/features/refuel/RefuelPanel.module.css';
    expect(rule(css, 'cost-row')).toMatch(/flex-wrap:\s*wrap/);
    expect(rule(css, 'cost-value')).toMatch(/margin-left:\s*auto/);
  });

  it('System panel: the forecast and the fuel cost move under their labels when both do not fit', () => {
    const css = 'src/features/navigation/SystemPanel.module.css';
    expect(rule(css, 'jump-info-row')).toMatch(/flex-wrap:\s*wrap/);
    expect(readFileSync(css, 'utf-8')).toMatch(
      /\.jump-info-row \.value\s*\{[^}]*margin-left:\s*auto/
    );
  });

  // German "Titelbildschirm" is wider than the button
  it('Endgame button: a long word breaks inside the button', () => {
    expect(rule('src/components/Button.module.css', 'btn')).toMatch(
      /hyphens:\s*auto/
    );
  });

  it('Repairs: an NPC status line wraps', () => {
    const css = 'src/features/repair/RepairPanel.module.css';
    expect(rule(css, 'npc-status-item')).toMatch(/flex-wrap:\s*wrap/);
  });

  // On one line, a donor's name and slider or the free-repair button would make
  // the whole panel scroll sideways, in every language
  it('Repairs: donor rows, repair buttons and free repairs wrap', () => {
    const css = 'src/features/repair/RepairPanel.module.css';
    expect(rule(css, 'donor-row')).toMatch(/flex-wrap:\s*wrap/);
    expect(rule(css, 'donor-row label')).not.toMatch(/nowrap/);
    expect(rule(css, 'repair-btn')).not.toMatch(/nowrap/);
    expect(rule(css, 'free-repair-option')).toMatch(/flex-wrap:\s*wrap/);
    expect(rule(css, 'free-repair-btn')).not.toMatch(/nowrap/);
  });

  // Four across is wider than the panel even on a desktop, in every language
  it('Repairs: the four repair buttons sit two by two at every width', () => {
    const css = readFileSync(
      'src/features/repair/RepairPanel.module.css',
      'utf-8'
    );
    const grids = [...css.matchAll(/\.repair-buttons\s*\{([^}]*)\}/g)];
    expect(grids).toHaveLength(1);
    expect(grids[0]?.[1]).toMatch(/repeat\(2, 1fr\)/);
  });

  // On a phone a French label and its value don't fit side by side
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

  // "Cargaison : -20 % de cargaison" would otherwise stretch the phone layout's
  // single 1fr column to fit it
  it('Outcome: a consequence line wraps', () => {
    const css = 'src/features/danger/OutcomePanel.module.css';
    expect(rule(css, 'change-item')).toMatch(/flex-wrap:\s*wrap/);
  });

  it('Ship naming: the whole dialog scrolls, with Confirm in sight', () => {
    const css = 'src/features/title-screen/ShipNamingDialog.module.css';
    expect(rule(css, 'ship-naming-content')).toMatch(/overflow-y:\s*auto/);
    const actions = rule(css, 'ship-naming-actions');
    expect(actions).toMatch(/position:\s*sticky/);
    expect(actions).toMatch(/bottom:\s*0/);
    const jsx = readFileSync(
      'src/features/title-screen/ShipNamingDialog.jsx',
      'utf-8'
    );
    expect(jsx).toContain('styles.shipNamingContent');
    expect(jsx).toContain('styles.shipNamingActions');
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

  // "Lebenserhaltung:" beside its value is wider than the row on a phone
  it('Combat: a ship condition moves under its label when both do not fit', () => {
    const small = readFileSync(
      'src/features/danger/CombatPanel.module.css',
      'utf-8'
    ).split('@media (max-width: 900px)')[1];
    expect(small).toMatch(
      /\.panel \.condition-item \{\s*display: flex;\s*flex-wrap: wrap;/
    );
    expect(small).toMatch(/\.panel \.condition-value \{\s*margin-left: auto;/);
  });

  // A label is one line of its cost row, so a single word can't be longer
  it.each(Object.entries(TRANSLATIONS))(
    'Distress call: no word of the fuel label is wider than the row in %s',
    (_lang, catalog) => {
      const words = catalog['danger.distress.fuelCostLabel'].split(' ');
      expect(Math.max(...words.map((w) => w.length))).toBeLessThanOrEqual(16);
    }
  );

  // At the toolbar button's width, four stars all read "Lalande 2..."
  it('Star finder: the list is as wide as its longest name', () => {
    const css = readFileSync('src/components/CustomSelect.module.css', 'utf-8');
    expect(css).toMatch(
      /\.toolbar \.custom-select-dropdown \{[^}]*min-width: 220px;\s*width: max-content;\s*max-width: 100%;\s*margin: 0 auto 2px;/
    );
    // Placed from the button's own edge, the Spanish list runs off a 320px
    // screen
    expect(css).toMatch(/\.toolbar \{\s*position: static;/);
    // An input is about 20 characters wide unless told otherwise, which would
    // push the list off the screen
    expect(css).toMatch(
      /\.toolbar \.custom-select-filter \{[^}]*width: 0;\s*min-width: calc\(100% - 8px\);/
    );
  });

  // "Handelsimperium" and "3.828/1.000.000" don't share a phone's line
  it('Achievements: the progress moves under a long name', () => {
    const css = 'src/features/achievements/AchievementsList.module.css';
    expect(rule(css, 'achievement-header')).toMatch(/flex-wrap:\s*wrap/);
    expect(rule(css, 'achievement-progress-text')).toMatch(
      /margin-left:\s*auto/
    );
  });

  // At 10rem the slider covers the end of "Lautstärke"
  it('Sound: the slider leaves room for its label', () => {
    expect(
      rule('src/features/sound/SoundModal.module.css', 'volume-input')
    ).toMatch(/flex:\s*0 1 min\(10rem, 40%\)/);
  });

  // "Erfolgschance: Unterschiedlich", shown to a player with nothing to give
  it('Pirates: the odds move under their label when both do not fit', () => {
    const css = 'src/features/danger/PirateEncounterPanel.module.css';
    expect(rule(css, 'probability-display')).toMatch(
      /flex-wrap:\s*wrap;\s*column-gap:/
    );
  });

  // "Behelfsreparatur" and "Beschlagnahmungen" are too wide at 320px
  it('Encounters: a long word breaks inside its option card', () => {
    const phone = readFileSync(
      'src/features/danger/OptionCard.module.css',
      'utf-8'
    ).split('@media (max-width: 600px)')[1];
    // A browser with no German dictionary can't hyphenate
    expect(phone).toMatch(
      /\.options-list \{\s*hyphens:\s*auto;\s*overflow-wrap:\s*anywhere/
    );
  });

  // "Sicherheitsstufe: UMKÄMPFT" and "Wurmlochverbindungen" are too wide
  it('Jump warning: the security level wraps and long advice breaks', () => {
    const css = 'src/features/danger/DangerWarningDialog.module.css';
    expect(rule(css, 'danger-classification')).toMatch(/flex-wrap:\s*wrap/);
    for (const text of ['factor-text', 'rec-text']) {
      // A browser with no German dictionary can't hyphenate
      expect(rule(css, text)).toMatch(
        /min-width:\s*0;\s*hyphens:\s*auto;\s*overflow-wrap:\s*anywhere/
      );
    }
  });

  // "Triebwerk 15 %" beside "Hülle 15 %" would run off the screen, hiding the
  // second of the two worst systems
  it('Status bar: two warnings stack when one line is too narrow', () => {
    const css = 'src/features/hud/MobileHUD.module.css';
    const warnings = rule(css, 'mobile-hud-resources');
    expect(warnings).toMatch(/flex:\s*0 100000 auto/);
    expect(warnings).toMatch(/flex-wrap:\s*wrap/);
    expect(rule(css, 'mobile-hud-indicator')).toMatch(/white-space:\s*nowrap/);
  });

  // A heading wraps between words, so one word can't be wider than the phone
  it.each(Object.entries(TRANSLATIONS))(
    'End credits: the location heading fits in %s',
    (_lang, catalog) => {
      const words = catalog['endgame.credits.filmedOnLocation'].split(' ');
      expect(Math.max(...words.map((w) => w.length))).toBeLessThanOrEqual(17);
    }
  );

  it('Endgame: the panel gives its padding to the statistics', () => {
    const css = readFileSync(
      'src/features/endgame/endgame.module.css',
      'utf-8'
    );
    expect(css).toMatch(
      /@media \(max-width: 600px\) \{\s*\.endgame-panel \{\s*padding: 40px 16px;/
    );
  });

  const STATS = 'src/components/CareerStats.module.css';

  it('Epilogue: a statistic wraps and the panel can shrink to the phone', () => {
    const css = 'src/features/endgame/Epilogue.module.css';
    expect(rule(css, 'epilogue-panel')).toMatch(/min-width:\s*0/);
    expect(rule(STATS, 'stat-row')).toMatch(/flex-wrap:\s*wrap/);
  });

  // `gap` would also space the wrapped lines, leaving a blank line between a
  // long Spanish label and its value
  it('Epilogue: a wrapped value sits right under its label', () => {
    expect(rule(STATS, 'stat-row')).toMatch(/column-gap:/);
    expect(rule(STATS, 'stat-row')).not.toMatch(/(?<!column-)gap:/);
  });

  // "Jefe de estación Kowalski ... Jefe de estación" needs about 620px, inside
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

  // Portuguese "Quantidade:" and "Combustível atual:" leave the value so
  // little room that it broke inside "12 unidades" and "37 / 150"
  it.each([
    [
      'src/features/refuel/RefuelPanel.module.css',
      'refuel-status .info-row',
      'refuel-status .value',
    ],
    [
      'src/features/cargo/CargoManifestPanel.module.css',
      'cargo-manifest-detail',
      'cargo-manifest-detail .detail-value',
    ],
  ])('%s: a value stays whole, clear of its label', (css, row, value) => {
    expect(rule(css, row)).toMatch(/flex-wrap:\s*wrap/);
    expect(rule(css, row)).toMatch(/column-gap:/);
    // A wrapped value stays right-aligned with the values above it
    expect(rule(css, value)).toMatch(/margin-left:\s*auto/);
  });

  // Two price columns are wider than the panel, in every language
  it('Info Broker: market prices take one column on a phone', () => {
    const css = 'src/features/info-broker/InfoBrokerPanel.module.css';
    expect(rule(css, 'market-data-header')).toMatch(/column-gap:/);
    const phone = readFileSync(css, 'utf-8').split(
      '@media (max-width: 600px)'
    )[1];
    expect(phone).toMatch(
      /\.market-data-prices \{\s*grid-template-columns: 1fr;/
    );
  });

  // "Confins Exteriores (ou sem região)" ran out of both sides of the box
  it('Region legend: a long name wraps', () => {
    const css = 'src/features/navigation/RegionLegend.module.css';
    expect(rule(css, 'region-legend-item')).toMatch(/white-space:\s*pre-wrap/);
    expect(rule(css, 'region-legend-swatch')).toMatch(/flex-shrink:\s*0/);
  });

  // A spelled-out unit may wrap like any other words. Chinese has no space
  // here, and its lines may break between any two characters
  it.each(Object.entries({ en: EN, ...TRANSLATIONS }))(
    '%s: no ordinary space comes before an abbreviated distance unit',
    (_, catalog) => {
      const breakable = Object.keys(catalog).filter((key) =>
        /(?:\d|::\.0\}) (?:LY|ly|al|AL|\{unit\})(?!\p{L})/u.test(catalog[key])
      );
      expect(breakable).toEqual([]);
    }
  );

  // An older save can hold a name longer than the dialog now takes
  it('desktop HUD: a long ship name in one word wraps', () => {
    const css = 'src/features/hud/ShipStatus.module.css';
    expect(rule(css, 'hud-ship-name')).toMatch(/overflow-wrap:\s*anywhere/);
  });

  // Above the 600px breakpoint panels aren't full-screen, and a fixed 700px
  // put the close button past the edge of a small tablet
  it.each(['small', 'medium', 'large'])(
    'the %s panel width never passes the screen',
    (size) => {
      expect(readFileSync('css/variables.css', 'utf-8')).toMatch(
        new RegExp(`--panel-width-${size}: min\\(\\d+px, 100vw\\);`)
      );
    }
  );
});
