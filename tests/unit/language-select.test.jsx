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
  it('switches the game to French', () => {
    render(<LanguageSelect />);
    fireEvent.change(screen.getByLabelText('Language / Langue'), {
      target: { value: 'fr' },
    });
    expect(getLocale()).toBe('fr');
    expect(screen.getByLabelText('Language / Langue')).toHaveValue('fr');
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
    fireEvent.change(screen.getByLabelText('Language / Langue'), {
      target: { value: 'fr' },
    });
    expect(screen.getByText('Nouvelle partie')).toBeInTheDocument();
    expect(
      screen.getByText('Simulation commerciale du secteur Sol')
    ).toBeInTheDocument();
  });
});
