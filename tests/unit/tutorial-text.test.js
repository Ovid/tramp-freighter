import { describe, it, expect } from 'vitest';
import { tutorialMessages } from '@/features/tutorial/tutorialText.js';

const IN_ORBIT = {
  atStation: false,
  isMobile: false,
  compactHud: false,
  stationPanelOpen: false,
  panel: null,
  atSol: true,
};
const keysFor = (step, where = {}) =>
  tutorialMessages({ step, ...IN_ORBIT, ...where }).map((key) =>
    key.replace('tutorial.', '')
  );
const DOCKED = { atStation: true };
const PHONE = { isMobile: true };

describe('the words for each tutorial step', () => {
  it('dock: on a phone, the bar comes first', () => {
    expect(keysFor('dock')).toEqual(['dock']);
    expect(keysFor('dock', PHONE)).toEqual(['openBar', 'dock']);
    expect(keysFor('dock', { ...PHONE, panel: 'current' })).toEqual([
      'closePanel',
      'dock',
    ]);
  });

  it('finance: from orbit, dock first', () => {
    expect(keysFor('finance', DOCKED)).toEqual(['finance']);
    expect(keysFor('finance', { ...DOCKED, ...PHONE })).toEqual(['finance']);
    expect(keysFor('finance')).toEqual(['dockFirst', 'finance']);
    expect(keysFor('finance', PHONE)).toEqual(['openBar', 'dockFirst']);
  });

  it('buy: suggests medicine only at Sol', () => {
    expect(keysFor('buy', DOCKED)).toEqual([
      'buy',
      'buyMedicine',
      'buyRestricted',
    ]);
    expect(keysFor('buy', { ...DOCKED, atSol: false })).toEqual([
      'buy',
      'buyRestricted',
    ]);
    expect(keysFor('buy')).toEqual([
      'dockFirst',
      'buy',
      'buyMedicine',
      'buyRestricted',
    ]);
    expect(keysFor('buy', PHONE)).toEqual(['openBar', 'dockFirst']);
  });

  it('pick: names only the next button on the way to the list', () => {
    expect(keysFor('pick', { ...DOCKED, atSol: false })).toEqual([
      'systemInfo',
    ]);
    expect(keysFor('pick')).toEqual([
      'systemInfo',
      'pickMedicine',
      'pickPanel',
    ]);
    expect(keysFor('pick', { atSol: false })).toEqual([
      'systemInfo',
      'pickPanel',
    ]);
    // Medicine is named before the list of systems opens, because opening it
    // shrinks the box; a fourth paragraph would push it out of sight on a small
    // phone
    expect(keysFor('pick', PHONE)).toEqual([
      'openBar',
      'systemInfo',
      'pickMedicine',
    ]);
    expect(keysFor('pick', { ...PHONE, atSol: false })).toEqual([
      'openBar',
      'systemInfo',
    ]);
    expect(keysFor('pick', { ...PHONE, panel: 'current' })).toEqual([
      'pickFromList',
      'pickMedicine',
      'pickPanel',
    ]);
    expect(keysFor('pick', { ...PHONE, panel: 'other' })).toEqual([
      'closePanel',
      'systemInfo',
      'pickMedicine',
    ]);
  });

  // On a phone the box is shrunk by the time the list of systems is open
  it('pick: says where medicine is allowed before leaving the station', () => {
    expect(keysFor('pick', DOCKED)).toEqual(['systemInfo', 'pickMedicine']);
    expect(keysFor('pick', { ...DOCKED, ...PHONE })).toEqual([
      'openBar',
      'systemInfo',
      'pickMedicine',
    ]);
  });

  it('pick: at the station, gets the player to the bar Routes is in', () => {
    const narrow = { ...DOCKED, compactHud: true, atSol: false };
    expect(keysFor('pick', narrow)).toEqual(['openBar', 'systemInfo']);
    // Buying completes the step before this one with Trade still open, and
    // an open panel disables the bar
    expect(keysFor('pick', { ...narrow, stationPanelOpen: true })).toEqual([
      'closePanel',
      'systemInfo',
    ]);
  });

  // Beside the full HUD, the panel or the box itself covers Routes at many
  // window sizes. Closing the panel moves the box off it.
  it.each(['pick', 'jump'])(
    '%s: closes an open station panel before naming Routes',
    (step) => {
      expect(
        keysFor(step, { ...DOCKED, atSol: false, stationPanelOpen: true })
      ).toEqual(['closePanelFirst', 'systemInfo']);
    }
  );

  it('jump: finds a connected system first when none is on screen', () => {
    expect(keysFor('jump', { panel: 'connected' })).toEqual(['jump']);
    expect(keysFor('jump', { ...PHONE, panel: 'connected' })).toEqual(['jump']);
    expect(keysFor('jump')).toEqual(['systemInfo']);
    expect(keysFor('jump', PHONE)).toEqual(['openBar', 'systemInfo']);
    expect(keysFor('jump', { panel: 'current' })).toEqual(['pickFromList']);
    expect(keysFor('jump', DOCKED)).toEqual(['systemInfo']);
  });

  it('sell: from orbit, dock first', () => {
    expect(keysFor('sell', DOCKED)).toEqual(['sell']);
    expect(keysFor('sell')).toEqual(['dockFirst', 'sell']);
    expect(keysFor('sell', PHONE)).toEqual(['openBar', 'dockFirst']);
  });

  it('wrap_up: says the buttons are on the map only where it hides them', () => {
    expect(keysFor('wrap_up')).toEqual(['wrapUp']);
    expect(keysFor('wrap_up', PHONE)).toEqual(['wrapUp']);
    expect(keysFor('wrap_up', DOCKED)).toEqual(['wrapUp']);
    expect(keysFor('wrap_up', { ...DOCKED, ...PHONE })).toEqual([
      'wrapUp',
      'wrapUpUndock',
    ]);
    // Selling completes the step before this one with Trade still open, over
    // the Undock button
    expect(
      keysFor('wrap_up', { ...DOCKED, ...PHONE, stationPanelOpen: true })
    ).toEqual(['wrapUp', 'closePanelFirst', 'wrapUpUndock']);
    // A phone's system panel fills the screen
    expect(keysFor('wrap_up', { ...PHONE, panel: 'current' })).toEqual([
      'wrapUp',
      'wrapUpOnMap',
    ]);
    expect(keysFor('wrap_up', { panel: 'current' })).toEqual(['wrapUp']);
  });
});
