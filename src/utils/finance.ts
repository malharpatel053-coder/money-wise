import type {
  BudgetSettings,
  CategorySlice,
  DailyFlowPoint,
  DashboardSummary,
  GoalProgress,
  Milestone,
  NeedLevel,
  SaverScoreFactor,
  SaverScoreResult,
  SavingsGoal,
  SmartAlert,
  Transaction,
  TransactionFilters,
} from '../types/finance';
import {
  addDaysISO,
  diffDaysISO,
  formatShortDay,
  getThisMonthBounds,
  getThisWeekBounds,
  isValidISODate,
} from './dates';

const CATEGORY_COLORS: Record<string, string> = {
  'Food & Snacks': '#4dff8e',
  Travel: '#38bdf8',
  'Books & Stationery': '#fbbf24',
  Miscellaneous: '#f472b6',
  Entertainment: '#a78bfa',
  'Supplies & Tech': '#2dd4bf',
  'Other Expense': '#94a3b8',
};

const FALLBACK_COLORS = [
  '#4dff8e',
  '#38bdf8',
  '#fbbf24',
  '#f472b6',
  '#a78bfa',
  '#2dd4bf',
  '#94a3b8',
];

export function getCategoryColor(category: string, index = 0): string {
  return CATEGORY_COLORS[category] ?? FALLBACK_COLORS[index % FALLBACK_COLORS.length];
}

export function getDefaultNeedLevel(category: string): NeedLevel {
  if (
    category === 'Books & Stationery' ||
    category === 'Travel' ||
    category === 'Supplies & Tech'
  ) {
    return 'needed';
  }
  return 'not_needed';
}

export function getEffectiveNeedLevel(tx: Pick<Transaction, 'category' | 'needLevel'>): NeedLevel {
  return tx.needLevel ?? getDefaultNeedLevel(tx.category);
}

export function formatINR(amount: number): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  const hasDecimals = Math.abs(safe % 1) > 0.001;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: hasDecimals ? 2 : 0,
    maximumFractionDigits: hasDecimals ? 2 : 0,
  }).format(safe);
}

export interface TransactionValidationResult {
  valid: boolean;
  errors: Partial<Record<'date' | 'type' | 'category' | 'amount' | 'note', string>>;
  parsedAmount?: number;
}

export function validateTransactionInput(
  input: {
    date: string;
    type: string;
    category: string;
    amount: string | number;
    note: string;
  },
  todayISO: string
): TransactionValidationResult {
  const errors: TransactionValidationResult['errors'] = {};

  const trimmedDate = String(input.date ?? '').trim();
  if (!trimmedDate) {
    errors.date = 'Please choose a transaction date.';
  } else if (!isValidISODate(trimmedDate)) {
    errors.date = 'Enter a valid calendar date.';
  } else if (trimmedDate < '2000-01-01') {
    errors.date = 'Date must be on or after 1 Jan 2000.';
  } else if (trimmedDate > todayISO) {
    errors.date = 'Transaction date cannot be in the future.';
  }

  if (input.type !== 'in' && input.type !== 'out') {
    errors.type = 'Choose Money In or Money Out.';
  }

  const trimmedCategory = String(input.category ?? '').trim();
  if (!trimmedCategory) {
    errors.category = 'Please select a category.';
  }

  const rawAmount = String(input.amount ?? '').trim();
  const parsedAmount = Number(rawAmount);
  if (!rawAmount) {
    errors.amount = 'Please enter an amount in ₹.';
  } else if (!Number.isFinite(parsedAmount) || Number.isNaN(parsedAmount)) {
    errors.amount = 'Enter a valid numeric amount.';
  } else if (parsedAmount <= 0) {
    errors.amount = 'Amount must be greater than ₹0.';
  } else if (parsedAmount > 10_000_000) {
    errors.amount = 'Amount cannot exceed ₹1,00,00,000.';
  }

  const trimmedNote = String(input.note ?? '').trim();
  if (trimmedNote.length > 120) {
    errors.note = 'Note must be 120 characters or fewer.';
  }

  const valid = Object.keys(errors).length === 0;
  return {
    valid,
    errors,
    parsedAmount: valid ? Math.round(parsedAmount * 100) / 100 : undefined,
  };
}

export interface GoalValidationResult {
  valid: boolean;
  errors: Partial<Record<'title' | 'targetAmount' | 'targetDate', string>>;
  parsedAmount?: number;
}

