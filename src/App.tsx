import { useEffect, useMemo, useRef, useState } from 'react';
import { ExpenseMemeModal } from './components/ExpenseMemeModal';
import { GoalAndBudgetCard } from './components/GoalAndBudgetCard';
import { GoalEditorModal } from './components/GoalEditorModal';
import { MemeVibeBoard } from './components/MemeVibeBoard';
import { MoneyCoachCard } from './components/MoneyCoachCard';
import { QuickKeypadSheet } from './components/QuickKeypadSheet';
import { SaverScoreCard } from './components/SaverScoreCard';
import { SmartAlertsSection } from './components/SmartAlertsSection';
import { SpendingCharts } from './components/SpendingCharts';
import { SummaryMetrics } from './components/SummaryMetrics';
import { TopNav } from './components/TopNav';
import { TransactionFormModal } from './components/TransactionFormModal';
import { TransactionHistory } from './components/TransactionHistory';
import type {
  BudgetSettings,
  ExpenseMemeReaction,
  NeedLevel,
  SavingsGoal,
  Transaction,
  TransactionFilters,
  TransactionType,
} from './types/finance';
import { formatDisplayDate, getLocalTodayISO } from './utils/dates';
import { computeDashboardSummary, filterTransactions } from './utils/finance';
import {
  createSeedData,
  loadPersistedState,
  saveAllState,
  saveBudget,
  saveGoal,
  saveTransactions,
} from './utils/storage';
import { evaluateExpenseMemeReaction } from './utils/vibes';

const DEFAULT_FILTERS: TransactionFilters = {
  search: '',
  type: 'all',
  category: 'all',
  datePreset: 'all',
  startDate: '',
  endDate: '',
};

