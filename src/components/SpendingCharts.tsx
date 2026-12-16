import { PieChart } from 'lucide-react';
import type { DashboardSummary } from '../types/finance';
import { formatINR } from '../utils/finance';

interface SpendingChartsProps {
  summary: DashboardSummary;
  selectedCategory: string;
  onSelectCategory: (category: string) => void;
}

export function SpendingCharts({
  summary,
  selectedCategory,
  onSelectCategory,
}: SpendingChartsProps) {
  const { categoryBreakdown, totalOut, dailyTrend } = summary;

  const radius = 58;
  const circumference = 2 * Math.PI * radius;
  let cumulativeFraction = 0;

  const maxDaily = Math.max(
    100,
    ...dailyTrend.map((d) => Math.max(d.inAmount, d.outAmount))
  );

  return (
    <section
      id="charts"
      aria-label="Spending and cashflow charts"
      className="scroll-mt-20 grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6"
    >
      {/* Chart 1: Spending by Category */}
      <div className="cables-glass rounded-[28px] p-5 sm:p-6 flex flex-col justify-between gap-5">
        <div className="flex items-baseline justify-between gap-3">
          <div>
            <h2 className="font-display text-base sm:text-lg font-semibold text-white">
              Spending by Category
            </h2>
            <p className="text-xs text-[#8d918e] mt-0.5">
              Click any category to filter your history below
            </p>
          </div>
          {selectedCategory !== 'all' && (
            <button
              type="button"
              onClick={() => onSelectCategory('all')}
              className="text-xs font-medium text-[#4dff8e] hover:text-[#b8ffd2] underline underline-offset-2 whitespace-nowrap shrink-0 cursor-pointer"
            >
              Clear filter
            </button>
          )}
        </div>

        {categoryBreakdown.length === 0 || totalOut === 0 ? (
          <div className="py-10 flex flex-col items-center justify-center text-center gap-2 text-[#8d918e]">
            <PieChart className="w-8 h-8 text-white/20" aria-hidden="true" />
            <p className="text-sm font-medium text-[#f2f4f2]">No expenses recorded yet</p>
            <p className="text-xs text-[#8d918e] max-w-xs">
              Add a Money Out entry to see your spending distribution across categories.
            </p>
          </div>
        ) : (
          <div className="flex flex-col sm:flex-row items-center gap-6">
            {/* SVG Donut */}
            <div className="relative w-40 h-40 shrink-0 flex items-center justify-center">
              <svg
                viewBox="0 0 160 160"
                className="w-full h-full -rotate-90"
                role="img"
                aria-label={`Spending by category chart totaling ${formatINR(totalOut)}`}
              >
                <circle
                  cx="80"
                  cy="80"
                  r={radius}
                  fill="none"
                  stroke="rgba(0,0,0,0.45)"
                  strokeWidth="20"
                />
                {categoryBreakdown.map((slice) => {
                  const fraction = slice.amount / totalOut;
                  const dashLength = fraction * circumference;
                  const dashOffset = -cumulativeFraction * circumference;
                  cumulativeFraction += fraction;
                  const isDimmed =
                    selectedCategory !== 'all' && selectedCategory !== slice.category;

                  return (
                    <circle
                      key={slice.category}
                      cx="80"
                      cy="80"
                      r={radius}
                      fill="none"
                      stroke={slice.color}
                      strokeWidth="20"
                      strokeDasharray={`${dashLength} ${circumference}`}
                      strokeDashoffset={dashOffset}
                      className={`transition-opacity duration-200 cursor-pointer ${
                        isDimmed ? 'opacity-30' : 'opacity-100'
                      }`}
                      onClick={() =>
                        onSelectCategory(
                          selectedCategory === slice.category ? 'all' : slice.category
                        )
                      }
                    />
                  );
                })}
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none px-4">
                <span className="font-mono text-[10px] uppercase tracking-wider text-[#8d918e]">
                  Total Spent
                </span>
                <span className="font-display text-base font-bold text-white tabular-nums mt-0.5">
                  {formatINR(totalOut)}
                </span>
              </div>
            </div>

            {/* Category Breakdown List */}
            <div className="w-full flex-1 space-y-2">
              {categoryBreakdown.map((slice) => {
                const isSelected = selectedCategory === slice.category;
                return (
                  <button
                    key={slice.category}
                    type="button"
                    onClick={() =>
                      onSelectCategory(isSelected ? 'all' : slice.category)
                    }
                    className={`w-full text-left p-2.5 rounded-xl transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4dff8e] ${
                      isSelected
                        ? 'bg-[#4dff8e]/12 ring-1 ring-[#4dff8e]/45'
                        : 'hover:bg-white/[0.05]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-xs sm:text-sm">
                      <span className="flex items-center gap-2 font-medium text-[#f2f4f2] truncate">
                        <span
                          className="w-2.5 h-2.5 rounded-sm shrink-0"
                          style={{ backgroundColor: slice.color }}
                          aria-hidden="true"
                        />
                        <span className="truncate">{slice.category}</span>
                      </span>
                      <span className="font-mono text-xs sm:text-sm text-white tabular-nums shrink-0">
                        {formatINR(slice.amount)}{' '}
                        <span className="text-[#8d918e]">({slice.percentage}%)</span>
                      </span>
                    </div>
                    <div className="mt-1.5 w-full h-1.5 bg-black/45 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{
                          width: `${slice.percentage}%`,
                          backgroundColor: slice.color,
                        }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Chart 2: Last 7 Days (This Week) Cashflow */}
      <div className="cables-glass rounded-[28px] p-5 sm:p-6 flex flex-col justify-between gap-5">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <div>
            <h2 className="font-display text-base sm:text-lg font-semibold text-white">
              This Week Cashflow
            </h2>
            <p className="text-xs text-[#8d918e] mt-0.5">
              Last 7 days including today (Money In vs Money Out)
            </p>
          </div>
          <div className="flex items-center gap-4 text-xs text-[#9a9f9c] shrink-0">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-[#4dff8e]" aria-hidden="true" />
              Received
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-slate-400" aria-hidden="true" />
              Spent
            </span>
          </div>
        </div>

        <div className="w-full pt-2">
          <div className="grid grid-cols-7 gap-2 items-end h-44 border-b border-white/12 pb-2">
            {dailyTrend.map((day) => {
              const inHeight =
                day.inAmount > 0 ? Math.max(8, Math.round((day.inAmount / maxDaily) * 140)) : 0;
              const outHeight =
                day.outAmount > 0 ? Math.max(8, Math.round((day.outAmount / maxDaily) * 140)) : 0;

              return (
                <div
                  key={day.date}
                  className="h-full flex flex-col justify-end items-center gap-1"
                  title={`${day.label}: Received ${formatINR(day.inAmount)}, Spent ${formatINR(day.outAmount)}`}
                >
                  <div className="w-full flex items-end justify-center gap-1 h-[144px]">
                    <div
                      className="w-2.5 sm:w-3.5 bg-[#4dff8e] rounded-t-sm transition-all duration-300"
                      style={{ height: `${inHeight}px` }}
                      aria-label={`${day.label} money in ${formatINR(day.inAmount)}`}
                    />
                    <div
                      className="w-2.5 sm:w-3.5 bg-slate-400/80 rounded-t-sm transition-all duration-300"
                      style={{ height: `${outHeight}px` }}
                      aria-label={`${day.label} money out ${formatINR(day.outAmount)}`}
                    />
                  </div>
                </div>
              );
            })}
          </div>
          <div className="grid grid-cols-7 gap-2 pt-2 text-center">
            {dailyTrend.map((day) => (
              <div key={day.date} className="space-y-0.5">
                <div className="text-[11px] font-medium text-[#c9cdca] truncate">
                  {day.label}
                </div>
                <div className="text-[10px] font-mono text-[#8d918e] tabular-nums truncate">
                  {day.outAmount > 0
                    ? `-${Math.round(day.outAmount)}`
                    : day.inAmount > 0
                    ? `+${Math.round(day.inAmount)}`
                    : '—'}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
