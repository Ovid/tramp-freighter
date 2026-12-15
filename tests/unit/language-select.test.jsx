import { readFileSync } from 'node:fs';

import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { getLocale } from '@i18n/index.js';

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
    fireEvent.click(
      screen.getByRole('combobox', { name: 'Language / Langue' })
    );
    fireEvent.click(screen.getByRole('option', { name: 'Français' }));
    expect(getLocale()).toBe('fr');
    expect(
      screen.getByRole('combobox', { name: 'Language / Langue' })
    ).toHaveTextContent('Français');
  });

  it('names each language in its own language for screen readers', () => {
    render(<LanguageSelect />);
    fireEvent.click(
      screen.getByRole('combobox', { name: 'Language / Langue' })
    );
    expect(screen.getByRole('option', { name: 'Français' })).toHaveAttribute(
      'lang',
      'fr'
    );
  });

  it('keeps its label on one line beside the full-width list', () => {
    const css = readFileSync(
      'src/components/LanguageSelect.module.css',
      'utf8'
    );
    expect(css).toMatch(/\.label\s*\{[^}]*flex-shrink:\s*0/);
  });

  describe('is offered', () => {
    const picker = () => screen.getByLabelText('Language / Langue');

    it('on the title screen', () => {
      render(<TitleScreen onStartGame={vi.fn()} />, {
        wrapper: createWrapper(createRealGame()),
      });
      expect(picker()).toBeInTheDocument();
    });

    it('in the starmap settings', () => {
      render(
        <CameraControls
          cameraState={{ boundaryVisible: true }}
          onZoomIn={vi.fn()}
          onZoomOut={vi.fn()}
          onToggleBoundary={vi.fn()}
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
    fireEvent.click(
      screen.getByRole('combobox', { name: 'Language / Langue' })
    );
    fireEvent.click(screen.getByRole('option', { name: 'Français' }));
    expect(screen.getByText('Nouvelle partie')).toBeInTheDocument();
    expect(
      screen.getByText('Simulation commerciale du secteur Sol')
    ).toBeInTheDocument();
  });
});
