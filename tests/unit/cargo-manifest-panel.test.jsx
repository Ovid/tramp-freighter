import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render as rtlRender, screen, fireEvent } from '@testing-library/react';
import { creditText } from '../credit-text.js';

vi.mock('../../src/hooks/useStarData.js', () => ({
  useStarData: vi.fn(() => [
    { id: 0, name: 'Sol' },
    { id: 1, name: 'Alpha Centauri' },
    { id: 2, name: 'Barnards Star' },
  ]),
}));

import { createWrapper } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';

let game;
let mockJettison;
const render = (ui) => rtlRender(ui, { wrapper: createWrapper(game) });

// Import component after mocks are defined
import { CargoManifestPanel } from '../../src/features/cargo/CargoManifestPanel.jsx';

describe('CargoManifestPanel', () => {
  const defaultOnClose = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    game = createRealGame();
    Object.assign(game.state.ship, {
      cargo: [],
      hiddenCargo: [],
      name: 'Test Ship',
      cargoCapacity: 100,
    });
    game.state.player.daysElapsed = 10;
    game.state.missions.active = [];
    mockJettison = vi.spyOn(game, 'jettisonCargo');
  });

  it('counts the hidden compartment in the total value', () => {
    game.state.ship.cargo = [{ good: 'grain', qty: 5, buyPrice: 10 }];
    game.state.ship.hiddenCargo = [
      { good: 'electronics', qty: 2, buyPrice: 100 },
    ];
    render(<CargoManifestPanel onClose={defaultOnClose} />);

    expect(
      document.getElementById('cargo-manifest-total-value').textContent
    ).toBe(`₡${(250).toLocaleString()}`);
  });

  it('opening a second jettison form closes the first', () => {
    game.state.ship.cargo = [
      { good: 'grain', qty: 5, buyPrice: 10 },
      { good: 'ore', qty: 3, buyPrice: 20 },
    ];
    render(<CargoManifestPanel onClose={defaultOnClose} />);

    fireEvent.click(screen.getByRole('button', { name: 'Jettison Grain' }));
    fireEvent.click(screen.getByRole('button', { name: 'Jettison Ore' }));

    expect(screen.queryByRole('form', { name: 'Jettison Grain' })).toBeNull();
    expect(screen.getByRole('form', { name: 'Jettison Ore' })).toBeTruthy();
  });

  it('names the hidden compartment on its jettison button', () => {
    game.state.ship.cargo = [{ good: 'grain', qty: 5, buyPrice: 10 }];
    game.state.ship.hiddenCargo = [{ good: 'grain', qty: 2, buyPrice: 10 }];
    render(<CargoManifestPanel onClose={defaultOnClose} />);

    expect(screen.getByRole('button', { name: 'Jettison Grain' })).toBeTruthy();
    expect(
      screen.getByRole('button', {
        name: 'Jettison Grain from hidden compartment',
      })
    ).toBeTruthy();
  });

  const jettisonAll = (goodName, qty) => {
    fireEvent.click(
      screen.getByRole('button', { name: `Jettison ${goodName}` })
    );
    fireEvent.change(screen.getByLabelText('Units to jettison'), {
      target: { value: String(qty) },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Confirm jettison' }));
  };

  const heading = () => screen.getByRole('heading', { level: 2 });

  it('moves focus to the panel heading when the last stack is jettisoned', () => {
    game.state.ship.cargo = [{ good: 'grain', qty: 5, buyPrice: 10 }];
    render(<CargoManifestPanel onClose={defaultOnClose} />);

    jettisonAll('Grain', 5);

    expect(document.activeElement).toBe(heading());
  });

  it('does not hand focus to the next good when a stack above it is removed', () => {
    game.state.ship.cargo = [
      { good: 'grain', qty: 5, buyPrice: 10 },
      { good: 'ore', qty: 3, buyPrice: 20 },
    ];
    render(<CargoManifestPanel onClose={defaultOnClose} />);

    jettisonAll('Grain', 5);

    expect(document.activeElement).toBe(heading());
    expect(screen.queryByRole('form')).toBeNull();
  });

  it('moves focus to the panel heading when the hidden compartment empties', () => {
    game.state.ship.hiddenCargo = [{ good: 'medicine', qty: 2, buyPrice: 30 }];
    render(<CargoManifestPanel onClose={defaultOnClose} />);

    jettisonAll('Medicine from hidden compartment', 2);

    expect(screen.queryByText('Hidden compartment')).toBeNull();
    expect(document.activeElement).toBe(heading());
  });

  it('moves focus to the panel heading when mission cargo slides into the row', () => {
    game.state.ship.cargo = [
      { good: 'grain', qty: 5, buyPrice: 10 },
      { good: 'ore', qty: 1, buyPrice: 0, missionId: 'm1' },
    ];
    render(<CargoManifestPanel onClose={defaultOnClose} />);

    jettisonAll('Grain', 5);

    expect(document.activeElement).toBe(heading());
  });

  it('offers no jettison for mission cargo', () => {
    game.state.ship.cargo = [
      { good: 'grain', qty: 5, buyPrice: 10, missionId: 'm1' },
    ];
    render(<CargoManifestPanel onClose={defaultOnClose} />);

    expect(screen.queryByRole('button', { name: 'Jettison Grain' })).toBeNull();
  });

  // The player never bought job cargo, so a price, date or value would be fiction
  it('shows no purchase details for mission cargo', () => {
    game.state.ship.cargo = [
      { good: 'sealed_package', qty: 1, buyPrice: 0, missionId: 'm1' },
    ];
    render(<CargoManifestPanel onClose={defaultOnClose} />);

    expect(screen.getByText('Quantity:')).toBeTruthy();
    expect(screen.queryByText('Purchased at:')).toBeNull();
    expect(screen.queryByText('Purchase price:')).toBeNull();
    expect(screen.queryByText('Purchased:')).toBeNull();
    expect(screen.queryByText('Current value:')).toBeNull();
  });

  // Otherwise the first sign a job's cargo is illegal is a customs fine
  it('flags illegal job cargo', () => {
    game.state.ship.cargo = [
      { good: 'unmarked_crates', qty: 5, buyPrice: 0, missionId: 'm1' },
      { good: 'registered_freight', qty: 5, buyPrice: 0, missionId: 'm2' },
    ];
    render(<CargoManifestPanel onClose={defaultOnClose} />);

    expect(screen.getAllByText(/Illegal/)).toHaveLength(1);
  });

  it('flags goods restricted in the current system', () => {
    // Sol is a core system, where parts are restricted
    game.state.ship.cargo = [
      { good: 'grain', qty: 5, buyPrice: 10 },
      { good: 'parts', qty: 5, buyPrice: 10 },
    ];
    render(<CargoManifestPanel onClose={defaultOnClose} />);

    expect(screen.getAllByText(/Restricted here/)).toHaveLength(1);
  });

  // Customs check only the main hold for these; a hidden stack is at risk only
  // if the compartment is found, whatever it holds
  it('does not flag restricted or illegal goods in the hidden compartment', () => {
    game.state.ship.hiddenCargo = [
      { good: 'parts', qty: 5, buyPrice: 10 },
      { good: 'unmarked_crates', qty: 5, buyPrice: 0, missionId: 'm1' },
    ];
    render(<CargoManifestPanel onClose={defaultOnClose} />);

    expect(screen.queryByText(/Restricted here/)).toBeNull();
    expect(screen.queryByText(/Illegal/)).toBeNull();
  });

  it('shows the reason when a jettison is refused', () => {
    game.state.ship.cargo = [{ good: 'grain', qty: 5, buyPrice: 10 }];
    mockJettison.mockReturnValueOnce({ success: false, reason: 'Nope' });
    render(<CargoManifestPanel onClose={defaultOnClose} />);

    fireEvent.click(screen.getByRole('button', { name: 'Jettison Grain' }));
    fireEvent.click(screen.getByRole('button', { name: 'Confirm jettison' }));

    expect(screen.getByRole('alert').textContent).toBe('Nope');
  });

  it('jettisons from the hidden compartment', () => {
    game.state.ship.hiddenCargo = [{ good: 'medicine', qty: 2, buyPrice: 5 }];
    render(<CargoManifestPanel onClose={defaultOnClose} />);

    expect(screen.getByText('Hidden compartment')).toBeTruthy();
    fireEvent.click(
      screen.getByRole('button', {
        name: 'Jettison Medicine from hidden compartment',
      })
    );
    fireEvent.click(screen.getByRole('button', { name: 'Confirm jettison' }));

    // Defaults to one unit so a hasty confirm can't dump the whole stack
    expect(mockJettison).toHaveBeenCalledWith({
      stackIndex: 0,
      qty: 1,
      hidden: true,
    });
  });

  it('confirms when Enter submits the quantity', () => {
    game.state.ship.cargo = [{ good: 'grain', qty: 5, buyPrice: 10 }];
    render(<CargoManifestPanel onClose={defaultOnClose} />);

    fireEvent.click(screen.getByRole('button', { name: 'Jettison Grain' }));
    fireEvent.submit(screen.getByRole('form', { name: 'Jettison Grain' }));

    expect(mockJettison).toHaveBeenCalled();
  });

  it('names each row’s jettison button after its good', () => {
    game.state.ship.cargo = [
      { good: 'grain', qty: 5, buyPrice: 10 },
      { good: 'ore', qty: 3, buyPrice: 20 },
    ];
    render(<CargoManifestPanel onClose={defaultOnClose} />);

    expect(screen.getByRole('button', { name: 'Jettison Grain' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Jettison Ore' })).toBeTruthy();
  });

  it('moves focus to the quantity when the jettison form opens', () => {
    game.state.ship.cargo = [{ good: 'grain', qty: 5, buyPrice: 10 }];
    render(<CargoManifestPanel onClose={defaultOnClose} />);

    fireEvent.click(screen.getByRole('button', { name: 'Jettison Grain' }));

    expect(document.activeElement).toBe(
      screen.getByLabelText('Units to jettison')
    );
  });

  it('returns focus to the jettison button on cancel', () => {
    game.state.ship.cargo = [{ good: 'grain', qty: 5, buyPrice: 10 }];
    render(<CargoManifestPanel onClose={defaultOnClose} />);

    fireEvent.click(screen.getByRole('button', { name: 'Jettison Grain' }));
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));

    expect(document.activeElement).toBe(
      screen.getByRole('button', { name: 'Jettison Grain' })
    );
  });

  it('jettisons the chosen quantity after an inline confirm', () => {
    game.state.ship.cargo = [
      { good: 'grain', qty: 5, buyPrice: 10, buySystem: 0 },
    ];
    render(<CargoManifestPanel onClose={defaultOnClose} />);

    fireEvent.click(screen.getByRole('button', { name: 'Jettison Grain' }));
    fireEvent.change(screen.getByLabelText('Units to jettison'), {
      target: { value: '2' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Confirm jettison' }));

    expect(mockJettison).toHaveBeenCalledWith({
      stackIndex: 0,
      qty: 2,
      hidden: false,
    });
  });

  it('renders ship name in header', () => {
    game.state.ship.name = 'Stellar Wanderer';
    render(<CargoManifestPanel onClose={defaultOnClose} />);

    expect(screen.getByText('Stellar Wanderer')).toBeTruthy();
  });

  it('shows cargo capacity (used / total)', () => {
    game.state.ship.cargoCapacity = 80;
    render(<CargoManifestPanel onClose={defaultOnClose} />);

    expect(screen.getByText('80')).toBeTruthy();
    expect(screen.getByText('0')).toBeTruthy();
  });

  it('renders empty cargo message when no cargo', () => {
    game.state.ship.cargo = [];
    render(<CargoManifestPanel onClose={defaultOnClose} />);

    expect(screen.getByText('No cargo')).toBeTruthy();
  });

  it('renders cargo items with name, quantity, purchase location, buy price, age, value', () => {
    game.state.ship.cargo = [
      {
        good: 'registered_freight',
        qty: 5,
        buyPrice: 200,
        buySystemName: 'Sol',
        buyDate: 7,
      },
    ];
    game.state.player.daysElapsed = 10;

    render(<CargoManifestPanel onClose={defaultOnClose} />);

    expect(screen.getByText('Registered Freight')).toBeTruthy();
    expect(screen.getByText('5 units')).toBeTruthy();
    expect(screen.getByText('Sol')).toBeTruthy();
    expect(screen.getByText('₡200/unit')).toBeTruthy();
    expect(screen.getByText('3 days ago')).toBeTruthy();
    // Value appears both on the item and in the total (since there's only one item)
    const valueElements = screen.getAllByText(creditText(1000));
    expect(valueElements.length).toBe(2);
  });

  it('shows total cargo value', () => {
    game.state.ship.cargo = [
      {
        good: 'grain',
        qty: 10,
        buyPrice: 50,
        buySystemName: 'Sol',
        buyDate: 5,
      },
    ];

    render(<CargoManifestPanel onClose={defaultOnClose} />);

    // Total value = 10 * 50 = 500; appears on item and total
    const valueElements = screen.getAllByText('₡500');
    expect(valueElements.length).toBe(2);
  });

  // Matches cargoValue, which the game uses for the same total elsewhere
  it('counts a stack with no recorded buy price as worth 0', () => {
    game.state.ship.cargo = [
      { good: 'grain', qty: 10, buyPrice: 50, buyDate: 5 },
      { good: 'ore', qty: 4, buyDate: 5 },
    ];

    render(<CargoManifestPanel onClose={defaultOnClose} />);

    expect(screen.getByText('₡0')).toBeTruthy();
    expect(screen.getByText('₡0/unit')).toBeTruthy();
    expect(screen.getAllByText('₡500').length).toBe(2);
  });

  it('renders passenger manifest when passenger missions exist', () => {
    game.state.missions.active = [
      {
        id: 'p1',
        type: 'passenger',
        passenger: {
          name: 'Dr. Smith',
          type: 'scientist',
          satisfaction: 75,
        },
        requirements: {
          cargoSpace: 2,
          destination: 1,
        },
      },
    ];

    render(<CargoManifestPanel onClose={defaultOnClose} />);

    expect(screen.getByText('Passengers')).toBeTruthy();
    expect(screen.getByText('Dr. Smith')).toBeTruthy();
  });

  it('passenger shows name, type, cargo space, destination, satisfaction', () => {
    game.state.missions.active = [
      {
        id: 'p1',
        type: 'passenger',
        passenger: {
          name: 'Lady Rothschild',
          type: 'wealthy',
          satisfaction: 82,
        },
        requirements: {
          cargoSpace: 3,
          destination: 2,
        },
      },
    ];

    render(<CargoManifestPanel onClose={defaultOnClose} />);

    expect(screen.getByText('Lady Rothschild')).toBeTruthy();
    expect(screen.getByText('Wealthy')).toBeTruthy();
    expect(screen.getByText('3 units')).toBeTruthy();
    expect(screen.getByText('Barnards Star')).toBeTruthy();
    expect(screen.getByText('82%')).toBeTruthy();
  });

  // Cole's favor passenger has a cargoSpace but no passenger profile; the row
  // must show the same space the hold total counts.
  it('passenger row shows the cargo space the mission actually takes', () => {
    game.state.missions.active = [
      {
        id: 'cole_passenger',
        type: 'passenger',
        requirements: { cargoSpace: 5, destination: 2 },
      },
    ];

    render(<CargoManifestPanel onClose={defaultOnClose} />);

    expect(screen.getByText('5 units')).toBeTruthy();
  });

  it("shows each passenger's portrait thumbnail", () => {
    game.state.missions.active = [
      {
        id: 'p1',
        type: 'passenger',
        passenger: { name: 'Lady Rothschild', type: 'wealthy' },
        requirements: { cargoSpace: 3, destination: 2 },
      },
    ];

    const { container } = render(
      <CargoManifestPanel onClose={defaultOnClose} />
    );

    expect(
      container
        .querySelector('.cargo-manifest-name img.portrait-thumb')
        ?.getAttribute('src')
    ).toBe('/portraits/narrative/passenger_wealthy.webp');
  });

  it("shows no portrait for Cole's associate, who has no profile", () => {
    game.state.missions.active = [
      {
        id: 'cole_passenger',
        type: 'passenger',
        requirements: { cargoSpace: 5, destination: 2 },
      },
    ];

    const { container } = render(
      <CargoManifestPanel onClose={defaultOnClose} />
    );

    expect(container.querySelector('.cargo-manifest-name img')).toBeNull();
  });

  it('close button calls onClose', () => {
    render(<CargoManifestPanel onClose={defaultOnClose} />);

    const closeButton = screen.getByRole('button', {
      name: 'Close cargo manifest',
    });
    fireEvent.click(closeButton);

    expect(defaultOnClose).toHaveBeenCalledTimes(1);
  });

  it('shows capacity breakdown when passengers present', () => {
    game.state.ship.cargo = [
      {
        good: 'grain',
        qty: 10,
        buyPrice: 50,
        buySystemName: 'Sol',
        buyDate: 5,
      },
    ];
    game.state.missions.active = [
      {
        id: 'p1',
        type: 'passenger',
        passenger: {
          name: 'Refugee',
          type: 'refugee',
          satisfaction: 50,
        },
        requirements: {
          cargoSpace: 1,
          destination: 1,
        },
      },
    ];

    render(<CargoManifestPanel onClose={defaultOnClose} />);

    // Should show breakdown: "10 cargo + 1 passengers"
    expect(screen.getByText(/10 cargo \+ 1 passengers/)).toBeTruthy();
  });

  it('renders multiple cargo items correctly', () => {
    game.state.ship.cargo = [
      {
        good: 'grain',
        qty: 10,
        buyPrice: 50,
        buySystemName: 'Sol',
        buyDate: 5,
      },
      {
        good: 'medicine',
        qty: 3,
        buyPrice: 300,
        buySystemName: 'Alpha Centauri',
        buyDate: 9,
      },
    ];
    game.state.player.daysElapsed = 10;

    render(<CargoManifestPanel onClose={defaultOnClose} />);

    expect(screen.getByText('Grain')).toBeTruthy();
    expect(screen.getByText('Medicine')).toBeTruthy();
    expect(screen.getByText('10 units')).toBeTruthy();
    expect(screen.getByText('3 units')).toBeTruthy();
    expect(screen.getByText('Alpha Centauri')).toBeTruthy();

    // Total value: (10*50) + (3*300) = 500 + 900 = 1400
    expect(screen.getByText(creditText(1400))).toBeTruthy();
  });
});