export function validateGoalInput(
  input: {
    title: string;
    targetAmount: string | number;
    targetDate: string;
  },
  todayISO: string
): GoalValidationResult {
  const errors: GoalValidationResult['errors'] = {};

  const trimmedTitle = String(input.title ?? '').trim();
  if (!trimmedTitle) {
    errors.title = 'Enter what you are saving for.';
  } else if (trimmedTitle.length > 60) {
    errors.title = 'Goal name must be 60 characters or fewer.';
  }

  const rawAmount = String(input.targetAmount ?? '').trim();
  const parsedAmount = Number(rawAmount);
  if (!rawAmount) {
    errors.targetAmount = 'Enter a target amount in ₹.';
  } else if (!Number.isFinite(parsedAmount) || Number.isNaN(parsedAmount)) {
    errors.targetAmount = 'Enter a valid numeric target.';
  } else if (parsedAmount <= 0) {
    errors.targetAmount = 'Target amount must be greater than ₹0.';
  } else if (parsedAmount > 10_000_000) {
    errors.targetAmount = 'Target amount cannot exceed ₹1,00,00,000.';
  }

  const trimmedDate = String(input.targetDate ?? '').trim();
  if (!trimmedDate) {
    errors.targetDate = 'Select a target date.';
  } else if (!isValidISODate(trimmedDate)) {
    errors.targetDate = 'Enter a valid calendar date.';
  } else if (trimmedDate < todayISO) {
    errors.targetDate = 'Target date must be today or in the future.';
  }

  const valid = Object.keys(errors).length === 0;
  return {
    valid,
    errors,
    parsedAmount: valid ? Math.round(parsedAmount * 100) / 100 : undefined,
  };
}

export function sortTransactionsNewestFirst(transactions: Transaction[]): Transaction[] {
  return [...transactions].sort((a, b) => {
    const dateDiff = b.date.localeCompare(a.date);
    if (dateDiff !== 0) return dateDiff;
    return b.createdAt - a.createdAt;
  });
}

export function filterTransactions(
  transactions: Transaction[],
  filters: TransactionFilters,
  todayISO: string
): Transaction[] {
  const sorted = sortTransactionsNewestFirst(transactions);
  const query = filters.search.trim().toLowerCase();

  let rangeStart = '';
  let rangeEnd = '';

  if (filters.datePreset === 'week') {
    const bounds = getThisWeekBounds(todayISO);
    rangeStart = bounds.start;
    rangeEnd = bounds.end;
  } else if (filters.datePreset === 'month') {
    const bounds = getThisMonthBounds(todayISO);
    rangeStart = bounds.start;
    rangeEnd = bounds.end;
  } else if (filters.datePreset === 'custom') {
    rangeStart = isValidISODate(filters.startDate) ? filters.startDate : '';
    rangeEnd = isValidISODate(filters.endDate) ? filters.endDate : '';
  }

  return sorted.filter((tx) => {
    if (filters.type !== 'all' && tx.type !== filters.type) {
      return false;
    }
    if (filters.category !== 'all' && tx.category !== filters.category) {
      return false;
    }
    if (rangeStart && tx.date < rangeStart) {
      return false;
    }
    if (rangeEnd && tx.date > rangeEnd) {
      return false;
    }
    if (query) {
      const needText =
        tx.type === 'out'
          ? getEffectiveNeedLevel(tx) === 'needed'
            ? 'needed essential'
            : 'not needed impulse'
          : '';
      const hay = `${tx.note} ${tx.category} ${tx.date} ${tx.amount} ${
        tx.type === 'in' ? 'money in received' : 'money out spent'
      } ${needText}`.toLowerCase();
      if (!hay.includes(query)) {
        return false;
      }
    }
    return true;
  });
}

export function calculateNoSpendStreak(transactions: Transaction[], todayISO: string): number {
  if (transactions.length === 0) return 0;

  const spendDates = new Set<string>();
  let earliestDate = todayISO;

  for (const tx of transactions) {
    if (tx.date < earliestDate) {
      earliestDate = tx.date;
    }
    if (tx.type === 'out') {
      spendDates.add(tx.date);
    }
  }

  let streak = 0;
  for (let offset = 0; offset < 365; offset++) {
    const cursor = addDaysISO(todayISO, -offset);
    if (cursor < earliestDate) {
      break;
    }
    if (spendDates.has(cursor)) {
      break;
    }
    streak += 1;
  }

  return streak;
}

