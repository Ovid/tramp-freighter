import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render as rtlRender, screen, fireEvent } from '@testing-library/react';
import { MissionCompleteNotifier } from '../../src/features/missions/MissionCompleteNotifier.jsx';
import { createWrapper } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';

const mockCompleteMission = vi.fn(() => ({
  success: true,
  rewards: { credits: 216 },
}));
const mockGetCompletableMissions = vi.fn(() => [
  {
    id: 'delivery_001',
    type: 'delivery',
    title: 'Cargo Run: parts to Sirius A',
    requirements: { cargo: 'parts', quantity: 24, destination: 'Sirius A' },
    rewards: { credits: 216 },
    grossCredits: 216,
  },
]);

const mockCalculateTradeWithholding = vi.fn((amount) => ({
  withheld: 0,
  playerReceives: amount,
}));

let game;
const render = (ui) => rtlRender(ui, { wrapper: createWrapper(game) });

describe('MissionCompleteNotifier', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    game = createRealGame();
    vi.spyOn(game, 'completeMission').mockImplementation(mockCompleteMission);
    vi.spyOn(game, 'getCompletableMissions').mockImplementation(
      mockGetCompletableMissions
    );
    vi.spyOn(game, 'calculateTradeWithholding').mockImplementation(
      mockCalculateTradeWithholding
    );
  });

  it('should auto-show completion dialog when completable missions exist on dock', () => {
    render(<MissionCompleteNotifier />);
    expect(screen.getByText('Job Complete!')).toBeInTheDocument();
    expect(
      screen.getByText(/Cargo Run: parts to Sirius A/)
    ).toBeInTheDocument();
    expect(screen.getByText(/216/)).toBeInTheDocument();
  });

  it('should call completeMission when player confirms', () => {
    render(<MissionCompleteNotifier />);
    const completeBtn = screen.getByText('Collect Payment');
    fireEvent.click(completeBtn);
    expect(mockCompleteMission).toHaveBeenCalledWith('delivery_001');
  });

  it('should render nothing when no completable missions exist', () => {
    mockGetCompletableMissions.mockReturnValue([]);
    const { container } = render(<MissionCompleteNotifier />);
    expect(container.innerHTML).toBe('');
  });
});
