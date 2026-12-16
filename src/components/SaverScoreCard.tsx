import { useEffect, useState } from 'react';
import { Award, ShieldCheck, TrendingDown, TrendingUp } from 'lucide-react';
import type { SaverScoreResult } from '../types/finance';

interface SaverScoreCardProps {
  saverScore: SaverScoreResult;
}

const CX = 130;
const CY = 122;
const R = 92;
const SEMI_CIRC = Math.PI * R; // length of 180° semicircle arc

function getScoreAccent(score: number): {
  stroke: string;
  textClass: string;
  glow: string;
} {
  if (score >= 760) {
    return {
      stroke: '#4dff8e',
      textClass: 'text-[#4dff8e]',
      glow: 'rgba(77, 255, 142, 0.4)',
    };
  }
  if (score >= 680) {
    return {
      stroke: '#38bdf8',
      textClass: 'text-sky-400',
      glow: 'rgba(56, 189, 248, 0.38)',
    };
  }
  if (score >= 550) {
    return {
      stroke: '#fbbf24',
      textClass: 'text-amber-300',
      glow: 'rgba(251, 191, 36, 0.35)',
    };
  }
  return {
    stroke: '#fb7185',
    textClass: 'text-rose-400',
    glow: 'rgba(251, 113, 133, 0.35)',
  };
}

