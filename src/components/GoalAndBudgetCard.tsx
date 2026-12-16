import { ArrowUpRight, Check, Pencil, Plus, ShoppingBag, Target } from 'lucide-react';
import type { BudgetSettings, DashboardSummary, SavingsGoal } from '../types/finance';
import { formatDisplayDate } from '../utils/dates';
import { formatINR } from '../utils/finance';

interface GoalAndBudgetCardProps {
  goal: SavingsGoal;
  budget: BudgetSettings;
  summary: DashboardSummary;
  onEditGoal: () => void;
  onQuickAddMoney: () => void;
  onLogExpense: () => void;
}

const RING_CENTER = 94;
const RING_RADIUS = 78;
const RING_CIRC = 2 * Math.PI * RING_RADIUS;

const RING_TICKS = Array.from({ length: 60 }, (_, i) => {
  const angle = (i / 60) * Math.PI * 2 - Math.PI / 2;
  const r1 = 90;
  const r2 = i % 5 ? 88 : 85.5;
  return {
    x1: (RING_CENTER + Math.cos(angle) * r1).toFixed(2),
    y1: (RING_CENTER + Math.sin(angle) * r1).toFixed(2),
    x2: (RING_CENTER + Math.cos(angle) * r2).toFixed(2),
    y2: (RING_CENTER + Math.sin(angle) * r2).toFixed(2),
    major: i % 5 === 0,
  };
});

