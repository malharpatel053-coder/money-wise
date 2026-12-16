export type TransactionType = 'in' | 'out';

export type NeedLevel = 'needed' | 'not_needed';

export const INCOME_CATEGORIES = [
  'Pocket Money',
  'Allowance / Chores',
  'Gift / Bonus',
  'Part-time / Tutoring',
  'Other Income',
] as const;

export const EXPENSE_CATEGORIES = [
  'Food & Snacks',
  'Travel',
  'Books & Stationery',
  'Miscellaneous',
  'Entertainment',
  'Supplies & Tech',
  'Other Expense',
] as const;

export const ALL_CATEGORIES = [
  ...INCOME_CATEGORIES,
  ...EXPENSE_CATEGORIES,
] as const;

export interface Transaction {
  id: string;
  date: string; // YYYY-MM-DD
  type: TransactionType;
  category: string;
  amount: number;
  note: string;
  needLevel?: NeedLevel;
  createdAt: number;
}

export interface SavingsGoal {
  title: string;
  targetAmount: number;
  targetDate: string; // YYYY-MM-DD
}

export interface BudgetSettings {
  monthlyLimit: number;
}

export type DateRangePreset = 'all' | 'week' | 'month' | 'custom';

export interface TransactionFilters {
  search: string;
  type: 'all' | TransactionType;
  category: string;
  datePreset: DateRangePreset;
  startDate: string;
  endDate: string;
}

export interface SmartAlert {
  id: string;
  kind: 'goal' | 'category' | 'activity' | 'budget';
  tone: 'info' | 'positive' | 'warning' | 'danger';
  title: string;
  message: string;
}

export interface CategorySlice {
  category: string;
  amount: number;
  percentage: number;
  color: string;
}

export interface DailyFlowPoint {
  date: string;
  label: string;
  inAmount: number;
  outAmount: number;
}

export interface GoalProgress {
  savedAmount: number;
  targetAmount: number;
  remainingNeeded: number;
  percentage: number;
  daysRemaining: number;
  dailySaveNeeded: number | null;
  status: 'reached' | 'active' | 'due_today' | 'overdue';
}

export interface Milestone {
  id: string;
  label: string;
  description: string;
  achieved: boolean;
}

export interface SaverScoreFactor {
  id: string;
  label: string;
  detail: string;
  impact: number;
  positive: boolean;
}

export interface SaverScoreResult {
  score: number; // 300 - 900 credit-score style range
  tier: 'Needs Work' | 'Building' | 'Good' | 'Strong' | 'Elite Saver';
  neededRatio: number; // 0 - 100
  factors: SaverScoreFactor[];
}

export interface DashboardSummary {
  totalIn: number;
  totalOut: number;
  balance: number;
  thisWeekOut: number;
  thisWeekIn: number;
  thisMonthOut: number;
  noSpendStreak: number;
  categoryBreakdown: CategorySlice[];
  dailyTrend: DailyFlowPoint[];
  goalProgress: GoalProgress;
  alerts: SmartAlert[];
  milestones: Milestone[];
  saverScore: SaverScoreResult;
}

export interface StudentVibe {
  statusLabel: string;
  headline: string;
  subline: string;
  tone: 'positive' | 'info' | 'warning' | 'danger';
}

export interface MemeCardItem {
  id: string;
  title: string;
  imageSrc: string;
  imageAlt: string;
  topCaption: string;
  bottomCaption: string;
  tagText: string;
}

export interface ExpenseMemeReaction {
  id: string;
  verdict: 'appreciate' | 'warning';
  badgeText: string;
  headline: string;
  subtext: string;
  imageSrc: string;
  imageAlt: string;
  topCaption: string;
  bottomCaption: string;
  category: string;
  amount: number;
}
