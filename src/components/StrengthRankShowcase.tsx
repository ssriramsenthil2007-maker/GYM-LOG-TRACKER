import React, { useId, useState } from 'react';
import {
  getNextRank,
  getRankForScore,
  STRENGTH_RANKS,
  StrengthRankId,
  StrengthRankMeta,
} from '../utils/strengthRanks';

interface StrengthRankShowcaseProps {
  score: number;
  variant?: 'emblem' | 'showcase';
  rankOverride?: StrengthRankMeta;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

/**
 * Animated man character for every Strength Rank:
 * - Rookie: Ready stance man with breathing lift & spark
 * - Fighter: Boxing man throwing rhythmic animated jabs
 * - Warrior: Muscular sword-and-shield man raising gleaming blade
 * - Gladiator: Crested-helm arena man pumping a trident/spear
 * - Champion: Victory man raising both arms beneath a floating crown
 * - Titan: Massive lightning-charged powerhouse flexing amid shockwaves
 */
export const RankCharacterSVG: React.FC<{
  rank: StrengthRankMeta;
  unlocked: boolean;
  sizeClass: string;
}> = ({ rank, unlocked, sizeClass }) => {
  const uid = useId().replace(/:/g, '');
  const primary = rank.primaryColor;
  const secondary = rank.secondaryColor;

  return (
    <svg
      viewBox="0 0 96 104"
      className={`${sizeClass} shrink-0 select-none ${unlocked ? '' : 'opacity-65'}`}
      role="img"
      aria-label={`${rank.title} animated man character`}
    >
      <defs>
        <radialGradient id={`rank-glow-${uid}`} cx="50%" cy="48%" r="48%">
          <stop offset="0%" stopColor={primary} stopOpacity={unlocked ? '0.52' : '0.28'} />
          <stop offset="100%" stopColor={primary} stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`rank-grad-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={secondary} />
          <stop offset="100%" stopColor={primary} />
        </linearGradient>
      </defs>

      {/* Ambient aura */}
      <circle cx={48} cy={50} r={40} fill={`url(#rank-glow-${uid})`}>
        <animate attributeName="r" values="32;43;32" dur={rank.id === 'titan' ? '2s' : '2.8s'} repeatCount="indefinite" />
        <animate attributeName="opacity" values="0.5;1;0.5" dur={rank.id === 'titan' ? '2s' : '2.8s'} repeatCount="indefinite" />
      </circle>

      {/* Ground shadow */}
      <ellipse cx={48} cy={95} rx={rank.id === 'titan' ? 28 : 20} ry={3.2} fill="var(--text-primary)" opacity="0.18" />

      {/* ---------------------- ROOKIE: Ready Warm-Up Man ---------------------- */}
      {rank.id === 'rookie' && (
        <g>
          <circle cx={48} cy={50} r={34} fill="none" stroke={primary} strokeWidth="1" strokeDasharray="4 7" opacity="0.45">
            <animateTransform attributeName="transform" type="rotate" from="0 48 50" to="360 48 50" dur="18s" repeatCount="indefinite" />
          </circle>
          <g>
            <animateTransform attributeName="transform" type="translate" values="0 0;0 -2;0 0" dur="2.6s" repeatCount="indefinite" />
            <circle cx={48} cy={22} r={7.5} fill={`url(#rank-grad-${uid})`} />
            <path d="M 35 33 Q 48 30 61 33 L 57 60 L 39 60 Z" fill={`url(#rank-grad-${uid})`} />
            {/* Left arm relaxed */}
            <line x1={35} y1={35} x2={29} y2={58} stroke={primary} strokeWidth="6" strokeLinecap="round" />
            {/* Right arm ready curl */}
            <g>
              <animateTransform attributeName="transform" type="rotate" values="0 61 35;-14 61 35;0 61 35" dur="2.2s" repeatCount="indefinite" />
              <line x1={61} y1={35} x2={68} y2={50} stroke={primary} strokeWidth="6" strokeLinecap="round" />
              <line x1={68} y1={50} x2={63} y2={38} stroke={secondary} strokeWidth="5.2" strokeLinecap="round" />
            </g>
            <line x1={42} y1={60} x2={39} y2={92} stroke={primary} strokeWidth="7" strokeLinecap="round" />
            <line x1={54} y1={60} x2={57} y2={92} stroke={primary} strokeWidth="7" strokeLinecap="round" />
          </g>
        </g>
      )}

      {/* ---------------------- FIGHTER: Boxing Jab Man ------------------------ */}
      {rank.id === 'fighter' && (
        <g>
          {/* Impact punch ripple */}
          <circle cx={78} cy={40} r={4} fill="none" stroke={secondary} strokeWidth="1.6">
            <animate attributeName="r" values="3;15" dur="1.15s" repeatCount="indefinite" />
            <animate attributeName="opacity" values="0.9;0" dur="1.15s" repeatCount="indefinite" />
          </circle>
          <g>
            {/* Subtle bob & weave stance */}
            <animateTransform attributeName="transform" type="translate" values="0 1;0 -2;0 1" dur="1.15s" repeatCount="indefinite" />
            {/* Head */}
            <circle cx={44} cy={22} r={8} fill={`url(#rank-grad-${uid})`} />
            {/* Headband */}
            <rect x={36} y={17} width={16} height={3} rx={1.5} fill="#ffffff" opacity="0.7" />
            {/* Muscular angled torso */}
            <path d="M 29 33 Q 44 29 58 34 L 54 62 L 36 62 Z" fill={`url(#rank-grad-${uid})`} />
            {/* Guarding back arm (raised near chin) */}
            <path d="M 32 36 L 26 48 L 38 42" fill="none" stroke={primary} strokeWidth="6.5" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx={40} cy={40} r={5.2} fill={secondary} />
            {/* Throwing jab front arm */}
            <g>
              <animateTransform attributeName="transform" type="translate" values="0 0;16 -3;0 0" dur="1.15s" repeatCount="indefinite" />
              <line x1={54} y1={37} x2={68} y2={42} stroke={secondary} strokeWidth="6.5" strokeLinecap="round" />
              {/* Boxing glove */}
              <circle cx={70} cy={42} r={6} fill={secondary} stroke="var(--bg-canvas)" strokeWidth="1" />
            </g>
            {/* Fighting wide stance legs */}
            <line x1={40} y1={62} x2={29} y2={92} stroke={primary} strokeWidth="7.5" strokeLinecap="round" />
            <line x1={51} y1={62} x2={61} y2={92} stroke={primary} strokeWidth="7.5" strokeLinecap="round" />
          </g>
          {/* Speed lines on punch */}
          <g stroke={secondary} strokeWidth="1.4" strokeLinecap="round">
            <line x1={62} y1={33} x2={73} y2={33}>
              <animate attributeName="opacity" values="0;0.9;0" dur="1.15s" repeatCount="indefinite" />
            </line>
            <line x1={60} y1={50} x2={71} y2={50}>
              <animate attributeName="opacity" values="0;0.8;0" dur="1.15s" repeatCount="indefinite" />
            </line>
          </g>
        </g>
      )}

      {/* ---------------------- WARRIOR: Sword & Shield Man -------------------- */}
      {rank.id === 'warrior' && (
        <g>
          {/* Spinning warrior battle aura ring */}
          <circle cx={48} cy={52} r={37} fill="none" stroke={primary} strokeWidth="1.4" strokeDasharray="10 6" opacity="0.58">
            <animateTransform attributeName="transform" type="rotate" from="0 48 52" to="360 48 52" dur="10s" repeatCount="indefinite" />
          </circle>
          <g>
            <animateTransform attributeName="transform" type="translate" values="0 0;0 -2.2;0 0" dur="2s" repeatCount="indefinite" />
            {/* Head with warrior helm */}
            <circle cx={48} cy={22} r={8} fill={`url(#rank-grad-${uid})`} />
            <path d="M 40 20 Q 48 10 56 20 Z" fill={secondary} />
            {/* Broad armored torso */}
            <path d="M 29 33 Q 48 28 67 33 L 59 62 L 37 62 Z" fill={`url(#rank-grad-${uid})`} />
            <path d="M 38 40 L 48 47 L 58 40" fill="none" stroke="var(--bg-canvas)" strokeWidth="1.8" opacity="0.5" />
            {/* Left arm + Shield */}
            <line x1={30} y1={36} x2={24} y2={54} stroke={primary} strokeWidth="6.8" strokeLinecap="round" />
            <path d="M 22 41 L 32 45 L 31 61 Q 22 69 13 61 L 12 45 Z" fill="var(--bg-canvas)" stroke={secondary} strokeWidth="2.4" />
            <polygon points="22,49 26,55 22,61 18,55" fill={primary} />
            {/* Right arm + Raising Gleaming Sword */}
            <g>
              <animateTransform attributeName="transform" type="rotate" values="12 65 36;-28 65 36;12 65 36" dur="2s" repeatCount="indefinite" />
              <line x1={65} y1={36} x2={75} y2={50} stroke={primary} strokeWidth="6.8" strokeLinecap="round" />
              {/* Crossguard & Blade */}
              <line x1={70} y1={48} x2={80} y2={48} stroke={secondary} strokeWidth="3.2" strokeLinecap="round" />
              <polygon points="73,47 75,11 77,47" fill={secondary}>
                <animate attributeName="opacity" values="0.8;1;0.8" dur="1.4s" repeatCount="indefinite" />
              </polygon>
            </g>
            {/* Strong grounded legs */}
            <line x1={41} y1={62} x2={34} y2={92} stroke={primary} strokeWidth="8.2" strokeLinecap="round" />
            <line x1={55} y1={62} x2={62} y2={92} stroke={primary} strokeWidth="8.2" strokeLinecap="round" />
          </g>
        </g>
      )}

      {/* ---------------------- GLADIATOR: Crested Helm & Spear Man ------------ */}
      {rank.id === 'gladiator' && (
        <g>
          {/* Twin counter-rotating arena rings */}
          <circle cx={48} cy={52} r={39} fill="none" stroke={primary} strokeWidth="1.5" strokeDasharray="12 5" opacity="0.68">
            <animateTransform attributeName="transform" type="rotate" from="0 48 52" to="360 48 52" dur="9s" repeatCount="indefinite" />
          </circle>
          <circle cx={48} cy={52} r={33} fill="none" stroke={secondary} strokeWidth="1.1" strokeDasharray="5 7" opacity="0.5">
            <animateTransform attributeName="transform" type="rotate" from="360 48 52" to="0 48 52" dur="13s" repeatCount="indefinite" />
          </circle>
          <g>
            <animateTransform attributeName="transform" type="translate" values="0 0;0 -2.4;0 0" dur="2.1s" repeatCount="indefinite" />
            {/* Crested Gladiator Helmet */}
            <path d="M 41 13 Q 48 4 55 13 L 52 17 L 44 17 Z" fill={secondary} />
            <circle cx={48} cy={23} r={8.5} fill={`url(#rank-grad-${uid})`} />
            <rect x={42} y={21} width={12} height={4} rx={1} fill="var(--bg-canvas)" opacity="0.6" />
            {/* Broad armored chest + cape hints */}
            <path d="M 27 34 Q 48 28 69 34 L 61 63 L 35 63 Z" fill={`url(#rank-grad-${uid})`} />
            {/* Left arm raised flexing */}
            <path d="M 28 37 L 19 49 L 26 37" fill="none" stroke={primary} strokeWidth="7.4" strokeLinecap="round" />
            {/* Right arm pumping Trident/Spear */}
            <g>
              <animateTransform attributeName="transform" type="translate" values="0 4;0 -6;0 4" dur="1.7s" repeatCount="indefinite" />
              <line x1={67} y1={37} x2={76} y2={48} stroke={primary} strokeWidth="7.4" strokeLinecap="round" />
              <line x1={76} y1={80} x2={76} y2={16} stroke={secondary} strokeWidth="2.8" strokeLinecap="round" />
              <path d="M 70 22 L 70 13 M 76 22 L 76 9 M 82 22 L 82 13 M 70 22 L 82 22" fill="none" stroke={secondary} strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" />
            </g>
            {/* Wide arena legs */}
            <line x1={40} y1={63} x2={32} y2={93} stroke={primary} strokeWidth="8.8" strokeLinecap="round" />
            <line x1={56} y1={63} x2={64} y2={93} stroke={primary} strokeWidth="8.8" strokeLinecap="round" />
          </g>
        </g>
      )}

      {/* ---------------------- CHAMPION: Victorious Crowned Man --------------- */}
      {rank.id === 'champion' && (
        <g>
          {/* Radiant flare ring */}
          <circle cx={48} cy={50} r={40} fill="none" stroke={primary} strokeWidth="1.8" strokeDasharray="3 5" opacity="0.72">
            <animateTransform attributeName="transform" type="rotate" from="0 48 50" to="360 48 50" dur="8s" repeatCount="indefinite" />
          </circle>
          {/* Floating Crown above head */}
          <g>
            <animateTransform attributeName="transform" type="translate" values="0 1;0 -3.5;0 1" dur="1.8s" repeatCount="indefinite" />
            <path d="M 38 14 L 40 6 L 45 11 L 48 4 L 51 11 L 56 6 L 58 14 Z" fill={secondary} stroke="var(--bg-canvas)" strokeWidth="0.8" strokeLinejoin="round" />
          </g>
          <g>
            <animateTransform attributeName="transform" type="translate" values="0 0;0 -2.2;0 0" dur="2s" repeatCount="indefinite" />
            <circle cx={48} cy={25} r={8.5} fill={`url(#rank-grad-${uid})`} />
            <path d="M 26 36 Q 48 30 70 36 L 60 65 L 36 65 Z" fill={`url(#rank-grad-${uid})`} />
            {/* Champion belt */}
            <rect x={36} y={59} width={24} height={5} rx={2} fill={secondary} />
            {/* Both arms raised in victory V */}
            <g stroke={secondary} strokeWidth="7.4" strokeLinecap="round" fill="none">
              <g>
                <animateTransform attributeName="transform" type="rotate" values="0 28 38;-10 28 38;0 28 38" dur="1.6s" repeatCount="indefinite" />
                <line x1={28} y1={38} x2={16} y2={19} />
                <circle cx={16} cy={17} r={4.2} fill={secondary} stroke="none" />
              </g>
              <g>
                <animateTransform attributeName="transform" type="rotate" values="0 68 38;10 68 38;0 68 38" dur="1.6s" repeatCount="indefinite" />
                <line x1={68} y1={38} x2={80} y2={19} />
                <circle cx={80} cy={17} r={4.2} fill={secondary} stroke="none" />
              </g>
            </g>
            <line x1={40} y1={65} x2={34} y2={93} stroke={primary} strokeWidth="9" strokeLinecap="round" />
            <line x1={56} y1={65} x2={62} y2={93} stroke={primary} strokeWidth="9" strokeLinecap="round" />
          </g>
        </g>
      )}

      {/* ---------------------- TITAN: Colossal Lightning Powerhouse Man ------- */}
      {rank.id === 'titan' && (
        <g>
          {/* Expanding seismic shockwaves */}
          <ellipse cx={48} cy={94} rx={26} ry={5} fill="none" stroke={secondary} strokeWidth="1.6">
            <animate attributeName="rx" values="20;44" dur="1.8s" repeatCount="indefinite" />
            <animate attributeName="opacity" values="0.85;0" dur="1.8s" repeatCount="indefinite" />
          </ellipse>
          {/* Orbiting energy rings */}
          <ellipse cx={48} cy={48} rx={42} ry={13} fill="none" stroke={primary} strokeWidth="1.6" opacity="0.72">
            <animateTransform attributeName="transform" type="rotate" from="0 48 48" to="360 48 48" dur="5.2s" repeatCount="indefinite" />
          </ellipse>
          <ellipse cx={48} cy={48} rx={42} ry={13} fill="none" stroke={secondary} strokeWidth="1.5" opacity="0.7">
            <animateTransform attributeName="transform" type="rotate" from="60 48 48" to="420 48 48" dur="6.8s" repeatCount="indefinite" />
          </ellipse>

          {/* Colossal Titan Man raising heavy lightning barbell overhead */}
          <g>
            <animateTransform attributeName="transform" type="translate" values="0 1;0 -3.5;0 1" dur="1.7s" repeatCount="indefinite" />
            {/* Massive overhead barbell */}
            <g>
              <line x1={8} y1={14} x2={88} y2={14} stroke="var(--text-primary)" strokeWidth="3" strokeLinecap="round" />
              <rect x={8} y={5} width={6} height={18} rx={1.5} fill={secondary} />
              <rect x={15} y={8} width={4} height={12} rx={1} fill={primary} />
              <rect x={82} y={5} width={6} height={18} rx={1.5} fill={secondary} />
              <rect x={77} y={8} width={4} height={12} rx={1} fill={primary} />
            </g>
            {/* Head with glowing eyes */}
            <circle cx={48} cy={28} r={9} fill={`url(#rank-grad-${uid})`} />
            <circle cx={44.8} cy={27} r={1.4} fill="#ffffff">
              <animate attributeName="opacity" values="0.6;1;0.6" dur="1.2s" repeatCount="indefinite" />
            </circle>
            <circle cx={51.2} cy={27} r={1.4} fill="#ffffff">
              <animate attributeName="opacity" values="0.6;1;0.6" dur="1.2s" repeatCount="indefinite" />
            </circle>
            {/* Huge muscular Titan chest */}
            <path d="M 22 39 Q 48 31 74 39 L 62 67 L 34 67 Z" fill={`url(#rank-grad-${uid})`} />
            {/* Chest lightning core */}
            <polygon points="49,40 42,52 48,52 46,62 55,49 49,49" fill="#ffffff" opacity="0.9">
              <animate attributeName="opacity" values="0.5;1;0.5" dur="1.1s" repeatCount="indefinite" />
            </polygon>
            {/* Overhead pressing powerhouse arms */}
            <path d="M 24 41 L 19 27 L 26 14" fill="none" stroke={primary} strokeWidth="8.5" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M 72 41 L 77 27 L 70 14" fill="none" stroke={primary} strokeWidth="8.5" strokeLinecap="round" strokeLinejoin="round" />
            {/* Massive Titan legs */}
            <line x1={39} y1={67} x2={31} y2={93} stroke={primary} strokeWidth="10.2" strokeLinecap="round" />
            <line x1={57} y1={67} x2={65} y2={93} stroke={primary} strokeWidth="10.2" strokeLinecap="round" />
          </g>
        </g>
      )}
    </svg>
  );
};

export const StrengthRankShowcase: React.FC<StrengthRankShowcaseProps> = ({
  score,
  variant = 'showcase',
  rankOverride,
  size = 'md',
  className = '',
}) => {
  const currentRank = rankOverride ?? getRankForScore(score);
  const nextRank = getNextRank(currentRank);
  const [selectedId, setSelectedId] = useState<StrengthRankId>(currentRank.id);

  const sizeClass =
    size === 'sm' ? 'w-10 h-11' : size === 'lg' ? 'w-20 h-22' : 'w-16 h-18';

  if (variant === 'emblem') {
    return (
      <div className={`inline-flex items-center gap-2 ${className}`}>
        <RankCharacterSVG rank={currentRank} unlocked sizeClass={sizeClass} />
      </div>
    );
  }

  const inspectedRank = STRENGTH_RANKS.find((r) => r.id === selectedId) ?? currentRank;
  const pctInRank = nextRank
    ? Math.max(
        0,
        Math.min(
          100,
          Math.round(((score - currentRank.minScore) / (nextRank.minScore - currentRank.minScore)) * 100)
        )
      )
    : 100;

  return (
    <section className={`card-premium rounded-2xl p-5 sm:p-6 space-y-5 ${className}`}>
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[var(--border-subtle)]">
        <div className="flex items-center gap-3.5">
          <RankCharacterSVG rank={currentRank} unlocked sizeClass="w-18 h-20" />
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--accent-text)]">
              Current Strength Rank Character
            </p>
            <h3
              className="mt-0.5 font-display text-3xl font-bold tracking-tight leading-none"
              style={{ color: currentRank.primaryColor }}
            >
              {currentRank.title}
            </h3>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              Score <strong className="font-mono-num text-[var(--text-primary)]">{score} / 100</strong> · {currentRank.tagline}
            </p>
          </div>
        </div>

        <div className="min-w-[180px] flex-1 max-w-xs space-y-1.5">
          <div className="flex items-center justify-between text-[11px]">
            <span className="text-[var(--text-muted)]">
              {nextRank ? `Next: ${nextRank.title}` : 'Max Rank Reached'}
            </span>
            <span className="font-mono-num font-semibold text-[var(--accent-text)]">
              {nextRank ? `${pctInRank}%` : 'TITAN'}
            </span>
          </div>
          <div className="h-2 w-full rounded-full bg-[var(--bg-canvas)] overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{
                width: `${pctInRank}%`,
                background: `linear-gradient(90deg, ${currentRank.primaryColor}, ${currentRank.secondaryColor})`,
              }}
            />
          </div>
          <p className="text-[10px] text-[var(--text-muted)]">
            {nextRank
              ? `${nextRank.minScore - score} more strength points to unlock ${nextRank.title}.`
              : 'You have reached the highest animated Titan rank.'}
          </p>
        </div>
      </div>

      {/* All 6 Animated Character Ranks */}
      <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-3">
        {STRENGTH_RANKS.map((rank) => {
          const unlocked = score >= rank.minScore;
          const isCurrent = rank.id === currentRank.id;
          const isSelected = rank.id === inspectedRank.id;

          return (
            <button
              key={rank.id}
              type="button"
              onClick={() => setSelectedId(rank.id)}
              className={`rounded-xl border p-3 flex flex-col items-center text-center gap-2 transition-all duration-200 cursor-pointer ${
                isSelected
                  ? 'bg-[var(--bg-elevated)]'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-elevated)]'
              }`}
              style={
                isSelected
                  ? {
                      borderColor: rank.primaryColor,
                      boxShadow: `0 0 0 1px ${rank.primaryColor}45, 0 8px 24px -10px ${rank.glowColor}`,
                    }
                  : undefined
              }
            >
              <RankCharacterSVG rank={rank} unlocked={unlocked} sizeClass="w-20 h-22" />
              <div className="space-y-0.5">
                <p
                  className="font-display text-base font-bold tracking-tight leading-none"
                  style={{ color: unlocked ? rank.primaryColor : 'var(--text-secondary)' }}
                >
                  {rank.title}
                </p>
                <p className="text-[10px] font-mono-num text-[var(--text-muted)]">
                  {rank.minScore}–{rank.maxScore} pts
                </p>
                {isCurrent && (
                  <p className="text-[9px] font-bold uppercase tracking-wider text-[var(--accent-text)] pt-0.5">
                    Your Rank
                  </p>
                )}
              </div>
            </button>
          );
        })}
      </div>

      {/* Selected Rank Details */}
      <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <RankCharacterSVG rank={inspectedRank} unlocked={score >= inspectedRank.minScore} sizeClass="w-14 h-16" />
          <div className="min-w-0">
            <p className="text-xs font-bold" style={{ color: inspectedRank.primaryColor }}>
              {inspectedRank.title} · {inspectedRank.tierLabel} ({inspectedRank.minScore}–{inspectedRank.maxScore})
            </p>
            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
              {inspectedRank.description}
            </p>
          </div>
        </div>
        <span className="text-[11px] font-mono-num text-[var(--text-muted)] shrink-0">
          {score >= inspectedRank.minScore ? 'Unlocked' : `Unlocks at ${inspectedRank.minScore} pts`}
        </span>
      </div>
    </section>
  );
};
