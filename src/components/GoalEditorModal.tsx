import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import type { BudgetSettings, SavingsGoal } from '../types/finance';
import { validateGoalInput, type GoalValidationResult } from '../utils/finance';

interface GoalEditorModalProps {
  isOpen: boolean;
  todayISO: string;
  goal: SavingsGoal;
  budget: BudgetSettings;
  onClose: () => void;
  onSave: (nextGoal: SavingsGoal, nextBudget: BudgetSettings) => void;
}

export function GoalEditorModal({
  isOpen,
  todayISO,
  goal,
  budget,
  onClose,
  onSave,
}: GoalEditorModalProps) {
  const [title, setTitle] = useState(goal.title);
  const [targetAmount, setTargetAmount] = useState(String(goal.targetAmount));
  const [targetDate, setTargetDate] = useState(goal.targetDate);
  const [monthlyLimit, setMonthlyLimit] = useState(String(budget.monthlyLimit));
  const [errors, setErrors] = useState<
    GoalValidationResult['errors'] & { monthlyLimit?: string }
  >({});

  useEffect(() => {
    if (!isOpen) return;
    setTitle(goal.title);
    setTargetAmount(String(goal.targetAmount));
    setTargetDate(goal.targetDate);
    setMonthlyLimit(String(budget.monthlyLimit));
    setErrors({});
  }, [isOpen, goal, budget]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const goalValidation = validateGoalInput(
      { title, targetAmount, targetDate },
      todayISO
    );

    const nextErrors: typeof errors = { ...goalValidation.errors };
    const parsedLimit = monthlyLimit.trim() === '' ? 0 : Number(monthlyLimit.trim());
    if (!Number.isFinite(parsedLimit) || parsedLimit < 0 || parsedLimit > 10_000_000) {
      nextErrors.monthlyLimit = 'Enter 0 (no limit) or a valid positive monthly budget.';
    }

    if (!goalValidation.valid || goalValidation.parsedAmount === undefined || nextErrors.monthlyLimit) {
      setErrors(nextErrors);
      return;
    }

    onSave(
      {
        title: title.trim(),
        targetAmount: goalValidation.parsedAmount,
        targetDate: targetDate.trim(),
      },
      {
        monthlyLimit: Math.round(parsedLimit * 100) / 100,
      }
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#040605]/80 p-0 sm:p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="goal-modal-title"
        className="w-full sm:max-w-md cables-sheet rounded-t-[32px] sm:rounded-[32px] overflow-hidden animate-sheet-up"
      >
        <div className="flex items-center justify-between px-5 sm:px-6 py-4 border-b border-white/10">
          <h2 id="goal-modal-title" className="font-display text-lg font-bold text-white">
            Edit Goal & Budget
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close goal settings"
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-full text-[#9a9f9c] hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="p-5 sm:p-6 space-y-4">
          <div className="space-y-1.5">
            <label
              htmlFor="goal-title-input"
              className="block font-mono text-[11px] uppercase tracking-wider text-[#9a9f9c]"
            >
              What are you saving for?
            </label>
            <input
              id="goal-title-input"
              type="text"
              maxLength={60}
              placeholder="e.g. Wireless Headphones"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (errors.title) setErrors((prev) => ({ ...prev, title: undefined }));
              }}
              className={`w-full min-h-[44px] px-3.5 py-2 rounded-xl border text-sm text-[#f2f4f2] placeholder:text-[#6a6f6c] focus:outline-none focus:ring-2 focus:ring-[#4dff8e]/70 ${
                errors.title
                  ? 'border-rose-400/70 bg-rose-950/30'
                  : 'border-white/12 bg-white/[0.04]'
              }`}
            />
            {errors.title && (
              <p role="alert" className="text-xs text-rose-400 font-medium">
                {errors.title}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label
                htmlFor="goal-amount-input"
                className="block font-mono text-[11px] uppercase tracking-wider text-[#9a9f9c]"
              >
                Target Amount (₹)
              </label>
              <input
                id="goal-amount-input"
                type="number"
                inputMode="decimal"
                step="1"
                value={targetAmount}
                onChange={(e) => {
                  setTargetAmount(e.target.value);
                  if (errors.targetAmount)
                    setErrors((prev) => ({ ...prev, targetAmount: undefined }));
                }}
                className={`w-full min-h-[44px] px-3.5 py-2 rounded-xl border text-sm font-mono tabular-nums text-[#f2f4f2] focus:outline-none focus:ring-2 focus:ring-[#4dff8e]/70 ${
                  errors.targetAmount
                    ? 'border-rose-400/70 bg-rose-950/30'
                    : 'border-white/12 bg-white/[0.04]'
                }`}
              />
              {errors.targetAmount && (
                <p role="alert" className="text-xs text-rose-400 font-medium">
                  {errors.targetAmount}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="goal-date-input"
                className="block font-mono text-[11px] uppercase tracking-wider text-[#9a9f9c]"
              >
                Target Date
              </label>
              <input
                id="goal-date-input"
                type="date"
                min={todayISO}
                value={targetDate}
                onChange={(e) => {
                  setTargetDate(e.target.value);
                  if (errors.targetDate)
                    setErrors((prev) => ({ ...prev, targetDate: undefined }));
                }}
                className={`w-full min-h-[44px] px-3.5 py-2 rounded-xl border text-sm text-[#f2f4f2] focus:outline-none focus:ring-2 focus:ring-[#4dff8e]/70 ${
                  errors.targetDate
                    ? 'border-rose-400/70 bg-rose-950/30'
                    : 'border-white/12 bg-white/[0.04]'
                }`}
              />
              {errors.targetDate && (
                <p role="alert" className="text-xs text-rose-400 font-medium">
                  {errors.targetDate}
                </p>
              )}
            </div>
          </div>

          <div className="pt-2 border-t border-white/10 space-y-1.5">
            <label
              htmlFor="budget-limit-input"
              className="block font-mono text-[11px] uppercase tracking-wider text-[#9a9f9c]"
            >
              Monthly Spending Budget (₹){' '}
              <span className="normal-case text-[#6a6f6c] font-normal">(0 to disable)</span>
            </label>
            <input
              id="budget-limit-input"
              type="number"
              inputMode="decimal"
              step="50"
              value={monthlyLimit}
              onChange={(e) => {
                setMonthlyLimit(e.target.value);
                if (errors.monthlyLimit)
                  setErrors((prev) => ({ ...prev, monthlyLimit: undefined }));
              }}
              className={`w-full min-h-[44px] px-3.5 py-2 rounded-xl border text-sm font-mono tabular-nums text-[#f2f4f2] focus:outline-none focus:ring-2 focus:ring-[#4dff8e]/70 ${
                errors.monthlyLimit
                  ? 'border-rose-400/70 bg-rose-950/30'
                  : 'border-white/12 bg-white/[0.04]'
              }`}
            />
            {errors.monthlyLimit && (
              <p role="alert" className="text-xs text-rose-400 font-medium">
                {errors.monthlyLimit}
              </p>
            )}
          </div>

          <div className="pt-2 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="cables-tile min-h-[44px] px-5 py-2 rounded-full text-sm font-medium text-[#f2f4f2] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="cables-mint-btn min-h-[44px] px-6 py-2 rounded-full text-sm font-semibold cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0b100e] focus-visible:ring-[#4dff8e]"
            >
              Save Goal
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
