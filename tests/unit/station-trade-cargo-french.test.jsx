import { describe, it, expect, afterEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import { setLocale } from '@i18n/index.js';
import { CargoManifestPanel } from '@features/cargo/CargoManifestPanel.jsx';
import { formatCargoAge } from '@features/cargo/cargoUtils.js';
import { CargoStoragePicker } from '@features/cargo-storage/CargoStoragePicker.jsx';
import { describeArrival } from '@features/station/arrivalUtils.js';
import { StationMenu } from '@features/station/StationMenu.jsx';
import { TradePanel } from '@features/trade/TradePanel.jsx';
import {
  calculateProfit,
  formatProfitText,
} from '@features/trade/tradeUtils.js';
import { createWrapper } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';

/** @param {import('react').ReactElement} ui */
function renderFrench(ui, game = createRealGame({ navigation: true })) {
  setLocale('fr');
  render(ui, { wrapper: createWrapper(game) });
  return game;
}

const grain = { good: 'grain', qty: 3, buyPrice: 10, buySystem: 0, buyDate: 0 };

describe('Station, trade and cargo in French', () => {
  afterEach(cleanup);

  it('StationMenu and StationPeople', () => {
    renderFrench(<StationMenu onOpenPanel={() => {}} onUndock={() => {}} />);
    expect(
      screen.getByRole('button', { name: 'Tableau des missions' })
    ).toBeInTheDocument();
    expect(screen.getByText('PERSONNES')).toBeInTheDocument();
  });

  it('CargoManifestPanel', () => {
    const game = createRealGame({ navigation: true });
    game.updateCargo([grain]);
    renderFrench(<CargoManifestPanel onClose={() => {}} />, game);
    expect(screen.getByText('Céréales')).toBeInTheDocument();
    expect(screen.getByText('3 unités')).toBeInTheDocument();
  });

  it('CargoStoragePicker', () => {
    const game = createRealGame({ navigation: true });
    game.updateCargo([grain]);
    renderFrench(
      <CargoStoragePicker
        mode="store"
        npcId="rodriguez_procyon"
        npcName="Rodriguez"
        onConfirm={() => {}}
        onCancel={() => {}}
      />,
      game
    );
    expect(
      screen.getByRole('button', { name: /^Stocker 0\sunité$/ })
    ).toBeInTheDocument();
  });

  it('TradePanel', () => {
    renderFrench(<TradePanel onClose={() => {}} />);
    expect(screen.getByText('Marchandises')).toBeInTheDocument();
  });

  it('builds helper text in French', () => {
    setLocale('fr');
    expect(formatCargoAge(5, 2)).toBe('il y a 3 jours');
    expect(formatProfitText(25, calculateProfit({ buyPrice: 0 }, 25))).toMatch(
      /^Vente/
    );
    expect(
      describeArrival({
        fee: 0,
        baseFee: 0,
        discount: 0,
        npcName: null,
        paid: 0,
        addedToDebt: 0,
        gift: { qty: 0, line: 'Allez en paix.' },
      }).gift
    ).toBe('Le père Okonkwo : « Allez en paix. »');
  });
});