export function SaverScoreCard({ saverScore }: SaverScoreCardProps) {
  const [animatedScore, setAnimatedScore] = useState(saverScore.score);
  const [needleScore, setNeedleScore] = useState(300);

  useEffect(() => {
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reduced) {
      setAnimatedScore(saverScore.score);
      setNeedleScore(saverScore.score);
      return;
    }

    // Trigger SVG needle & arc transition on next animation frame
    const frameId = requestAnimationFrame(() => {
      setNeedleScore(saverScore.score);
    });

    const startVal = animatedScore === saverScore.score ? 300 : animatedScore;
    const targetVal = saverScore.score;
    const duration = 700;
    const startTime = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const progress = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setAnimatedScore(Math.round(startVal + (targetVal - startVal) * eased));
      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frameId);
      cancelAnimationFrame(rafId);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [saverScore.score]);

  const fraction = Math.max(0, Math.min(1, (needleScore - 300) / 600));
  const needleDeg = -90 + fraction * 180;
  const dashOffset = SEMI_CIRC * (1 - fraction);
  const accent = getScoreAccent(saverScore.score);

  return (
    <section
      aria-labelledby="saver-score-heading"
      className="cables-glass rounded-[32px] p-5 sm:p-7"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
        {/* Left: Animated Semi-Circular Credit Score Dial */}
        <div className="lg:col-span-5 flex flex-col items-center text-center">
          <div className="w-full flex items-center justify-between gap-3 text-left mb-3">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-full cables-tile flex items-center justify-center shrink-0">
                <Award className="w-4 h-4 text-[#4dff8e]" aria-hidden="true" />
              </div>
              <div>
                <h2
                  id="saver-score-heading"
                  className="font-display text-base sm:text-lg font-semibold text-white"
                >
                  Saver Credit Score
                </h2>
                <p className="font-mono text-[11px] uppercase tracking-wider text-[#9a9f9c]">
                  Scale 300 – 900 · Live Discipline Index
                </p>
              </div>
            </div>
            <span
              data-testid="saver-score-tier"
              className={`font-mono text-xs font-semibold uppercase tracking-wider ${accent.textClass}`}
            >
              {saverScore.tier}
            </span>
          </div>

          <div className="relative w-full max-w-[270px] pt-2">
            <svg viewBox="0 0 260 152" className="w-full h-auto overflow-visible" aria-hidden="true">
              <defs>
                <linearGradient id="creditArcGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#fb7185" />
                  <stop offset="38%" stopColor="#fbbf24" />
                  <stop offset="68%" stopColor="#38bdf8" />
                  <stop offset="100%" stopColor="#4dff8e" />
                </linearGradient>
              </defs>

              {/* Base dimmed score spectrum */}
              <path
                d={`M ${CX - R} ${CY} A ${R} ${R} 0 0 1 ${CX + R} ${CY}`}
                fill="none"
                stroke="rgba(255,255,255,0.1)"
                strokeWidth="14"
                strokeLinecap="round"
              />

              {/* Faint colored spectrum guide */}
              <path
                d={`M ${CX - R} ${CY} A ${R} ${R} 0 0 1 ${CX + R} ${CY}`}
                fill="none"
                stroke="url(#creditArcGrad)"
                strokeWidth="14"
                strokeLinecap="round"
                opacity="0.22"
              />

              {/* Active animated score sweep */}
              <path
                d={`M ${CX - R} ${CY} A ${R} ${R} 0 0 1 ${CX + R} ${CY}`}
                fill="none"
                stroke="url(#creditArcGrad)"
                strokeWidth="14"
                strokeLinecap="round"
                strokeDasharray={SEMI_CIRC.toFixed(2)}
                strokeDashoffset={dashOffset.toFixed(2)}
                style={{
                  transition: 'stroke-dashoffset 820ms cubic-bezier(0.16, 1, 0.3, 1)',
                  filter: `drop-shadow(0 0 10px ${accent.glow})`,
                }}
              />

              {/* Scale Ticks 300, 500, 700, 900 */}
              {[300, 450, 600, 750, 900].map((val) => {
                const f = (val - 300) / 600;
                const angle = Math.PI + f * Math.PI;
                const x1 = CX + Math.cos(angle) * (R - 14);
                const y1 = CY + Math.sin(angle) * (R - 14);
                const x2 = CX + Math.cos(angle) * (R - 20);
                const y2 = CY + Math.sin(angle) * (R - 20);
                return (
                  <line
                    key={val}
                    x1={x1}
                    y1={y1}
                    x2={x2}
                    y2={y2}
                    stroke="rgba(255,255,255,0.28)"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  />
                );
              })}

              {/* Animated Rotating Needle */}
              <g
                style={{
                  transform: `rotate(${needleDeg}deg)`,
                  transformOrigin: `${CX}px ${CY}px`,
                  transition: 'transform 820ms cubic-bezier(0.16, 1, 0.3, 1)',
                }}
              >
                <line
                  x1={CX}
                  y1={CY}
                  x2={CX}
                  y2={CY - R + 16}
                  stroke="#f2f4f2"
                  strokeWidth="2.6"
                  strokeLinecap="round"
                />
                <circle cx={CX} cy={CY - R + 16} r="4.5" fill={accent.stroke} />
              </g>

              {/* Center Pivot Cap */}
              <circle cx={CX} cy={CY} r="7" fill="#0b100e" stroke="#f2f4f2" strokeWidth="2.5" />

              <text x="30" y="144" fill="#8d918e" fontSize="10" fontFamily="monospace">
                300
              </text>
              <text x="120" y="20" fill="#8d918e" fontSize="10" fontFamily="monospace">
                600
              </text>
              <text x="212" y="144" fill="#8d918e" fontSize="10" fontFamily="monospace">
                900
              </text>
            </svg>

            <div className="mt-1 flex flex-col items-center">
              <div className="flex items-baseline gap-1.5">
                <span
                  data-testid="saver-score-value"
                  className={`font-display text-4xl font-semibold tracking-tight tabular-nums ${accent.textClass}`}
                >
                  {animatedScore}
                </span>
                <span className="font-mono text-xs text-[#8d918e]">/ 900</span>
              </div>
              <p className="text-xs text-[#9a9f9c] mt-1">
                Based on your Needed vs Impulse ratio, goal pace & budget streak
              </p>
            </div>
          </div>
        </div>

        {/* Right: Transparent Breakdown Factors */}
        <div className="lg:col-span-7 lg:border-l lg:border-white/10 lg:pl-8 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs text-[#c9cdca]">
              <ShieldCheck className="w-4 h-4 text-[#4dff8e] shrink-0" aria-hidden="true" />
              <span className="font-medium">What drives your student score</span>
            </div>
            <span className="font-mono text-xs text-[#9a9f9c] tabular-nums">
              {saverScore.neededRatio}% Needed spends
            </span>
          </div>

          <div className="divide-y divide-white/10 border-t border-b border-white/10">
            {saverScore.factors.map((factor) => (
              <div
                key={factor.id}
                className="py-3 flex items-center justify-between gap-4"
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium text-[#f2f4f2]">{factor.label}</p>
                  <p className="text-xs text-[#8d918e] truncate">{factor.detail}</p>
                </div>
                <div
                  className={`inline-flex items-center gap-1 font-mono text-xs font-semibold tabular-nums shrink-0 ${
                    factor.impact >= 0 ? 'text-[#4dff8e]' : 'text-rose-400'
                  }`}
                >
                  {factor.impact >= 0 ? (
                    <TrendingUp className="w-3.5 h-3.5" aria-hidden="true" />
                  ) : (
                    <TrendingDown className="w-3.5 h-3.5" aria-hidden="true" />
                  )}
                  <span>
                    {factor.impact >= 0 ? `+${factor.impact}` : factor.impact} pts
                  </span>
                </div>
              </div>
            ))}
          </div>

          <p className="text-xs text-[#9a9f9c]">
            Tip: Logging <span className="text-[#4dff8e] font-medium">Needed</span> essentials and avoiding <span className="text-rose-400 font-medium">Not Needed</span> impulse buys boosts your score immediately.
          </p>
        </div>
      </div>
    </section>
  );
}
