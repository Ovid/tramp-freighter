import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { DangerWarningDialog } from '../../src/features/danger/DangerWarningDialog';
import { GameProvider } from '../../src/context/GameContext';
import { Modal } from '../../src/components/Modal.jsx';
import { DANGER_CONFIG } from '../../src/game/constants/danger.js';
import { MISSION_CARGO_TYPES } from '../../src/game/constants/missions.js';
import { SHIP_CONFIG } from '../../src/game/constants/ship.js';
import EN from '../../src/i18n/locales/en/danger.js';
import ES from '../../src/i18n/locales/es/danger.js';
import FR from '../../src/i18n/locales/fr/danger.js';
import { createRealGame } from '../test-utils.js';

/**
 * Unit tests for DangerWarningDialog component
 *
 * Tests the DangerWarningDialog component in isolation,
 * focusing on rendering, user interactions, and data display.
 *
 * Feature: danger-system
 * Validates: Requirements 1.3, 12.1, 12.2, 12.3, 12.4, 12.5
 */
describe('DangerWarningDialog', () => {
  let game;

  beforeEach(() => {
    // Create NavigationSystem and GameCoordinator properly
    game = createRealGame();

    // Mock console.error to avoid noise in test output
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  const renderDangerWarningDialog = (props = {}) => {
    const defaultProps = {
      destinationSystemId: 73, // 70 Ophiuchi A (dangerous)
      destinationSystemName: '70 Ophiuchi A',
      onProceed: vi.fn(),
      onCancel: vi.fn(),
      ...props,
    };

    return render(
      <GameProvider game={game}>
        <DangerWarningDialog {...defaultProps} />
      </GameProvider>
    );
  };

  describe('Component Rendering', () => {
    it('should render dialog with correct title and destination', () => {
      renderDangerWarningDialog();

      expect(screen.getByText('Jump Warning')).toBeInTheDocument();
      expect(screen.getByText('70 Ophiuchi A')).toBeInTheDocument();
      expect(screen.getByText('Destination')).toBeInTheDocument();
    });

    it('should render close button', () => {
      renderDangerWarningDialog();

      const closeButton = screen.getByText('×');
      expect(closeButton).toBeInTheDocument();
    });

    it('should render risk assessment section', () => {
      renderDangerWarningDialog();

      expect(screen.getByText('Risk Assessment')).toBeInTheDocument();
      expect(screen.getByText('Pirate Encounters')).toBeInTheDocument();
      expect(screen.getByText('Customs Inspections')).toBeInTheDocument();
    });

    it('should render action buttons', () => {
      renderDangerWarningDialog();

      expect(screen.getByText('Accept Risk & Proceed')).toBeInTheDocument();
      expect(screen.getByText('Cancel Jump')).toBeInTheDocument();
    });
  });

  describe('Danger Zone Classification Display', () => {
    it('should display "Dangerous" for dangerous systems', () => {
      renderDangerWarningDialog({
        destinationSystemId: 73, // 70 Ophiuchi A
        destinationSystemName: '70 Ophiuchi A',
      });

      expect(screen.getByText('Dangerous')).toBeInTheDocument();
      expect(screen.getByText('Security Level:')).toBeInTheDocument();
    });

    it('should display "Contested" for contested systems', () => {
      renderDangerWarningDialog({
        destinationSystemId: 7, // Sirius
        destinationSystemName: 'Sirius',
      });

      expect(screen.getByText('Contested')).toBeInTheDocument();
    });

    it.each([
      [73, 'dangerous'],
      [7, 'contested'],
    ])('shows the %i zone scene (%s)', (destinationSystemId, zone) => {
      const { baseElement: container } = renderDangerWarningDialog({
        destinationSystemId,
      });

      expect(container.querySelector('img.portrait')?.getAttribute('src')).toBe(
        `/portraits/scene/warning_${zone}.webp`
      );
    });

    it('should display zone description', () => {
      renderDangerWarningDialog();

      // Should show description for dangerous zone
      expect(
        screen.getByText(/Frontier systems with high pirate activity/)
      ).toBeInTheDocument();
    });
  });

  describe('Risk Assessment Display', () => {
    it('shows the same pirate chance the jump rolls when a job is aboard', () => {
      const state = game.state;
      state.ship.cargo = [
        { good: 'tritium', qty: 26, buyPrice: 500, buySystem: 0, buyDate: 0 },
        {
          good: 'registered_freight',
          qty: 1,
          buyPrice: 0,
          missionId: 'job1',
        },
      ];
      state.missions.active = [
        {
          id: 'job1',
          type: 'delivery',
          title: 'Job',
          requirements: { destination: 1 },
          rewards: { credits: 2500 },
        },
      ];
      const expected = Math.round(
        game.calculatePirateEncounterChance(73) * 100
      );

      renderDangerWarningDialog();

      expect(screen.getByText(`${expected}%`)).toBeInTheDocument();
    });

    // The preview reads the real ship, so a field the odds start reading
    // (here quirks) can't be left out of a hand-copied state
    it('shows the pirate chance the jump rolls when a quirk changes it', () => {
      SHIP_CONFIG.QUIRKS.test_pirate_magnet = {
        name: 'Pirate Magnet',
        description: 'Test quirk',
        flavor: '',
        effects: { pirateEncounterChance: 2 },
      };
      try {
        game.state.ship.quirks = ['test_pirate_magnet'];
        const expected = Math.round(
          game.calculatePirateEncounterChance(73) * 100
        );

        renderDangerWarningDialog();

        expect(screen.getByText(`${expected}%`)).toBeInTheDocument();
      } finally {
        delete SHIP_CONFIG.QUIRKS.test_pirate_magnet;
      }
    });

    it('should display pirate encounter probability as percentage', () => {
      renderDangerWarningDialog();

      // Should show percentage for pirate encounters
      const percentageElements = screen.getAllByText(/%$/);
      expect(percentageElements.length).toBeGreaterThanOrEqual(2); // At least pirate and inspection
    });

    it('should display inspection probability as percentage', () => {
      renderDangerWarningDialog();

      expect(
        screen.getByText('Probability of customs inspection upon arrival')
      ).toBeInTheDocument();
    });

    it('should show risk factors when cargo is present', () => {
      // A hold worth enough to change the pirate odds
      game.state.ship.cargo.push({
        good: 'electronics',
        qty: 1,
        buyPrice: DANGER_CONFIG.CARGO_VALUE_MODIFIERS.LOW_VALUE_THRESHOLD,
      });

      renderDangerWarningDialog();

      expect(screen.getByText('Risk Modifiers')).toBeInTheDocument();
      expect(
        screen.getByText('Cargo value affects pirate encounter chance')
      ).toBeInTheDocument();
    });

    it('should show engine condition risk factor when engine is damaged', () => {
      // Damage engine to trigger risk factor
      game.updateShipCondition(100, 40, 100); // Engine at 40%

      renderDangerWarningDialog();

      expect(screen.getByText('Risk Modifiers')).toBeInTheDocument();
      expect(
        screen.getByText('Poor engine condition increases pirate risk')
      ).toBeInTheDocument();
    });

    it('shows the engine risk factor at 49% engine', () => {
      game.updateShipCondition(100, 49, 100);
      renderDangerWarningDialog();
      expect(
        screen.getByText('Poor engine condition increases pirate risk')
      ).toBeInTheDocument();
    });

    // The section-level guard once used a truthy check, so 0 hid everything
    it('shows the engine risk factor at 0% engine with no other factors', () => {
      game.updateShipCondition(100, 0, 100);
      game.updateCargo([]);
      renderDangerWarningDialog();
      expect(
        screen.getByText('Poor engine condition increases pirate risk')
      ).toBeInTheDocument();
    });

    it('hides the engine risk factor at 50% engine', () => {
      game.updateShipCondition(100, 50, 100);
      renderDangerWarningDialog();
      expect(
        screen.queryByText('Poor engine condition increases pirate risk')
      ).not.toBeInTheDocument();
    });

    it('should show advanced sensors benefit when installed', () => {
      // Add advanced sensors upgrade
      const state = game.state;
      state.ship.upgrades.push('advanced_sensors');

      renderDangerWarningDialog();

      expect(screen.getByText('Risk Modifiers')).toBeInTheDocument();
      expect(
        screen.getByText('Your ship reduces pirate encounter chance')
      ).toBeInTheDocument();
    });
  });

  describe('Risk Modifiers the pirate odds apply', () => {
    // Nothing that changes the odds: the section has nothing to list
    const setQuietShip = () => {
      game.updateCargo([]);
      game.updateShipCondition(100, 100, 100);
      game.state.ship.quirks = [];
      game.state.ship.upgrades = [];
      game.state.player.factions.authorities = 0;
      game.state.player.factions.outlaws = 0;
    };

    it('hides the section when nothing changes the odds', () => {
      setQuietShip();
      renderDangerWarningDialog();
      expect(screen.queryByText('Risk Modifiers')).not.toBeInTheDocument();
    });

    it('names cargo when the hold is worth enough to change the odds', () => {
      setQuietShip();
      game.updateCargo([
        {
          good: 'electronics',
          qty: 1,
          buyPrice: DANGER_CONFIG.CARGO_VALUE_MODIFIERS.LOW_VALUE_THRESHOLD,
        },
      ]);
      renderDangerWarningDialog();
      expect(
        screen.getByText('Cargo value affects pirate encounter chance')
      ).toBeInTheDocument();
    });

    it('leaves cargo out when the hold is worth too little to change the odds', () => {
      setQuietShip();
      game.updateCargo([{ good: 'grain', qty: 10, buyPrice: 10 }]);
      renderDangerWarningDialog();
      expect(
        screen.queryByText('Cargo value affects pirate encounter chance')
      ).not.toBeInTheDocument();
    });

    it('names illegal job cargo', () => {
      setQuietShip();
      game.updateCargo([
        {
          good: MISSION_CARGO_TYPES.illegal[0],
          qty: 1,
          buyPrice: 0,
          missionId: 'job-1',
        },
      ]);
      renderDangerWarningDialog();
      expect(
        screen.getByText('Illegal job cargo draws more pirates')
      ).toBeInTheDocument();
    });

    it('names good authority standing', () => {
      setQuietShip();
      game.state.player.factions.authorities = 10;
      renderDangerWarningDialog();
      expect(
        screen.getByText(
          'Good authority standing reduces pirate and inspection risk'
        )
      ).toBeInTheDocument();
    });

    it('names poor authority standing', () => {
      setQuietShip();
      game.state.player.factions.authorities = -10;
      renderDangerWarningDialog();
      expect(
        screen.getByText(
          'Poor authority standing increases pirate and inspection risk'
        )
      ).toBeInTheDocument();
    });

    it('names good outlaw standing', () => {
      setQuietShip();
      game.state.player.factions.outlaws = 10;
      renderDangerWarningDialog();
      expect(
        screen.getByText('Outlaw reputation may deter some pirates')
      ).toBeInTheDocument();
    });

    it('names poor outlaw standing', () => {
      setQuietShip();
      game.state.player.factions.outlaws = -10;
      renderDangerWarningDialog();
      expect(
        screen.getByText('Poor outlaw standing increases pirate aggression')
      ).toBeInTheDocument();
    });
  });

  // Otherwise the player learns a destination's rules only from a fine
  it('lists hold cargo customs would seize at the destination', () => {
    game.state.ship.cargo = [
      { good: 'medicine', qty: 5, buyPrice: 10 },
      { good: 'grain', qty: 5, buyPrice: 10 },
      { good: 'unmarked_crates', qty: 2, buyPrice: 0, missionId: 'job1' },
    ];

    renderDangerWarningDialog({
      destinationSystemId: 7, // Sirius, contested: medicine is restricted
      destinationSystemName: 'Sirius',
    });

    const section = screen.getByRole('region', {
      name: 'Restricted at destination',
    });
    expect(section.textContent).toContain('Medicine');
    expect(section.textContent).toContain('Unmarked Crates');
    expect(section.textContent).not.toContain('Grain');
  });

  it('names a restricted good once however many stacks it fills', () => {
    game.state.ship.cargo = [
      { good: 'medicine', qty: 5, buyPrice: 10 },
      { good: 'medicine', qty: 5, buyPrice: 12 },
    ];

    renderDangerWarningDialog({
      destinationSystemId: 7, // Sirius, contested: medicine is restricted
      destinationSystemName: 'Sirius',
    });

    const section = screen.getByRole('region', {
      name: 'Restricted at destination',
    });
    expect(section.textContent.match(/Medicine/g)).toHaveLength(1);
  });

  // The odds come from the ship effect, so the modifier line must too
  it('shows the pirate-chance benefit from a quirk with that effect', () => {
    SHIP_CONFIG.QUIRKS.test_quiet_hull = {
      name: 'Quiet Hull',
      description: 'Test quirk',
      flavor: '',
      effects: { pirateEncounterChance: 0.5 },
    };
    try {
      game.state.ship.quirks = ['test_quiet_hull'];

      renderDangerWarningDialog();

      expect(
        screen.getByText('Your ship reduces pirate encounter chance')
      ).toBeInTheDocument();
    } finally {
      delete SHIP_CONFIG.QUIRKS.test_quiet_hull;
    }
  });

  describe('Safety Recommendations', () => {
    it('should show safety recommendations for dangerous systems', () => {
      renderDangerWarningDialog({
        destinationSystemId: 73, // Dangerous system
        destinationSystemName: '70 Ophiuchi A',
      });

      expect(screen.getByText('Safety Recommendations')).toBeInTheDocument();
      expect(
        screen.getByText('Dangerous zone - high pirate activity expected')
      ).toBeInTheDocument();
      expect(
        screen.getByText('Ensure ship systems are in good condition')
      ).toBeInTheDocument();
    });

    it('should show different recommendations for contested systems', () => {
      renderDangerWarningDialog({
        destinationSystemId: 7, // Contested system
        destinationSystemName: 'Sirius',
      });

      expect(screen.getByText('Safety Recommendations')).toBeInTheDocument();
      expect(
        screen.getByText('Contested zone - moderate risk of encounters')
      ).toBeInTheDocument();
    });

    it('should show general recommendations for all dangerous zones', () => {
      renderDangerWarningDialog();

      expect(
        screen.getByText('Consider cargo value vs. risk tolerance')
      ).toBeInTheDocument();
      expect(
        screen.getByText(
          'For a safer trip, open Routes and compare your wormhole connections'
        )
      ).toBeInTheDocument();
    });

    // Typed into the text, the name would outlive a rename of the button
    it.each([
      ['en', EN],
      ['es', ES],
      ['fr', FR],
    ])(
      'takes the Routes button name from the button in %s',
      (_id, messages) => {
        expect(messages['danger.warning.routeRec']).toContain('{routes}');
      }
    );
  });

  describe('User Interactions', () => {
    it('should call onProceed when "Accept Risk & Proceed" is clicked', () => {
      const mockOnProceed = vi.fn();
      renderDangerWarningDialog({
        destinationSystemId: 73, // Dangerous system
        destinationSystemName: '70 Ophiuchi A',
        onProceed: mockOnProceed,
      });

      const proceedButton = screen.getByText('Accept Risk & Proceed');
      fireEvent.click(proceedButton);

      expect(mockOnProceed).toHaveBeenCalledTimes(1);
    });

    it('should call onCancel when "Cancel Jump" is clicked', () => {
      const mockOnCancel = vi.fn();
      renderDangerWarningDialog({ onCancel: mockOnCancel });

      const cancelButton = screen.getByText('Cancel Jump');
      fireEvent.click(cancelButton);

      expect(mockOnCancel).toHaveBeenCalledTimes(1);
    });

    it('hides decorative icons from screen readers', () => {
      game.state.ship.cargo = [{ good: 'grain', qty: 10, buyPrice: 10 }];
      renderDangerWarningDialog();

      const icons = document.querySelectorAll('.factor-icon, .rec-icon');
      expect(icons.length).toBeGreaterThan(0);
      icons.forEach((icon) =>
        expect(icon.getAttribute('aria-hidden')).toBe('true')
      );
    });

    it('should call onCancel when Escape is pressed', () => {
      const mockOnCancel = vi.fn();
      renderDangerWarningDialog({ onCancel: mockOnCancel });

      fireEvent.keyDown(document, { key: 'Escape' });

      expect(mockOnCancel).toHaveBeenCalledTimes(1);
    });

    it('ignores a held Escape repeating', () => {
      const mockOnCancel = vi.fn();
      renderDangerWarningDialog({ onCancel: mockOnCancel });

      fireEvent.keyDown(document, { key: 'Escape', repeat: true });

      expect(mockOnCancel).not.toHaveBeenCalled();
    });

    it('keeps the Escape it closes on from later listeners', () => {
      const later = vi.fn();
      renderDangerWarningDialog();
      document.addEventListener('keydown', later);

      fireEvent.keyDown(document, { key: 'Escape' });
      document.removeEventListener('keydown', later);

      expect(later).not.toHaveBeenCalled();
    });

    it('leaves Escape to a modal stacked over it', () => {
      const mockOnCancel = vi.fn();
      const onModalClose = vi.fn();
      render(
        <GameProvider game={game}>
          <DangerWarningDialog
            destinationSystemId={73}
            destinationSystemName="70 Ophiuchi A"
            onProceed={vi.fn()}
            onCancel={mockOnCancel}
          />
          <Modal isOpen onClose={onModalClose} title="On top">
            <button type="button">OK</button>
          </Modal>
        </GameProvider>
      );

      fireEvent.keyDown(document, { key: 'Escape' });

      expect(onModalClose).toHaveBeenCalledTimes(1);
      expect(mockOnCancel).not.toHaveBeenCalled();
    });

    it('should call onCancel when close button (×) is clicked', () => {
      const mockOnCancel = vi.fn();
      renderDangerWarningDialog({ onCancel: mockOnCancel });

      const closeButton = screen.getByText('×');
      fireEvent.click(closeButton);

      expect(mockOnCancel).toHaveBeenCalledTimes(1);
    });

    it('should proceed directly for contested systems without confirmation', () => {
      const mockOnProceed = vi.fn();
      renderDangerWarningDialog({
        destinationSystemId: 7, // Contested system
        destinationSystemName: 'Sirius',
        onProceed: mockOnProceed,
      });

      const proceedButton = screen.getByText('Proceed');
      fireEvent.click(proceedButton);

      // Should call onProceed directly without confirmation
      expect(mockOnProceed).toHaveBeenCalledTimes(1);
    });

    it('should handle confirmation dialog interactions', () => {
      const mockOnProceed = vi.fn();
      renderDangerWarningDialog({
        destinationSystemId: 73, // Dangerous system
        onProceed: mockOnProceed,
      });

      // Click proceed button - should call onProceed directly
      const proceedButton = screen.getByText('Accept Risk & Proceed');
      fireEvent.click(proceedButton);

      expect(mockOnProceed).toHaveBeenCalledTimes(1);
    });
  });

  describe('Data Handling', () => {
    it('should handle missing ship condition data gracefully', () => {
      // Should not crash with default ship condition
      expect(() => {
        renderDangerWarningDialog();
      }).not.toThrow();

      expect(screen.getByText('Jump Warning')).toBeInTheDocument();
    });

    it('should handle empty cargo array', () => {
      // Ensure cargo is empty
      const state = game.state;
      state.ship.cargo = [];

      renderDangerWarningDialog();

      // Should not show cargo risk factor
      expect(
        screen.queryByText('Cargo value affects pirate encounter chance')
      ).not.toBeInTheDocument();
    });

    it('should handle missing upgrades array', () => {
      // Remove upgrades
      const state = game.state;
      state.ship.upgrades = [];

      renderDangerWarningDialog();

      // Should not show advanced sensors benefit
      expect(
        screen.queryByText('Your ship reduces pirate encounter chance')
      ).not.toBeInTheDocument();
    });
  });

  describe('Accessibility', () => {
    it('should have proper dialog structure', () => {
      renderDangerWarningDialog();

      // Should have dialog container with proper ID
      const dialog = document.getElementById('danger-warning-dialog');
      expect(dialog).toBeInTheDocument();
    });

    it('should have proper heading hierarchy', () => {
      renderDangerWarningDialog();

      // Should have h2 for main title
      const mainTitle = screen.getByRole('heading', { level: 2 });
      expect(mainTitle).toHaveTextContent('Jump Warning');

      // Should have h3 for sections
      const sectionHeadings = screen.getAllByRole('heading', { level: 3 });
      expect(sectionHeadings.length).toBeGreaterThan(0);
    });

    it('should have focusable buttons', () => {
      renderDangerWarningDialog();

      const proceedButton = screen.getByText('Accept Risk & Proceed');
      const cancelButton = screen.getByText('Cancel Jump');
      const closeButton = screen.getByText('×');

      expect(proceedButton).not.toBeDisabled();
      expect(cancelButton).not.toBeDisabled();
      expect(closeButton).not.toBeDisabled();
    });
  });

  // Without a backdrop, stars behind the warning stayed clickable mid-decision.
  it('blocks the starmap behind it with a backdrop that does not dismiss', () => {
    const onProceed = vi.fn();
    const onCancel = vi.fn();
    renderDangerWarningDialog({ onProceed, onCancel });

    const backdrop = screen.getByRole('alertdialog').closest('.modal-overlay');
    expect(backdrop).not.toBeNull();

    fireEvent.click(backdrop);
    expect(onProceed).not.toHaveBeenCalled();
    expect(onCancel).not.toHaveBeenCalled();
  });

  // The backdrop only blocks the pointer: keyboard focus must not stay on
  // (or Tab back to) controls behind the warning, like the station's Undock.
  it('moves keyboard focus into the warning and keeps Tab there', () => {
    renderDangerWarningDialog();
    const dialog = screen.getByRole('alertdialog');
    expect(dialog.contains(document.activeElement)).toBe(true);

    const outside = document.createElement('button');
    document.body.appendChild(outside);
    outside.focus();
    fireEvent.keyDown(outside, { key: 'Tab' });
    expect(dialog.contains(document.activeElement)).toBe(true);
    outside.remove();
  });
});
