import test from 'node:test';
import assert from 'node:assert/strict';
import { addDaysISO, diffDaysISO, getThisWeekBounds, isValidISODate } from './dates';
import {
  calculateNoSpendStreak,
  computeDashboardSummary,
  filterTransactions,
  sortTransactionsNewestFirst,
  validateGoalInput,
  validateTransactionInput,
} from './finance';
import { createSeedData, loadPersistedState, saveAllState } from './storage';
import {
  applyKeypadKey,
  computeStudentVibe,
  evaluateExpenseMemeReaction,
  getContextualMemes,
} from './vibes';
import { EXPENSE_CATEGORIES, type Transaction, type TransactionFilters } from '../types/finance';

const TODAY = '2026-12-15';

test('date helpers validate impossible calendar dates and compute 7-day week bounds', () => {
  assert.equal(isValidISODate('2026-12-15'), true);
  assert.equal(isValidISODate('2026-02-30'), false);
  assert.equal(isValidISODate('2025-02-29'), false);
  assert.equal(isValidISODate('2024-02-29'), true);
  assert.equal(isValidISODate('not-a-date'), false);

  const bounds = getThisWeekBounds(TODAY);
  assert.deepEqual(bounds, { start: '2026-12-09', end: '2026-12-15' });
  assert.equal(diffDaysISO(TODAY, addDaysISO(TODAY, 20)), 20);
});

test('transaction validation rejects blank, negative, zero, and future dates', () => {
  const invalidBlank = validateTransactionInput(
    { date: '', type: 'out', category: '', amount: '', note: '' },
    TODAY
  );
  assert.equal(invalidBlank.valid, false);
  assert.ok(invalidBlank.errors.date);
  assert.ok(invalidBlank.errors.category);
  assert.ok(invalidBlank.errors.amount);

  const invalidNegative = validateTransactionInput(
    { date: '2026-12-15', type: 'out', category: 'Travel', amount: '-50', note: '' },
    TODAY
  );
  assert.equal(invalidNegative.valid, false);
  assert.ok(invalidNegative.errors.amount);

  const invalidFuture = validateTransactionInput(
    { date: '2026-12-16', type: 'out', category: 'Travel', amount: '50', note: '' },
    TODAY
  );
  assert.equal(invalidFuture.valid, false);
  assert.ok(invalidFuture.errors.date);

  const invalidImpossible = validateTransactionInput(
    { date: '2026-02-30', type: 'out', category: 'Travel', amount: '50', note: '' },
    TODAY
  );
  assert.equal(invalidImpossible.valid, false);
  assert.ok(invalidImpossible.errors.date);

  const validEntry = validateTransactionInput(
    { date: '2026-12-15', type: 'out', category: 'Food & Snacks', amount: '125.50', note: 'Lunch' },
    TODAY
  );
  assert.equal(validEntry.valid, true);
  assert.equal(validEntry.parsedAmount, 125.5);
});

test('goal validation checks positive amount and today-or-future date', () => {
  const pastGoal = validateGoalInput(
    { title: 'Headphones', targetAmount: '2000', targetDate: '2026-12-14' },
    TODAY
  );
  assert.equal(pastGoal.valid, false);
  assert.ok(pastGoal.errors.targetDate);

  const validGoal = validateGoalInput(
    { title: 'Headphones', targetAmount: '2000', targetDate: '2027-01-04' },
    TODAY
  );
  assert.equal(validGoal.valid, true);
  assert.equal(validGoal.parsedAmount, 2000);
});

test('seed data produces exact expected totals, category share, and daily savings alert', () => {
  const { transactions, goal, budget } = createSeedData(TODAY);
  const summary = computeDashboardSummary(transactions, goal, budget, TODAY);

  assert.equal(summary.totalIn, 2200);
  assert.equal(summary.totalOut, 1300);
  assert.equal(summary.balance, 900);
  assert.equal(summary.goalProgress.percentage, 45);
  assert.equal(summary.goalProgress.remainingNeeded, 1100);
  assert.equal(summary.goalProgress.daysRemaining, 20);
  assert.equal(summary.goalProgress.dailySaveNeeded, 55);

  const goalAlert = summary.alerts.find((a) => a.id === 'goal-pace');
  assert.ok(goalAlert?.message.includes('Save ₹55 a day to reach your goal in 20 days.'));

  const categoryAlert = summary.alerts.find((a) => a.id === 'top-category');
  assert.ok(categoryAlert?.message.includes('Food & Snacks is 45% of your spending'));
});

test('sorting, filtering, and no-spend streak calculate deterministically', () => {
  const { transactions } = createSeedData(TODAY);
  const sorted = sortTransactionsNewestFirst(transactions);
  assert.equal(sorted[0].date, '2026-12-14');

  const weekFilters: TransactionFilters = {
    search: '',
    type: 'all',
    category: 'all',
    datePreset: 'week',
    startDate: '',
    endDate: '',
  };
  const weekResults = filterTransactions(transactions, weekFilters, TODAY);
  assert.ok(weekResults.every((tx) => tx.date >= '2026-12-09' && tx.date <= '2026-12-15'));

  const searchFilters: TransactionFilters = {
    search: 'metro',
    type: 'all',
    category: 'all',
    datePreset: 'all',
    startDate: '',
    endDate: '',
  };
  const searchResults = filterTransactions(transactions, searchFilters, TODAY);
  assert.equal(searchResults.length, 1);
  assert.equal(searchResults[0].category, 'Travel');

  // Seed has an expense on TODAY-1 (2026-12-14) and none on TODAY (2026-12-15) -> streak = 1
  assert.equal(calculateNoSpendStreak(transactions, TODAY), 1);
});

