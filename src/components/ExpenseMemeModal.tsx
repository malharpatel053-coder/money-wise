import { useEffect, useState } from 'react';
import { AlertTriangle, CheckCircle2, Sparkles, X } from 'lucide-react';
import type { ExpenseMemeReaction } from '../types/finance';

interface ExpenseMemeModalProps {
  reaction: ExpenseMemeReaction | null;
  onClose: () => void;
  onViewVibeBoard: () => void;
}

export function ExpenseMemeModal({
  reaction,
  onClose,
  onViewVibeBoard,
}: ExpenseMemeModalProps) {
  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    setImageError(false);
  }, [reaction?.id]);

  useEffect(() => {
    if (!reaction) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [reaction, onClose]);

  if (!reaction) return null;

  const isGood = reaction.verdict === 'appreciate';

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
        aria-labelledby="meme-reaction-title"
        data-testid="expense-meme-modal"
        className="w-full sm:max-w-md cables-sheet rounded-t-[32px] sm:rounded-[32px] overflow-hidden animate-sheet-up"
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/10">
          <div className="inline-flex items-center gap-2">
            {isGood ? (
              <CheckCircle2 className="w-4 h-4 text-[#4dff8e]" aria-hidden="true" />
            ) : (
              <AlertTriangle className="w-4 h-4 text-rose-400" aria-hidden="true" />
            )}
            <span
              className={`font-mono text-xs font-semibold uppercase tracking-wider ${
                isGood ? 'text-[#4dff8e]' : 'text-rose-400'
              }`}
            >
              {reaction.badgeText}
            </span>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close meme reaction"
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-full text-[#9a9f9c] hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div className="space-y-1">
            <h2 id="meme-reaction-title" className="font-display text-lg font-bold text-white">
              {reaction.headline}
            </h2>
            <p className="text-xs sm:text-sm text-[#c9cdca] leading-relaxed">
              {reaction.subtext}
            </p>
          </div>

          <div className="rounded-2xl overflow-hidden border border-white/15 bg-[#060807] animate-scale-pop">
            <div className="px-3.5 py-2 border-b border-white/10 text-center">
              <p className="font-display text-xs font-bold tracking-wide text-white uppercase">
                {reaction.topCaption}
              </p>
            </div>
            <div className="aspect-[4/3] w-full bg-[#0b100e]">
              {imageError ? (
                <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center">
                  <Sparkles className="w-8 h-8 text-[#4dff8e] mb-2" aria-hidden="true" />
                  <p className="font-display text-sm font-bold text-white">{reaction.headline}</p>
                </div>
              ) : (
                <img
                  src={reaction.imageSrc}
                  alt={reaction.imageAlt}
                  referrerPolicy="no-referrer"
                  onError={() => setImageError(true)}
                  className="w-full h-full object-cover"
                />
              )}
            </div>
            <div className="px-3.5 py-2 border-t border-white/10 text-center">
              <p
                className={`font-mono text-xs font-bold tracking-wide tabular-nums ${
                  isGood ? 'text-[#4dff8e]' : 'text-rose-400'
                }`}
              >
                {reaction.bottomCaption}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={onViewVibeBoard}
              className="cables-tile flex-1 min-h-[44px] px-4 py-2 rounded-full text-xs sm:text-sm font-medium text-[#f2f4f2] cursor-pointer"
            >
              Open Vibe Board
            </button>
            <button
              type="button"
              onClick={onClose}
              className="cables-mint-btn flex-1 min-h-[44px] px-4 py-2 rounded-full text-xs sm:text-sm font-semibold cursor-pointer"
            >
              {isGood ? 'Nice, Got It' : "Won't Repeat It"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
