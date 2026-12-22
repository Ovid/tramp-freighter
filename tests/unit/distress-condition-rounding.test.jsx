import { expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { DistressCallPanel } from '@features/danger/DistressCallPanel.jsx';
import { createWrapper } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';

it('colours life support by the percentage it shows', () => {
  const game = createRealGame();
  game.state.ship.lifeSupport = 74.6;
  render(
    <DistressCallPanel
      distressCall={{ type: 'stranded' }}
      onChoice={() => {}}
    />,
    { wrapper: createWrapper(game) }
  );
  expect(screen.getByText('75%')).toHaveClass('abundant');
});
