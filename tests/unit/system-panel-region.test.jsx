import { describe, it, expect, afterEach } from 'vitest';
import { render, cleanup } from '@testing-library/react';
import { SystemPanel } from '@features/navigation/SystemPanel.jsx';
import { REGION_TRADE } from '@game/constants/economy.js';
import { REGION_MEMBERS } from '@game/data/region-data.js';
import { goodName } from '@game/utils/display-names.js';
import { createWrapper, noopStarmap } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';

function renderPanel(id) {
  const game = createRealGame();
  return render(
    <SystemPanel
      viewingSystemId={id}
      onClose={() => {}}
      onJumpStart={() => {}}
      onJumpComplete={() => {}}
    />,
    { wrapper: createWrapper(game, { starmap: noopStarmap }) }
  );
}

describe('System panel region line', () => {
  afterEach(cleanup);

  // Star 2 is Alpha Centauri B, a companion of the Centauri primary
  const cases = [
    ...Object.entries(REGION_MEMBERS).map(([region, ids]) => [region, ids[0]]),
    ['centauri_cluster', 2],
  ];

  it.each(cases)(
    '%s (star %i) names the region and its goods',
    (region, id) => {
      const { container } = renderPanel(id);
      const text = container.textContent.toLowerCase();
      const { cheap, dear } = REGION_TRADE[region];
      expect(text).toContain(goodName(cheap).toLowerCase());
      expect(text).toContain(goodName(dear).toLowerCase());
      expect(
        container
          .querySelector(`img[src$="icon/region_${region}.webp"]`)
          ?.getAttribute('src')
      ).toBeTruthy();
    }
  );

  it('names the region', () => {
    const { container } = renderPanel(1);
    expect(container.textContent).toContain('Centauri Cluster');
    expect(container.textContent).toContain('frontier farms');
  });
});
