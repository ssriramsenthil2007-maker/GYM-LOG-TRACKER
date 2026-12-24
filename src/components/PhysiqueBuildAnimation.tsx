import React, { useId } from 'react';
import {
  BODY_BUILD_INFO,
  BODY_BUILD_ORDER,
  BodyBuild,
  BodyBuildMode,
  getBuildWeightRanges,
} from '../utils/bodyProfile';

interface PhysiqueBuildAnimationProps {
  activeBuild: BodyBuild;
  mode?: BodyBuildMode;
  autoBuild?: BodyBuild;
  bmi?: number;
  heightCm?: number;
  variant?: 'compact' | 'showcase';
  onSelectMode?: (mode: BodyBuildMode) => void;
  className?: string;
}

export const BuildFigureSVG: React.FC<{
  build: BodyBuild;
  active: boolean;
  compact?: boolean;
  sizeClass?: string;
}> = ({ build, active, compact = false, sizeClass }) => {
  const uid = useId().replace(/:/g, '');
  const meta = BODY_BUILD_INFO[build];
  const color = meta.color;

  // Distinct athletic man proportions for Lean, Normal, Bulk, and Heavy
  const cx = 60;
  const shoulderHalf =
    build === 'lean' ? 18 : build === 'normal' ? 22.5 : build === 'bulk' ? 27 : 31.5;
  const waistHalf =
    build === 'lean' ? 10 : build === 'normal' ? 13 : build === 'bulk' ? 18 : 24.5;
  const hipHalf =
    build === 'lean' ? 12 : build === 'normal' ? 15 : build === 'bulk' ? 19.5 : 25.5;
  const armW =
    build === 'lean' ? 5.6 : build === 'normal' ? 7.6 : build === 'bulk' ? 10.2 : 13;
  const thighW =
    build === 'lean' ? 7.4 : build === 'normal' ? 9.6 : build === 'bulk' ? 12.2 : 15.2;
  const calfW =
    build === 'lean' ? 5.2 : build === 'normal' ? 6.8 : build === 'bulk' ? 8.8 : 11;
  const headR =
    build === 'lean' ? 8 : build === 'normal' ? 8.6 : build === 'bulk' ? 9.2 : 9.8;
  const neckHalf =
    build === 'lean' ? 4 : build === 'normal' ? 5.2 : build === 'bulk' ? 6.8 : 8.2;

  const dur =
    build === 'lean' ? '2.2s' : build === 'normal' ? '2.8s' : build === 'bulk' ? '3.2s' : '3.7s';
  const breathScale =
    build === 'lean' ? '1.03' : build === 'normal' ? '1.045' : build === 'bulk' ? '1.06' : '1.075';

  // Arms flex higher on Bulk/Heavy for that muscular powerhouse look
  const armOffset = build === 'heavy' ? 9 : build === 'bulk' ? 7 : 5;
  const flexDeg = build === 'heavy' ? 10 : build === 'bulk' ? 7 : build === 'normal' ? 5 : 3;

  return (
    <svg
      viewBox="0 0 120 134"
      className={sizeClass ?? (compact ? 'w-14 h-16 shrink-0' : 'w-full h-36 sm:h-40')}
      role="img"
      aria-label={`${meta.label} physique animated man`}
    >
      <defs>
        <radialGradient id={`build-aura-${uid}`} cx="50%" cy="46%" r="48%">
          <stop offset="0%" stopColor={color} stopOpacity={active ? '0.48' : '0.24'} />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`build-body-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity={active ? '0.98' : '0.8'} />
          <stop offset="100%" stopColor={color} stopOpacity={active ? '0.56' : '0.38'} />
        </linearGradient>
      </defs>

      {/* Ambient Aura Pulse */}
      <circle cx={cx} cy={58} r={45} fill={`url(#build-aura-${uid})`}>
        <animate
          attributeName="r"
          values={
            build === 'heavy'
              ? '42;52;42'
              : build === 'bulk'
              ? '39;48;39'
              : build === 'lean'
              ? '33;39;33'
              : '36;43;36'
          }
          dur={dur}
          repeatCount="indefinite"
        />
        <animate attributeName="opacity" values="0.55;1;0.55" dur={dur} repeatCount="indefinite" />
      </circle>

      {/* Lean: crisp kinetic speed arcs */}
      {build === 'lean' && (
        <g fill="none" stroke={color} strokeWidth="1.2" strokeLinecap="round" opacity="0.55">
          <path d="M 18 42 Q 12 60 18 78">
            <animate attributeName="opacity" values="0.2;0.8;0.2" dur={dur} repeatCount="indefinite" />
          </path>
          <path d="M 102 42 Q 108 60 102 78">
            <animate attributeName="opacity" values="0.8;0.2;0.8" dur={dur} repeatCount="indefinite" />
          </path>
        </g>
      )}

      {/* Normal: rotating balanced athletic ring */}
      {build === 'normal' && (
        <circle
          cx={cx}
          cy={58}
          r={41}
          fill="none"
          stroke={color}
          strokeWidth="1.1"
          strokeDasharray="6 6"
          opacity={active ? 0.58 : 0.3}
        >
          <animateTransform
            attributeName="transform"
            type="rotate"
            from={`0 ${cx} 58`}
            to={`360 ${cx} 58`}
            dur="18s"
            repeatCount="indefinite"
          />
        </circle>
      )}

      {/* Bulk: pulsing muscle energy brackets */}
      {build === 'bulk' && (
        <g fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" opacity="0.6">
          <path d="M 12 36 Q 8 56 14 78">
            <animate attributeName="opacity" values="0.25;0.85;0.25" dur={dur} repeatCount="indefinite" />
          </path>
          <path d="M 108 36 Q 112 56 106 78">
            <animate attributeName="opacity" values="0.25;0.85;0.25" dur={dur} repeatCount="indefinite" />
          </path>
        </g>
      )}

      {/* Heavy: dual ground shockwave rings */}
      {build === 'heavy' && (
        <g fill="none" stroke={color} strokeWidth="1.5">
          <ellipse cx={cx} cy={123} rx={32} ry={5} opacity="0.45">
            <animate attributeName="rx" values="26;48;26" dur={dur} repeatCount="indefinite" />
            <animate attributeName="opacity" values="0.65;0.06;0.65" dur={dur} repeatCount="indefinite" />
          </ellipse>
          <ellipse cx={cx} cy={123} rx={22} ry={3.5} opacity="0.35">
            <animate attributeName="rx" values="18;38;18" dur={dur} begin="0.7s" repeatCount="indefinite" />
            <animate attributeName="opacity" values="0.55;0.08;0.55" dur={dur} begin="0.7s" repeatCount="indefinite" />
          </ellipse>
        </g>
      )}

      {/* Ground shadow */}
      <ellipse
        cx={cx}
        cy={123}
        rx={build === 'heavy' ? 35 : build === 'bulk' ? 29 : build === 'normal' ? 23 : 18}
        ry={3.2}
        fill="var(--text-primary)"
        opacity={0.16}
      />

      {/* Animated Man Body Group */}
      <g>
        <animateTransform
          attributeName="transform"
          type="translate"
          values={
            build === 'heavy'
              ? '0 0;0 -2.6;0 0'
              : build === 'bulk'
              ? '0 0;0 -2.2;0 0'
              : '0 0;0 -1.8;0 0'
          }
          dur={dur}
          repeatCount="indefinite"
        />

        {/* Head */}
        <circle cx={cx} cy={16.5} r={headR} fill={`url(#build-body-${uid})`} />

        {/* Subtle jawline/hair silhouette */}
        <path
          d={`M ${cx - headR * 0.85} ${14.5} Q ${cx} ${7.5} ${cx + headR * 0.85} ${14.5}`}
          fill="var(--bg-canvas)"
          opacity="0.16"
        />

        {/* Neck & traps */}
        <rect
          x={cx - neckHalf}
          y={23.5}
          width={neckHalf * 2}
          height={9.5}
          rx={2.5}
          fill={color}
          opacity={active ? 0.94 : 0.74}
        />

        {/* Animated flexing arms */}
        <g stroke={color} strokeLinecap="round" strokeLinejoin="round" fill="none" opacity={active ? 0.96 : 0.76}>
          {/* Left arm */}
          <g>
            <animateTransform
              attributeName="transform"
              type="rotate"
              values={`${flexDeg * 0.4} ${cx - shoulderHalf + 2} 37; -${flexDeg} ${cx - shoulderHalf + 2} 37; ${flexDeg * 0.4} ${cx - shoulderHalf + 2} 37`}
              dur={dur}
              repeatCount="indefinite"
            />
            <line
              x1={cx - shoulderHalf + 2}
              y1={37}
              x2={cx - shoulderHalf - armOffset}
              y2={58}
              strokeWidth={armW}
            />
            <line
              x1={cx - shoulderHalf - armOffset}
              y1={58}
              x2={cx - shoulderHalf - (build === 'heavy' ? 6 : 3.5)}
              y2={build === 'heavy' || build === 'bulk' ? 75 : 79}
              strokeWidth={armW * 0.8}
            />
          </g>

          {/* Right arm */}
          <g>
            <animateTransform
              attributeName="transform"
              type="rotate"
              values={`-${flexDeg * 0.4} ${cx + shoulderHalf - 2} 37; ${flexDeg} ${cx + shoulderHalf - 2} 37; -${flexDeg * 0.4} ${cx + shoulderHalf - 2} 37`}
              dur={dur}
              repeatCount="indefinite"
            />
            <line
              x1={cx + shoulderHalf - 2}
              y1={37}
              x2={cx + shoulderHalf + armOffset}
              y2={58}
              strokeWidth={armW}
            />
            <line
              x1={cx + shoulderHalf + armOffset}
              y1={58}
              x2={cx + shoulderHalf + (build === 'heavy' ? 6 : 3.5)}
              y2={build === 'heavy' || build === 'bulk' ? 75 : 79}
              strokeWidth={armW * 0.8}
            />
          </g>
        </g>

        {/* Contoured Torso */}
        <g transform={`translate(${cx} 52)`}>
          <g>
            <animateTransform
              attributeName="transform"
              type="scale"
              values={`1 1; ${breathScale} 1.015; 1 1`}
              dur={dur}
              repeatCount="indefinite"
            />
            <path
              d={`
                M ${-shoulderHalf} -19
                Q 0 -24 ${shoulderHalf} -19
                Q ${shoulderHalf + 2} -9 ${waistHalf + 1.5} 10
                Q ${hipHalf + 1} 23 ${hipHalf - 1} 27
                L ${-hipHalf + 1} 27
                Q ${-hipHalf - 1} 23 ${-waistHalf - 1.5} 10
                Q ${-shoulderHalf - 2} -9 ${-shoulderHalf} -19 Z
              `}
              fill={`url(#build-body-${uid})`}
              stroke="var(--bg-canvas)"
              strokeWidth="0.9"
              strokeOpacity="0.25"
            />

            {/* Chest & ab definition lines */}
            <path
              d={`M ${-shoulderHalf * 0.62} -9 Q ${-shoulderHalf * 0.25} -4 -2 -9 M 2 -9 Q ${shoulderHalf * 0.25} -4 ${shoulderHalf * 0.62} -9`}
              fill="none"
              stroke="var(--bg-canvas)"
              strokeWidth={build === 'lean' ? '1.35' : '1.1'}
              strokeLinecap="round"
              opacity={build === 'lean' ? 0.58 : build === 'heavy' ? 0.28 : 0.4}
            />
            <line
              x1={0}
              y1={-4}
              x2={0}
              y2={18}
              stroke="var(--bg-canvas)"
              strokeWidth={build === 'lean' ? '1.15' : '0.8'}
              opacity={build === 'lean' ? 0.5 : build === 'heavy' ? 0.18 : 0.3}
            />
          </g>
        </g>

        {/* Left & Right Legs */}
        <g stroke={color} strokeLinecap="round" opacity={active ? 0.94 : 0.74}>
          <line x1={cx - hipHalf * 0.5} y1={77} x2={cx - hipHalf * 0.58} y2={99} strokeWidth={thighW} />
          <line x1={cx - hipHalf * 0.58} y1={99} x2={cx - hipHalf * 0.62} y2={121} strokeWidth={calfW} />
          <line x1={cx + hipHalf * 0.5} y1={77} x2={cx + hipHalf * 0.58} y2={99} strokeWidth={thighW} />
          <line x1={cx + hipHalf * 0.58} y1={99} x2={cx + hipHalf * 0.62} y2={121} strokeWidth={calfW} />
        </g>
      </g>
    </svg>
  );
};

export const PhysiqueBuildAnimation: React.FC<PhysiqueBuildAnimationProps> = ({
  activeBuild,
  mode = 'auto',
  autoBuild,
  bmi,
  heightCm = 175,
  variant = 'showcase',
  onSelectMode,
  className = '',
}) => {
  const ranges = getBuildWeightRanges(heightCm);

  if (variant === 'compact') {
    const meta = BODY_BUILD_INFO[activeBuild];
    return (
      <div
        className={`rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 flex items-center gap-3 ${className}`}
      >
        <BuildFigureSVG build={activeBuild} active compact />
        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
            <span
              className="text-xs font-bold uppercase tracking-wide"
              style={{ color: meta.color }}
            >
              {meta.label} Build
            </span>
            {bmi !== undefined && (
              <span className="text-[11px] font-mono-num text-[var(--text-muted)]">
                BMI {bmi.toFixed(1)}
              </span>
            )}
          </div>
          <p className="text-[11px] text-[var(--text-secondary)] leading-snug truncate">
            {meta.tagline} · {ranges[activeBuild].label}
          </p>
          {onSelectMode && (
            <div className="flex flex-wrap items-center gap-1 pt-0.5">
              {(['auto', ...BODY_BUILD_ORDER] as const).map((opt) => {
                const selected = mode === opt;
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => onSelectMode(opt)}
                    className={`px-2 py-0.5 rounded-md text-[10px] font-semibold uppercase tracking-wide transition-colors cursor-pointer ${
                      selected
                        ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                        : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {opt === 'auto' ? `Auto${autoBuild ? ` (${BODY_BUILD_INFO[autoBuild].label})` : ''}` : opt}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <section className={`card-premium rounded-2xl p-5 sm:p-6 space-y-5 ${className}`}>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--accent-text)]">
            Height & Weight Build Categories
          </p>
          <h3 className="mt-1 font-display text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)] leading-none">
            Lean · Normal · Bulk · Heavy
          </h3>
          <p className="mt-1.5 text-xs text-[var(--text-secondary)]">
            Choose your animated physique build to adapt every exercise animation frame above.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs">
          {bmi !== undefined && (
            <span className="px-2.5 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] font-mono-num text-[var(--text-primary)]">
              BMI <strong className="text-[var(--accent-text)]">{bmi.toFixed(1)}</strong>
            </span>
          )}
          {onSelectMode && mode !== 'auto' && (
            <button
              type="button"
              onClick={() => onSelectMode('auto')}
              className="px-2.5 py-1.5 rounded-lg border border-[var(--border-strong)] text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--accent)] cursor-pointer"
            >
              Reset Auto
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {BODY_BUILD_ORDER.map((build) => {
          const meta = BODY_BUILD_INFO[build];
          const isActive = activeBuild === build;
          const isAutoMatch = autoBuild === build;
          return (
            <button
              key={build}
              type="button"
              onClick={() => onSelectMode?.(build)}
              className={`text-left rounded-xl border p-4 transition-all duration-200 flex flex-col gap-3 cursor-pointer ${
                isActive
                  ? 'bg-[var(--bg-elevated)] shadow-lg'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-elevated)]'
              }`}
              style={
                isActive
                  ? {
                      borderColor: meta.color,
                      boxShadow: `0 0 0 1px ${meta.color}40, 0 10px 28px -12px ${meta.color}55`,
                    }
                  : undefined
              }
            >
              <div className="flex items-center justify-between gap-2 w-full">
                <span
                  className="text-sm font-display font-bold tracking-wide uppercase"
                  style={{ color: meta.color }}
                >
                  {meta.label}
                </span>
                <span className="text-[10px] font-mono-num text-[var(--text-muted)]">
                  {isActive ? (isAutoMatch && mode === 'auto' ? 'AUTO' : 'ACTIVE') : meta.bmiRange}
                </span>
              </div>

              <div className="w-full rounded-lg bg-[var(--bg-canvas)]/55 border border-[var(--border-subtle)] flex items-center justify-center py-1">
                <BuildFigureSVG build={build} active={isActive} />
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2 text-[11px] font-mono-num">
                  <span className="text-[var(--text-primary)] font-semibold truncate">{meta.tagline}</span>
                  <span className="text-[var(--text-muted)] shrink-0">{ranges[build].label}</span>
                </div>
                <p className="text-[11px] text-[var(--text-secondary)] leading-relaxed">
                  {meta.description}
                </p>
                <p className="text-[10px] text-[var(--text-muted)] pt-1 border-t border-[var(--border-subtle)]">
                  Focus: <span className="text-[var(--text-primary)]">{meta.trainingFocus}</span>
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
};
