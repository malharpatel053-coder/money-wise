import { useState } from 'react';
import {
  AlertTriangle,
  ArrowDownLeft,
  ArrowUpRight,
  BookOpen,
  CheckCircle2,
  Compass,
  Download,
  Gamepad2,
  Laptop,
  Package,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  UtensilsCrossed,
} from 'lucide-react';
import {
  ALL_CATEGORIES,
  type DateRangePreset,
  type Transaction,
  type TransactionFilters,
  type TransactionType,
} from '../types/finance';
import { formatDisplayDate } from '../utils/dates';
import { formatINR, getEffectiveNeedLevel } from '../utils/finance';

interface TransactionHistoryProps {
  totalCount: number;
  filteredTransactions: Transaction[];
  filters: TransactionFilters;
  onFiltersChange: (next: TransactionFilters) => void;
  onResetFilters: () => void;
  onAddEntry: () => void;
  onEditEntry: (tx: Transaction) => void;
  onDeleteEntry: (id: string) => void;
  onLoadSampleData: () => void;
}

const DATE_PRESETS: Array<{ value: DateRangePreset; label: string }> = [
  { value: 'all', label: 'All Time' },
  { value: 'week', label: 'This Week' },
  { value: 'month', label: 'This Month' },
  { value: 'custom', label: 'Custom Dates' },
];

function CategoryAnimatedIcon({ tx }: { tx: Transaction }) {
  if (tx.type === 'in') {
    return (
      <span
        className="w-9 h-9 rounded-full bg-[#4dff8e]/14 text-[#4dff8e] flex items-center justify-center shrink-0"
        aria-hidden="true"
      >
        <ArrowDownLeft className="w-4 h-4" />
      </span>
    );
  }

  switch (tx.category) {
    case 'Food & Snacks':
      return (
        <span
          className="w-9 h-9 rounded-full bg-[#4dff8e]/14 text-[#4dff8e] flex items-center justify-center shrink-0"
          aria-hidden="true"
        >
          <UtensilsCrossed className="w-4 h-4 animate-cat-food" />
        </span>
      );
    case 'Travel':
      return (
        <span
          className="w-9 h-9 rounded-full bg-sky-400/14 text-sky-400 flex items-center justify-center shrink-0"
          aria-hidden="true"
        >
          <Compass className="w-4 h-4 animate-cat-travel" />
        </span>
      );
    case 'Books & Stationery':
      return (
        <span
          className="w-9 h-9 rounded-full bg-amber-400/14 text-amber-300 flex items-center justify-center shrink-0"
          aria-hidden="true"
        >
          <BookOpen className="w-4 h-4 animate-cat-books" />
        </span>
      );
    case 'Miscellaneous':
      return (
        <span
          className="w-9 h-9 rounded-full bg-pink-400/14 text-pink-300 flex items-center justify-center shrink-0"
          aria-hidden="true"
        >
          <Package className="w-4 h-4 animate-cat-misc" />
        </span>
      );
    case 'Entertainment':
      return (
        <span
          className="w-9 h-9 rounded-full bg-violet-400/14 text-violet-300 flex items-center justify-center shrink-0"
          aria-hidden="true"
        >
          <Gamepad2 className="w-4 h-4 animate-cat-misc" />
        </span>
      );
    case 'Supplies & Tech':
      return (
        <span
          className="w-9 h-9 rounded-full bg-teal-400/14 text-teal-300 flex items-center justify-center shrink-0"
          aria-hidden="true"
        >
          <Laptop className="w-4 h-4 animate-cat-books" />
        </span>
      );
    default:
      return (
        <span
          className="w-9 h-9 rounded-full bg-white/[0.07] text-[#b5b9b6] flex items-center justify-center shrink-0"
          aria-hidden="true"
        >
          <ArrowUpRight className="w-4 h-4 animate-cat-travel" />
        </span>
      );
  }
}

