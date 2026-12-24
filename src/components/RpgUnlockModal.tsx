import React, { useEffect, useState } from 'react';
import { Volume2, VolumeX, ArrowRight, Sparkles } from 'lucide-react';
import { LEGEND_RANKS, RpgUnlockNotification } from '../utils/rpgSystem';
import {
  isRpgSoundMuted,
  playAchievementChime,
  playRankUnlockSound,
  setRpgSoundMuted,
} from '../utils/rpgSound';
import { RpgCharacterStage3D } from './RpgCharacterStage3D';

interface RpgUnlockModalProps {
  notification: RpgUnlockNotification | null;
  remainingCount?: number;
  onContinue: () => void;
}

export const RpgUnlockModal: React.FC<RpgUnlockModalProps> = ({
  notification,
  remainingCount = 0,
  onContinue,
}) => {
  const [muted, setMuted] = useState<boolean>(() => isRpgSoundMuted());

  useEffect(() => {
    if (!notification) return;
    if (notification.kind === 'rank') {
      playRankUnlockSound(muted);
    } else {
      playAchievementChime(muted);
    }
    // Play sound once per newly displayed notification
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [notification?.id]);

  if (!notification) return null;

  const rankMeta =
    LEGEND_RANKS.find((r) => r.id === notification.rankId) ?? LEGEND_RANKS[0];
  const prevRankMeta = notification.previousRankId
    ? LEGEND_RANKS.find((r) => r.id === notification.previousRankId)
    : undefined;

  const headingLabel = notification.isPreview
    ? 'TIER UNLOCK PREVIEW'
    : notification.kind === 'rank'
    ? 'NEW RANK UNLOCKED!'
    : notification.kind === 'weight_division'
    ? 'BODYWEIGHT DIVISION UNLOCKED!'
    : notification.kind === 'height_division'
    ? 'HEIGHT DIVISION UNLOCKED!'
    : 'ACHIEVEMENT UNLOCKED!';

  const handleToggleMute = () => {
    const next = !muted;
    setMuted(next);
    setRpgSoundMuted(next);
  };

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center p-3 sm:p-6 bg-black/92 backdrop-blur-sm overflow-y-auto animate-view-in"
      role="dialog"
      aria-modal="true"
      aria-label={headingLabel}
      style={{
        background: `radial-gradient(circle at 50% 35%, ${notification.badgeColor}38 0%, #060709 68%)`,
      }}
    >
      <div
        className="relative w-full max-w-2xl rounded-3xl border bg-[#0c0e12]/95 overflow-hidden my-auto animate-view-in"
        style={{
          borderColor: `${notification.badgeColor}66`,
          boxShadow: `0 0 0 1px ${notification.badgeColor}33, 0 28px 80px -20px ${notification.badgeColor}55`,
        }}
      >
        {/* Top Glowing Accent Bar */}
        <div
          className="h-1.5 w-full"
          style={{
            background: `linear-gradient(90deg, transparent 0%, ${notification.badgeColor} 50%, transparent 100%)`,
          }}
        />

        {/* Sound Mute Toggle */}
        <button
          type="button"
          onClick={handleToggleMute}
          className="absolute top-4 right-4 z-20 p-2 rounded-xl border border-white/15 bg-[#12151b] text-zinc-300 hover:text-white cursor-pointer"
          aria-label={muted ? 'Unmute unlock sound' : 'Mute unlock sound'}
          title={muted ? 'Unmute sound' : 'Mute sound'}
        >
          {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
        </button>

        {/* Title Header */}
        <div className="px-6 pt-6 pb-3 text-center space-y-1.5">
          <p
            className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.2em]"
            style={{ color: notification.badgeColor }}
          >
            <Sparkles className="w-3.5 h-3.5 animate-pulse" />
            {headingLabel}
          </p>
          <h2 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-white leading-none">
            {notification.title}
          </h2>
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-zinc-400">
            {notification.subtitle}
          </p>
          {prevRankMeta && notification.kind === 'rank' && (
            <p className="inline-flex items-center gap-2 text-xs font-semibold text-zinc-300 pt-1">
              <span className="opacity-70">{prevRankMeta.name}</span>
              <ArrowRight className="w-3.5 h-3.5 text-[#a3ff12]" />
              <span style={{ color: rankMeta.primaryColor }}>{rankMeta.name}</span>
            </p>
          )}
        </div>

        {/* Full-Width 3D Animated Character Showcase */}
        <div className="px-4 sm:px-6">
          <RpgCharacterStage3D
            rankId={notification.rankId}
            heightClass="h-[300px] sm:h-[360px]"
            showDock={false}
            cinematic
            autoSpin
          />
        </div>

        {/* Description, Requirements Highlight & Continue Footer */}
        <div className="px-6 py-5 text-center space-y-3.5">
          {notification.statsHighlight && (
            <div
              className="mx-auto max-w-xl px-4 py-2 rounded-xl border font-mono-num text-[11px] sm:text-xs font-semibold text-white"
              style={{
                borderColor: `${notification.badgeColor}4d`,
                backgroundColor: `${notification.badgeColor}18`,
              }}
            >
              {notification.statsHighlight}
            </div>
          )}

          <p className="text-sm sm:text-base text-zinc-200 leading-relaxed max-w-md mx-auto">
            {notification.description}
          </p>
          <p className="text-[11px] font-mono-num text-zinc-400">
            {notification.isPreview
              ? 'Previewing 3D unlock animation — lift the targets above to unlock'
              : `Unlocked on ${notification.unlockedAt}${remainingCount > 0 ? ` · ${remainingCount} more unlocked` : ''}`}
          </p>

          <button
            type="button"
            onClick={onContinue}
            className="inline-flex items-center justify-center gap-2 px-8 py-3 rounded-xl bg-[#a3ff12] hover:bg-[#b4ff38] text-[#0a0c0a] text-sm font-bold tracking-wide transition-colors cursor-pointer"
          >
            {notification.isPreview
              ? 'Close Preview'
              : remainingCount > 0
              ? 'Next Unlock'
              : 'Continue'}
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
