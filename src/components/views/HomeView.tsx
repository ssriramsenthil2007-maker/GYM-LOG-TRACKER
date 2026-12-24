import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Edit3,
  Flame,
  LayoutDashboard,
  Trash2,
} from 'lucide-react';
import { NavSection, WeightUnit } from '../../types/gym';
import {
  BODY_BUILD_INFO,
  BODY_BUILD_ORDER,
  BodyBuild,
  classifyBodyBuild,
  computeBMI,
  getAgeBracket,
  isBodyProfileCompleted,
  loadBodyProfile,
  markBodyProfileCompleted,
  saveBodyProfile,
} from '../../utils/bodyProfile';
import { displayToKg, getTodayISO, kgToDisplay } from '../../utils/calculations';
import { formatHeightDual, getHeightBracket } from '../../utils/strengthStandards';
import { BuildFigureSVG } from '../PhysiqueBuildAnimation';
import tierRookieImg from '../../assets/images/tier_rookie_ignite_1798112276513.jpg';
import tierFighterImg from '../../assets/images/fire_boxing_titan_1798111718136.jpg';
import tierWarriorImg from '../../assets/images/fire_muscular_roar_1798111715185.jpg';
import tierVeteranImg from '../../assets/images/aura_deadlift_silhouette_1798111487411.jpg';
import tierChampionImg from '../../assets/images/fire_heavy_press_1798111716976.jpg';
import tierEliteImg from '../../assets/images/tier_elite_emerald_1798112277106.jpg';
import tierLegendImg from '../../assets/images/fire_back_aura_1798111713863.jpg';
import tierMythicImg from '../../assets/images/tier_mythic_violet_1798112277964.jpg';
import tierImmortalImg from '../../assets/images/tier_immortal_inferno_1798112277428.jpg';

interface TierAuraSlide {
  id: string;
  tierName: string;
  title: string;
  image: string;
  alt: string;
  quote: string;
  tagline: string;
  accent: string;
  accentSoft: string;
  objectPos: string;
  baseScale?: string;
}

const EMBER_PARTICLES = [
  { left: '8%', size: 4, drift: '18px', dur: '3.2s', delay: '0s' },
  { left: '16%', size: 3, drift: '-14px', dur: '4.1s', delay: '0.6s' },
  { left: '25%', size: 5, drift: '22px', dur: '3.7s', delay: '1.3s' },
  { left: '34%', size: 3, drift: '-20px', dur: '4.5s', delay: '0.3s' },
  { left: '46%', size: 4, drift: '16px', dur: '3.4s', delay: '1.9s' },
  { left: '57%', size: 5, drift: '-18px', dur: '3.9s', delay: '0.9s' },
  { left: '66%', size: 3, drift: '24px', dur: '4.3s', delay: '1.5s' },
  { left: '75%', size: 4, drift: '-12px', dur: '3.1s', delay: '0.4s' },
  { left: '84%', size: 5, drift: '14px', dur: '4.0s', delay: '1.1s' },
  { left: '92%', size: 3, drift: '-22px', dur: '3.6s', delay: '2.2s' },
];

