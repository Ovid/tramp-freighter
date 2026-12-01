import { describe, it, expect, vi, beforeAll } from 'vitest';
import { render } from '@testing-library/react';
import { InstructionsModal } from '../../src/features/instructions/InstructionsModal.jsx';
import { ShipStatusPanel } from '../../src/features/ship-status/ShipStatusPanel.jsx';
import { CargoManifestPanel } from '../../src/features/cargo/CargoManifestPanel.jsx';
import { EndCredits } from '../../src/features/endgame/EndCredits.jsx';
import { TitleScreen } from '../../src/features/title-screen/TitleScreen';
import { createWrapper } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';

const SHIP = '/portraits/ship/tanaka_mk3.webp';
const noop = () => {};

const srcs = (container) =>
  [...container.querySelectorAll('img')].map((img) => img.getAttribute('src'));

const renderWithGame = (ui) =>
  render(ui, { wrapper: createWrapper(createRealGame()) });

// jsdom doesn't support Element.animate, which EndCredits scrolls with
beforeAll(() => {
  Element.prototype.animate = vi.fn(() => ({
    onfinish: null,
    cancel: vi.fn(),
  }));
});

describe('ship art', () => {
  it('shows the ship in the Your Ship briefing', () => {
    render(<InstructionsModal isOpen onClose={noop} />);
    // Modal portals out of the render container
    expect(srcs(document.body)).toContain(SHIP);
  });

  it('shows the ship beside the Ship Status heading', () => {
    const { container } = renderWithGame(<ShipStatusPanel onClose={noop} />);
    expect(srcs(container)).toContain(SHIP);
  });

  it('shows the ship beside the Cargo Manifest heading', () => {
    const { container } = renderWithGame(<CargoManifestPanel onClose={noop} />);
    expect(srcs(container)).toContain(SHIP);
  });

  it('shows the ship as its own cast photo in the credits', () => {
    const { container } = renderWithGame(
      <EndCredits onCreditsComplete={noop} />
    );
    expect(
      container.querySelector('.credits-cast-ship img')?.getAttribute('src')
    ).toBe(SHIP);
  });

  it('shows the key art behind the title menu', () => {
    const { container } = renderWithGame(<TitleScreen onStartGame={noop} />);
    expect(srcs(container)).toContain('/portraits/keyart/title.webp');
  });
});
