import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { FinancePanel } from '../../src/features/finance/FinancePanel.jsx';
// Accessible names keep a no-break space that text matching collapses, so
// role lookups use the raw amount and text lookups use creditText.
import { creditText } from '../credit-text.js';
import { formatCredits } from '../../src/game/utils/string-utils.js';

const mockGetDebtInfo = vi.fn();
const mockBorrowFromCole = vi.fn();
const mockMakeDebtPayment = vi.fn();
const mockValidateDebtPayment = vi.fn();

vi.mock('../../src/hooks/useGameEvent.js', () => {
  const hooks = {
    useGameEvent: vi.fn(),
  };
  return { ...hooks, useInGameEvent: hooks.useGameEvent };
});

vi.mock('../../src/hooks/useGameAction.js', () => ({
  useGameAction: vi.fn(() => ({
    getDebtInfo: mockGetDebtInfo,
    borrowFromCole: mockBorrowFromCole,
    makeDebtPayment: mockMakeDebtPayment,
    // No fee in these fixtures, so a quote pays what was asked
    quoteDebtPayment: (amount) =>
      amount > 0
        ? { success: true, amount, fee: 0 }
        : { success: false, reason: 'Invalid payment amount' },
    getDebtPaymentFee: () => 0,
    validateDebtPayment: mockValidateDebtPayment,
  })),
}));

const { useGameEvent } = await import('../../src/hooks/useGameEvent.js');

function makeDebtInfo(overrides = {}) {
  return {
    debt: 20000,
    lienRate: 0.05,
    interestRate: 0.03,
    interestDiscount: 0,
    nextInterestDay: 45,
    maxDraw: 5000,
    availableDrawTiers: [1000, 2500, 5000],
    ...overrides,
  };
}

function setDefaultHookValues({ debt = 20000, credits = 50000 } = {}) {
  useGameEvent.mockImplementation((eventName) => {
    switch (eventName) {
      case 'debtChanged':
        return debt;
      case 'creditsChanged':
        return credits;
      case 'financeChanged':
        return { heat: 10 };
      case 'timeChanged':
        return 15;
      default:
        return undefined;
    }
  });
}