export function TransactionHistory({
  totalCount,
  filteredTransactions,
  filters,
  onFiltersChange,
  onResetFilters,
  onAddEntry,
  onEditEntry,
  onDeleteEntry,
  onLoadSampleData,
}: TransactionHistoryProps) {
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const hasActiveFilters =
    filters.search.trim() !== '' ||
    filters.type !== 'all' ||
    filters.category !== 'all' ||
    filters.datePreset !== 'all';

  const handleExportCSV = () => {
    const header = ['Date', 'Type', 'Category', 'Need Status', 'Amount (INR)', 'Note'];
    const rows = filteredTransactions.map((tx) => [
      tx.date,
      tx.type === 'in' ? 'Money In' : 'Money Out',
      `"${tx.category.replace(/"/g, '""')}"`,
      tx.type === 'in'
        ? 'Income'
        : getEffectiveNeedLevel(tx) === 'needed'
        ? 'Needed'
        : 'Not Needed',
      String(tx.amount),
      `"${tx.note.replace(/"/g, '""')}"`,
    ]);
    const csv = [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'moneywise-transactions.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  const describeTx = (tx: Transaction) =>
    `${tx.category} ${formatINR(tx.amount)} on ${formatDisplayDate(tx.date)}`;

  return (
    <section
      id="history"
      aria-label="Saved transaction history"
      className="scroll-mt-20 cables-glass rounded-[28px] overflow-hidden"
    >
      {/* Section Header */}
      <div className="p-5 sm:p-6 border-b border-white/10 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-base sm:text-lg font-semibold text-white">
              Saved History
            </h2>
            <p className="text-xs text-[#8d918e] mt-0.5 tabular-nums">
              Showing {filteredTransactions.length} of {totalCount}{' '}
              {totalCount === 1 ? 'record' : 'records'} · Newest first
            </p>
          </div>

          <div className="flex items-center gap-2">
            {filteredTransactions.length > 0 && (
              <button
                type="button"
                onClick={handleExportCSV}
                className="cables-tile inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-full text-xs font-medium text-[#f2f4f2] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 shrink-0 text-[#9a9f9c]" aria-hidden="true" />
                <span>Export CSV</span>
              </button>
            )}
          </div>
        </div>

        {/* Filter & Search Toolbar (F4) */}
        <div className="space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
            {/* Search Input */}
            <div className="md:col-span-5 relative">
              <Search
                className="w-4 h-4 text-[#8d918e] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                aria-label="Search transactions"
                placeholder="Search note, category, needed, or ₹ amount..."
                value={filters.search}
                onChange={(e) =>
                  onFiltersChange({ ...filters, search: e.target.value })
                }
                className="w-full min-h-[44px] pl-10 pr-3 py-2 rounded-xl border border-white/12 bg-white/[0.04] text-sm text-[#f2f4f2] placeholder:text-[#6a6f6c] focus:outline-none focus:ring-2 focus:ring-[#4dff8e]/70 focus:border-[#4dff8e]/60"
              />
            </div>

            {/* Category Dropdown */}
            <div className="md:col-span-3">
              <select
                aria-label="Filter by category"
                value={filters.category}
                onChange={(e) =>
                  onFiltersChange({ ...filters, category: e.target.value })
                }
                className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-white/12 bg-[#0f1613] text-sm text-[#f2f4f2] focus:outline-none focus:ring-2 focus:ring-[#4dff8e]/70"
              >
                <option value="all">All Categories</option>
                {ALL_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            {/* Type Segmented Buttons */}
            <div className="md:col-span-4 grid grid-cols-3 gap-1 p-1 bg-black/40 border border-white/10 rounded-xl">
              {(['all', 'in', 'out'] as Array<'all' | TransactionType>).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => onFiltersChange({ ...filters, type: t })}
                  aria-pressed={filters.type === t}
                  className={`min-h-[36px] px-2 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                    filters.type === t
                      ? 'bg-white/14 text-white shadow-xs'
                      : 'text-[#8d918e] hover:text-white'
                  }`}
                >
                  {t === 'all' ? 'All' : t === 'in' ? 'Money In' : 'Money Out'}
                </button>
              ))}
            </div>
          </div>

          {/* Date Range Presets */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Date range filter">
              {DATE_PRESETS.map((preset) => (
                <button
                  key={preset.value}
                  type="button"
                  onClick={() =>
                    onFiltersChange({ ...filters, datePreset: preset.value })
                  }
                  aria-pressed={filters.datePreset === preset.value}
                  className={`min-h-[36px] px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                    filters.datePreset === preset.value
                      ? 'bg-[#4dff8e] text-[#06210f] font-semibold'
                      : 'bg-white/[0.05] border border-white/10 text-[#c9cdca] hover:bg-white/[0.1]'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={onResetFilters}
                className="inline-flex items-center gap-1.5 min-h-[36px] px-2.5 text-xs font-medium text-[#4dff8e] hover:text-[#b8ffd2] cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Reset filters</span>
              </button>
            )}
          </div>

          {/* Custom Date Range Inputs */}
          {filters.datePreset === 'custom' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <div className="space-y-1">
                <label htmlFor="filter-start-date" className="block text-xs font-medium text-[#9a9f9c]">
                  From Date
                </label>
                <input
                  id="filter-start-date"
                  type="date"
                  value={filters.startDate}
                  onChange={(e) =>
                    onFiltersChange({ ...filters, startDate: e.target.value })
                  }
                  className="w-full min-h-[40px] px-3 py-1.5 rounded-xl border border-white/12 bg-white/[0.04] text-sm text-[#f2f4f2] focus:outline-none focus:ring-2 focus:ring-[#4dff8e]/70"
                />
              </div>
              <div className="space-y-1">
                <label htmlFor="filter-end-date" className="block text-xs font-medium text-[#9a9f9c]">
                  To Date
                </label>
                <input
                  id="filter-end-date"
                  type="date"
                  value={filters.endDate}
                  onChange={(e) =>
                    onFiltersChange({ ...filters, endDate: e.target.value })
                  }
                  className="w-full min-h-[40px] px-3 py-1.5 rounded-xl border border-white/12 bg-white/[0.04] text-sm text-[#f2f4f2] focus:outline-none focus:ring-2 focus:ring-[#4dff8e]/70"
                />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Empty States */}
      {totalCount === 0 ? (
        <div className="p-10 text-center space-y-3">
          <p className="font-display text-base font-semibold text-white">
            No transactions recorded yet
          </p>
          <p className="text-sm text-[#8d918e] max-w-md mx-auto">
            Record pocket money received or daily expenses to track your balance, spending breakdown, and savings goal progress.
          </p>
          <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={onAddEntry}
              className="cables-mint-btn inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 rounded-full text-sm font-semibold cursor-pointer"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>Log First Entry</span>
            </button>
            <button
              type="button"
              onClick={onLoadSampleData}
              className="cables-tile min-h-[44px] px-4 py-2 rounded-full text-sm font-medium text-[#f2f4f2] cursor-pointer"
            >
              Load Sample Data
            </button>
          </div>
        </div>
      ) : filteredTransactions.length === 0 ? (
        <div className="p-10 text-center space-y-3">
          <p className="font-display text-base font-semibold text-white">
            No matching transactions
          </p>
          <p className="text-sm text-[#8d918e]">
            Try clearing your search term, category, or date range filter.
          </p>
          <button
            type="button"
            onClick={onResetFilters}
            className="cables-tile min-h-[44px] px-4 py-2 rounded-full text-sm font-medium text-[#f2f4f2] cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <>
          {/* Desktop Ledger Table */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left border-collapse" data-testid="transactions-table">
              <thead>
                <tr className="border-b border-white/10 bg-white/[0.03] font-mono text-[11px] uppercase tracking-wider text-[#8d918e]">
                  <th className="py-3 px-6">Date</th>
                  <th className="py-3 px-4">Type & Category</th>
                  <th className="py-3 px-4">Note</th>
                  <th className="py-3 px-4 text-right">Amount</th>
                  <th className="py-3 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.07] text-sm">
                {filteredTransactions.map((tx) => {
                  const isConfirming = confirmDeleteId === tx.id;
                  const needStatus = tx.type === 'out' ? getEffectiveNeedLevel(tx) : null;
                  return (
                    <tr
                      key={tx.id}
                      data-testid={`tx-row-${tx.id}`}
                      className="hover:bg-white/[0.04] transition-colors animate-row-enter"
                    >
                      <td className="py-3.5 px-6 font-mono text-xs text-[#9a9f9c] whitespace-nowrap tabular-nums">
                        {formatDisplayDate(tx.date)}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <div className="flex items-center gap-3">
                          <CategoryAnimatedIcon tx={tx} />
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-medium text-[#f2f4f2]">{tx.category}</span>
                              {needStatus && (
                                <>
                                  <span className="text-xs text-[#6a6f6c]" aria-hidden="true">
                                    ·
                                  </span>
                                  <span
                                    className={`inline-flex items-center gap-1 text-xs font-medium ${
                                      needStatus === 'needed'
                                        ? 'text-[#4dff8e]'
                                        : 'text-rose-400'
                                    }`}
                                  >
                                    {needStatus === 'needed' ? (
                                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                                    ) : (
                                      <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                                    )}
                                    <span>{needStatus === 'needed' ? 'Needed' : 'Not Needed'}</span>
                                  </span>
                                </>
                              )}
                            </div>
                            <div
                              className={`text-xs ${
                                tx.type === 'in' ? 'text-[#4dff8e]' : 'text-[#8d918e]'
                              }`}
                            >
                              {tx.type === 'in' ? 'Money In' : 'Money Out'}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-[#9a9f9c] max-w-xs truncate">
                        {tx.note ? tx.note : <span className="text-[#6a6f6c]">—</span>}
                      </td>
                      <td
                        className={`py-3.5 px-4 text-right font-mono font-semibold whitespace-nowrap tabular-nums ${
                          tx.type === 'in' ? 'text-[#4dff8e]' : 'text-[#f2f4f2]'
                        }`}
                      >
                        {tx.type === 'in' ? '+' : '-'}
                        {formatINR(tx.amount)}
                      </td>
                      <td className="py-3.5 px-6 text-right whitespace-nowrap">
                        {isConfirming ? (
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                onDeleteEntry(tx.id);
                                setConfirmDeleteId(null);
                              }}
                              aria-label={`Confirm delete ${describeTx(tx)}`}
                              className="px-3 py-1 rounded-full bg-rose-600 hover:bg-rose-500 text-white text-xs font-medium cursor-pointer"
                            >
                              Confirm
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="cables-tile px-3 py-1 rounded-full text-[#f2f4f2] text-xs font-medium cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => onEditEntry(tx)}
                              aria-label={`Edit ${describeTx(tx)}`}
                              className="p-2 rounded-lg text-[#9a9f9c] hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                            >
                              <Pencil className="w-4 h-4" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(tx.id)}
                              aria-label={`Delete ${describeTx(tx)}`}
                              className="p-2 rounded-lg text-[#9a9f9c] hover:text-rose-400 hover:bg-rose-500/15 transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" aria-hidden="true" />
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile Touch List */}
          <div className="md:hidden divide-y divide-white/[0.08]" data-testid="transactions-mobile-list">
            {filteredTransactions.map((tx) => {
              const isConfirming = confirmDeleteId === tx.id;
              const needStatus = tx.type === 'out' ? getEffectiveNeedLevel(tx) : null;
              return (
                <div key={tx.id} className="p-4 space-y-2 animate-row-enter">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3 min-w-0">
                      <CategoryAnimatedIcon tx={tx} />
                      <div className="min-w-0 space-y-0.5">
                        <div className="text-sm font-semibold text-white truncate">
                          {tx.category}
                        </div>
                        <div className="text-xs text-[#8d918e] truncate">
                          {formatDisplayDate(tx.date)}
                          {tx.note ? ` · ${tx.note}` : ''}
                        </div>
                      </div>
                    </div>
                    <div
                      className={`font-mono text-sm font-bold whitespace-nowrap tabular-nums ${
                        tx.type === 'in' ? 'text-[#4dff8e]' : 'text-[#f2f4f2]'
                      }`}
                    >
                      {tx.type === 'in' ? '+' : '-'}
                      {formatINR(tx.amount)}
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-1 pl-12">
                    <div className="flex items-center gap-2 text-xs">
                      <span className={tx.type === 'in' ? 'text-[#4dff8e]' : 'text-[#8d918e]'}>
                        {tx.type === 'in' ? 'Money In' : 'Money Out'}
                      </span>
                      {needStatus && (
                        <>
                          <span className="text-[#6a6f6c]" aria-hidden="true">·</span>
                          <span
                            className={`inline-flex items-center gap-1 font-medium ${
                              needStatus === 'needed' ? 'text-[#4dff8e]' : 'text-rose-400'
                            }`}
                          >
                            {needStatus === 'needed' ? (
                              <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                            ) : (
                              <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
                            )}
                            <span>{needStatus === 'needed' ? 'Needed' : 'Not Needed'}</span>
                          </span>
                        </>
                      )}
                    </div>

                    {isConfirming ? (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            onDeleteEntry(tx.id);
                            setConfirmDeleteId(null);
                          }}
                          className="min-h-[40px] px-3 rounded-full bg-rose-600 text-white text-xs font-medium"
                        >
                          Confirm Delete
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="cables-tile min-h-[40px] px-3 rounded-full text-[#f2f4f2] text-xs font-medium"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => onEditEntry(tx)}
                          aria-label={`Edit ${describeTx(tx)}`}
                          className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg text-[#9a9f9c] hover:text-white hover:bg-white/10"
                        >
                          <Pencil className="w-4 h-4" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(tx.id)}
                          aria-label={`Delete ${describeTx(tx)}`}
                          className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg text-[#9a9f9c] hover:text-rose-400 hover:bg-rose-500/15"
                        >
                          <Trash2 className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </section>
  );
}
