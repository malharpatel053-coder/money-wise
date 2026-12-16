import type { BudgetSettings, DashboardSummary } from '../types/finance';
import { formatINR } from '../utils/finance';

interface SummaryMetricsProps {
  summary: DashboardSummary;
  budget: BudgetSettings;
}

export function SummaryMetrics({ summary, budget }: SummaryMetricsProps) {
  const budgetPct =
    budget.monthlyLimit > 0 ? Math.round((summary.thisMonthOut / budget.monthlyLimit) * 100) : 0;

  return (
    <section aria-label="Account summary" className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
      <div
        data-testid="metric-balance"
        className="cables-glass rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-2"
      >
        <span className="font-mono text-[11px] uppercase tracking-wider text-[#9a9f9c]">
          Current Balance
        </span>
        <div
          className={`font-display text-2xl sm:text-3xl font-bold tracking-tight tabular-nums ${
            summary.balance >= 0 ? 'text-white' : 'text-rose-400'
          }`}
        >
          {formatINR(summary.balance)}
        </div>
        <p className="text-xs text-[#8d918e] tabular-nums">
          {summary.goalProgress.percentage}% of goal saved
        </p>
      </div>

      <div
        data-testid="metric-received"
        className="cables-glass rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-2"
      >
        <span className="font-mono text-[11px] uppercase tracking-wider text-[#9a9f9c]">
          Money Received
        </span>
        <div className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#4dff8e] tabular-nums">
          {formatINR(summary.totalIn)}
        </div>
        <p className="text-xs text-[#8d918e] tabular-nums">
          +{formatINR(summary.thisWeekIn)} this week
        </p>
      </div>

      <div
        data-testid="metric-spent"
        className="cables-glass rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-2"
      >
        <span className="font-mono text-[11px] uppercase tracking-wider text-[#9a9f9c]">
          Money Spent
        </span>
        <div className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#f2f4f2] tabular-nums">
          {formatINR(summary.totalOut)}
        </div>
        <p className="text-xs text-[#8d918e] tabular-nums">
          {formatINR(summary.thisWeekOut)} spent this week
        </p>
      </div>

      <div
        data-testid="metric-streak"
        className="cables-glass rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-2"
      >
        <span className="font-mono text-[11px] uppercase tracking-wider text-[#9a9f9c]">
          No-Spend Streak
        </span>
        <div className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#b8ffd2] tabular-nums">
          {summary.noSpendStreak} {summary.noSpendStreak === 1 ? 'day' : 'days'}
        </div>
        <p className="text-xs text-[#8d918e] tabular-nums">
          {budget.monthlyLimit > 0
            ? `${budgetPct}% of ${formatINR(budget.monthlyLimit)} monthly budget`
            : `${formatINR(summary.thisMonthOut)} spent this month`}
        </p>
      </div>
    </section>
  );
}