describe('FinancePanel', () => {
  let consoleWarnSpy;
  let consoleErrorSpy;

  beforeEach(() => {
    vi.clearAllMocks();
    setDefaultHookValues();
    mockGetDebtInfo.mockReturnValue(makeDebtInfo());
    mockValidateDebtPayment.mockReturnValue({ valid: true, reason: null });
    consoleWarnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    consoleWarnSpy.mockRestore();
    consoleErrorSpy.mockRestore();
  });

  it('shows Cole’s goodwill discount beside the interest rate', () => {
    mockGetDebtInfo.mockReturnValue(makeDebtInfo({ interestDiscount: 0.1 }));
    render(<FinancePanel onClose={vi.fn()} />);
    expect(screen.getByText(/−10%, Cole's goodwill/)).toBeTruthy();
  });

  it('shows no goodwill note without a discount', () => {
    render(<FinancePanel onClose={vi.fn()} />);
    expect(screen.queryByText(/Cole's goodwill/)).toBeNull();
  });

  it('shows Marcus Cole, the lender', () => {
    const { container } = render(<FinancePanel onClose={vi.fn()} />);
    expect(container.querySelector('img.portrait')?.getAttribute('src')).toBe(
      '/portraits/npc/cole_sol.webp'
    );
  });

  // Beside the portrait, the note squeezed into a narrow column and made the
  // panel taller than a laptop screen
  it('puts the check-in note below the portrait, not beside it', () => {
    render(<FinancePanel onClose={vi.fn()} />);
    const note = screen.getByText(/Pay something before each check-in/);
    expect(note).not.toBeNull();
    expect(note.closest('.portrait-row')).toBeNull();
  });

  it('returns null when debtInfo is null (debt undefined)', () => {
    useGameEvent.mockImplementation((eventName) => {
      switch (eventName) {
        case 'debtChanged':
          return undefined;
        case 'creditsChanged':
          return 50000;
        case 'financeChanged':
          return { heat: 10 };
        case 'timeChanged':
          return 15;
        default:
          return undefined;
      }
    });

    const { container } = render(<FinancePanel onClose={vi.fn()} />);
    expect(container.innerHTML).toBe('');
  });

  it('returns null when finance is falsy', () => {
    useGameEvent.mockImplementation((eventName) => {
      switch (eventName) {
        case 'debtChanged':
          return 20000;
        case 'creditsChanged':
          return 50000;
        case 'financeChanged':
          return null;
        case 'timeChanged':
          return 15;
        default:
          return undefined;
      }
    });

    const { container } = render(<FinancePanel onClose={vi.fn()} />);
    expect(container.innerHTML).toBe('');
  });

  it('returns null when credits is undefined', () => {
    useGameEvent.mockImplementation((eventName) => {
      switch (eventName) {
        case 'debtChanged':
          return 20000;
        case 'creditsChanged':
          return undefined;
        case 'financeChanged':
          return { heat: 10 };
        case 'timeChanged':
          return 15;
        default:
          return undefined;
      }
    });

    const { container } = render(<FinancePanel onClose={vi.fn()} />);
    expect(container.innerHTML).toBe('');
  });

  it('renders debt overview with correct values', () => {
    render(<FinancePanel onClose={vi.fn()} />);

    expect(screen.getByText('Cole Credit Line')).toBeTruthy();
    expect(screen.getByText('Debt Overview')).toBeTruthy();
    expect(screen.getByText('5% of trade sales')).toBeTruthy();
    expect(screen.getByText('3% every 30 days')).toBeTruthy();
    // nextInterestDay 45, currentDay 15 => 30 days
    expect(screen.getByText('30 days')).toBeTruthy();
  });

  it('close button calls onClose', () => {
    const onClose = vi.fn();
    render(<FinancePanel onClose={onClose} />);

    fireEvent.click(screen.getByLabelText('Close finance panel'));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('renders payment buttons and disables them when the game refuses', () => {
    mockValidateDebtPayment.mockReturnValue({
      valid: false,
      reason: 'Not enough credits for this payment and its fee',
    });

    render(<FinancePanel onClose={vi.fn()} />);

    expect(screen.getByText('Make Payment')).toBeTruthy();

    const payButtons = screen.getAllByRole('button', { name: /^Pay ₡/ });
    // 3 tier buttons + 1 Pay All = 4
    const tierButtons = payButtons.filter(
      (btn) => !btn.textContent.includes('Pay All')
    );
    tierButtons.forEach((btn) => {
      expect(btn.disabled).toBe(true);
    });
  });

  it('offers only the tiers below the debt, leaving the rest to Pay All', () => {
    mockGetDebtInfo.mockReturnValue(makeDebtInfo({ debt: 4373 }));
    setDefaultHookValues({ debt: 4373 });

    render(<FinancePanel onClose={vi.fn()} />);

    const labels = screen
      .getAllByRole('button', { name: /^Pay / })
      .map((btn) => btn.textContent);
    expect(labels).toEqual([
      `Pay ${formatCredits(1000)}`,
      `Pay All (${formatCredits(4373)})`,
    ]);
  });

  it('drops a tier that Pay All, capped by credits, already pays', () => {
    mockGetDebtInfo.mockReturnValue(makeDebtInfo({ debt: 100000 }));
    setDefaultHookValues({ debt: 100000, credits: 5000 });

    render(<FinancePanel onClose={vi.fn()} />);

    const labels = screen
      .getAllByRole('button', { name: /^Pay / })
      .map((btn) => btn.textContent);
    expect(labels).toEqual([
      `Pay ${formatCredits(1000)}`,
      `Pay ${formatCredits(10000)}`,
      `Pay All (${formatCredits(5000)})`,
    ]);
  });

  it('offers no Pay All when there are no credits to pay with', () => {
    setDefaultHookValues({ debt: 20000, credits: 0 });

    render(<FinancePanel onClose={vi.fn()} />);

    expect(screen.queryByRole('button', { name: /^Pay All/ })).toBeNull();
  });

  it('clicking a payment button calls makeDebtPayment and shows success message', () => {
    mockMakeDebtPayment.mockReturnValue({ success: true, amount: 5000 });

    render(<FinancePanel onClose={vi.fn()} />);

    const pay5000 = screen.getByRole('button', {
      name: `Pay ${formatCredits(5000)}`,
    });
    fireEvent.click(pay5000);

    expect(mockMakeDebtPayment).toHaveBeenCalledWith(5000);
    expect(
      screen.getByText(`Paid ${creditText(5000)} toward debt`)
    ).toBeTruthy();
  });

  it('shows error message on failed payment', () => {
    mockMakeDebtPayment.mockReturnValue({
      success: false,
      reason: 'Insufficient credits',
    });

    render(<FinancePanel onClose={vi.fn()} />);

    const pay5000 = screen.getByRole('button', {
      name: `Pay ${formatCredits(5000)}`,
    });
    fireEvent.click(pay5000);

    expect(screen.getByText('Insufficient credits')).toBeTruthy();
  });

  it('borrow buttons call borrowFromCole and show success message', () => {
    mockBorrowFromCole.mockReturnValue({ success: true });

    render(<FinancePanel onClose={vi.fn()} />);

    const borrowBtn = screen.getByRole('button', {
      name: `Borrow ${formatCredits(2500)}`,
    });
    fireEvent.click(borrowBtn);

    expect(mockBorrowFromCole).toHaveBeenCalledWith(2500);
    expect(
      screen.getByText(`Borrowed ${creditText(2500)} from Cole`)
    ).toBeTruthy();
  });

  it('shows error message on failed borrow', () => {
    mockBorrowFromCole.mockReturnValue({
      success: false,
      reason: 'Maximum credit exceeded',
    });

    render(<FinancePanel onClose={vi.fn()} />);

    const borrowBtn = screen.getByRole('button', {
      name: `Borrow ${formatCredits(1000)}`,
    });
    fireEvent.click(borrowBtn);

    expect(screen.getByText('Maximum credit exceeded')).toBeTruthy();
  });

  it('Pay All button works correctly', () => {
    // credits=50000, debt=20000 => payAll pays min(50000,20000) = 20000
    mockMakeDebtPayment.mockReturnValue({ success: true, amount: 20000 });

    render(<FinancePanel onClose={vi.fn()} />);

    const payAllBtn = screen.getByRole('button', { name: /^Pay All/ });
    expect(payAllBtn).toHaveTextContent(creditText(20000));

    fireEvent.click(payAllBtn);
    expect(mockMakeDebtPayment).toHaveBeenCalledWith(20000);
  });

  it('shows debt paid in full message when payment equals total debt', () => {
    mockMakeDebtPayment.mockReturnValue({ success: true, amount: 20000 });

    render(<FinancePanel onClose={vi.fn()} />);

    const payAllBtn = screen.getByRole('button', { name: /^Pay All/ });
    fireEvent.click(payAllBtn);

    expect(screen.getByText('Debt paid in full!')).toBeTruthy();
  });

  it('does not render payment section when debt is 0', () => {
    mockGetDebtInfo.mockReturnValue(makeDebtInfo({ debt: 0 }));
    setDefaultHookValues({ debt: 0 });

    render(<FinancePanel onClose={vi.fn()} />);

    expect(screen.queryByText('Make Payment')).toBeNull();
    expect(screen.getByText('Emergency Credit')).toBeTruthy();
  });

  it("shows Cole's attention and the next check-in with payment status", () => {
    mockGetDebtInfo.mockReturnValue(
      makeDebtInfo({
        heat: 25,
        heatTier: 'medium',
        nextCheckpoint: 21,
        paidSinceCheckpoint: false,
      })
    );

    render(<FinancePanel onClose={vi.fn()} />);

    expect(screen.getByText('Medium (25/100)')).toBeTruthy();
    // nextCheckpoint 21, currentDay 15 => 6 days
    expect(screen.getByText('6 days · no payment yet')).toBeTruthy();
    expect(screen.getByText(/Missing a check-in/)).toBeTruthy();
  });

  it('shows next interest as N/A when debt is 0', () => {
    mockGetDebtInfo.mockReturnValue(makeDebtInfo({ debt: 0 }));
    setDefaultHookValues({ debt: 0 });

    render(<FinancePanel onClose={vi.fn()} />);

    expect(screen.getByText('N/A')).toBeTruthy();
  });

  it('hides the interest rate and its goodwill note when debt is 0', () => {
    mockGetDebtInfo.mockReturnValue(
      makeDebtInfo({ debt: 0, interestRate: 0, interestDiscount: 0.05 })
    );
    setDefaultHookValues({ debt: 0 });

    render(<FinancePanel onClose={vi.fn()} />);

    expect(screen.queryByText('Interest:')).toBeNull();
    expect(screen.queryByText(/Cole's goodwill/)).toBeNull();
  });
});
