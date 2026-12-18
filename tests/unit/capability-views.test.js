import { describe, expect, it } from 'vitest';
import { BaseManager } from '@game/state/managers/base-manager.js';

// A manager writes only its own slice, through getOwnState. Everything else a
// capability hands it is read-only, whatever the capability is called.

describe('capability results are read-only views', () => {
  it('whatever the capability is named', () => {
    const live = { credits: 100 };
    const manager = new BaseManager({ findPlayer: () => live });

    expect(() => {
      manager.capabilities.findPlayer().credits = 0;
    }).toThrow(TypeError);
    expect(live.credits).toBe(100);
  });

  it('including the functions of an API object such as dialogueApi', () => {
    const live = { rep: 10 };
    const manager = new BaseManager({ dialogueApi: { findNPC: () => live } });

    expect(() => {
      manager.capabilities.dialogueApi.findNPC().rep = 0;
    }).toThrow(TypeError);
    expect(live.rep).toBe(10);
  });
});