const TIER_AURA_SLIDES: TierAuraSlide[] = [
  {
    id: 'rookie',
    tierName: 'ROOKIE',
    title: 'Iron Initiate',
    image: tierRookieImg,
    alt: 'Focused young lifter dripping with sweat holding matte black dumbbells with steel sparks',
    quote: 'Don’t laugh at rep one. Every monster in this room started right here.',
    tagline: 'Rep one starts fire',
    accent: '#94a3b8',
    accentSoft: 'rgba(148, 163, 184, 0.24)',
    objectPos: 'object-[50%_15%]',
    baseScale: 'scale-[1.06]',
  },
  {
    id: 'fighter',
    tierName: 'FIGHTER',
    title: 'Ring Forged',
    image: tierFighterImg,
    alt: 'Fierce muscular fighter with wrapped fists dripping sweat lit by crimson embers',
    quote: 'Take the burn, wipe the sweat, step back in. Nobody stops someone who won’t quit.',
    tagline: 'Never step back',
    accent: '#38bdf8',
    accentSoft: 'rgba(56, 189, 248, 0.25)',
    objectPos: 'object-[50%_14%]',
  },
  {
    id: 'warrior',
    tierName: 'WARRIOR',
    title: 'Twin-Blade Lifter',
    image: tierWarriorImg,
    alt: 'Shredded muscular warrior dripping sweat surrounded by blazing orange fire embers',
    quote: 'Sweat is just weakness burning off. Load another plate and earn your name.',
    tagline: 'Burn off weakness',
    accent: '#a3ff12',
    accentSoft: 'rgba(163, 255, 18, 0.24)',
    objectPos: 'object-[50%_14%]',
    baseScale: 'scale-[1.06]',
  },
  {
    id: 'veteran',
    tierName: 'VETERAN',
    title: 'Steel Vanguard',
    image: tierVeteranImg,
    alt: 'Battle-hardened muscular athlete gripping a heavy deadlift barbell through lit chalk dust',
    quote: 'You don’t hope the bar feels light. You pull until gravity gives up.',
    tagline: 'Gravity gives up',
    accent: '#22d3ee',
    accentSoft: 'rgba(34, 211, 238, 0.24)',
    objectPos: 'object-[50%_18%]',
  },
  {
    id: 'champion',
    tierName: 'CHAMPION',
    title: 'Colossus Bearer',
    image: tierChampionImg,
    alt: 'Vascular muscular lifter drenched in sweat gripping a flaming barbell in roaring fire',
    quote: 'You don’t wait until you feel ready. Walk into the flames and move the iron.',
    tagline: 'Walk into flames',
    accent: '#f59e0b',
    accentSoft: 'rgba(245, 158, 11, 0.26)',
    objectPos: 'object-[50%_14%]',
  },
  {
    id: 'elite',
    tierName: 'ELITE',
    title: 'Obsidian Sovereign',
    image: tierEliteImg,
    alt: 'Massive shredded titan glistening with sweat engulfed in emerald-green fire flames',
    quote: 'When excuses scream the loudest, I lock my jaw and go two reps past failure.',
    tagline: 'Past failure',
    accent: '#10b981',
    accentSoft: 'rgba(16, 185, 129, 0.26)',
    objectPos: 'object-[50%_14%]',
  },
  {
    id: 'legend',
    tierName: 'LEGEND',
    title: 'Sunblade Paragon',
    image: tierLegendImg,
    alt: 'Broad muscular V-taper back gleaming with sweat over golden rising fire and smoke',
    quote: 'Let them talk while you train. Let your back speak when you step on the platform.',
    tagline: 'Silent dominance',
    accent: '#facc15',
    accentSoft: 'rgba(250, 204, 21, 0.26)',
    objectPos: 'object-[50%_14%]',
  },
  {
    id: 'mythic',
    tierName: 'MYTHIC',
    title: 'Astral Warlord',
    image: tierMythicImg,
    alt: 'Colossal shredded muscular warrior crackling with violet plasma fire and lightning',
    quote: 'Mortal limits are just numbers other people were too scared to break.',
    tagline: 'Break mortal limits',
    accent: '#c084fc',
    accentSoft: 'rgba(192, 132, 252, 0.28)',
    objectPos: 'object-[50%_14%]',
  },
  {
    id: 'immortal',
    tierName: 'IMMORTAL',
    title: 'Apex Ascendant',
    image: tierImmortalImg,
    alt: 'Godlike shredded muscular titan standing calm amid a roaring crimson and gold inferno',
    quote: 'They lift to impress the room. I lift until the iron remembers my name.',
    tagline: 'Become timeless',
    accent: '#f43f5e',
    accentSoft: 'rgba(244, 63, 94, 0.28)',
    objectPos: 'object-[50%_14%]',
  },
];

const RPG_CLASS_LABEL: Record<BodyBuild, string> = {
  lean: 'Swift Striker',
  normal: 'Iron Vanguard',
  bulk: 'Titan Brawler',
  heavy: 'Juggernaut',
};

