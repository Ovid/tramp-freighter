import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { FakeAudioContext, loadWithFakeAudio } from '../fake-audio-context.js';

let sound;
let SoundModal;
let CameraControls;
let TitleScreen;
let ShipNamingDialog;
let utils;
let createRealGame;

beforeEach(async () => {
  [
    sound,
    { SoundModal },
    { CameraControls },
    { TitleScreen },
    { ShipNamingDialog },
    utils,
    { createRealGame },
  ] = await loadWithFakeAudio(() =>
    Promise.all([
      import('@/sound/index.js'),
      import('@features/sound/SoundModal.jsx'),
      import('@features/navigation/CameraControls.jsx'),
      import('@features/title-screen/TitleScreen.jsx'),
      import('@features/title-screen/ShipNamingDialog.jsx'),
      import('../react-test-utils.jsx'),
      import('../test-utils.js'),
    ])
  );
});

afterEach(() => vi.unstubAllGlobals());

const sources = () => FakeAudioContext.instances.flatMap((c) => c.sources);
const alertCalls = () => sources().filter((s) => s.frequency === 622).length;
const checkbox = (name) => screen.getByRole('checkbox', { name });
const renderControls = (isMobile) =>
  render(
    <CameraControls
      cameraState={{ boundaryVisible: false, regionsVisible: false }}
      onZoomIn={() => {}}
      onZoomOut={() => {}}
      onToggleBoundary={() => {}}
      onToggleRegions={() => {}}
    />,
    {
      wrapper: utils.createWrapper(createRealGame(), {
        isMobile,
        starmap: utils.noopStarmap,
      }),
    }
  );
const pressSound = () => {
  const button = screen.getByRole('button', { name: 'Sound...' });
  // fireEvent moves no focus, and closing the dialog should return it here
  button.focus();
  fireEvent.click(button);
};
const dialog = () => screen.queryByRole('dialog', { name: 'Sound' });
const openDialog = () => render(<SoundModal isOpen onClose={() => {}} />);

describe('Sound dialog', () => {
  it('shows every sound on except background, at 50%', () => {
    openDialog();
    for (const name of [
      'Button clicks',
      'Jump',
      'Docking and undocking',
      'Encounter alert',
    ]) {
      expect(checkbox(name)).toBeChecked();
    }
    expect(checkbox('Background')).not.toBeChecked();
    const volume = screen.getByRole('slider', { name: 'Volume' });
    expect(volume).toHaveValue('50');
    expect(volume).toHaveAttribute('aria-valuetext', '50%');
  });

  it('saves a change at once', () => {
    openDialog();
    fireEvent.click(checkbox('Jump'));
    expect(checkbox('Jump')).not.toBeChecked();
    expect(sound.getSoundSettings().jump).toBe(false);
  });

  it('plays a sample when a switch goes on', () => {
    openDialog();
    fireEvent.click(checkbox('Encounter alert'));
    expect(alertCalls()).toBe(0);
    fireEvent.click(checkbox('Encounter alert'));
    expect(alertCalls()).toBeGreaterThan(0);
  });

  it('plays no sample when a switch goes off', () => {
    openDialog();
    for (const box of screen.getAllByRole('checkbox', { checked: true })) {
      fireEvent.click(box);
    }
    expect(sources()).toEqual([]);
  });

  it('changes the volume and ticks at the new level', () => {
    sound.setSoundSetting('click', false);
    openDialog();
    const volume = screen.getByRole('slider', { name: 'Volume' });
    fireEvent.change(volume, { target: { value: '20' } });
    expect(sound.getSoundSettings().volume).toBe(20);
    expect(volume).toHaveAttribute('aria-valuetext', '20%');
    const ticks = sources().filter((s) => s.kind === 'noise');
    expect(ticks).toHaveLength(1);
    // The volume glides to its new level, and an earlier tick is heard at the
    // old one
    expect(ticks[0].startedAt).toBeCloseTo(0.15);
  });

  it('opens from desktop Settings', () => {
    renderControls(false);
    fireEvent.click(screen.getByRole('button', { name: 'Toggle settings' }));
    pressSound();
    expect(dialog()).toBeInTheDocument();
  });

  // Settings closes on a press outside it, and the dialog is outside it
  it('leaves desktop Settings open while the dialog is used and closed', () => {
    renderControls(false);
    fireEvent.click(screen.getByRole('button', { name: 'Toggle settings' }));
    pressSound();
    fireEvent.mouseDown(checkbox('Jump'));
    fireEvent.click(checkbox('Jump'));
    expect(checkbox('Jump')).not.toBeChecked();
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(dialog()).toBeNull();
    expect(screen.getByRole('button', { name: 'Sound...' })).toHaveFocus();
  });

  it('opens from phone Settings', () => {
    renderControls(true);
    fireEvent.click(screen.getByRole('button', { name: 'Settings' }));
    pressSound();
    expect(dialog()).toBeInTheDocument();
  });

  it('is not offered on the title screen', () => {
    render(<TitleScreen onStartGame={() => {}} />, {
      wrapper: utils.createWrapper(createRealGame()),
    });
    expect(screen.queryByRole('button', { name: 'Sound...' })).toBeNull();
  });

  it('opens over the ship naming dialog, and closes back to it', () => {
    render(<ShipNamingDialog onSubmit={() => {}} />);
    const ship = screen.getByRole('textbox', { name: "Your ship's name" });
    fireEvent.change(ship, { target: { value: 'Persephone' } });
    pressSound();
    expect(dialog()).toBeInTheDocument();
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(dialog()).toBeNull();
    expect(screen.getByRole('button', { name: 'Sound...' })).toHaveFocus();
    expect(ship).toHaveValue('Persephone');
  });
});
