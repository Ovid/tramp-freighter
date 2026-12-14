import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { creditText } from '../credit-text.js';

// Default mock state
let mockCargo = [];
let mockShipName = 'Test Ship';
let mockCurrentDay = 10;
let mockCargoCapacity = 100;
let mockMissions = { active: [] };
let mockHiddenCargo = [];

vi.mock('../../src/hooks/useGameEvent.js', () => {
  const hooks = {
    useGameEvent: vi.fn((eventName) => {
      switch (eventName) {
        case 'cargoChanged':
          return mockCargo;
        case 'shipNameChanged':
          return mockShipName;
        case 'timeChanged':
          return mockCurrentDay;
        case 'cargoCapacityChanged':
          return mockCargoCapacity;
        case 'missionsChanged':
          return mockMissions;
        case 'hiddenCargoChanged':
          return mockHiddenCargo;
        case 'locationChanged':
          return 0;
        default:
          return null;
      }
    }),
  };
  return { ...hooks, useInGameEvent: hooks.useGameEvent };
});

vi.mock('../../src/hooks/useStarData.js', () => ({
  useStarData: vi.fn(() => [
    { id: 0, name: 'Sol' },
    { id: 1, name: 'Alpha Centauri' },
    { id: 2, name: 'Barnards Star' },
  ]),
}));

vi.mock('../../src/hooks/useDangerZone.js', () => ({
  useDangerZone: vi.fn(() => 'safe'),
}));

const mockJettison = vi.fn(() => ({ success: true, reason: null }));
vi.mock('../../src/hooks/useShipActions.js', () => ({
  useShipActions: () => ({ jettisonCargo: mockJettison }),
}));

// Import component after mocks are defined
import { CargoManifestPanel } from '../../src/features/cargo/CargoManifestPanel.jsx';