export function GoalAndBudgetCard({
  goal,
  budget,
  summary,
  onEditGoal,
  onQuickAddMoney,
  onLogExpense,
}: GoalAndBudgetCardProps) {
  const { goalProgress, thisMonthOut, milestones } = summary;
  const budgetPct =
    budget.monthlyLimit > 0
      ? Math.min(100, Math.round((thisMonthOut / budget.monthlyLimit) * 100))
      : 0;
  const overBudget = budget.monthlyLimit > 0 && thisMonthOut > budget.monthlyLimit;

  const fraction = Math.max(0, Math.min(1, goalProgress.percentage / 100));
  const dashOffset = RING_CIRC * (1 - fraction);
  const dotAngle = fraction * Math.PI * 2 - Math.PI / 2;
  const dotX = (RING_CENTER + Math.cos(dotAngle) * RING_RADIUS).toFixed(2);
  const dotY = (RING_CENTER + Math.sin(dotAngle) * RING_RADIUS).toFixed(2);

  return (
    <section
      aria-label="Savings goal and goal meeting meter"
      className="cables-glass rounded-[32px] p-5 sm:p-7 space-y-6"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
        {/* Left/Center: Cables 60-Tick Glowing Progress Ring + Action Pills */}
        <div className="lg:col-span-6 flex flex-col items-center text-center space-y-5">
          {/* Goal Title Header */}
          <div className="w-full flex items-center justify-between gap-3 text-left">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-11 h-11 rounded-full cables-tile flex items-center justify-center shrink-0">
                <Target className="w-5 h-5 text-[#f2f4f2]" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <h2
                  data-testid="goal-title"
                  className="font-display text-lg sm:text-xl font-semibold text-white tracking-tight truncate"
                >
                  {goal.title}
                </h2>
                <p className="font-mono text-[11px] uppercase tracking-wider text-[#9a9f9c] tabular-nums">
                  {goalProgress.daysRemaining > 0
                    ? `${goalProgress.daysRemaining} ${goalProgress.daysRemaining === 1 ? 'day' : 'days'} left`
                    : goalProgress.daysRemaining === 0
                    ? 'Due today'
                    : `${Math.abs(goalProgress.daysRemaining)} days overdue`}
                  <span aria-hidden="true"> · </span>
                  {formatDisplayDate(goal.targetDate)}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onEditGoal}
              className="cables-tile inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-full text-xs font-medium text-[#f2f4f2] whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4dff8e]"
            >
              <Pencil className="w-3.5 h-3.5 shrink-0 text-[#9a9f9c]" aria-hidden="true" />
              <span>Edit Goal & Budget</span>
            </button>
          </div>

          {/* 188px 60-Tick Neon Mint Progress Ring */}
          <div className="relative w-[188px] h-[188px] flex items-center justify-center">
            <svg viewBox="0 0 188 188" className="w-full h-full">
              <g>
                {RING_TICKS.map((k, idx) => (
                  <line
                    key={idx}
                    x1={k.x1}
                    y1={k.y1}
                    x2={k.x2}
                    y2={k.y2}
                    stroke={k.major ? 'rgba(255,255,255,0.24)' : 'rgba(255,255,255,0.1)'}
                    strokeWidth="1"
                  />
                ))}
              </g>
              <circle
                cx={RING_CENTER}
                cy={RING_CENTER}
                r={RING_RADIUS}
                fill="none"
                stroke="rgba(0,0,0,0.45)"
                strokeWidth="10"
              />
              {fraction > 0 && (
                <circle
                  cx={RING_CENTER}
                  cy={RING_CENTER}
                  r={RING_RADIUS}
                  fill="none"
                  stroke="#4dff8e"
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray={RING_CIRC.toFixed(2)}
                  strokeDashoffset={dashOffset.toFixed(2)}
                  transform={`rotate(-90 ${RING_CENTER} ${RING_CENTER})`}
                  style={{ filter: 'blur(7px)', opacity: 0.5 }}
                  className="transition-[stroke-dashoffset] duration-500 ease-out"
                />
              )}
              <circle
                cx={RING_CENTER}
                cy={RING_CENTER}
                r={RING_RADIUS}
                fill="none"
                stroke="#4dff8e"
                strokeWidth="10"
                strokeLinecap="round"
                strokeDasharray={RING_CIRC.toFixed(2)}
                strokeDashoffset={dashOffset.toFixed(2)}
                transform={`rotate(-90 ${RING_CENTER} ${RING_CENTER})`}
                className="transition-[stroke-dashoffset] duration-500 ease-out"
              />
              {fraction > 0 && (
                <circle cx={dotX} cy={dotY} r="3.2" fill="#b8ffd2" />
              )}
            </svg>

            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span
                data-testid="goal-percentage"
                className="font-display text-[40px] leading-none font-normal tracking-tight text-white tabular-nums"
              >
                {goalProgress.percentage}%
              </span>
              <span className="font-mono text-[11px] uppercase tracking-wider text-[#9a9f9c] mt-1.5 tabular-nums">
                Price {formatINR(goalProgress.targetAmount)}
              </span>
            </div>
          </div>

          {/* 3-Column Hairline Stat Strip */}
          <div className="w-full grid grid-cols-3 text-left pt-1">
            <div className="pr-3">
              <span className="block font-mono text-[10px] uppercase tracking-wider text-[#8d918e]">
                Saved
              </span>
              <span className="block font-display text-base sm:text-lg font-medium text-[#f2f4f2] tabular-nums mt-0.5">
                {formatINR(goalProgress.savedAmount)}
              </span>
            </div>
            <div className="px-3 border-l border-white/15">
              <span className="block font-mono text-[10px] uppercase tracking-wider text-[#8d918e]">
                Daily Pace
              </span>
              <span className="block font-display text-base sm:text-lg font-medium text-[#f2f4f2] tabular-nums mt-0.5">
                {goalProgress.dailySaveNeeded !== null
                  ? `${formatINR(goalProgress.dailySaveNeeded)}/d`
                  : 'Goal Met'}
              </span>
            </div>
            <div className="pl-3 border-l border-white/15">
              <span className="block font-mono text-[10px] uppercase tracking-wider text-[#8d918e]">
                Still Needed
              </span>
              <span className="block font-display text-base sm:text-lg font-medium text-[#4dff8e] tabular-nums mt-0.5">
                {formatINR(goalProgress.remainingNeeded)}
              </span>
            </div>
          </div>

          {/* Cables Signature Action Pills */}
          <div className="w-full flex items-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={onQuickAddMoney}
              className="cables-mint-btn flex-[1.25] min-h-[48px] rounded-full px-4 py-2 text-sm font-semibold inline-flex items-center justify-center gap-2 active:scale-[0.98] transition-all whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0b100e] focus-visible:ring-[#4dff8e]"
            >
              <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Add Money</span>
            </button>
            <button
              type="button"
              onClick={onLogExpense}
              className="cables-tile flex-1 min-h-[48px] rounded-full px-4 py-2 text-sm font-medium text-[#f2f4f2] inline-flex items-center justify-center gap-2 active:scale-[0.98] transition-all whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4dff8e]"
            >
              <ArrowUpRight className="w-4 h-4 text-[#9a9f9c] shrink-0" aria-hidden="true" />
              <span>Withdraw / Spend</span>
            </button>
          </div>
        </div>

        {/* Right Column: Goal Meeting Meter + Monthly Spending Budget + Milestones */}
        <div className="lg:col-span-6 space-y-6 lg:border-l lg:border-white/10 lg:pl-8">
          {/* Dedicated Goal Meeting Meter ("One Thing I Want") */}
          <div className="space-y-3" data-testid="goal-meeting-meter">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-[#4dff8e]">
                  <ShoppingBag className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Goal Meeting Meter · One Thing I Want</span>
                </span>
                <h3 className="font-display text-base font-semibold text-white mt-0.5 truncate">
                  {goal.title} · <span className="font-mono text-[#b8ffd2]">{formatINR(goalProgress.targetAmount)}</span>
                </h3>
              </div>
              <span
                className={`font-mono text-xs font-semibold whitespace-nowrap tabular-nums ${
                  goalProgress.percentage >= 100 ? 'text-[#4dff8e]' : 'text-[#f2f4f2]'
                }`}
              >
                {goalProgress.percentage >= 100
                  ? '100% · Ready to Buy'
                  : `${goalProgress.percentage}% Close`}
              </span>
            </div>

            <div className="relative pt-1">
              <div
                role="progressbar"
                aria-label="Savings goal progress"
                aria-valuenow={goalProgress.percentage}
                aria-valuemin={0}
                aria-valuemax={100}
                className="w-full h-3.5 bg-black/50 border border-white/12 rounded-full overflow-hidden"
              >
                <div
                  className="h-full rounded-full transition-all duration-700 ease-out bg-gradient-to-r from-[#22b85c] via-[#4dff8e] to-[#b8ffd2]"
                  style={{ width: `${goalProgress.percentage}%` }}
                />
              </div>

              <div className="flex items-center justify-between font-mono text-[10px] text-[#8d918e] mt-1.5 tabular-nums">
                <span>₹0</span>
                <span>25%</span>
                <span>50%</span>
                <span>75%</span>
                <span className="text-[#4dff8e]">Buy ({formatINR(goalProgress.targetAmount)})</span>
              </div>
            </div>

            <p className="text-xs text-[#c9cdca] tabular-nums">
              {goalProgress.remainingNeeded > 0 && goalProgress.dailySaveNeeded !== null
                ? `You have ${formatINR(goalProgress.savedAmount)} saved toward this item's ${formatINR(goalProgress.targetAmount)} price — ${formatINR(goalProgress.remainingNeeded)} away (${formatINR(goalProgress.dailySaveNeeded)}/day).`
                : goalProgress.remainingNeeded === 0
                ? `Ready to buy ${goal.title}! Your ${formatINR(goalProgress.savedAmount)} balance covers the full ${formatINR(goalProgress.targetAmount)} price.`
                : `${formatINR(goalProgress.remainingNeeded)} away from buying ${goal.title}.`}
            </p>
          </div>

          {/* Monthly Spending Budget */}
          <div className="pt-5 border-t border-white/10 space-y-2.5">
            <div className="flex items-baseline justify-between gap-3">
              <span className="text-sm font-semibold text-[#f2f4f2]">Monthly Spending Budget</span>
              <span className="text-xs font-mono text-[#9a9f9c] tabular-nums">
                {formatINR(thisMonthOut)} /{' '}
                {budget.monthlyLimit > 0 ? formatINR(budget.monthlyLimit) : 'No limit'}
              </span>
            </div>
            {budget.monthlyLimit > 0 ? (
              <>
                <div
                  role="progressbar"
                  aria-label="Monthly spending budget usage"
                  aria-valuenow={budgetPct}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  className="w-full h-2 bg-black/45 border border-white/10 rounded-full overflow-hidden"
                >
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      overBudget
                        ? 'bg-rose-500'
                        : budgetPct >= 80
                        ? 'bg-amber-400'
                        : 'bg-[#4dff8e]'
                    }`}
                    style={{ width: `${budgetPct}%` }}
                  />
                </div>
                <p
                  className={`text-xs tabular-nums ${
                    overBudget ? 'text-rose-400 font-medium' : 'text-[#9a9f9c]'
                  }`}
                >
                  {overBudget
                    ? `Exceeded monthly budget by ${formatINR(thisMonthOut - budget.monthlyLimit)}`
                    : `${formatINR(Math.max(0, budget.monthlyLimit - thisMonthOut))} remaining this month`}
                </p>
              </>
            ) : (
              <p className="text-xs text-[#8d918e]">
                Set a monthly limit via Edit Goal & Budget to track your monthly spending pace.
              </p>
            )}
          </div>

          {/* Savings Milestones */}
          <div className="pt-5 border-t border-white/10 space-y-3">
            <span className="text-sm font-semibold text-[#f2f4f2] block">Savings Milestones</span>
            <div className="grid grid-cols-2 gap-3">
              {milestones.map((m) => (
                <div
                  key={m.id}
                  className="flex items-start gap-2.5 text-xs"
                  title={m.description}
                >
                  <span
                    className={`mt-0.5 w-4 h-4 rounded-full flex items-center justify-center shrink-0 ${
                      m.achieved
                        ? 'bg-[#4dff8e] text-[#06210f]'
                        : 'border border-white/25 text-transparent'
                    }`}
                    aria-hidden="true"
                  >
                    <Check className="w-2.5 h-2.5" strokeWidth={3} />
                  </span>
                  <div className="min-w-0">
                    <div className={`font-medium truncate ${m.achieved ? 'text-[#f2f4f2]' : 'text-[#8d918e]'}`}>
                      {m.label}
                    </div>
                    <div className="text-[11px] text-[#6a6f6c] truncate">{m.description}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