export default function App() {
  const todayISO = useMemo(() => getLocalTodayISO(), []);
  const [initialState] = useState(() => loadPersistedState(todayISO));

  const [transactions, setTransactions] = useState<Transaction[]>(initialState.transactions);
  const [goal, setGoal] = useState<SavingsGoal>(initialState.goal);
  const [budget, setBudget] = useState<BudgetSettings>(initialState.budget);
  const [filters, setFilters] = useState<TransactionFilters>(DEFAULT_FILTERS);

  const [activeSection, setActiveSection] = useState<string>('overview');
  const [isTxModalOpen, setIsTxModalOpen] = useState(false);
  const [txDefaultType, setTxDefaultType] = useState<TransactionType>('out');
  const [editingTx, setEditingTx] = useState<Transaction | null>(null);
  const [isKeypadOpen, setIsKeypadOpen] = useState(false);
  const [isGoalModalOpen, setIsGoalModalOpen] = useState(false);
  const [activeMemeReaction, setActiveMemeReaction] = useState<ExpenseMemeReaction | null>(null);
  const [confirmClearAll, setConfirmClearAll] = useState(false);

  const latestStateRef = useRef({ transactions, goal, budget });
  latestStateRef.current = { transactions, goal, budget };

  useEffect(() => {
    saveTransactions(transactions);
  }, [transactions]);

  useEffect(() => {
    saveGoal(goal);
  }, [goal]);

  useEffect(() => {
    saveBudget(budget);
  }, [budget]);

  useEffect(() => {
    const flushState = () => {
      const current = latestStateRef.current;
      saveAllState(current.transactions, current.goal, current.budget);
    };
    window.addEventListener('pagehide', flushState);
    window.addEventListener('beforeunload', flushState);
    return () => {
      flushState();
      window.removeEventListener('pagehide', flushState);
      window.removeEventListener('beforeunload', flushState);
    };
  }, []);

  const summary = useMemo(
    () => computeDashboardSummary(transactions, goal, budget, todayISO),
    [transactions, goal, budget, todayISO]
  );

  const filteredTransactions = useMemo(
    () => filterTransactions(transactions, filters, todayISO),
    [transactions, filters, todayISO]
  );

  const handleNavigate = (sectionId: string) => {
    setActiveSection(sectionId);
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleOpenAddModal = (defaultType: TransactionType = 'out') => {
    setEditingTx(null);
    setTxDefaultType(defaultType);
    setIsTxModalOpen(true);
  };

  const handleOpenEditModal = (tx: Transaction) => {
    setEditingTx(tx);
    setIsTxModalOpen(true);
  };

  const handleSaveTransaction = (payload: {
    date: string;
    type: TransactionType;
    category: string;
    amount: number;
    note: string;
    needLevel?: NeedLevel;
  }) => {
    let savedTx: Transaction;
    let nextTransactions: Transaction[];

    if (editingTx) {
      savedTx = {
        ...editingTx,
        ...payload,
      };
      nextTransactions = transactions.map((item) =>
        item.id === editingTx.id ? savedTx : item
      );
    } else {
      const id =
        typeof crypto !== 'undefined' && 'randomUUID' in crypto
          ? crypto.randomUUID()
          : `tx-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      savedTx = {
        id,
        ...payload,
        createdAt: Date.now(),
      };
      nextTransactions = [savedTx, ...transactions];
    }

    saveTransactions(nextTransactions);
    setTransactions(nextTransactions);
    setIsTxModalOpen(false);
    setIsKeypadOpen(false);
    setEditingTx(null);

    if (savedTx.type === 'out') {
      const nextSummary = computeDashboardSummary(nextTransactions, goal, budget, todayISO);
      setActiveMemeReaction(evaluateExpenseMemeReaction(savedTx, nextSummary, goal));
    }
  };

  const handleDeleteTransaction = (id: string) => {
    setTransactions((prev) => {
      const next = prev.filter((item) => item.id !== id);
      saveTransactions(next);
      return next;
    });
  };

  const handleSaveGoalAndBudget = (nextGoal: SavingsGoal, nextBudget: BudgetSettings) => {
    saveGoal(nextGoal);
    saveBudget(nextBudget);
    setGoal(nextGoal);
    setBudget(nextBudget);
    setIsGoalModalOpen(false);
  };

  const handleSelectCategoryFromChart = (category: string) => {
    setFilters((prev) => ({
      ...prev,
      category,
      type: category === 'all' ? prev.type : 'out',
    }));
  };

  const handleLoadSampleData = () => {
    const seed = createSeedData(todayISO);
    saveAllState(seed.transactions, seed.goal, seed.budget);
    setTransactions(seed.transactions);
    setGoal(seed.goal);
    setBudget(seed.budget);
    setFilters(DEFAULT_FILTERS);
    setConfirmClearAll(false);
  };

  const handleClearAllData = () => {
    saveTransactions([]);
    setTransactions([]);
    setFilters(DEFAULT_FILTERS);
    setConfirmClearAll(false);
  };

  return (
    <div className="min-h-screen cables-stage-bg text-[#f2f4f2] flex flex-col relative">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 cables-dot-grid opacity-55 z-0"
      />

      <TopNav
        onAddEntry={() => handleOpenAddModal('out')}
        activeSection={activeSection}
        onNavigate={handleNavigate}
      />

      <main className="relative z-10 flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8 pb-24 md:pb-12 space-y-6 sm:space-y-8">
        {/* Page Header */}
        <section id="overview" className="scroll-mt-20 space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <div>
              <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white">
                Pocket Money & Savings Tracker
              </h1>
              <p className="text-sm text-[#9a9f9c] mt-1">
                Track every rupee in and out, understand spending categories, and hit your savings goal on time.
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs">
              <span className="font-mono text-[#8d918e] tabular-nums">
                Today · {formatDisplayDate(todayISO)}
              </span>
            </div>
          </div>

          <SummaryMetrics summary={summary} budget={budget} />
        </section>

        {/* Smart Alerts (F6) */}
        <SmartAlertsSection alerts={summary.alerts} />

        {/* Savings Goal & Goal Meeting Meter (F5 + Cables 60-Tick Ring + Keypad Trigger) */}
        <GoalAndBudgetCard
          goal={goal}
          budget={budget}
          summary={summary}
          onEditGoal={() => setIsGoalModalOpen(true)}
          onQuickAddMoney={() => setIsKeypadOpen(true)}
          onLogExpense={() => handleOpenAddModal('out')}
        />

        {/* Animated Credit Score Style Saver Score */}
        <SaverScoreCard saverScore={summary.saverScore} />

        {/* Charts (F5) */}
        <SpendingCharts
          summary={summary}
          selectedCategory={filters.category}
          onSelectCategory={handleSelectCategoryFromChart}
        />

        {/* Gen-Z Vibe Check & Meme Board */}
        <MemeVibeBoard
          summary={summary}
          goal={goal}
          budget={budget}
          onAddEntry={() => handleOpenAddModal('out')}
        />

        {/* Saved History + Filter/Search + Edit/Delete (F2, F3, F4) */}
        <TransactionHistory
          totalCount={transactions.length}
          filteredTransactions={filteredTransactions}
          filters={filters}
          onFiltersChange={setFilters}
          onResetFilters={() => setFilters(DEFAULT_FILTERS)}
          onAddEntry={() => handleOpenAddModal('out')}
          onEditEntry={handleOpenEditModal}
          onDeleteEntry={handleDeleteTransaction}
          onLoadSampleData={handleLoadSampleData}
        />

        {/* AI Money Coach */}
        <MoneyCoachCard summary={summary} goal={goal} budget={budget} />
      </main>

      <footer className="relative z-10 border-t border-white/10 bg-[#060807]/85 backdrop-blur-md pb-20 md:pb-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-wrap items-center justify-between gap-4 text-xs text-[#8d918e]">
          <span>
            MoneyWise · Saved locally in your browser · Sample fictional data for planning
          </span>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={handleLoadSampleData}
              className="font-medium text-[#c9cdca] hover:text-white underline underline-offset-2 cursor-pointer"
            >
              Reset Sample Data
            </button>
            {confirmClearAll ? (
              <span className="inline-flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleClearAllData}
                  className="font-semibold text-rose-400 hover:text-rose-300 underline underline-offset-2 cursor-pointer"
                >
                  Confirm Clear All
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClearAll(false)}
                  className="text-[#9a9f9c] hover:text-white cursor-pointer"
                >
                  Cancel
                </button>
              </span>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmClearAll(true)}
                className="font-medium text-[#9a9f9c] hover:text-rose-400 underline underline-offset-2 cursor-pointer"
              >
                Clear All Entries
              </button>
            )}
          </div>
        </div>
      </footer>

      <QuickKeypadSheet
        isOpen={isKeypadOpen}
        todayISO={todayISO}
        goalTitle={goal.title}
        balance={summary.balance}
        onClose={() => setIsKeypadOpen(false)}
        onConfirmAdd={handleSaveTransaction}
      />

      <TransactionFormModal
        isOpen={isTxModalOpen}
        todayISO={todayISO}
        editingTransaction={editingTx}
        defaultType={txDefaultType}
        onClose={() => {
          setIsTxModalOpen(false);
          setEditingTx(null);
        }}
        onSave={handleSaveTransaction}
      />

      <GoalEditorModal
        isOpen={isGoalModalOpen}
        todayISO={todayISO}
        goal={goal}
        budget={budget}
        onClose={() => setIsGoalModalOpen(false)}
        onSave={handleSaveGoalAndBudget}
      />

      <ExpenseMemeModal
        reaction={activeMemeReaction}
        onClose={() => setActiveMemeReaction(null)}
        onViewVibeBoard={() => {
          setActiveMemeReaction(null);
          handleNavigate('vibes');
        }}
      />
    </div>
  );
}
