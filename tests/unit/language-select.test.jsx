import { readFileSync } from 'node:fs';

import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { getLocale, setLocale } from '@i18n/index.js';

import { LanguageSelect } from '@components/LanguageSelect.jsx';
import { CameraControls } from '@features/navigation/CameraControls.jsx';
import { MobileCameraToolbar } from '@features/navigation/MobileCameraToolbar.jsx';
import { TitleScreen } from '@features/title-screen/TitleScreen.jsx';

import { createWrapper, noopStarmap } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';

describe('LanguageSelect', () => {
  it('switches the game to French from the game-styled list', () => {
    const { container } = render(<LanguageSelect />);
    // A native select opens as an OS-styled menu that CSS cannot reach
    expect(container.querySelector('select')).toBeNull();
    fireEvent.click(screen.getByRole('combobox', { name: 'Language' }));
    fireEvent.click(screen.getByRole('option', { name: 'Français' }));
    expect(getLocale()).toBe('fr');
    // Once French, the picker is named in French and shows the new choice
    expect(screen.getByRole('combobox', { name: 'Langue' })).toHaveTextContent(
      'Français'
    );
  });

  it('names each language in its own language for screen readers', () => {
    render(<LanguageSelect />);
    fireEvent.click(screen.getByRole('combobox', { name: 'Language' }));
    expect(screen.getByRole('option', { name: 'Français' })).toHaveAttribute(
      'lang',
      'fr'
    );
  });

  it('marks itself with a globe, which reads in any language', () => {
    const { container } = render(<LanguageSelect />);
    // Text in two languages stops working once there are more than two
    expect(screen.queryByText(/Langue/)).toBeNull();
    expect(container.querySelector('svg[aria-hidden="true"]')).not.toBeNull();
  });

  it('is named in the current language', () => {
    setLocale('fr');
    render(<LanguageSelect />);
    expect(
      screen.getByRole('combobox', { name: 'Langue' })
    ).toBeInTheDocument();
  });

  it('keeps the globe whole beside the full-width list', () => {
    const css = readFileSync(
      'src/components/LanguageSelect.module.css',
      'utf8'
    );
    expect(css).toMatch(/\.globe\s*\{[^}]*flex-shrink:\s*0/);
  });

  describe('is offered', () => {
    const picker = () => screen.getByLabelText('Language');

    it('on the title screen', () => {
      render(<TitleScreen onStartGame={vi.fn()} />, {
        wrapper: createWrapper(createRealGame()),
      });
      expect(picker()).toBeInTheDocument();
    });

    it('in the starmap settings', () => {
      render(
        <CameraControls
          cameraState={{ boundaryVisible: true, regionsVisible: false }}
          onZoomIn={vi.fn()}
          onZoomOut={vi.fn()}
          onToggleBoundary={vi.fn()}
          onToggleRegions={vi.fn()}
        />,
        { wrapper: createWrapper(createRealGame(), { starmap: noopStarmap }) }
      );
      fireEvent.click(screen.getByLabelText('Toggle settings'));
      expect(picker()).toBeInTheDocument();
    });

    it('in the mobile settings popover', () => {
      render(
        <MobileCameraToolbar
          onZoomIn={vi.fn()}
          onZoomOut={vi.fn()}
          onFindStar={vi.fn()}
          starOptions={[]}
          toggles={{}}
          onToggle={vi.fn()}
        />
      );
      fireEvent.click(screen.getByLabelText('Settings'));
      expect(picker()).toBeInTheDocument();
    });
  });

  it('turns the title screen French', () => {
    render(<TitleScreen onStartGame={vi.fn()} />, {
      wrapper: createWrapper(createRealGame()),
    });
    fireEvent.click(screen.getByRole('combobox', { name: 'Language' }));
    fireEvent.click(screen.getByRole('option', { name: 'Français' }));
    expect(screen.getByText('Nouvelle partie')).toBeInTheDocument();
    expect(
      screen.getByText(
        'Un vieux cargo, une lourde dette et un ciel à traverser'
      )
    ).toBeInTheDocument();
  });
});
