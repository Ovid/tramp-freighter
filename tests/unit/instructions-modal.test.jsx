import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { InstructionsModal } from '../../src/features/instructions/InstructionsModal.jsx';

describe('InstructionsModal', () => {
  afterEach(() => {
    cleanup();
  });

  it('should not render when isOpen is false', () => {
    render(<InstructionsModal isOpen={false} onClose={() => {}} />);
    expect(screen.queryByText("Captain's Briefing")).not.toBeInTheDocument();
  });

  it('describes 135 real stars in 99 systems', () => {
    render(<InstructionsModal isOpen={true} onClose={() => {}} />);
    expect(screen.getByText(/135 real stars in 99 systems/)).toBeTruthy();
  });

  it('The Science names the three stars Gaia moved past 20 light-years', () => {
    render(<InstructionsModal isOpen={true} onClose={() => {}} />);
    const text = screen.getByText(/Gaia/).textContent;
    expect(text).toMatch(/LP 944-20/);
    expect(text).toMatch(/Wolf 1481/);
    expect(text).toMatch(/L 674-15/);
    expect(text).toMatch(/added 18 neighbors that newer surveys placed/);
  });

  it('should render all sections when isOpen is true', () => {
    render(<InstructionsModal isOpen={true} onClose={() => {}} />);
    expect(screen.getByText("Captain's Briefing")).toBeInTheDocument();
    expect(screen.getByText('Your Goal')).toBeInTheDocument();
    expect(screen.getByText('Navigation')).toBeInTheDocument();
    expect(screen.getByText('Your Ship')).toBeInTheDocument();
    expect(screen.getByText('Stations')).toBeInTheDocument();
    expect(screen.getByText('The Science')).toBeInTheDocument();
  });

  it('should display ship name and mention Ship Status in Your Ship section', () => {
    render(
      <InstructionsModal isOpen={true} onClose={() => {}} shipName="Wanderer" />
    );
    expect(screen.getByText('Your Ship')).toBeInTheDocument();
    expect(screen.getByText(/Wanderer/)).toBeInTheDocument();
    expect(screen.getByText(/Ship Status/)).toBeInTheDocument();
  });

  // A flex row keeps the text in a column beside the art, which leaves the
  // space under the art empty in a narrow modal
  it('floats the ship art so the text wraps around it', () => {
    render(<InstructionsModal isOpen={true} onClose={() => {}} />);
    const art = document.querySelector('img[src$="/ship/tanaka_mk3.webp"]');
    expect(art?.classList.contains('ship-art')).toBe(true);
    expect(art?.closest('.portrait-row')).toBeNull();
  });

  it('should call onClose when close button is clicked', () => {
    const onClose = vi.fn();
    render(<InstructionsModal isOpen={true} onClose={onClose} />);
    fireEvent.click(screen.getByLabelText('Close modal'));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('should call onClose when Escape key is pressed', () => {
    const onClose = vi.fn();
    render(<InstructionsModal isOpen={true} onClose={onClose} />);
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