export function computeSaverScore(
  transactions: Transaction[],
  goalProgress: GoalProgress,
  budget: BudgetSettings,
  thisMonthOut: number,
  balance: number,
  noSpendStreak: number
): SaverScoreResult {
  if (transactions.length === 0) {
    return {
      score: 550,
      tier: 'Building',
      neededRatio: 100,
      factors: [
        {
          id: 'goal',
          label: 'Goal Pace',
          detail: 'Start logging to grow your score',
          impact: 0,
          positive: true,
        },
        {
          id: 'need',
          label: 'Need vs Impulse',
          detail: 'No expenses logged yet',
          impact: 0,
          positive: true,
        },
        {
          id: 'budget',
          label: 'Budget Control',
          detail: 'Within monthly plan',
          impact: 25,
          positive: true,
        },
        {
          id: 'streak',
          label: 'Saver Streak',
          detail: 'Log daily to build streak',
          impact: 25,
          positive: true,
        },
      ],
    };
  }

  let neededOut = 0;
  let totalOut = 0;
  for (const tx of transactions) {
    if (tx.type === 'out') {
      totalOut += tx.amount;
      if (getEffectiveNeedLevel(tx) === 'needed') {
        neededOut += tx.amount;
      }
    }
  }

  const neededRatio = totalOut > 0 ? Math.round((neededOut / totalOut) * 100) : 100;

  const goalImpact = Math.round((goalProgress.percentage / 100) * 160);
  const needImpact = totalOut > 0 ? Math.round(((neededRatio - 50) / 50) * 120) : 60;

  let budgetImpact = 40;
  let budgetDetail = 'No monthly cap set';
  if (budget.monthlyLimit > 0) {
    const ratio = thisMonthOut / budget.monthlyLimit;
    if (ratio <= 1) {
      budgetImpact = Math.round((1 - ratio) * 60 + 35);
      budgetDetail = `${Math.round(ratio * 100)}% of monthly cap used`;
    } else {
      budgetImpact = -Math.min(110, Math.round((ratio - 1) * 110 + 35));
      budgetDetail = `Over monthly cap by ${formatINR(thisMonthOut - budget.monthlyLimit)}`;
    }
  }

  const streakImpact =
    balance >= 0 ? Math.min(70, noSpendStreak * 14 + 22) : -60;

  const rawScore = 500 + goalImpact + needImpact + budgetImpact + streakImpact;
  const score = Math.max(300, Math.min(900, Math.round(rawScore)));

  let tier: SaverScoreResult['tier'] = 'Building';
  if (score >= 830) tier = 'Elite Saver';
  else if (score >= 760) tier = 'Strong';
  else if (score >= 680) tier = 'Good';
  else if (score >= 550) tier = 'Building';
  else tier = 'Needs Work';

  const factors: SaverScoreFactor[] = [
    {
      id: 'goal',
      label: 'Goal Closeness',
      detail: `${goalProgress.percentage}% of ${formatINR(goalProgress.targetAmount)}`,
      impact: goalImpact,
      positive: goalImpact >= 40,
    },
    {
      id: 'need',
      label: 'Needed Spend Share',
      detail: `${neededRatio}% essential vs impulse`,
      impact: needImpact,
      positive: needImpact >= 0,
    },
    {
      id: 'budget',
      label: 'Budget Discipline',
      detail: budgetDetail,
      impact: budgetImpact,
      positive: budgetImpact >= 0,
    },
    {
      id: 'streak',
      label: 'Streak & Cushion',
      detail:
        balance >= 0
          ? `${noSpendStreak}-day streak · positive balance`
          : 'Negative balance lowers score',
      impact: streakImpact,
      positive: streakImpact >= 0,
    },
  ];

  return {
    score,
    tier,
    neededRatio,
    factors,
  };
}

