import type { BudgetSettings, SavingsGoal, Transaction } from '../types/finance';
import { addDaysISO, getLocalTodayISO } from './dates';

const STORAGE_KEYS = {
  transactions: 'moneywise_transactions_v1',
  goal: 'moneywise_goal_v1',
  budget: 'moneywise_budget_v1',
  initialized: 'moneywise_initialized_v1',
} as const;

export function createSeedData(todayISO: string = getLocalTodayISO()): {
  transactions: Transaction[];
  goal: SavingsGoal;
  budget: BudgetSettings;
} {
  // Deterministic fictional sample student data:
  // Total In = ₹2,200 | Total Out = ₹1,300 | Balance = ₹900
  // Food & Snacks = ₹585 (45% of ₹1,300)
  // Goal = ₹2,000 in 20 days -> ₹1,100 needed / 20 days = ₹55/day
  const baseTime = 1765800000000;
  const transactions: Transaction[] = [
    {
      id: 'seed-1',
      date: addDaysISO(todayISO, -12),
      type: 'in',
      category: 'Pocket Money',
      amount: 1500,
      note: 'Monthly pocket money from parents',
      createdAt: baseTime + 1000,
    },
    {
      id: 'seed-2',
      date: addDaysISO(todayISO, -10),
      type: 'out',
      category: 'Books & Stationery',
      amount: 275,
      note: 'Physics lab notebook and pens',
      needLevel: 'needed',
      createdAt: baseTime + 2000,
    },
    {
      id: 'seed-3',
      date: addDaysISO(todayISO, -8),
      type: 'out',
      category: 'Food & Snacks',
      amount: 215,
      note: 'Canteen lunch and fruit juice',
      needLevel: 'needed',
      createdAt: baseTime + 3000,
    },
    {
      id: 'seed-4',
      date: addDaysISO(todayISO, -6),
      type: 'in',
      category: 'Allowance / Chores',
      amount: 400,
      note: 'Weekend garden and study desk cleanup',
      createdAt: baseTime + 4000,
    },
    {
      id: 'seed-5',
      date: addDaysISO(todayISO, -5),
      type: 'out',
      category: 'Travel',
      amount: 140,
      note: 'Metro card recharge for college commute',
      needLevel: 'needed',
      createdAt: baseTime + 5000,
    },
    {
      id: 'seed-6',
      date: addDaysISO(todayISO, -4),
      type: 'out',
      category: 'Entertainment',
      amount: 180,
      note: 'Weekend movie matinee ticket',
      needLevel: 'not_needed',
      createdAt: baseTime + 6000,
    },
    {
      id: 'seed-7',
      date: addDaysISO(todayISO, -3),
      type: 'out',
      category: 'Food & Snacks',
      amount: 220,
      note: 'Evening samosas and cold coffee with friends',
      needLevel: 'not_needed',
      createdAt: baseTime + 7000,
    },
    {
      id: 'seed-8',
      date: addDaysISO(todayISO, -2),
      type: 'in',
      category: 'Gift / Bonus',
      amount: 300,
      note: 'Math quiz prize money',
      createdAt: baseTime + 8000,
    },
    {
      id: 'seed-9',
      date: addDaysISO(todayISO, -2),
      type: 'out',
      category: 'Travel',
      amount: 120,
      note: 'Auto rickshaw to library',
      needLevel: 'needed',
      createdAt: baseTime + 9000,
    },
    {
      id: 'seed-10',
      date: addDaysISO(todayISO, -1),
      type: 'out',
      category: 'Food & Snacks',
      amount: 150,
      note: 'School canteen sandwich and lemonade',
      needLevel: 'not_needed',
      createdAt: baseTime + 10000,
    },
  ];

  const goal: SavingsGoal = {
    title: 'Wireless Headphones',
    targetAmount: 2000,
    targetDate: addDaysISO(todayISO, 20),
  };

  const budget: BudgetSettings = {
    monthlyLimit: 1800,
  };

  return { transactions, goal, budget };
}

export function loadPersistedState(todayISO: string = getLocalTodayISO()): {
  transactions: Transaction[];
  goal: SavingsGoal;
  budget: BudgetSettings;
} {
  try {
    const initialized = localStorage.getItem(STORAGE_KEYS.initialized);
    if (!initialized) {
      const seed = createSeedData(todayISO);
      saveTransactions(seed.transactions);
      saveGoal(seed.goal);
      saveBudget(seed.budget);
      localStorage.setItem(STORAGE_KEYS.initialized, '1');
      return seed;
    }

    const rawTx = localStorage.getItem(STORAGE_KEYS.transactions);
    const rawGoal = localStorage.getItem(STORAGE_KEYS.goal);
    const rawBudget = localStorage.getItem(STORAGE_KEYS.budget);

    const seed = createSeedData(todayISO);

    const transactions: Transaction[] = rawTx ? JSON.parse(rawTx) : [];
    const goal: SavingsGoal = rawGoal ? JSON.parse(rawGoal) : seed.goal;
    const budget: BudgetSettings = rawBudget ? JSON.parse(rawBudget) : seed.budget;

    return {
      transactions: Array.isArray(transactions) ? transactions : [],
      goal: goal && typeof goal.targetAmount === 'number' ? goal : seed.goal,
      budget: budget && typeof budget.monthlyLimit === 'number' ? budget : seed.budget,
    };
  } catch {
    return createSeedData(todayISO);
  }
}

export function saveTransactions(transactions: Transaction[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.transactions, JSON.stringify(transactions));
    localStorage.setItem(STORAGE_KEYS.initialized, '1');
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function saveGoal(goal: SavingsGoal): void {
  try {
    localStorage.setItem(STORAGE_KEYS.goal, JSON.stringify(goal));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function saveBudget(budget: BudgetSettings): void {
  try {
    localStorage.setItem(STORAGE_KEYS.budget, JSON.stringify(budget));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function saveAllState(
  transactions: Transaction[],
  goal: SavingsGoal,
  budget: BudgetSettings
): void {
  saveTransactions(transactions);
  saveGoal(goal);
  saveBudget(budget);
}
