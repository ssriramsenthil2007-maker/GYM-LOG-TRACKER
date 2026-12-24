import React, { useId } from 'react';
import { StrengthTierKey } from '../utils/strengthStandards';
import { getRankForDivisionTier } from '../utils/strengthRanks';
import { RankCharacterSVG } from './StrengthRankShowcase';

/* -------------------------------------------------------------------------- */
/*  1. STRENGTH TIER ANIMATION (Beginner -> Novice -> Inter -> Adv -> Elite)  */
/* -------------------------------------------------------------------------- */

const TIER_ORDER: StrengthTierKey[] = [
  'beginner',
  'novice',
  'intermediate',
  'advanced',
  'elite',
];

const TIER_COLORS: Record<StrengthTierKey, string> = {
  beginner: '#94a3b8',
  novice: '#38bdf8',
  intermediate: '#34d399',
  advanced: '#fbbf24',
  elite: '#a3ff12',
};

interface TierAnimationProps {
  activeTier: StrengthTierKey;
  label: string;
  targetText: string;
  repText: string;
  isUserTier?: boolean;
  className?: string;
}

export const TierAnimation: React.FC<TierAnimationProps> = ({
  activeTier,
  label,
  targetText,
  repText,
  isUserTier = false,
  className = '',
}) => {
  const uid = useId().replace(/:/g, '');
  const activeIdx = Math.max(0, TIER_ORDER.indexOf(activeTier));
  const color = TIER_COLORS[activeTier];
  const rank = getRankForDivisionTier(activeTier);

  return (
    <div
      className={`rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5 flex flex-col sm:flex-row items-center gap-3.5 ${className}`}
    >
      {/* Live Animated Man Character for this Tier */}
      <div className="shrink-0 flex flex-col items-center">
        <RankCharacterSVG rank={rank} unlocked sizeClass="w-20 h-22" />
      </div>

      <svg
        viewBox="0 0 180 84"
        className="w-36 h-18 shrink-0 select-none hidden md:block"
        role="img"
        aria-label={`${label} strength tier animated meter`}
      >
        <defs>
          <radialGradient id={`tier-glow-${uid}`} cx="50%" cy="60%" r="50%">
            <stop offset="0%" stopColor={color} stopOpacity="0.45" />
            <stop offset="100%" stopColor={color} stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Ambient glow beneath active bar */}
        <ellipse
          cx={28 + activeIdx * 31}
          cy={68}
          rx={38}
          ry={16}
          fill={`url(#tier-glow-${uid})`}
        >
          <animate attributeName="opacity" values="0.5;1;0.5" dur="2.2s" repeatCount="indefinite" />
        </ellipse>

        {/* Baseline */}
        <line x1={12} y1={72} x2={168} y2={72} stroke="var(--border-strong)" strokeWidth="1.5" strokeLinecap="round" />

        {/* 5 Ascending Power Bars */}
        {TIER_ORDER.map((t, i) => {
          const h = 16 + i * 10.5;
          const x = 18 + i * 31;
          const y = 72 - h;
          const isLit = i <= activeIdx;
          const isFocus = i === activeIdx;
          const barColor = isLit ? TIER_COLORS[t] : 'var(--border-strong)';

          return (
            <g key={t}>
              <rect
                x={x}
                y={y}
                width={20}
                height={h}
                rx={4}
                fill={barColor}
                opacity={isFocus ? 1 : isLit ? 0.62 : 0.35}
              >
                {isFocus && (
                  <animate
                    attributeName="opacity"
                    values="0.78;1;0.78"
                    dur="1.6s"
                    repeatCount="indefinite"
                  />
                )}
              </rect>

              {/* Animated upward energy pulse traveling up active column */}
              {isFocus && (
                <>
                  <rect
                    x={x}
                    y={y + h - 8}
                    width={20}
                    height={6}
                    rx={2}
                    fill="#ffffff"
                    opacity="0.45"
                  >
                    <animate
                      attributeName="y"
                      values={`${y + h - 6};${y}`}
                      dur="1.4s"
                      repeatCount="indefinite"
                    />
                    <animate
                      attributeName="opacity"
                      values="0.6;0"
                      dur="1.4s"
                      repeatCount="indefinite"
                    />
                  </rect>
                  {/* Floating chevron indicator above active tier */}
                  <path
                    d={`M ${x + 5} ${y - 6} L ${x + 10} ${y - 11} L ${x + 15} ${y - 6}`}
                    fill="none"
                    stroke={color}
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <animateTransform
                      attributeName="transform"
                      type="translate"
                      values="0 1;0 -3.5;0 1"
                      dur="1.4s"
                      repeatCount="indefinite"
                    />
                  </path>
                </>
              )}
            </g>
          );
        })}

        {/* Ascending progression arc */}
        <path
          d={`M 28 54 Q 90 12 ${28 + activeIdx * 31} ${68 - (16 + activeIdx * 10.5) - 6}`}
          fill="none"
          stroke={color}
          strokeWidth="1.2"
          strokeDasharray="3 4"
          opacity="0.55"
        />
      </svg>

      <div className="min-w-0 flex-1 text-center sm:text-left space-y-1">
        <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
          <span className="text-xs font-bold uppercase tracking-wider" style={{ color }}>
            {label} Tier
          </span>
          <span
            className="text-[11px] font-semibold"
            style={{ color: rank.primaryColor }}
          >
            · {rank.title}
          </span>
          {isUserTier && (
            <span className="text-[9px] font-bold uppercase tracking-wider bg-[var(--accent)] text-[var(--accent-ink)] px-1.5 py-0.5 rounded">
              You
            </span>
          )}
        </div>
        <p className="font-display text-2xl font-bold text-[var(--text-primary)] leading-none tabular-nums">
          {targetText}{' '}
          <span className="text-sm font-mono-num font-normal text-[var(--text-secondary)]">
            × {repText}
          </span>
        </p>
        <p className="text-[11px] text-[var(--text-muted)]">
          Hover or tap any tier row below to animate its target power level.
        </p>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/*  2. WEIGHT CLASS ANIMATION (Animated Loaded Barbell by Weight Class)       */
/* -------------------------------------------------------------------------- */

interface WeightClassAnimationProps {
  classId: string;
  label: string;
  rangeLabel: string;
  targetLabel: string;
  bodyweightLabel: string;
}

export const WeightClassAnimation: React.FC<WeightClassAnimationProps> = ({
  classId,
  label,
  rangeLabel,
  targetLabel,
  bodyweightLabel,
}) => {
  const uid = useId().replace(/:/g, '');
  const plateCount =
    classId === 'light'
      ? 1
      : classId === 'middle'
      ? 2
      : classId === 'light-heavy'
      ? 3
      : classId === 'heavy'
      ? 4
      : 5;

  const accent =
    classId === 'light'
      ? '#38bdf8'
      : classId === 'middle'
      ? '#a3ff12'
      : classId === 'light-heavy'
      ? '#34d399'
      : classId === 'heavy'
      ? '#f59e0b'
      : '#f97316';

  const dur = `${Math.max(1.8, 2.9 - plateCount * 0.16).toFixed(2)}s`;

  return (
    <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]/55 p-3 flex flex-col items-center text-center gap-2">
      <div className="w-full flex items-center justify-between text-[10px] font-mono-num">
        <span className="font-bold uppercase tracking-wider" style={{ color: accent }}>
          {label}
        </span>
        <span className="text-[var(--text-muted)]">{rangeLabel}</span>
      </div>

      <svg
        viewBox="0 0 180 86"
        className="w-full max-w-[200px] h-20 select-none"
        role="img"
        aria-label={`${label} weight class animated barbell`}
      >
        <defs>
          <radialGradient id={`wc-glow-${uid}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={accent} stopOpacity="0.4" />
            <stop offset="100%" stopColor={accent} stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Floor line & weight ring pulse */}
        <line x1={12} y1={76} x2={168} y2={76} stroke="var(--border-strong)" strokeWidth="1.4" />
        <ellipse cx={90} cy={46} rx={72} ry={28} fill={`url(#wc-glow-${uid})`}>
          <animate attributeName="opacity" values="0.45;0.95;0.45" dur={dur} repeatCount="indefinite" />
        </ellipse>

        {/* Animated Lifting Barbell */}
        <g>
          <animateTransform
            attributeName="transform"
            type="translate"
            values={
              plateCount >= 4
                ? '0 4;0 -5;0 4'
                : '0 3;0 -9;0 3'
            }
            dur={dur}
            repeatCount="indefinite"
          />

          {/* Main steel shaft */}
          <line
            x1={22}
            y1={46}
            x2={158}
            y2={46}
            stroke="var(--text-secondary)"
            strokeWidth={plateCount >= 4 ? 4.4 : 3.6}
            strokeLinecap="round"
          />
          {/* Knurling center accent */}
          <line x1={74} y1={46} x2={106} y2={46} stroke={accent} strokeWidth={2.2} strokeLinecap="round" opacity="0.85" />

          {/* Left plates */}
          {Array.from({ length: plateCount }).map((_, i) => {
            const h = 44 - i * 5;
            const x = 44 - i * 6.5;
            return (
              <rect
                key={`l-${i}`}
                x={x}
                y={46 - h / 2}
                width={5}
                height={h}
                rx={1.5}
                fill={i === 0 ? accent : 'var(--text-primary)'}
                opacity={i === 0 ? 1 : 0.72 - i * 0.08}
                stroke="var(--bg-canvas)"
                strokeWidth="0.7"
              />
            );
          })}

          {/* Right plates */}
          {Array.from({ length: plateCount }).map((_, i) => {
            const h = 44 - i * 5;
            const x = 131 + i * 6.5;
            return (
              <rect
                key={`r-${i}`}
                x={x}
                y={46 - h / 2}
                width={5}
                height={h}
                rx={1.5}
                fill={i === 0 ? accent : 'var(--text-primary)'}
                opacity={i === 0 ? 1 : 0.72 - i * 0.08}
                stroke="var(--bg-canvas)"
                strokeWidth="0.7"
              />
            );
          })}
        </g>

        {/* Upward rep cue arrow */}
        <path
          d="M 90 22 L 90 10 M 85 15 L 90 10 L 95 15"
          fill="none"
          stroke={accent}
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity="0.8"
        >
          <animate attributeName="opacity" values="0.25;0.95;0.25" dur={dur} repeatCount="indefinite" />
        </path>
      </svg>

      <div className="space-y-0.5">
        <p className="text-xs font-mono-num font-bold text-[var(--text-primary)]">
          {bodyweightLabel}
        </p>
        <p className="text-[11px] font-mono-num text-[var(--text-secondary)]">
          Inter. target: <strong style={{ color: accent }}>{targetLabel}</strong>
        </p>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/*  3. HEIGHT DIVISION ANIMATION (Animated Silhouette + Ruler + ROM Arrow)    */
/* -------------------------------------------------------------------------- */

interface HeightDivisionAnimationProps {
  bracketId: string;
  label: string;
  heightLabel: string;
  leverageText: string;
  leverageNote: string;
}

export const HeightDivisionAnimation: React.FC<HeightDivisionAnimationProps> = ({
  bracketId,
  label,
  heightLabel,
  leverageText,
  leverageNote,
}) => {
  const uid = useId().replace(/:/g, '');
  const figureScale =
    bracketId === 'compact'
      ? 0.74
      : bracketId === 'average'
      ? 0.86
      : bracketId === 'tall'
      ? 0.96
      : 1.04;

  const isPositive = leverageText.startsWith('+');
  const isNegative = leverageText.startsWith('-');
  const accent = isPositive ? '#a3ff12' : isNegative ? '#f59e0b' : '#38bdf8';

  // Top head Y coordinate on the 86-high viewBox (feet pinned at y=76)
  const headY = Math.round(76 - 58 * figureScale);

  return (
    <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]/55 p-3 flex flex-col items-center text-center gap-2">
      <div className="w-full flex items-center justify-between text-[10px] font-mono-num">
        <span className="font-bold uppercase tracking-wider" style={{ color: accent }}>
          {label} Height
        </span>
        <span style={{ color: accent }} className="font-semibold">
          {leverageText}
        </span>
      </div>

      <svg
        viewBox="0 0 180 86"
        className="w-full max-w-[200px] h-20 select-none"
        role="img"
        aria-label={`${label} height division animated ruler and silhouette`}
      >
        <defs>
          <radialGradient id={`ht-glow-${uid}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={accent} stopOpacity="0.38" />
            <stop offset="100%" stopColor={accent} stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Floor */}
        <line x1={12} y1={76} x2={168} y2={76} stroke="var(--border-strong)" strokeWidth="1.4" />

        {/* Vertical Ruler Gauge on the left */}
        <g stroke="var(--text-muted)" strokeWidth="1.1" opacity="0.65">
          <line x1={42} y1={10} x2={42} y2={76} />
          {[14, 24, 34, 44, 54, 64, 74].map((ry) => (
            <line key={ry} x1={ry % 20 === 14 ? 34 : 38} y1={ry} x2={42} y2={ry} />
          ))}
        </g>

        {/* Animated height laser marker line */}
        <g>
          <line
            x1={42}
            y1={headY}
            x2={122}
            y2={headY}
            stroke={accent}
            strokeWidth="1.3"
            strokeDasharray="3 3"
          >
            <animate attributeName="opacity" values="0.45;1;0.45" dur="2s" repeatCount="indefinite" />
          </line>
          <circle cx={42} cy={headY} r={2.8} fill={accent}>
            <animate attributeName="r" values="2.2;3.6;2.2" dur="2s" repeatCount="indefinite" />
          </circle>
        </g>

        {/* Ambient glow */}
        <circle cx={92} cy={46} r={34} fill={`url(#ht-glow-${uid})`} />

        {/* Scaled Silhouette Figure */}
        <g transform={`translate(92 76) scale(${figureScale})`}>
          <g>
            <animateTransform
              attributeName="transform"
              type="translate"
              values="0 0;0 -1.8;0 0"
              dur="2.8s"
              repeatCount="indefinite"
            />
            <circle cx={0} cy={-56} r={6.2} fill={accent} />
            <rect x={-9} y={-48} width={18} height={24} rx={5} fill={accent} opacity="0.9" />
            <line x1={-11} y1={-44} x2={-15} y2={-24} stroke={accent} strokeWidth={4} strokeLinecap="round" opacity="0.82" />
            <line x1={11} y1={-44} x2={15} y2={-24} stroke={accent} strokeWidth={4} strokeLinecap="round" opacity="0.82" />
            <line x1={-5} y1={-24} x2={-6} y2={-2} stroke={accent} strokeWidth={4.6} strokeLinecap="round" opacity="0.88" />
            <line x1={5} y1={-24} x2={6} y2={-2} stroke={accent} strokeWidth={4.6} strokeLinecap="round" opacity="0.88" />
          </g>
        </g>

        {/* Animated Bar-Travel ROM Arrow on the right */}
        <g stroke={accent} strokeWidth="1.5" strokeLinecap="round" fill="none">
          <line x1={134} y1={headY + 4} x2={134} y2={70} opacity="0.45" />
          <circle cx={134} cy={70} r={3} fill={accent}>
            <animate
              attributeName="cy"
              values={`68;${headY + 6};68`}
              dur="2.4s"
              repeatCount="indefinite"
            />
          </circle>
          <text x={142} y={44} fontSize="7" fill="var(--text-muted)" fontFamily="monospace">
            ROM
          </text>
        </g>
      </svg>

      <div className="space-y-0.5">
        <p className="text-xs font-mono-num font-bold text-[var(--text-primary)]">
          {heightLabel}
        </p>
        <p className="text-[11px] text-[var(--text-secondary)] line-clamp-1" title={leverageNote}>
          {leverageNote}
        </p>
      </div>
    </div>
  );
};
