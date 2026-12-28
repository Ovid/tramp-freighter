import { describe, expect, it } from 'vitest';

import { VIEW_MODES } from '@/view-modes.js';

describe('VIEW_MODES', () => {
  it('names every view mode by its own string', () => {
    expect(VIEW_MODES).toEqual({
      TITLE: 'TITLE',
      SHIP_NAMING: 'SHIP_NAMING',
      ORBIT: 'ORBIT',
      STATION: 'STATION',
      ENCOUNTER: 'ENCOUNTER',
      SHIP_LOST: 'SHIP_LOST',
      PAVONIS_RUN: 'PAVONIS_RUN',
      EPILOGUE: 'EPILOGUE',
    });
  });
});