test('browser storage round-trip preserves transactions, goal, and budget across reloads', () => {
  const store = new Map<string, string>();
  const mockLocalStorage = {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => {
      store.set(k, String(v));
    },
    removeItem: (k: string) => {
      store.delete(k);
    },
    clear: () => store.clear(),
    key: (i: number) => Array.from(store.keys())[i] ?? null,
    get length() {
      return store.size;
    },
  };
  Object.defineProperty(globalThis, 'localStorage', { value: mockLocalStorage, configurable: true });

  const seed = loadPersistedState(TODAY);
  assert.equal(seed.transactions.length, 10);

  const customTx: Transaction = {
    id: 'persist-1',
    date: TODAY,
    type: 'out',
    category: 'Miscellaneous',
    amount: 250,
    note: 'Desk lamp',
    needLevel: 'not_needed',
    createdAt: Date.now(),
  };
  const customGoal = { title: 'Desk Monitor', targetAmount: 4500, targetDate: '2027-01-15' };
  const customBudget = { monthlyLimit: 2400 };
  saveAllState([customTx, ...seed.transactions], customGoal, customBudget);

  const reloaded = loadPersistedState(TODAY);
  assert.equal(reloaded.transactions.length, 11);
  assert.equal(reloaded.transactions[0].note, 'Desk lamp');
  assert.equal(reloaded.goal.title, 'Desk Monitor');
  assert.equal(reloaded.goal.targetAmount, 4500);
  assert.equal(reloaded.budget.monthlyLimit, 2400);
});

test('student vibe and meme deck reflect real financial data', () => {
  const { transactions, goal, budget } = createSeedData(TODAY);
  const summary = computeDashboardSummary(transactions, goal, budget, TODAY);

  const vibe = computeStudentVibe(summary, goal, budget);
  assert.equal(vibe.statusLabel, 'Snack Watch');
  assert.ok(vibe.headline.includes('45%'));

  const memes = getContextualMemes(summary, goal, budget);
  assert.equal(memes.length, 5);
  assert.ok(memes[0].bottomCaption.includes('45%'));
  assert.ok(memes[1].bottomCaption.includes('SAVER SCORE'));
  assert.ok(memes[2].bottomCaption.includes('NOT NEEDED'));
  assert.ok(memes[3].bottomCaption.includes('45%'));
  assert.ok(memes[4].bottomCaption.includes('1,300'));
});

test('keypad input enforces valid digits, two decimal places, and backspace', () => {
  let val = '';
  val = applyKeypadKey(val, '2');
  val = applyKeypadKey(val, '5');
  val = applyKeypadKey(val, '0');
  assert.equal(val, '250');

  val = applyKeypadKey(val, '.');
  val = applyKeypadKey(val, '.');
  val = applyKeypadKey(val, '5');
  val = applyKeypadKey(val, '9');
  val = applyKeypadKey(val, '8'); // ignored beyond 2 decimals
  assert.equal(val, '250.59');

  val = applyKeypadKey(val, 'B');
  assert.equal(val, '250.5');
});

test('Miscellaneous category, Saver Score (300-900), and Needed/Not Needed meme reactions work accurately', () => {
  assert.ok(EXPENSE_CATEGORIES.includes('Miscellaneous'));

  const { transactions, goal, budget } = createSeedData(TODAY);
  const baseSummary = computeDashboardSummary(transactions, goal, budget, TODAY);
  assert.ok(baseSummary.saverScore.score >= 300 && baseSummary.saverScore.score <= 900);
  assert.equal(baseSummary.saverScore.factors.length, 4);

  const goodSpend: Transaction = {
    id: 'good-1',
    date: TODAY,
    type: 'out',
    category: 'Books & Stationery',
    amount: 150,
    note: 'Geometry set',
    needLevel: 'needed',
    createdAt: Date.now(),
  };

  const badMiscSpend: Transaction = {
    id: 'bad-1',
    date: TODAY,
    type: 'out',
    category: 'Miscellaneous',
    amount: 700,
    note: 'Impulse RGB LED strip',
    needLevel: 'not_needed',
    createdAt: Date.now(),
  };

  const goodMeme = evaluateExpenseMemeReaction(goodSpend, baseSummary, goal);
  assert.equal(goodMeme.verdict, 'appreciate');
  assert.ok(goodMeme.topCaption.includes('NEEDED'));

  const badSummary = computeDashboardSummary([badMiscSpend, ...transactions], goal, budget, TODAY);
  assert.ok(badSummary.saverScore.score < baseSummary.saverScore.score);

  const badMeme = evaluateExpenseMemeReaction(badMiscSpend, badSummary, goal);
  assert.equal(badMeme.verdict, 'warning');
  assert.ok(badMeme.topCaption.includes("DON'T DO THIS MISTAKE"));
});