export function computeDashboardSummary(
  transactions: Transaction[],
  goal: SavingsGoal,
  budget: BudgetSettings,
  todayISO: string
): DashboardSummary {
  let totalIn = 0;
  let totalOut = 0;
  let thisWeekOut = 0;
  let thisWeekIn = 0;
  let thisMonthOut = 0;

  const weekBounds = getThisWeekBounds(todayISO);
  const monthPrefix = todayISO.slice(0, 7);
  const categoryTotals = new Map<string, number>();

  for (const tx of transactions) {
    if (tx.type === 'in') {
      totalIn += tx.amount;
      if (tx.date >= weekBounds.start && tx.date <= weekBounds.end) {
        thisWeekIn += tx.amount;
      }
    } else {
      totalOut += tx.amount;
      categoryTotals.set(tx.category, (categoryTotals.get(tx.category) ?? 0) + tx.amount);
      if (tx.date >= weekBounds.start && tx.date <= weekBounds.end) {
        thisWeekOut += tx.amount;
      }
      if (tx.date.startsWith(monthPrefix)) {
        thisMonthOut += tx.amount;
      }
    }
  }

  const balance = Math.round((totalIn - totalOut) * 100) / 100;
  totalIn = Math.round(totalIn * 100) / 100;
  totalOut = Math.round(totalOut * 100) / 100;
  thisWeekOut = Math.round(thisWeekOut * 100) / 100;
  thisWeekIn = Math.round(thisWeekIn * 100) / 100;
  thisMonthOut = Math.round(thisMonthOut * 100) / 100;

  const sortedCategories = [...categoryTotals.entries()].sort((a, b) => b[1] - a[1]);
  const categoryBreakdown: CategorySlice[] = sortedCategories.map(([category, amount], index) => ({
    category,
    amount: Math.round(amount * 100) / 100,
    percentage: totalOut > 0 ? Math.round((amount / totalOut) * 100) : 0,
    color: getCategoryColor(category, index),
  }));

  const dailyTrend: DailyFlowPoint[] = [];
  for (let offset = 6; offset >= 0; offset--) {
    const date = addDaysISO(todayISO, -offset);
    let inAmount = 0;
    let outAmount = 0;
    for (const tx of transactions) {
      if (tx.date === date) {
        if (tx.type === 'in') inAmount += tx.amount;
        else outAmount += tx.amount;
      }
    }
    dailyTrend.push({
      date,
      label: formatShortDay(date),
      inAmount: Math.round(inAmount * 100) / 100,
      outAmount: Math.round(outAmount * 100) / 100,
    });
  }

  const savedAmount = Math.max(0, balance);
  const targetAmount = goal.targetAmount > 0 ? goal.targetAmount : 0;
  const remainingNeeded = Math.max(0, Math.round((targetAmount - balance) * 100) / 100);
  const percentage =
    targetAmount > 0 ? Math.min(100, Math.round((savedAmount / targetAmount) * 100)) : 0;
  const daysRemaining = diffDaysISO(todayISO, goal.targetDate);

  let status: GoalProgress['status'] = 'active';
  let dailySaveNeeded: number | null = null;

  if (remainingNeeded <= 0 && targetAmount > 0) {
    status = 'reached';
    dailySaveNeeded = 0;
  } else if (daysRemaining > 0) {
    status = 'active';
    dailySaveNeeded = Math.ceil(remainingNeeded / daysRemaining);
  } else if (daysRemaining === 0) {
    status = 'due_today';
    dailySaveNeeded = Math.ceil(remainingNeeded);
  } else {
    status = 'overdue';
    dailySaveNeeded = null;
  }

  const goalProgress: GoalProgress = {
    savedAmount,
    targetAmount,
    remainingNeeded,
    percentage,
    daysRemaining,
    dailySaveNeeded,
    status,
  };

  const noSpendStreak = calculateNoSpendStreak(transactions, todayISO);
  const saverScore = computeSaverScore(
    transactions,
    goalProgress,
    budget,
    thisMonthOut,
    balance,
    noSpendStreak
  );
  const alerts: SmartAlert[] = [];

  // 1. Date-based Goal Smart Alert (Mandatory F6)
  if (goalProgress.status === 'reached') {
    alerts.push({
      id: 'goal-pace',
      kind: 'goal',
      tone: 'positive',
      title: 'Savings Goal Reached',
      message: `You have ${formatINR(balance)} saved — enough to reach your ${goal.title} goal!`,
    });
  } else if (goalProgress.status === 'active' && goalProgress.dailySaveNeeded !== null) {
    const dayWord = daysRemaining === 1 ? 'day' : 'days';
    alerts.push({
      id: 'goal-pace',
      kind: 'goal',
      tone: 'info',
      title: 'Daily Savings Target',
      message: `Save ${formatINR(goalProgress.dailySaveNeeded)} a day to reach your goal in ${daysRemaining} ${dayWord}.`,
    });
  } else if (goalProgress.status === 'due_today') {
    alerts.push({
      id: 'goal-pace',
      kind: 'goal',
      tone: 'warning',
      title: 'Goal Target Date Today',
      message: `Your ${goal.title} target date is today — ${formatINR(remainingNeeded)} still needed.`,
    });
  } else {
    const overdueDays = Math.abs(daysRemaining);
    alerts.push({
      id: 'goal-pace',
      kind: 'goal',
      tone: 'danger',
      title: 'Goal Target Date Passed',
      message: `Your ${goal.title} deadline passed ${overdueDays} ${overdueDays === 1 ? 'day' : 'days'} ago with ${formatINR(remainingNeeded)} still needed.`,
    });
  }

  // 2. Category Share Smart Alert (Mandatory F6)
  if (categoryBreakdown.length > 0 && totalOut > 0) {
    const top = categoryBreakdown[0];
    alerts.push({
      id: 'top-category',
      kind: 'category',
      tone: top.percentage >= 50 ? 'warning' : 'info',
      title: 'Top Spending Category',
      message: `${top.category} is ${top.percentage}% of your spending (${formatINR(top.amount)}).`,
    });
  } else {
    alerts.push({
      id: 'top-category',
      kind: 'category',
      tone: 'positive',
      title: 'Spending Breakdown',
      message: 'No expenses logged yet — add an expense to see your top spending category.',
    });
  }

  // 3. Activity / Weekly Pace Alert (Date-aware)
  if (transactions.length > 0) {
    const newest = sortTransactionsNewestFirst(transactions)[0];
    const inactiveDays = diffDaysISO(newest.date, todayISO);
    if (inactiveDays >= 3) {
      alerts.push({
        id: 'activity-check',
        kind: 'activity',
        tone: 'warning',
        title: 'Inactive Logging Period',
        message: `No entries recorded in the last ${inactiveDays} days. Log recent pocket money or expenses to keep your balance accurate.`,
      });
    } else if (thisWeekOut > 0) {
      alerts.push({
        id: 'activity-check',
        kind: 'activity',
        tone: 'info',
        title: 'This Week Summary',
        message: `You spent ${formatINR(thisWeekOut)} and received ${formatINR(thisWeekIn)} over the last 7 days.`,
      });
    }
  }

  // 4. Monthly Budget Alert (Bonus)
  if (budget.monthlyLimit > 0 && thisMonthOut > 0) {
    const budgetPct = Math.round((thisMonthOut / budget.monthlyLimit) * 100);
    if (thisMonthOut > budget.monthlyLimit) {
      alerts.push({
        id: 'budget-pace',
        kind: 'budget',
        tone: 'danger',
        title: 'Monthly Budget Exceeded',
        message: `This month's spending (${formatINR(thisMonthOut)}) is ${formatINR(thisMonthOut - budget.monthlyLimit)} over your ${formatINR(budget.monthlyLimit)} budget.`,
      });
    } else if (budgetPct >= 80) {
      alerts.push({
        id: 'budget-pace',
        kind: 'budget',
        tone: 'warning',
        title: 'Approaching Monthly Budget',
        message: `You have used ${budgetPct}% (${formatINR(thisMonthOut)}) of your ${formatINR(budget.monthlyLimit)} monthly budget.`,
      });
    }
  }

  const milestones: Milestone[] = [
    {
      id: 'first-log',
      label: 'First Log',
      description: 'Record your first transaction',
      achieved: transactions.length >= 1,
    },
    {
      id: 'saved-500',
      label: '₹500 Cushion',
      description: 'Build a ₹500+ current balance',
      achieved: balance >= 500,
    },
    {
      id: 'halfway-goal',
      label: 'Halfway There',
      description: 'Reach 50% of your savings goal',
      achieved: percentage >= 50,
    },
    {
      id: 'streak-3',
      label: '3-Day Saver',
      description: 'Keep a 3-day no-spend streak',
      achieved: noSpendStreak >= 3,
    },
  ];

  return {
    totalIn,
    totalOut,
    balance,
    thisWeekOut,
    thisWeekIn,
    thisMonthOut,
    noSpendStreak,
    categoryBreakdown,
    dailyTrend,
    goalProgress,
    alerts,
    milestones,
    saverScore,
  };
}
