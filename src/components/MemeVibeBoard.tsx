import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Flame, Plus, Sparkles } from 'lucide-react';
import type { BudgetSettings, DashboardSummary, SavingsGoal } from '../types/finance';
import { formatINR } from '../utils/finance';
import { computeStudentVibe, getContextualMemes } from '../utils/vibes';

interface MemeVibeBoardProps {
  summary: DashboardSummary;
  goal: SavingsGoal;
  budget: BudgetSettings;
  onAddEntry: () => void;
}

const TONE_TEXT_STYLES = {
  positive: 'text-[#4dff8e]',
  info: 'text-[#4dff8e]',
  warning: 'text-amber-300',
  danger: 'text-rose-400',
} as const;

export function MemeVibeBoard({ summary, goal, budget, onAddEntry }: MemeVibeBoardProps) {
  const vibe = useMemo(
    () => computeStudentVibe(summary, goal, budget),
    [summary, goal, budget]
  );
  const memes = useMemo(
    () => getContextualMemes(summary, goal, budget),
    [summary, goal, budget]
  );

  const [activeIndex, setActiveIndex] = useState(0);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const safeIndex = activeIndex % memes.length;
  const activeMeme = memes[safeIndex];
  const budgetPct =
    budget.monthlyLimit > 0 ? Math.round((summary.thisMonthOut / budget.monthlyLimit) * 100) : 0;

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + memes.length) % memes.length);
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % memes.length);
  };

  return (
    <section
      id="vibes"
      aria-labelledby="vibe-board-heading"
      className="scroll-mt-20 cables-glass rounded-[28px] p-5 sm:p-6"
    >
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1 max-w-2xl">
          <div className="flex items-center gap-2 text-xs text-[#9a9f9c]">
            <span className={`font-semibold ${TONE_TEXT_STYLES[vibe.tone]}`}>
              {vibe.statusLabel}
            </span>
            <span aria-hidden="true">·</span>
            <span>Vibe Check & Meme Board</span>
          </div>
          <h2
            id="vibe-board-heading"
            className="font-display text-lg sm:text-xl font-bold tracking-tight text-white"
          >
            {vibe.headline}
          </h2>
          <p className="text-sm text-[#c9cdca]">{vibe.subline}</p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className="text-xs font-mono text-[#9a9f9c] tabular-nums mr-1">
            {safeIndex + 1} / {memes.length}
          </span>
          <button
            type="button"
            onClick={handlePrev}
            aria-label="Previous meme"
            className="cables-tile min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-full text-[#f2f4f2] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4dff8e]"
          >
            <ChevronLeft className="w-4 h-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={handleNext}
            className="cables-tile min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold text-[#f2f4f2] whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4dff8e]"
          >
            <span>Next Meme</span>
            <ChevronRight className="w-4 h-4 shrink-0" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Main 2-column Meme + Deck Switcher */}
      <div className="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Featured Meme Frame */}
        <div
          key={activeMeme.id}
          className="lg:col-span-7 rounded-2xl overflow-hidden border border-white/15 bg-[#060807] text-white flex flex-col justify-between animate-scale-pop"
        >
          <div className="bg-[#060807] px-4 py-2.5 border-b border-white/10 text-center">
            <p className="font-display text-xs sm:text-sm font-bold tracking-wide text-white uppercase">
              {activeMeme.topCaption}
            </p>
          </div>

          <div className="relative aspect-[4/3] w-full bg-[#0b100e] overflow-hidden">
            {failedImages[activeMeme.id] ? (
              <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-[#0e1914] via-[#09120e] to-[#060807]">
                <Sparkles className="w-8 h-8 text-[#4dff8e] mb-2" aria-hidden="true" />
                <p className="font-display text-base font-bold text-white">{activeMeme.title}</p>
                <p className="text-xs text-[#9a9f9c] mt-1">{activeMeme.tagText}</p>
              </div>
            ) : (
              <img
                src={activeMeme.imageSrc}
                alt={activeMeme.imageAlt}
                referrerPolicy="no-referrer"
                onError={() =>
                  setFailedImages((prev) => ({
                    ...prev,
                    [activeMeme.id]: true,
                  }))
                }
                className="w-full h-full object-cover"
              />
            )}
          </div>

          <div className="bg-[#060807] px-4 py-2.5 border-t border-white/10 text-center">
            <p className="font-mono text-xs sm:text-sm font-bold tracking-wide text-[#4dff8e] tabular-nums">
              {activeMeme.bottomCaption}
            </p>
          </div>
        </div>

        {/* Right: Meme Deck Switcher & Live Snapshot */}
        <div className="lg:col-span-5 flex flex-col justify-between gap-5">
          <div className="space-y-2.5" role="group" aria-label="Meme deck">
            {memes.map((item, idx) => {
              const selected = idx === safeIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  aria-pressed={selected}
                  className={`w-full min-h-[44px] text-left rounded-2xl border px-4 py-3 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4dff8e] ${
                    selected
                      ? 'bg-[#4dff8e]/12 border-[#4dff8e]/60 text-white'
                      : 'bg-white/[0.03] border-white/10 text-[#c9cdca] hover:bg-white/[0.07] hover:border-white/20'
                  }`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-display text-sm font-semibold text-white">
                      0{idx + 1}. {item.title}
                    </span>
                    <span className="text-xs font-mono text-[#9a9f9c] tabular-nums shrink-0">
                      {item.tagText}
                    </span>
                  </div>
                  <p className="text-xs text-[#9a9f9c] mt-1 line-clamp-1">{item.bottomCaption}</p>
                </button>
              );
            })}
          </div>

          {/* Live Numbers + Quick Action */}
          <div className="border-t border-white/10 pt-4 space-y-4">
            <div className="grid grid-cols-3 gap-3 text-left">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-wider text-[#8d918e]">
                  Streak
                </p>
                <p className="font-mono text-base font-bold text-white tabular-nums mt-0.5 inline-flex items-center gap-1">
                  <Flame className="w-4 h-4 text-amber-400 shrink-0" aria-hidden="true" />
                  <span>{summary.noSpendStreak}d</span>
                </p>
              </div>
              <div>
                <p className="font-mono text-[10px] uppercase tracking-wider text-[#8d918e]">
                  Goal Left
                </p>
                <p className="font-mono text-base font-bold text-white tabular-nums mt-0.5">
                  {formatINR(summary.goalProgress.remainingNeeded)}
                </p>
              </div>
              <div>
                <p className="font-mono text-[10px] uppercase tracking-wider text-[#8d918e]">
                  Budget
                </p>
                <p className="font-mono text-base font-bold text-[#4dff8e] tabular-nums mt-0.5">
                  {budgetPct}%
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onAddEntry}
              className="cables-mint-btn w-full min-h-[46px] inline-flex items-center justify-center gap-2 rounded-full px-4 py-2 text-sm font-semibold active:scale-[0.98] transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0b100e] focus-visible:ring-[#4dff8e]"
            >
              <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Log Money In or Expense</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
