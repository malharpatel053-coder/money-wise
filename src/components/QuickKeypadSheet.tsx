import { useEffect, useState } from 'react';
import { Check, Delete, X } from 'lucide-react';
import { INCOME_CATEGORIES } from '../types/finance';
import { formatINR, validateTransactionInput } from '../utils/finance';
import { applyKeypadKey } from '../utils/vibes';

interface QuickKeypadSheetProps {
  isOpen: boolean;
  todayISO: string;
  goalTitle: string;
  balance: number;
  onClose: () => void;
  onConfirmAdd: (payload: {
    date: string;
    type: 'in';
    category: string;
    amount: number;
    note: string;
  }) => void;
}

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '.', '0', 'B'] as const;
const QUICK_CATEGORIES = INCOME_CATEGORIES.slice(0, 3);

export function QuickKeypadSheet({
  isOpen,
  todayISO,
  goalTitle,
  balance,
  onClose,
  onConfirmAdd,
}: QuickKeypadSheetProps) {
  const [rawValue, setRawValue] = useState('');
  const [category, setCategory] = useState<string>(QUICK_CATEGORIES[0]);
  const [error, setError] = useState<string | null>(null);
  const [confirmed, setConfirmed] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setRawValue('');
    setCategory(QUICK_CATEGORIES[0]);
    setError(null);
    setConfirmed(false);
  }, [isOpen]);

  const handleConfirm = () => {
    if (confirmed) return;
    const validation = validateTransactionInput(
      {
        date: todayISO,
        type: 'in',
        category,
        amount: rawValue,
        note: `Top up toward ${goalTitle}`,
      },
      todayISO
    );

    if (!validation.valid || validation.parsedAmount === undefined) {
      setError(validation.errors.amount ?? 'Enter a valid amount in ₹.');
      return;
    }

    setError(null);
    setConfirmed(true);

    const parsed = validation.parsedAmount;
    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const delay = reducedMotion ? 0 : 420;
    window.setTimeout(() => {
      onConfirmAdd({
        date: todayISO,
        type: 'in',
        category,
        amount: parsed,
        note: `Top up toward ${goalTitle}`,
      });
    }, delay);
  };

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
        return;
      }
      if (e.key === 'Enter') {
        e.preventDefault();
        handleConfirm();
        return;
      }
      if (e.key === 'Backspace') {
        e.preventDefault();
        setError(null);
        setRawValue((prev) => applyKeypadKey(prev, 'B'));
        return;
      }
      if (/^[0-9.]$/.test(e.key)) {
        setError(null);
        setRawValue((prev) => applyKeypadKey(prev, e.key));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  if (!isOpen) return null;

  const chars = rawValue.split('');

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#040605]/80 p-0 sm:p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget && !confirmed) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="keypad-sheet-title"
        className="w-full sm:max-w-md cables-sheet rounded-t-[36px] sm:rounded-[36px] px-5 pt-3 pb-6 sm:p-6 animate-sheet-up relative"
      >
        <div aria-hidden="true" className="mx-auto w-10 h-1.5 rounded-full bg-white/20 mb-3" />

        <div className="relative flex items-center justify-center mb-3">
          <h2 id="keypad-sheet-title" className="text-sm font-medium text-[#9a9f9c]">
            Add to {goalTitle}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close quick top-up keypad"
            className="absolute right-0 min-h-[40px] min-w-[40px] flex items-center justify-center rounded-full text-[#9a9f9c] hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Giant Live Amount Display */}
        <div
          className="h-16 flex items-center justify-center font-display text-5xl font-normal tracking-tight tabular-nums select-none"
          aria-live="polite"
        >
          <span className="text-[#6a6f6c] mr-0.5">₹</span>
          {chars.length === 0 ? (
            <span className="text-[#4a4f4c]">0</span>
          ) : (
            chars.map((ch, idx) => (
              <span key={`${idx}-${ch}`} className="text-[#f2f4f2] animate-digit-rise inline-block">
                {ch}
              </span>
            ))
          )}
          <span
            aria-hidden="true"
            className={`w-[3px] h-11 ml-1 rounded-full bg-[#4dff8e] ${
              confirmed ? 'opacity-0' : 'animate-caret-blink'
            }`}
          />
        </div>

        {/* Source Balance Pill + Quick Source Selector */}
        <div className="mt-2 flex flex-col items-center gap-2.5">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/[0.06] border border-white/10 font-mono text-[11px] text-[#9a9f9c] tabular-nums">
            <span className="w-2 h-2 rounded-full bg-[#4dff8e]" aria-hidden="true" />
            <span>Current Balance · {formatINR(balance)}</span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-1.5" role="group" aria-label="Income source">
            {QUICK_CATEGORIES.map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  aria-pressed={active}
                  className={`min-h-[36px] px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#4dff8e]/16 text-[#b8ffd2] border border-[#4dff8e]/50'
                      : 'bg-white/[0.04] text-[#9a9f9c] border border-white/10 hover:text-white'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        {error && (
          <p role="alert" className="mt-2 text-center text-xs font-medium text-rose-400">
            {error}
          </p>
        )}

        {/* 3x4 Cables Keypad */}
        <div className="mt-4 grid grid-cols-3 gap-2">
          {KEYS.map((key) => (
            <button
              key={key}
              type="button"
              disabled={confirmed}
              aria-label={key === 'B' ? 'Backspace' : key === '.' ? 'Decimal point' : `Digit ${key}`}
              onClick={() => {
                setError(null);
                setRawValue((prev) => applyKeypadKey(prev, key));
              }}
              className="cables-key min-h-[56px] rounded-[18px] flex items-center justify-center text-2xl font-normal text-[#f2f4f2] active:scale-95 transition-transform cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4dff8e]"
            >
              {key === 'B' ? (
                <Delete className="w-5 h-5 text-[#b5b9b6]" aria-hidden="true" />
              ) : (
                key
              )}
            </button>
          ))}
        </div>

        {/* Confirm -> Added Animated Pill */}
        <button
          type="button"
          onClick={handleConfirm}
          disabled={confirmed}
          className="mt-4 w-full min-h-[52px] cables-mint-btn rounded-full relative overflow-hidden flex items-center justify-center text-sm font-semibold active:scale-[0.98] transition-transform cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0b100e] focus-visible:ring-[#4dff8e]"
        >
          <span
            className={`inline-flex items-center gap-2 transition-all duration-200 ${
              confirmed ? '-translate-y-4 opacity-0' : 'translate-y-0 opacity-100'
            }`}
          >
            Confirm
          </span>
          <span
            className={`absolute inset-0 inline-flex items-center justify-center gap-1.5 transition-all duration-200 ${
              confirmed ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
            }`}
          >
            <Check className="w-4 h-4" strokeWidth={2.5} aria-hidden="true" />
            <span>Added</span>
          </span>
        </button>
      </div>
    </div>
  );
}
