import { AlertTriangle, CalendarClock, CheckCircle2, PieChart } from 'lucide-react';
import type { SmartAlert } from '../types/finance';

interface SmartAlertsSectionProps {
  alerts: SmartAlert[];
}

export function SmartAlertsSection({ alerts }: SmartAlertsSectionProps) {
  if (alerts.length === 0) return null;

  const gridColsClass =
    alerts.length === 1
      ? 'grid-cols-1'
      : alerts.length === 3
      ? 'grid-cols-1 md:grid-cols-3'
      : 'grid-cols-1 md:grid-cols-2';

  return (
    <section aria-label="Smart alerts" className="space-y-3">
      <div className="flex items-baseline justify-between gap-4">
        <h2 className="font-display text-base sm:text-lg font-semibold text-white">
          Smart Alerts
        </h2>
        <span className="text-xs text-[#8d918e]">Updates automatically from your entries</span>
      </div>

      <div className={`grid ${gridColsClass} gap-3 sm:gap-4`} data-testid="smart-alerts-list">
        {alerts.map((alert) => {
          const Icon =
            alert.tone === 'positive'
              ? CheckCircle2
              : alert.tone === 'warning' || alert.tone === 'danger'
              ? AlertTriangle
              : alert.kind === 'category'
              ? PieChart
              : CalendarClock;

          const surfaceClass =
            alert.tone === 'positive'
              ? 'border-[#4dff8e]/30 bg-[#4dff8e]/[0.07]'
              : alert.tone === 'warning'
              ? 'border-amber-400/30 bg-amber-500/[0.08]'
              : alert.tone === 'danger'
              ? 'border-rose-400/35 bg-rose-500/[0.09]'
              : 'border-white/12';

          const iconClass =
            alert.tone === 'positive'
              ? 'text-[#4dff8e]'
              : alert.tone === 'warning'
              ? 'text-amber-300'
              : alert.tone === 'danger'
              ? 'text-rose-400'
              : 'text-[#4dff8e]';

          return (
            <div
              key={alert.id}
              data-testid={`alert-${alert.id}`}
              className={`cables-glass border rounded-2xl p-4 flex items-start gap-3 ${surfaceClass}`}
            >
              <Icon className={`w-5 h-5 shrink-0 mt-0.5 ${iconClass}`} aria-hidden="true" />
              <div className="min-w-0 space-y-0.5">
                <div className="font-mono text-[11px] uppercase tracking-wider text-[#9a9f9c]">
                  {alert.title}
                </div>
                <p className="text-sm text-[#f2f4f2] leading-relaxed">{alert.message}</p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