interface HomeViewProps {
  unit: WeightUnit;
  totalWorkouts: number;
  editRequestCounter?: number;
  profileVersion?: number;
  onProfileSaved: (weightKg: number, heightCm: number) => void;
  onNavigate: (section: NavSection) => void;
  onRequestRemoveProfile: () => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  unit,
  totalWorkouts,
  editRequestCounter = 0,
  profileVersion = 0,
  onProfileSaved,
  onNavigate,
  onRequestRemoveProfile,
}) => {
  const savedProfile = useMemo(() => {
    void profileVersion;
    return loadBodyProfile();
  }, [profileVersion]);

  const hasSavedProfile = useMemo(() => {
    void profileVersion;
    return isBodyProfileCompleted() && Boolean(savedProfile.name.trim());
  }, [profileVersion, savedProfile.name]);

  const [step, setStep] = useState<'form' | 'reveal' | 'saved'>(() =>
    hasSavedProfile ? 'saved' : 'form'
  );
  const [name, setName] = useState<string>(savedProfile.name);
  const [ageInput, setAgeInput] = useState<string>(String(savedProfile.age));
  const [heightInput, setHeightInput] = useState<string>(String(savedProfile.heightCm));
  const [weightInput, setWeightInput] = useState<string>(
    String(Math.round(kgToDisplay(savedProfile.bodyweightKg, unit) * 10) / 10)
  );
  const [manualBuild, setManualBuild] = useState<BodyBuild | null>(
    savedProfile.override !== 'auto' ? (savedProfile.override as BodyBuild) : null
  );
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Interactive 9-Tier Aura Deck state
  const [activeSlideIdx, setActiveSlideIdx] = useState(0);
  const [pulseSeq, setPulseSeq] = useState(0);
  const [auraClicks, setAuraClicks] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [failedSlides, setFailedSlides] = useState<Record<string, boolean>>({});

  // Sync form state when profile is removed externally
  useEffect(() => {
    if (!hasSavedProfile && step === 'saved') {
      setName('');
      setAgeInput('25');
      setHeightInput('175');
      setWeightInput(String(Math.round(kgToDisplay(75, unit) * 10) / 10));
      setManualBuild(null);
      setStep('form');
    }
  }, [hasSavedProfile, step, unit]);

  // Open edit form whenever triggered from top-right profile menu
  useEffect(() => {
    if (editRequestCounter > 0) {
      const latest = loadBodyProfile();
      setName(latest.name);
      setAgeInput(String(latest.age));
      setHeightInput(String(latest.heightCm));
      setWeightInput(String(Math.round(kgToDisplay(latest.bodyweightKg, unit) * 10) / 10));
      setManualBuild(latest.override !== 'auto' ? (latest.override as BodyBuild) : null);
      setErrorMsg(null);
      setStep('form');
    }
  }, [editRequestCounter, unit]);

  // Auto-advance slideshow unless hovered/focused or reduced motion enabled
  useEffect(() => {
    if (isPaused) return;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }
    const timer = window.setInterval(() => {
      setActiveSlideIdx((prev) => (prev + 1) % TIER_AURA_SLIDES.length);
      setPulseSeq((s) => s + 1);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [isPaused, activeSlideIdx]);

  const parsedWeightDisp = Number(weightInput);
  const safeWeightKg =
    Number.isFinite(parsedWeightDisp) && parsedWeightDisp > 0
      ? Math.max(30, Math.min(250, Math.round(displayToKg(parsedWeightDisp, unit) * 10) / 10))
      : savedProfile.bodyweightKg;

  const parsedHeightCm = Number(heightInput);
  const safeHeightCm =
    Number.isFinite(parsedHeightCm) && parsedHeightCm > 0
      ? Math.max(130, Math.min(230, Math.round(parsedHeightCm)))
      : savedProfile.heightCm;

  const parsedAge = Number(ageInput);
  const safeAge =
    Number.isFinite(parsedAge) && parsedAge > 0
      ? Math.max(13, Math.min(99, Math.round(parsedAge)))
      : savedProfile.age;

  const bmi = computeBMI(safeWeightKg, safeHeightCm);
  const autoBuild = classifyBodyBuild(bmi);
  const activeBuild: BodyBuild = manualBuild ?? autoBuild;
  const activeMeta = BODY_BUILD_INFO[activeBuild];
  const ageBracket = getAgeBracket(safeAge);
  const heightBracket = getHeightBracket(safeHeightCm);
  const displayName = name.trim();

  const savedBmi = computeBMI(savedProfile.bodyweightKg, savedProfile.heightCm);
  const savedAutoBuild = classifyBodyBuild(savedBmi);
  const savedActiveBuild: BodyBuild =
    savedProfile.override !== 'auto' ? (savedProfile.override as BodyBuild) : savedAutoBuild;
  const savedMeta = BODY_BUILD_INFO[savedActiveBuild];

  const fireSlide = (targetIdx: number, fromUser = true) => {
    const normalized = (targetIdx + TIER_AURA_SLIDES.length) % TIER_AURA_SLIDES.length;
    setActiveSlideIdx(normalized);
    setPulseSeq((s) => s + 1);
    if (fromUser) {
      setAuraClicks((c) => c + 1);
    }
  };

  const handleCopyQuote = async (e: React.MouseEvent) => {
    e.stopPropagation();
    const slide = TIER_AURA_SLIDES[activeSlideIdx];
    const text = `[${slide.tierName}] "${slide.quote}" — ${slide.title}`;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Fallback ignored cleanly inside sandboxed iframes
    }
    setCopiedId(slide.id);
    window.setTimeout(() => setCopiedId(null), 1800);
  };

  const handleContinueToBuild = (e: React.FormEvent) => {
    e.preventDefault();
    if (!displayName) {
      setErrorMsg('Please enter your name.');
      return;
    }
    const minW = unit === 'kg' ? 30 : 65;
    const maxW = unit === 'kg' ? 250 : 550;
    if (!Number.isFinite(parsedWeightDisp) || parsedWeightDisp < minW || parsedWeightDisp > maxW) {
      setErrorMsg(`Please enter a valid weight between ${minW} and ${maxW} ${unit.toUpperCase()}.`);
      return;
    }
    if (!Number.isFinite(parsedHeightCm) || parsedHeightCm < 130 || parsedHeightCm > 230) {
      setErrorMsg('Please enter a valid height between 130 and 230 cm.');
      return;
    }
    if (!Number.isFinite(parsedAge) || parsedAge < 13 || parsedAge > 99) {
      setErrorMsg('Please enter a valid age between 13 and 99 years.');
      return;
    }
    setErrorMsg(null);
    setManualBuild((prev) => prev ?? autoBuild);
    setStep('reveal');
  };

  const handleSaveAndContinue = () => {
    const latest = loadBodyProfile();
    const isManual = manualBuild !== null && manualBuild !== autoBuild;
    const weightChanged = Math.abs(safeWeightKg - latest.bodyweightKg) >= 0.1;

    saveBodyProfile(
      {
        ...latest,
        name: displayName || latest.name || 'Athlete',
        age: safeAge,
        heightCm: safeHeightCm,
        bodyweightKg: safeWeightKg,
        override: isManual ? activeBuild : 'auto',
        lastUpdatedAt: getTodayISO(),
      },
      weightChanged
    );
    markBodyProfileCompleted();
    onProfileSaved(safeWeightKg, safeHeightCm);
    onNavigate('dashboard');
  };

  const currentSlide = TIER_AURA_SLIDES[activeSlideIdx];

  return (
    <div className="relative max-w-6xl mx-auto min-h-[calc(100vh-8rem)] flex items-center py-2 sm:py-4">
      {/* Ambient aura shifting smoothly to each of the 9 tier colors */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed -top-24 left-1/2 -translate-x-1/2 w-[920px] h-[540px] rounded-full blur-[120px] opacity-[0.15] transition-colors duration-700 -z-10"
        style={{ backgroundColor: currentSlide.accent }}
      />

      {/* MAIN SPLIT HERO */}
      <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* LEFT COLUMN: 9-TIER MUSCULAR AURA STAGE (words pushed neatly down low) */}
        <section
          aria-label="Interactive 9-tier aura showcase"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          onClick={() => fireSlide(activeSlideIdx + 1, true)}
          onKeyDown={(e) => {
            if (e.key === 'ArrowRight') {
              e.preventDefault();
              fireSlide(activeSlideIdx + 1, true);
            } else if (e.key === 'ArrowLeft') {
              e.preventDefault();
              fireSlide(activeSlideIdx - 1, true);
            } else if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              fireSlide(activeSlideIdx + 1, true);
            }
          }}
          tabIndex={0}
          role="button"
          className="group lg:col-span-7 relative rounded-3xl overflow-hidden bg-[#08090b] min-h-[430px] sm:min-h-[500px] lg:min-h-[560px] flex flex-col justify-between cursor-pointer select-none transition-all duration-500 border"
          style={{
            borderColor: `${currentSlide.accent}5c`,
            boxShadow: `0 0 0 1px ${currentSlide.accent}22, 0 28px 70px -28px ${currentSlide.accent}70`,
          }}
        >
          {/* Tier character photography with slow Ken Burns drift */}
          {TIER_AURA_SLIDES.map((slide, idx) => {
            const isActive = idx === activeSlideIdx;
            const failed = Boolean(failedSlides[slide.id]);
            return (
              <div
                key={slide.id}
                aria-hidden={!isActive}
                className={`absolute inset-0 transition-opacity duration-700 ease-out overflow-hidden ${
                  isActive ? 'opacity-100' : 'opacity-0 pointer-events-none'
                }`}
              >
                {!failed ? (
                  <img
                    key={isActive ? `${slide.id}-${pulseSeq}` : slide.id}
                    src={slide.image}
                    alt={slide.alt}
                    referrerPolicy="no-referrer"
                    onError={() =>
                      setFailedSlides((prev) => ({ ...prev, [slide.id]: true }))
                    }
                    className={`w-full h-full object-cover ${slide.objectPos} ${
                      slide.baseScale ?? ''
                    } ${isActive ? 'aura-ken-burns' : ''}`}
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-[#191d20] via-[#0d0f11] to-[#050607]" />
                )}
              </div>
            );
          })}

          {/* Low scrim only at bottom so upper face, sweat, muscles, and fire stay crystal clear */}
          <div
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 h-[44%] bg-gradient-to-t from-black via-black/78 to-transparent pointer-events-none"
          />
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-black/70 to-transparent pointer-events-none"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 transition-opacity duration-700 pointer-events-none"
            style={{
              background: `radial-gradient(ellipse at 25% 96%, ${currentSlide.accentSoft} 0%, transparent 50%)`,
            }}
          />

          {/* Live rising fire embers */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-44 overflow-hidden z-[5]">
            {EMBER_PARTICLES.map((ember, i) => (
              <span
                key={`${pulseSeq}-${i}`}
                className="aura-ember absolute bottom-0 rounded-full"
                style={
                  {
                    left: ember.left,
                    width: `${ember.size}px`,
                    height: `${ember.size}px`,
                    backgroundColor: currentSlide.accent,
                    boxShadow: `0 0 ${ember.size * 2.5}px ${currentSlide.accent}`,
                    '--ember-drift': ember.drift,
                    '--ember-dur': ember.dur,
                    '--ember-delay': ember.delay,
                  } as React.CSSProperties
                }
              />
            ))}
          </div>

          {/* Diagonal light sweep flash triggered on every click */}
          {pulseSeq > 0 && (
            <div
              key={`sweep-${pulseSeq}`}
              aria-hidden="true"
              className="aura-light-sweep pointer-events-none absolute inset-y-0 left-0 w-1/2"
              style={{
                background: `linear-gradient(90deg, transparent, ${currentSlide.accent}30, transparent)`,
              }}
            />
          )}

          {/* Edge shockwave ring on click */}
          {pulseSeq > 0 && (
            <div
              key={`wave-${pulseSeq}`}
              aria-hidden="true"
              className="aura-shockwave pointer-events-none absolute inset-0 rounded-3xl border-2"
              style={{ borderColor: currentSlide.accent }}
            />
          )}

          {/* Slim top bar (keeps center completely open for the character) */}
          <div className="relative z-10 px-5 pt-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-white">
              <Flame className="w-3.5 h-3.5 shrink-0" style={{ color: currentSlide.accent }} />
              <span className="font-display text-base tracking-wide" style={{ color: currentSlide.accent }}>
                {currentSlide.tierName}
              </span>
              <span aria-hidden="true" className="text-white/40">·</span>
              <span className="text-white/80 font-mono-num">
                0{activeSlideIdx + 1} / 0{TIER_AURA_SLIDES.length}
              </span>
            </div>

            <div className="relative flex items-center gap-2">
              {auraClicks > 0 && (
                <span
                  key={`spark-${auraClicks}`}
                  className="aura-pop-spark pointer-events-none text-xs font-mono-num font-bold absolute -left-8 top-0"
                  style={{ color: currentSlide.accent }}
                >
                  +1
                </span>
              )}
              <button
                type="button"
                onClick={handleCopyQuote}
                aria-label="Copy quote"
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-black/50 hover:bg-black/80 border border-white/15 text-[11px] font-medium text-white/90 backdrop-blur-sm transition-colors cursor-pointer"
              >
                {copiedId === currentSlide.id ? (
                  <>
                    <Check className="w-3 h-3" style={{ color: currentSlide.accent }} />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3 h-3" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Open spacer — lets the muscular character, sweat, and fire shine */}
          <div className="flex-1" />

          {/* Lowered bottom quote dock (sits cleanly near the bottom edge) */}
          <div className="relative z-10 px-5 sm:px-6 pb-3.5 sm:pb-4 space-y-2.5">
            <div key={`quote-${activeSlideIdx}-${pulseSeq}`} className="aura-quote-strike space-y-1 max-w-2xl">
              <blockquote
                className="font-display text-xl sm:text-2xl lg:text-[1.75rem] font-bold text-white leading-[1.12] tracking-tight"
                style={{
                  textWrap: 'balance',
                  textShadow: '0 4px 20px rgba(0,0,0,0.85)',
                }}
              >
                &ldquo;{currentSlide.quote}&rdquo;
              </blockquote>
              <p className="text-xs font-medium tracking-[0.02em]" style={{ color: currentSlide.accent }}>
                Tier {activeSlideIdx + 1}: {currentSlide.tierName} — {currentSlide.title}
              </p>
            </div>

            <div className="flex items-center justify-between gap-3 pt-0.5">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  fireSlide(activeSlideIdx + 1, true);
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold text-black transition-all duration-150 hover:scale-[1.02] active:scale-[0.98] cursor-pointer whitespace-nowrap"
                style={{
                  backgroundColor: currentSlide.accent,
                  boxShadow: `0 8px 22px -8px ${currentSlide.accent}aa`,
                }}
              >
                <Flame className="w-3.5 h-3.5" />
                <span>Next Tier</span>
                <ArrowRight className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5" />
              </button>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    fireSlide(activeSlideIdx - 1, true);
                  }}
                  aria-label="Previous tier quote"
                  className="w-8 h-8 rounded-full border border-white/20 bg-black/55 hover:bg-black/85 text-white flex items-center justify-center transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    fireSlide(activeSlideIdx + 1, true);
                  }}
                  aria-label="Next tier quote"
                  className="w-8 h-8 rounded-full border border-white/20 bg-black/55 hover:bg-black/85 text-white flex items-center justify-center transition-colors cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Bottom glowing auto-cycle progress hairline */}
          <div className="relative z-10 h-[3px] w-full bg-white/10 overflow-hidden">
            {!isPaused && (
              <div
                key={`prog-${activeSlideIdx}-${pulseSeq}`}
                className="aura-progress-fill h-full w-full"
                style={{
                  backgroundColor: currentSlide.accent,
                  boxShadow: `0 0 12px ${currentSlide.accent}`,
                }}
              />
            )}
          </div>
        </section>

        {/* RIGHT COLUMN: OBSIDIAN PROFILE PANEL */}
        <section
          className="lg:col-span-5 rounded-3xl border bg-[var(--bg-surface)] p-6 sm:p-8 flex flex-col justify-between transition-all duration-500"
          style={{
            borderColor: `${currentSlide.accent}33`,
            background: `linear-gradient(165deg, var(--bg-surface) 0%, var(--bg-elevated) 100%)`,
          }}
        >
          {/* STEP 1: PROFILE FORM */}
          {step === 'form' && (
            <form onSubmit={handleContinueToBuild} className="h-full flex flex-col justify-between gap-6">
              <div className="space-y-5">
                <div className="space-y-1.5">
                  <p
                    className="text-xs font-semibold tracking-[0.04em] transition-colors duration-500"
                    style={{ color: currentSlide.accent }}
                  >
                    Step 01 · Athlete Identity
                  </p>
                  <h2 className="font-display text-4xl font-bold tracking-tight text-[var(--text-primary)] leading-none">
                    Set up your profile
                  </h2>
                  <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                    Enter your stats to unlock your animated body type and track strength tiers across all 8 muscle groups.
                  </p>
                </div>

                {errorMsg && (
                  <div
                    role="alert"
                    className="p-3 rounded-xl border border-red-500/40 bg-red-500/10 text-xs sm:text-sm text-red-500 dark:text-red-400 font-medium"
                  >
                    {errorMsg}
                  </div>
                )}

                <div className="space-y-4">
                  <label className="block space-y-1.5">
                    <span className="text-xs font-medium text-[var(--text-secondary)]">
                      Name
                    </span>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => {
                        setName(e.target.value);
                        setErrorMsg(null);
                      }}
                      placeholder="Enter your name"
                      maxLength={40}
                      className="w-full h-11 px-3.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-canvas)]/60 text-[var(--text-primary)] text-sm font-medium focus:outline-none focus:border-[var(--accent)]"
                      required
                    />
                  </label>

                  <div className="grid grid-cols-3 gap-3">
                    <label className="block space-y-1.5">
                      <span className="text-xs font-medium text-[var(--text-secondary)]">
                        Age
                      </span>
                      <input
                        type="number"
                        min={13}
                        max={99}
                        step={1}
                        value={ageInput}
                        onChange={(e) => setAgeInput(e.target.value)}
                        className="w-full h-11 px-3 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-canvas)]/60 text-[var(--text-primary)] font-mono-num text-base font-semibold focus:outline-none focus:border-[var(--accent)]"
                        required
                      />
                    </label>

                    <label className="block space-y-1.5">
                      <span className="text-xs font-medium text-[var(--text-secondary)]">
                        Height (cm)
                      </span>
                      <input
                        type="number"
                        min={130}
                        max={230}
                        step={1}
                        value={heightInput}
                        onChange={(e) => setHeightInput(e.target.value)}
                        className="w-full h-11 px-3 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-canvas)]/60 text-[var(--text-primary)] font-mono-num text-base font-semibold focus:outline-none focus:border-[var(--accent)]"
                        required
                      />
                    </label>

                    <label className="block space-y-1.5">
                      <span className="text-xs font-medium text-[var(--text-secondary)]">
                        Weight ({unit.toUpperCase()})
                      </span>
                      <input
                        type="number"
                        min={unit === 'kg' ? 30 : 65}
                        max={unit === 'kg' ? 250 : 550}
                        step="0.5"
                        value={weightInput}
                        onChange={(e) => setWeightInput(e.target.value)}
                        className="w-full h-11 px-3 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-canvas)]/60 text-[var(--text-primary)] font-mono-num text-base font-semibold focus:outline-none focus:border-[var(--accent)]"
                        required
                      />
                    </label>
                  </div>
                </div>

                <p className="text-xs text-[var(--text-muted)] tabular-nums pt-1">
                  BMI {bmi.toFixed(1)}
                  <span aria-hidden="true" className="mx-2">·</span>
                  {heightBracket.label} frame
                  <span aria-hidden="true" className="mx-2">·</span>
                  {ageBracket.label}
                </p>
              </div>

              <div className="space-y-3 pt-2">
                <button
                  type="submit"
                  className="w-full h-12 px-5 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-ink)] text-sm font-bold inline-flex items-center justify-center gap-2 transition-all duration-150 hover:scale-[1.01] cursor-pointer"
                  style={{ boxShadow: '0 12px 30px -12px rgba(163, 255, 18, 0.55)' }}
                >
                  Unlock Body Type
                  <ArrowRight className="w-4 h-4" />
                </button>

                <div className="flex items-center justify-center gap-3 text-xs text-[var(--text-muted)]">
                  {hasSavedProfile && (
                    <>
                      <button
                        type="button"
                        onClick={() => setStep('saved')}
                        className="hover:text-[var(--text-primary)] cursor-pointer"
                      >
                        Cancel
                      </button>
                      <span aria-hidden="true">·</span>
                    </>
                  )}
                  {totalWorkouts > 0 && (
                    <button
                      type="button"
                      onClick={() => onNavigate('dashboard')}
                      className="hover:text-[var(--accent-text)] cursor-pointer"
                    >
                      Open Dashboard
                    </button>
                  )}
                </div>
              </div>
            </form>
          )}

          {/* STEP 2: ANIMATED BODY TYPE PICKER */}
          {step === 'reveal' && (
            <div className="h-full flex flex-col justify-between gap-5 animate-view-in">
              <div className="space-y-4">
                <div className="space-y-1">
                  <p className="text-xs text-[var(--text-muted)] tabular-nums">
                    {displayName || 'Athlete'} · {safeAge} yrs · {safeHeightCm} cm ·{' '}
                    {kgToDisplay(safeWeightKg, unit).toFixed(safeWeightKg % 1 === 0 ? 0 : 1)}{' '}
                    {unit.toUpperCase()}
                  </p>
                  <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[var(--text-primary)] leading-none">
                    Choose your body type
                  </h2>
                </div>

                <div
                  className="relative rounded-2xl border p-5 flex flex-col items-center text-center overflow-hidden transition-all duration-300"
                  style={{
                    borderColor: `${activeMeta.color}55`,
                    background: `radial-gradient(ellipse at 50% 45%, ${activeMeta.color}22 0%, var(--bg-canvas) 75%)`,
                  }}
                >
                  <BuildFigureSVG build={activeBuild} active sizeClass="w-32 h-36 sm:w-36 sm:h-40 relative z-10" />
                  <p
                    className="mt-2 font-display text-3xl font-bold leading-none relative z-10"
                    style={{ color: activeMeta.color }}
                  >
                    {activeMeta.label}
                  </p>
                  <p className="text-xs text-[var(--text-secondary)] mt-1 relative z-10">
                    {RPG_CLASS_LABEL[activeBuild]} · {activeMeta.tagline}
                  </p>
                </div>

                <div className="grid grid-cols-4 gap-2">
                  {BODY_BUILD_ORDER.map((build) => {
                    const meta = BODY_BUILD_INFO[build];
                    const selected = activeBuild === build;
                    return (
                      <button
                        key={build}
                        type="button"
                        onClick={() => setManualBuild(build)}
                        className={`rounded-xl border px-2 py-2.5 text-center transition-all duration-150 cursor-pointer ${
                          selected
                            ? 'bg-[var(--bg-elevated)] -translate-y-0.5'
                            : 'border-[var(--border-subtle)] bg-transparent hover:bg-[var(--bg-surface-hover)]'
                        }`}
                        style={
                          selected
                            ? {
                                borderColor: meta.color,
                                boxShadow: `0 8px 20px -10px ${meta.color}88`,
                              }
                            : undefined
                        }
                      >
                        <span
                          className="block font-display text-base font-bold leading-none"
                          style={{ color: selected ? meta.color : 'var(--text-primary)' }}
                        >
                          {meta.label}
                        </span>
                        <span className="block text-[10px] text-[var(--text-muted)] mt-1">
                          {build === autoBuild ? 'Suggested' : meta.bmiRange.replace('BMI ', '')}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={handleSaveAndContinue}
                  className="w-full h-12 px-5 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-ink)] text-sm font-bold inline-flex items-center justify-center gap-2 transition-all duration-150 hover:scale-[1.01] cursor-pointer"
                  style={{ boxShadow: '0 12px 30px -12px rgba(163, 255, 18, 0.55)' }}
                >
                  Save &amp; Go to Dashboard
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setStep('form')}
                  className="w-full h-10 px-4 rounded-xl border border-[var(--border-subtle)] hover:bg-[var(--bg-surface-hover)] text-xs font-medium text-[var(--text-secondary)] inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  Back to details
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: RETURNING ATHLETE WELCOME */}
          {step === 'saved' && (
            <div className="h-full flex flex-col justify-between gap-6 animate-view-in">
              <div className="space-y-5">
                <div className="space-y-1">
                  <p
                    className="text-xs font-semibold tracking-[0.04em] transition-colors duration-500"
                    style={{ color: currentSlide.accent }}
                  >
                    Welcome back
                  </p>
                  <h2 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-[var(--text-primary)] leading-none">
                    {savedProfile.name.trim() || 'Athlete'}
                  </h2>
                  <p className="text-xs text-[var(--text-secondary)] tabular-nums pt-1">
                    {savedProfile.age} yrs
                    <span aria-hidden="true" className="mx-1.5">·</span>
                    {formatHeightDual(savedProfile.heightCm).split(' (')[0]}
                    <span aria-hidden="true" className="mx-1.5">·</span>
                    {kgToDisplay(savedProfile.bodyweightKg, unit).toFixed(
                      savedProfile.bodyweightKg % 1 === 0 ? 0 : 1
                    )}{' '}
                    {unit.toUpperCase()}
                    <span aria-hidden="true" className="mx-1.5">·</span>
                    BMI {savedBmi.toFixed(1)}
                  </p>
                </div>

                <div
                  className="rounded-2xl border p-5 flex items-center gap-4"
                  style={{
                    borderColor: `${savedMeta.color}44`,
                    background: `radial-gradient(ellipse at 18% 50%, ${savedMeta.color}1e 0%, var(--bg-canvas) 75%)`,
                  }}
                >
                  <BuildFigureSVG build={savedActiveBuild} active sizeClass="w-20 h-24 shrink-0" />
                  <div className="min-w-0 space-y-1">
                    <p
                      className="font-display text-3xl font-bold leading-none"
                      style={{ color: savedMeta.color }}
                    >
                      {savedMeta.label}
                    </p>
                    <p className="text-xs text-[var(--text-secondary)]">
                      {RPG_CLASS_LABEL[savedActiveBuild]} · {savedMeta.tagline}
                    </p>
                    <p className="text-xs text-[var(--text-muted)] tabular-nums pt-1">
                      {totalWorkouts} {totalWorkouts === 1 ? 'workout' : 'workouts'} logged
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={() => onNavigate('dashboard')}
                  className="w-full h-12 px-5 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-ink)] text-sm font-bold inline-flex items-center justify-center gap-2 transition-all duration-150 hover:scale-[1.01] cursor-pointer"
                  style={{ boxShadow: '0 12px 30px -12px rgba(163, 255, 18, 0.55)' }}
                >
                  <LayoutDashboard className="w-4 h-4" />
                  Enter Muscle Tiers
                </button>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      setName(savedProfile.name);
                      setAgeInput(String(savedProfile.age));
                      setHeightInput(String(savedProfile.heightCm));
                      setWeightInput(
                        String(Math.round(kgToDisplay(savedProfile.bodyweightKg, unit) * 10) / 10)
                      );
                      setManualBuild(
                        savedProfile.override !== 'auto'
                          ? (savedProfile.override as BodyBuild)
                          : null
                      );
                      setStep('form');
                    }}
                    className="h-10 px-3 rounded-xl border border-[var(--border-strong)] bg-transparent hover:bg-[var(--bg-surface-hover)] text-xs font-medium text-[var(--text-primary)] inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    Edit Profile
                  </button>
                  <button
                    type="button"
                    onClick={onRequestRemoveProfile}
                    className="h-10 px-3 rounded-xl border border-red-500/35 bg-transparent hover:bg-red-500/10 text-xs font-medium text-red-500 dark:text-red-400 inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Remove Profile
                  </button>
                </div>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