describe('CargoManifestPanel', () => {
  const defaultOnClose = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    mockCargo = [];
    mockShipName = 'Test Ship';
    mockCurrentDay = 10;
    mockCargoCapacity = 100;
    mockMissions = { active: [] };
    mockHiddenCargo = [];
  });

  it('counts the hidden compartment in the total value', () => {
    mockCargo = [{ good: 'grain', qty: 5, buyPrice: 10 }];
    mockHiddenCargo = [{ good: 'electronics', qty: 2, buyPrice: 100 }];
    render(<CargoManifestPanel onClose={defaultOnClose} />);

    expect(
      document.getElementById('cargo-manifest-total-value').textContent
    ).toBe(`₡${(250).toLocaleString()}`);
  });

  it('opening a second jettison form closes the first', () => {
    mockCargo = [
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
    mockCargo = [{ good: 'grain', qty: 5, buyPrice: 10 }];
    mockHiddenCargo = [{ good: 'grain', qty: 2, buyPrice: 10 }];
    render(<CargoManifestPanel onClose={defaultOnClose} />);

    expect(screen.getByRole('button', { name: 'Jettison Grain' })).toBeTruthy();
    expect(
      screen.getByRole('button', {
        name: 'Jettison Grain from hidden compartment',
      })
    ).toBeTruthy();
  });

  // The real jettison drops a fully emptied stack, so later rows shift up
  const removeStackOnJettison = (hidden = false) =>
    mockJettison.mockImplementationOnce(({ stackIndex }) => {
      const drop = (list) => list.filter((_, i) => i !== stackIndex);
      if (hidden) mockHiddenCargo = drop(mockHiddenCargo);
      else mockCargo = drop(mockCargo);
      return { success: true, reason: null };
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
    mockCargo = [{ good: 'grain', qty: 5, buyPrice: 10 }];
    removeStackOnJettison();
    render(<CargoManifestPanel onClose={defaultOnClose} />);

    jettisonAll('Grain', 5);

    expect(document.activeElement).toBe(heading());
  });

  it('does not hand focus to the next good when a stack above it is removed', () => {
    mockCargo = [
      { good: 'grain', qty: 5, buyPrice: 10 },
      { good: 'ore', qty: 3, buyPrice: 20 },
    ];
    removeStackOnJettison();
    render(<CargoManifestPanel onClose={defaultOnClose} />);

    jettisonAll('Grain', 5);

    expect(document.activeElement).toBe(heading());
    expect(screen.queryByRole('form')).toBeNull();
  });

  it('moves focus to the panel heading when the hidden compartment empties', () => {
    mockHiddenCargo = [{ good: 'medicine', qty: 2, buyPrice: 30 }];
    removeStackOnJettison(true);
    render(<CargoManifestPanel onClose={defaultOnClose} />);

    jettisonAll('Medicine from hidden compartment', 2);

    expect(screen.queryByText('Hidden compartment')).toBeNull();
    expect(document.activeElement).toBe(heading());
  });

  it('moves focus to the panel heading when mission cargo slides into the row', () => {
    mockCargo = [
      { good: 'grain', qty: 5, buyPrice: 10 },
      { good: 'ore', qty: 1, buyPrice: 0, missionId: 'm1' },
    ];
    removeStackOnJettison();
    render(<CargoManifestPanel onClose={defaultOnClose} />);

    jettisonAll('Grain', 5);

    expect(document.activeElement).toBe(heading());
  });

  it('offers no jettison for mission cargo', () => {
    mockCargo = [{ good: 'grain', qty: 5, buyPrice: 10, missionId: 'm1' }];
    render(<CargoManifestPanel onClose={defaultOnClose} />);

    expect(screen.queryByRole('button', { name: 'Jettison Grain' })).toBeNull();
  });

  // The player never bought job cargo, so a price, date or value would be fiction
  it('shows no purchase details for mission cargo', () => {
    mockCargo = [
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
    mockCargo = [
      { good: 'unmarked_crates', qty: 5, buyPrice: 0, missionId: 'm1' },
      { good: 'registered_freight', qty: 5, buyPrice: 0, missionId: 'm2' },
    ];
    render(<CargoManifestPanel onClose={defaultOnClose} />);

    expect(screen.getAllByText(/Illegal/)).toHaveLength(1);
  });

  it('flags goods restricted in the current system', () => {
    // Sol is a core system, where parts are restricted
    mockCargo = [
      { good: 'grain', qty: 5, buyPrice: 10 },
      { good: 'parts', qty: 5, buyPrice: 10 },
    ];
    render(<CargoManifestPanel onClose={defaultOnClose} />);

    expect(screen.getAllByText(/Restricted here/)).toHaveLength(1);
  });

  // Customs check only the main hold for these; a hidden stack is at risk only
  // if the compartment is found, whatever it holds
  it('does not flag restricted or illegal goods in the hidden compartment', () => {
    mockHiddenCargo = [
      { good: 'parts', qty: 5, buyPrice: 10 },
      { good: 'unmarked_crates', qty: 5, buyPrice: 0, missionId: 'm1' },
    ];
    render(<CargoManifestPanel onClose={defaultOnClose} />);

    expect(screen.queryByText(/Restricted here/)).toBeNull();
    expect(screen.queryByText(/Illegal/)).toBeNull();
  });

  it('shows the reason when a jettison is refused', () => {
    mockCargo = [{ good: 'grain', qty: 5, buyPrice: 10 }];
    mockJettison.mockReturnValueOnce({ success: false, reason: 'Nope' });
    render(<CargoManifestPanel onClose={defaultOnClose} />);

    fireEvent.click(screen.getByRole('button', { name: 'Jettison Grain' }));
    fireEvent.click(screen.getByRole('button', { name: 'Confirm jettison' }));

    expect(screen.getByRole('alert').textContent).toBe('Nope');
  });

  it('jettisons from the hidden compartment', () => {
    mockHiddenCargo = [{ good: 'medicine', qty: 2, buyPrice: 5 }];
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
    mockCargo = [{ good: 'grain', qty: 5, buyPrice: 10 }];
    render(<CargoManifestPanel onClose={defaultOnClose} />);

    fireEvent.click(screen.getByRole('button', { name: 'Jettison Grain' }));
    fireEvent.submit(screen.getByRole('form', { name: 'Jettison Grain' }));

    expect(mockJettison).toHaveBeenCalled();
  });

  it('names each row’s jettison button after its good', () => {
    mockCargo = [
      { good: 'grain', qty: 5, buyPrice: 10 },
      { good: 'ore', qty: 3, buyPrice: 20 },
    ];
    render(<CargoManifestPanel onClose={defaultOnClose} />);

    expect(screen.getByRole('button', { name: 'Jettison Grain' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Jettison Ore' })).toBeTruthy();
  });

  it('moves focus to the quantity when the jettison form opens', () => {
    mockCargo = [{ good: 'grain', qty: 5, buyPrice: 10 }];
    render(<CargoManifestPanel onClose={defaultOnClose} />);

    fireEvent.click(screen.getByRole('button', { name: 'Jettison Grain' }));

    expect(document.activeElement).toBe(
      screen.getByLabelText('Units to jettison')
    );
  });

  it('returns focus to the jettison button on cancel', () => {
    mockCargo = [{ good: 'grain', qty: 5, buyPrice: 10 }];
    render(<CargoManifestPanel onClose={defaultOnClose} />);

    fireEvent.click(screen.getByRole('button', { name: 'Jettison Grain' }));
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));

    expect(document.activeElement).toBe(
      screen.getByRole('button', { name: 'Jettison Grain' })
    );
  });

  it('jettisons the chosen quantity after an inline confirm', () => {
    mockCargo = [{ good: 'grain', qty: 5, buyPrice: 10, buySystem: 0 }];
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
    mockShipName = 'Stellar Wanderer';
    render(<CargoManifestPanel onClose={defaultOnClose} />);

    expect(screen.getByText('Stellar Wanderer')).toBeTruthy();
  });

  it('shows cargo capacity (used / total)', () => {
    mockCargoCapacity = 80;
    render(<CargoManifestPanel onClose={defaultOnClose} />);

    expect(screen.getByText('80')).toBeTruthy();
    expect(screen.getByText('0')).toBeTruthy();
  });

  it('renders empty cargo message when no cargo', () => {
    mockCargo = [];
    render(<CargoManifestPanel onClose={defaultOnClose} />);

    expect(screen.getByText('No cargo')).toBeTruthy();
  });

  it('renders cargo items with name, quantity, purchase location, buy price, age, value', () => {
    mockCargo = [
      {
        good: 'registered_freight',
        qty: 5,
        buyPrice: 200,
        buySystemName: 'Sol',
        buyDate: 7,
      },
    ];
    mockCurrentDay = 10;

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
    mockCargo = [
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
    mockCargo = [
      { good: 'grain', qty: 10, buyPrice: 50, buyDate: 5 },
      { good: 'ore', qty: 4, buyDate: 5 },
    ];

    render(<CargoManifestPanel onClose={defaultOnClose} />);

    expect(screen.getByText('₡0')).toBeTruthy();
    expect(screen.getByText('₡0/unit')).toBeTruthy();
    expect(screen.getAllByText('₡500').length).toBe(2);
  });

  it('renders passenger manifest when passenger missions exist', () => {
    mockMissions = {
      active: [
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
      ],
    };

    render(<CargoManifestPanel onClose={defaultOnClose} />);

    expect(screen.getByText('Passengers')).toBeTruthy();
    expect(screen.getByText('Dr. Smith')).toBeTruthy();
  });

  it('passenger shows name, type, cargo space, destination, satisfaction', () => {
    mockMissions = {
      active: [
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
      ],
    };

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
    mockMissions = {
      active: [
        {
          id: 'cole_passenger',
          type: 'passenger',
          requirements: { cargoSpace: 5, destination: 2 },
        },
      ],
    };

    render(<CargoManifestPanel onClose={defaultOnClose} />);

    expect(screen.getByText('5 units')).toBeTruthy();
  });

  it("shows each passenger's portrait thumbnail", () => {
    mockMissions = {
      active: [
        {
          id: 'p1',
          type: 'passenger',
          passenger: { name: 'Lady Rothschild', type: 'wealthy' },
          requirements: { cargoSpace: 3, destination: 2 },
        },
      ],
    };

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
    mockMissions = {
      active: [
        {
          id: 'cole_passenger',
          type: 'passenger',
          requirements: { cargoSpace: 5, destination: 2 },
        },
      ],
    };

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
    mockCargo = [
      {
        good: 'grain',
        qty: 10,
        buyPrice: 50,
        buySystemName: 'Sol',
        buyDate: 5,
      },
    ];
    mockMissions = {
      active: [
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
      ],
    };

    render(<CargoManifestPanel onClose={defaultOnClose} />);

    // Should show breakdown: "10 cargo + 1 passengers"
    expect(screen.getByText(/10 cargo \+ 1 passengers/)).toBeTruthy();
  });

  it('renders multiple cargo items correctly', () => {
    mockCargo = [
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
    mockCurrentDay = 10;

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
