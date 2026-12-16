import { useEffect, useState } from 'react';
import { AlertTriangle, CheckCircle2, X } from 'lucide-react';
import {
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
  type NeedLevel,
  type Transaction,
  type TransactionType,
} from '../types/finance';
import {
  getDefaultNeedLevel,
  validateTransactionInput,
  type TransactionValidationResult,
} from '../utils/finance';

interface TransactionFormModalProps {
  isOpen: boolean;
  todayISO: string;
  editingTransaction: Transaction | null;
  defaultType?: TransactionType;
  onClose: () => void;
  onSave: (payload: {
    date: string;
    type: TransactionType;
    category: string;
    amount: number;
    note: string;
    needLevel?: NeedLevel;
  }) => void;
}

export function TransactionFormModal({
  isOpen,
  todayISO,
  editingTransaction,
  defaultType = 'out',
  onClose,
  onSave,
}: TransactionFormModalProps) {
  const [date, setDate] = useState(todayISO);
  const [type, setType] = useState<TransactionType>(defaultType);
  const [category, setCategory] = useState<string>(
    defaultType === 'in' ? INCOME_CATEGORIES[0] : EXPENSE_CATEGORIES[0]
  );
  const [needLevel, setNeedLevel] = useState<NeedLevel>('not_needed');
  const [needManuallySet, setNeedManuallySet] = useState(false);
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [errors, setErrors] = useState<TransactionValidationResult['errors']>({});

  useEffect(() => {
    if (!isOpen) return;
    if (editingTransaction) {
      setDate(editingTransaction.date);
      setType(editingTransaction.type);
      setCategory(editingTransaction.category);
      setNeedLevel(
        editingTransaction.needLevel ?? getDefaultNeedLevel(editingTransaction.category)
      );
      setNeedManuallySet(Boolean(editingTransaction.needLevel));
      setAmount(String(editingTransaction.amount));
      setNote(editingTransaction.note);
    } else {
      const initialCat =
        defaultType === 'in' ? INCOME_CATEGORIES[0] : EXPENSE_CATEGORIES[0];
      setDate(todayISO);
      setType(defaultType);
      setCategory(initialCat);
      setNeedLevel(getDefaultNeedLevel(initialCat));
      setNeedManuallySet(false);
      setAmount('');
      setNote('');
    }
    setErrors({});
  }, [isOpen, editingTransaction, todayISO, defaultType]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const categories = type === 'in' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  const handleTypeSwitch = (nextType: TransactionType) => {
    setType(nextType);
    const validList: readonly string[] =
      nextType === 'in' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
    if (!validList.includes(category)) {
      const fallbackCat = validList[0];
      setCategory(fallbackCat);
      if (!needManuallySet) {
        setNeedLevel(getDefaultNeedLevel(fallbackCat));
      }
    }
  };

  const handleCategoryChange = (nextCat: string) => {
    setCategory(nextCat);
    if (errors.category) setErrors((prev) => ({ ...prev, category: undefined }));
    if (type === 'out' && !needManuallySet) {
      setNeedLevel(getDefaultNeedLevel(nextCat));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const result = validateTransactionInput(
      { date, type, category, amount, note },
      todayISO
    );

    if (!result.valid || result.parsedAmount === undefined) {
      setErrors(result.errors);
      return;
    }

    onSave({
      date: date.trim(),
      type,
      category: category.trim(),
      amount: result.parsedAmount,
      note: note.trim(),
      needLevel: type === 'out' ? needLevel : undefined,
    });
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
        aria-labelledby="tx-modal-title"
        className="w-full sm:max-w-lg cables-sheet rounded-t-[32px] sm:rounded-[32px] overflow-hidden animate-sheet-up"
      >
        <div className="flex items-center justify-between px-5 sm:px-6 py-4 border-b border-white/10">
          <h2 id="tx-modal-title" className="font-display text-lg font-bold text-white">
            {editingTransaction ? 'Edit Entry' : 'Add Entry'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close entry form"
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-full text-[#9a9f9c] hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="p-5 sm:p-6 space-y-4">
          {/* Money In / Out Segmented Control */}
          <div className="space-y-1.5">
            <span className="block font-mono text-[11px] uppercase tracking-wider text-[#9a9f9c]">
              Money In or Out
            </span>
            <div className="grid grid-cols-2 gap-1.5 p-1 bg-black/45 border border-white/10 rounded-xl">
              <button
                type="button"
                onClick={() => handleTypeSwitch('out')}
                aria-pressed={type === 'out'}
                className={`min-h-[44px] px-3 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                  type === 'out'
                    ? 'bg-white/15 text-white'
                    : 'text-[#8d918e] hover:text-white'
                }`}
              >
                Money Out (Spent)
              </button>
              <button
                type="button"
                onClick={() => handleTypeSwitch('in')}
                aria-pressed={type === 'in'}
                className={`min-h-[44px] px-3 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                  type === 'in'
                    ? 'bg-[#4dff8e]/20 text-[#4dff8e]'
                    : 'text-[#8d918e] hover:text-white'
                }`}
              >
                Money In (Received)
              </button>
            </div>
            {errors.type && (
              <p role="alert" className="text-xs text-rose-400 font-medium">
                {errors.type}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Amount (₹) */}
            <div className="space-y-1.5">
              <label
                htmlFor="tx-amount"
                className="block font-mono text-[11px] uppercase tracking-wider text-[#9a9f9c]"
              >
                Amount (₹)
              </label>
              <div className="relative">
                <span
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-mono text-[#8d918e]"
                  aria-hidden="true"
                >
                  ₹
                </span>
                <input
                  id="tx-amount"
                  name="amount"
                  type="number"
                  inputMode="decimal"
                  step="0.01"
                  placeholder="0"
                  value={amount}
                  onChange={(e) => {
                    setAmount(e.target.value);
                    if (errors.amount) setErrors((prev) => ({ ...prev, amount: undefined }));
                  }}
                  className={`w-full min-h-[44px] pl-8 pr-3 py-2 rounded-xl border text-sm font-mono tabular-nums text-[#f2f4f2] focus:outline-none focus:ring-2 focus:ring-[#4dff8e]/70 ${
                    errors.amount
                      ? 'border-rose-400/70 bg-rose-950/30'
                      : 'border-white/12 bg-white/[0.04]'
                  }`}
                />
              </div>
              {errors.amount && (
                <p role="alert" className="text-xs text-rose-400 font-medium">
                  {errors.amount}
                </p>
              )}
            </div>

            {/* Date */}
            <div className="space-y-1.5">
              <label
                htmlFor="tx-date"
                className="block font-mono text-[11px] uppercase tracking-wider text-[#9a9f9c]"
              >
                Date
              </label>
              <input
                id="tx-date"
                name="date"
                type="date"
                max={todayISO}
                min="2000-01-01"
                value={date}
                onChange={(e) => {
                  setDate(e.target.value);
                  if (errors.date) setErrors((prev) => ({ ...prev, date: undefined }));
                }}
                className={`w-full min-h-[44px] px-3 py-2 rounded-xl border text-sm text-[#f2f4f2] focus:outline-none focus:ring-2 focus:ring-[#4dff8e]/70 ${
                  errors.date
                    ? 'border-rose-400/70 bg-rose-950/30'
                    : 'border-white/12 bg-white/[0.04]'
                }`}
              />
              {errors.date && (
                <p role="alert" className="text-xs text-rose-400 font-medium">
                  {errors.date}
                </p>
              )}
            </div>
          </div>

          {/* Category */}
          <div className="space-y-1.5">
            <label
              htmlFor="tx-category"
              className="block font-mono text-[11px] uppercase tracking-wider text-[#9a9f9c]"
            >
              Category
            </label>
            <select
              id="tx-category"
              name="category"
              value={category}
              onChange={(e) => handleCategoryChange(e.target.value)}
              className={`w-full min-h-[44px] px-3 py-2 rounded-xl border text-sm text-[#f2f4f2] bg-[#0f1613] focus:outline-none focus:ring-2 focus:ring-[#4dff8e]/70 ${
                errors.category ? 'border-rose-400/70' : 'border-white/12'
              }`}
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
            {errors.category && (
              <p role="alert" className="text-xs text-rose-400 font-medium">
                {errors.category}
              </p>
            )}
          </div>

          {/* Needed vs Not Needed Selector (for Money Out expenses) */}
          {type === 'out' && (
            <div className="space-y-1.5">
              <span className="block font-mono text-[11px] uppercase tracking-wider text-[#9a9f9c]">
                Was this expense needed?
              </span>
              <div
                className="grid grid-cols-2 gap-2"
                role="group"
                aria-label="Expense necessity"
              >
                <button
                  type="button"
                  onClick={() => {
                    setNeedLevel('needed');
                    setNeedManuallySet(true);
                  }}
                  aria-pressed={needLevel === 'needed'}
                  className={`min-h-[44px] px-3 py-2 rounded-xl border text-xs sm:text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                    needLevel === 'needed'
                      ? 'bg-[#4dff8e]/16 border-[#4dff8e]/70 text-[#b8ffd2]'
                      : 'bg-white/[0.04] border-white/12 text-[#9a9f9c] hover:text-white'
                  }`}
                >
                  <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Needed</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setNeedLevel('not_needed');
                    setNeedManuallySet(true);
                  }}
                  aria-pressed={needLevel === 'not_needed'}
                  className={`min-h-[44px] px-3 py-2 rounded-xl border text-xs sm:text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                    needLevel === 'not_needed'
                      ? 'bg-rose-500/18 border-rose-400/70 text-rose-200'
                      : 'bg-white/[0.04] border-white/12 text-[#9a9f9c] hover:text-white'
                  }`}
                >
                  <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Not Needed</span>
                </button>
              </div>
              <p className="text-[11px] text-[#8d918e]">
                {needLevel === 'needed'
                  ? 'Essential spends earn meme appreciation and protect your Saver Score.'
                  : 'Impulse spends trigger a meme reminder so you avoid repeating them.'}
              </p>
            </div>
          )}

          {/* Note */}
          <div className="space-y-1.5">
            <label
              htmlFor="tx-note"
              className="block font-mono text-[11px] uppercase tracking-wider text-[#9a9f9c]"
            >
              Note <span className="normal-case text-[#6a6f6c] font-normal">(optional)</span>
            </label>
            <input
              id="tx-note"
              name="note"
              type="text"
              maxLength={120}
              placeholder={
                type === 'out'
                  ? 'e.g. Canteen sandwich, bus fare, notebook'
                  : 'e.g. Monthly pocket money, quiz prize'
              }
              value={note}
              onChange={(e) => {
                setNote(e.target.value);
                if (errors.note) setErrors((prev) => ({ ...prev, note: undefined }));
              }}
              className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-white/12 bg-white/[0.04] text-sm text-[#f2f4f2] placeholder:text-[#6a6f6c] focus:outline-none focus:ring-2 focus:ring-[#4dff8e]/70"
            />
            {errors.note && (
              <p role="alert" className="text-xs text-rose-400 font-medium">
                {errors.note}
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
              {editingTransaction ? 'Update Entry' : 'Save Entry'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
