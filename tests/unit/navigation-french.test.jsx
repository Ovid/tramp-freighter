import { describe, it, expect, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { setLocale } from '@i18n/index.js';
import { CameraControls } from '@features/navigation/CameraControls.jsx';
import { MobileCameraToolbar } from '@features/navigation/MobileCameraToolbar.jsx';
import { RotationSpeedSlider } from '@features/navigation/RotationSpeedSlider.jsx';
import { SystemPanel } from '@features/navigation/SystemPanel.jsx';
import { createWrapper, noopStarmap } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';

/** @param {import('react').ReactElement} ui */
function renderFrench(ui) {
  setLocale('fr');
  const game = createRealGame();
  render(ui, { wrapper: createWrapper(game, { starmap: noopStarmap }) });
}

describe('starmap UI in French', () => {
  afterEach(cleanup);

  it('CameraControls', () => {
    renderFrench(
      <CameraControls
        cameraState={{ boundaryVisible: true, regionsVisible: false }}
        onZoomIn={() => {}}
        onZoomOut={() => {}}
        onToggleBoundary={() => {}}
        onToggleRegions={() => {}}
      />
    );
    fireEvent.click(
      screen.getByRole('button', { name: 'Afficher les réglages' })
    );
    expect(screen.getByText('Rotation des étoiles')).toBeTruthy();
    fireEvent.click(
      screen.getByRole('combobox', { name: 'Trouver un système stellaire' })
    );
    expect(
      screen.getByRole('option', { name: /Étoile de Barnard/ })
    ).toBeTruthy();
  });

  it('MobileCameraToolbar', () => {
    renderFrench(
      <MobileCameraToolbar
        onZoomIn={() => {}}
        onZoomOut={() => {}}
        onFindStar={() => {}}
        toggles={[
          {
            labelKey: 'navigation.cameraControls.antimatter',
            checked: false,
            onToggle: () => {},
          },
        ]}
        rotationSpeed={0}
        onRotationSpeedChange={() => {}}
      />
    );
    fireEvent.click(screen.getByRole('button', { name: 'Réglages' }));
    expect(screen.getByLabelText('Antimatière')).toBeTruthy();
    expect(screen.getByText('Chercher…')).toBeTruthy();
  });

  it('RotationSpeedSlider', () => {
    setLocale('fr');
    render(<RotationSpeedSlider value={2} onChange={() => {}} />);
    expect(
      screen
        .getByLabelText('Rotation des étoiles')
        .getAttribute('aria-valuetext')
    ).toBe('2 degrés par seconde');
  });

  it('SystemPanel', () => {
    renderFrench(
      <SystemPanel
        viewingSystemId={4}
        onClose={() => {}}
        onJumpStart={() => {}}
        onJumpComplete={() => {}}
      />
    );
    expect(
      screen.getByRole('heading', { name: 'Étoile de Barnard' })
    ).toBeTruthy();
    expect(screen.getByText('Durée du saut :')).toBeTruthy();
    expect(screen.getByText('Sauter vers le système')).toBeTruthy();
  });
});
