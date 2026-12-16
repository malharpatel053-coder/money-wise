import { BarChart3, Flame, ListOrdered, Plus, Sparkles, Wallet } from 'lucide-react';

interface TopNavProps {
  onAddEntry: () => void;
  activeSection: string;
  onNavigate: (sectionId: string) => void;
}

const NAV_ITEMS = [
  { id: 'overview', label: 'Overview', icon: Wallet },
  { id: 'charts', label: 'Charts', icon: BarChart3 },
  { id: 'vibes', label: 'Vibes', icon: Flame },
  { id: 'history', label: 'History', icon: ListOrdered },
  { id: 'coach', label: 'Coach', icon: Sparkles },
] as const;

export function TopNav({ onAddEntry, activeSection, onNavigate }: TopNavProps) {
  return (
    <>
      <header className="sticky top-0 z-30 h-14 md:h-16 bg-[#060807]/85 backdrop-blur-md border-b border-white/10">
        <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-8">
          {/* Zone 1: Single-element wordmark */}
          <a
            href="#overview"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('overview');
            }}
            className="font-display text-lg sm:text-xl font-bold tracking-tight text-white whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4dff8e] rounded-md"
          >
            MoneyWise
          </a>

          {/* Zone 2: Clean single-line text nav links */}
          <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-7">
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(item.id);
                  }}
                  className={`text-sm font-medium whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4dff8e] rounded-sm ${
                    isActive
                      ? 'text-[#4dff8e] border-[#4dff8e]'
                      : 'text-[#9a9f9c] border-transparent hover:text-white hover:border-white/25'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          {/* Zone 3: Single primary CTA */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={onAddEntry}
              className="cables-mint-btn inline-flex items-center justify-center gap-1.5 min-h-[40px] px-4 py-2 rounded-full text-sm font-semibold whitespace-nowrap shrink-0 active:scale-[0.98] transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[#060807] focus-visible:ring-[#4dff8e] cursor-pointer"
            >
              <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Add Entry</span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile floating dark-glass thumb-zone navigation (combined height <= 14% of 844px) */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 h-14 bg-[#0b100e]/90 backdrop-blur-lg border-t border-white/12 grid grid-cols-5 items-center"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className={`h-full min-h-[44px] flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#4dff8e] ${
                isActive ? 'text-[#4dff8e]' : 'text-[#8d918e] hover:text-white'
              }`}
            >
              <Icon className="w-5 h-5 shrink-0" aria-hidden="true" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
}
