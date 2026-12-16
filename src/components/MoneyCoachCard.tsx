import { useState } from 'react';
import { Sparkles } from 'lucide-react';
import type { BudgetSettings, DashboardSummary, SavingsGoal } from '../types/finance';

interface MoneyCoachCardProps {
  summary: DashboardSummary;
  goal: SavingsGoal;
  budget: BudgetSettings;
}

interface CoachTip {
  title: string;
  action: string;
}

interface CoachResponse {
  headline: string;
  tips: CoachTip[];
}

export function MoneyCoachCard({ summary, goal, budget }: MoneyCoachCardProps) {
  const [question, setQuestion] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [advice, setAdvice] = useState<CoachResponse | null>(null);

  const handleAskCoach = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/coach', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          goalTitle: goal.title,
          goalTarget: goal.targetAmount,
          goalRemaining: summary.goalProgress.remainingNeeded,
          daysRemaining: summary.goalProgress.daysRemaining,
          totalIn: summary.totalIn,
          totalOut: summary.totalOut,
          balance: summary.balance,
          thisWeekOut: summary.thisWeekOut,
          monthlyLimit: budget.monthlyLimit,
          thisMonthOut: summary.thisMonthOut,
          noSpendStreak: summary.noSpendStreak,
          topCategories: summary.categoryBreakdown.slice(0, 4),
          question: question.trim() || undefined,
        }),
      });

      const contentType = response.headers.get('content-type') ?? '';
      if (!contentType.includes('application/json')) {
        setError(
          'AI Money Coach is optional and requires a server-side GEMINI_API_KEY. All core MoneyWise tracking, charts, Saver Score, and smart alerts continue to work offline in your browser.'
        );
        return;
      }

      const data = await response.json();
      if (!response.ok) {
        setError(data?.error || 'Unable to reach Money Coach right now.');
        return;
      }

      setAdvice({
        headline: String(data.headline ?? ''),
        tips: Array.isArray(data.tips) ? data.tips : [],
      });
    } catch {
      setError(
        'AI Money Coach is optional and requires a server-side GEMINI_API_KEY. All core MoneyWise tracking, charts, and smart alerts continue to work offline in your browser.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <section
      id="coach"
      aria-label="AI Money Coach"
      className="scroll-mt-20 cables-glass rounded-[28px] p-5 sm:p-6 space-y-4"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-[#4dff8e]">
            <Sparkles className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>AI Money Coach</span>
          </div>
          <h2 className="font-display text-base sm:text-lg font-semibold text-white">
            Personalized Savings Coach
          </h2>
          <p className="text-xs sm:text-sm text-[#9a9f9c]">
            Uses your current balance, top categories, and {goal.title} deadline to suggest practical next steps.
          </p>
        </div>
      </div>

      <form onSubmit={handleAskCoach} className="flex flex-col sm:flex-row gap-3">
        <input
          type="text"
          aria-label="Optional question for Money Coach"
          placeholder="Optional: e.g. How can I cut snack spending this week?"
          maxLength={240}
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          className="flex-1 min-h-[44px] px-4 py-2 rounded-full border border-white/12 bg-white/[0.04] text-sm text-[#f2f4f2] placeholder:text-[#6a6f6c] focus:outline-none focus:ring-2 focus:ring-[#4dff8e]/70"
        />
        <button
          type="submit"
          disabled={loading}
          className="cables-tile min-h-[44px] px-5 py-2 rounded-full disabled:opacity-60 text-[#f2f4f2] text-sm font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors"
        >
          {loading ? 'Analyzing...' : 'Get Coach Tips'}
        </button>
      </form>

      {error && (
        <div
          role="alert"
          className="p-3.5 rounded-2xl border border-amber-400/35 bg-amber-500/10 text-xs sm:text-sm text-amber-200"
        >
          {error}
        </div>
      )}

      {advice && (
        <div className="pt-3 border-t border-white/10 space-y-3" data-testid="coach-advice">
          <p className="text-sm font-medium text-white">{advice.headline}</p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {advice.tips.map((tip, idx) => (
              <div
                key={`${tip.title}-${idx}`}
                className="p-3.5 rounded-2xl bg-white/[0.04] border border-white/10 space-y-1"
              >
                <div className="text-xs font-semibold text-[#4dff8e]">
                  {idx + 1}. {tip.title}
                </div>
                <p className="text-xs text-[#c9cdca] leading-relaxed">{tip.action}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
