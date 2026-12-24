import React, { useEffect, useRef, useState } from 'react';
import {
  LayoutDashboard,
  PlusCircle,
  History,
  CalendarRange,
  Dumbbell,
  TrendingUp,
  Trophy,
  BarChart3,
  Settings,
  Menu,
  X,
  Plus,
  Timer,
  PlayCircle,
  User,
  Shield,
  Award,
  Crown,
  Home,
  Trash2,
  Edit3,
  Scale,
} from 'lucide-react';
import { NavSection } from '../types/gym';

interface NavItem {
  id: NavSection;
  label: string;
  shortLabel: string;
  icon: React.ComponentType<{ className?: string }>;
}

export const NAV_ITEMS: NavItem[] = [
  { id: 'home', label: 'Home', shortLabel: 'Home', icon: Home },
  { id: 'dashboard', label: 'Dashboard', shortLabel: 'Tiers', icon: LayoutDashboard },
  { id: 'logger', label: 'Log Workout', shortLabel: 'Log', icon: PlusCircle },
  { id: 'timer', label: 'Workout Timer', shortLabel: 'Timer', icon: Timer },
  { id: 'animations', label: 'Exercise Animations', shortLabel: 'Demos', icon: PlayCircle },
  { id: 'body', label: 'Body Stats', shortLabel: 'Body', icon: Scale },
  { id: 'legends', label: 'Lifting Legends', shortLabel: 'Legends', icon: Shield },
  { id: 'achievements', label: 'Achievements', shortLabel: 'Badges', icon: Award },
  { id: 'rpg-profile', label: 'RPG Profile', shortLabel: 'Hero', icon: Crown },
  { id: 'history', label: 'Workout History', shortLabel: 'History', icon: History },
  { id: 'weekly', label: 'Weekly Progress', shortLabel: 'Weekly', icon: CalendarRange },
  { id: 'exercises', label: 'Exercise Library', shortLabel: 'Exercises', icon: Dumbbell },
  { id: 'predictions', label: 'Next Week Prediction', shortLabel: 'Targets', icon: TrendingUp },
  { id: 'records', label: 'Personal Records', shortLabel: 'Records', icon: Trophy },
  { id: 'analytics', label: 'Analytics', shortLabel: 'Analytics', icon: BarChart3 },
  { id: 'settings', label: 'Settings', shortLabel: 'Settings', icon: Settings },
];

const MOBILE_PRIMARY_IDS: NavSection[] = ['home', 'dashboard', 'logger', 'legends'];

const SECTION_TITLE_MAP: Partial<Record<NavSection, string>> = {
  profile: 'Profile',
};

function getInitials(name?: string): string {
  const clean = (name ?? '').trim();
  if (!clean) return '';
  const parts = clean.split(/\s+/).filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

interface LayoutProps {
  activeSection: NavSection;
  onSelectSection: (section: NavSection) => void;
  totalWorkouts: number;
  hasProfile?: boolean;
  profileName?: string;
  profileSubtitle?: string;
  profileColor?: string;
  onOpenEditProfile?: () => void;
  onRequestRemoveProfile?: () => void;
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({
  activeSection,
  onSelectSection,
  totalWorkouts,
  hasProfile = false,
  profileName,
  profileSubtitle,
  profileColor,
  onOpenEditProfile,
  onRequestRemoveProfile,
  children,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const profileMenuRef = useRef<HTMLDivElement | null>(null);

  const currentLabel =
    SECTION_TITLE_MAP[activeSection] ??
    NAV_ITEMS.find((n) => n.id === activeSection)?.label ??
    NAV_ITEMS[0].label;

  const initials = getInitials(profileName);

  useEffect(() => {
    if (!profileMenuOpen) return;
    const handlePointerDown = (e: MouseEvent) => {
      if (profileMenuRef.current && !profileMenuRef.current.contains(e.target as Node)) {
        setProfileMenuOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setProfileMenuOpen(false);
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [profileMenuOpen]);

  const handleSelect = (id: NavSection) => {
    onSelectSection(id);
    setMobileMenuOpen(false);
    setProfileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 border-r border-[var(--border-subtle)] bg-[var(--bg-surface)] sticky top-0 h-screen">
        <div className="px-6 pt-6 pb-5 border-b border-[var(--border-subtle)]">
          <button
            type="button"
            onClick={() => handleSelect('home')}
            className="text-left group cursor-pointer focus:outline-none"
          >
            <span className="font-display text-3xl font-bold tracking-tight leading-none text-[var(--text-primary)] block whitespace-nowrap">
              GYM <span className="text-[var(--accent-text)]">JOURNAL</span>
            </span>
          </button>
          <p className="mt-1.5 text-[11px] font-medium tracking-[0.04em] text-[var(--text-muted)]">
            Track your lifts. Own your progress.
          </p>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1" aria-label="Primary navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors duration-150 cursor-pointer whitespace-nowrap ${
                  isActive
                    ? 'bg-[var(--accent-soft)] text-[var(--accent-text)]'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)]'
                }`}
              >
                <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-[var(--accent-text)]' : 'opacity-80'}`} />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-[var(--border-subtle)]">
          <button
            type="button"
            onClick={() => handleSelect('logger')}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-ink)] text-sm font-semibold transition-colors duration-150 cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-4 h-4 shrink-0" />
            <span>Log Workout</span>
          </button>
          <p className="mt-3 text-xs text-[var(--text-muted)] text-center tabular-nums">
            {totalWorkouts} {totalWorkouts === 1 ? 'entry' : 'entries'} saved locally
          </p>
        </div>
      </aside>

      {/* Mobile Drawer Overlay */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-72 max-w-[82vw] h-full bg-[var(--bg-surface)] border-r border-[var(--border-subtle)] flex flex-col">
            <div className="px-5 py-4 border-b border-[var(--border-subtle)] flex items-center justify-between">
              <div>
                <div className="font-display text-2xl font-bold tracking-tight leading-none">
                  GYM <span className="text-[var(--accent-text)]">JOURNAL</span>
                </div>
                <p className="mt-1 text-[11px] text-[var(--text-muted)]">
                  Track your lifts. Own your progress.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="p-2 rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)] cursor-pointer"
                aria-label="Close menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-1" aria-label="Mobile navigation">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive = activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelect(item.id)}
                    className={`w-full flex items-center gap-3 px-3 py-3 rounded-lg text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      isActive
                        ? 'bg-[var(--accent-soft)] text-[var(--accent-text)]'
                        : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </nav>
            <div className="p-4 border-t border-[var(--border-subtle)]">
              <p className="text-xs text-[var(--text-muted)] tabular-nums">
                {totalWorkouts} saved workout {totalWorkouts === 1 ? 'entry' : 'entries'}
              </p>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar (compact single row) */}
        <header className="sticky top-0 z-30 h-14 px-4 sm:px-6 lg:px-8 border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]/95 backdrop-blur-sm flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 -ml-2 rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)] cursor-pointer shrink-0"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-baseline gap-2.5 min-w-0">
              <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)] truncate leading-none">
                {currentLabel}
              </h1>
              <span className="hidden sm:inline text-xs text-[var(--text-muted)] whitespace-nowrap shrink-0">
                GYM JOURNAL
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {activeSection !== 'logger' && (
              <button
                type="button"
                onClick={() => handleSelect('logger')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-ink)] text-xs sm:text-sm font-semibold transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0"
              >
                <Plus className="w-4 h-4 shrink-0" />
                <span>Log Workout</span>
              </button>
            )}

            {/* Top-Right Circular Profile Menu */}
            <div className="relative" ref={profileMenuRef}>
              <button
                type="button"
                onClick={() => setProfileMenuOpen((open) => !open)}
                aria-label="Open profile menu"
                aria-expanded={profileMenuOpen}
                aria-haspopup="menu"
                className={`w-10 h-10 rounded-full flex items-center justify-center text-xs font-bold tracking-tight transition-colors duration-150 cursor-pointer shrink-0 border ${
                  activeSection === 'profile'
                    ? 'bg-[var(--accent-soft)] text-[var(--accent-text)] border-[var(--accent)]'
                    : 'bg-[var(--bg-surface)] text-[var(--text-primary)] border-[var(--border-strong)] hover:bg-[var(--bg-surface-hover)]'
                }`}
                style={
                  hasProfile && profileColor && activeSection !== 'profile'
                    ? { borderColor: `${profileColor}88` }
                    : undefined
                }
              >
                {hasProfile && initials ? (
                  <span>{initials}</span>
                ) : (
                  <User className="w-4 h-4 text-[var(--text-secondary)]" />
                )}
              </button>

              {profileMenuOpen && (
                <div
                  role="menu"
                  className="absolute right-0 mt-2 w-64 rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-xl overflow-hidden z-50 animate-view-in"
                >
                  <div className="px-4 py-3.5 border-b border-[var(--border-subtle)]">
                    <p className="text-sm font-semibold text-[var(--text-primary)] truncate">
                      {hasProfile && profileName ? profileName : 'Guest Athlete'}
                    </p>
                    <p className="text-xs text-[var(--text-muted)] mt-0.5 truncate tabular-nums">
                      {hasProfile && profileSubtitle
                        ? profileSubtitle
                        : 'No profile saved yet'}
                    </p>
                  </div>

                  <div className="py-1.5">
                    {hasProfile ? (
                      <>
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => handleSelect('profile')}
                          className="w-full flex items-center gap-2.5 px-4 py-2.5 text-left text-sm text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] transition-colors cursor-pointer"
                        >
                          <User className="w-4 h-4 text-[var(--text-secondary)] shrink-0" />
                          <span>View Profile</span>
                        </button>
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            setProfileMenuOpen(false);
                            if (onOpenEditProfile) {
                              onOpenEditProfile();
                            } else {
                              handleSelect('home');
                            }
                          }}
                          className="w-full flex items-center gap-2.5 px-4 py-2.5 text-left text-sm text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] transition-colors cursor-pointer"
                        >
                          <Edit3 className="w-4 h-4 text-[var(--text-secondary)] shrink-0" />
                          <span>Edit Profile</span>
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setProfileMenuOpen(false);
                          if (onOpenEditProfile) {
                            onOpenEditProfile();
                          } else {
                            handleSelect('home');
                          }
                        }}
                        className="w-full flex items-center gap-2.5 px-4 py-2.5 text-left text-sm text-[var(--accent-text)] font-medium hover:bg-[var(--bg-surface-hover)] transition-colors cursor-pointer"
                      >
                        <User className="w-4 h-4 shrink-0" />
                        <span>Create Profile</span>
                      </button>
                    )}

                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => handleSelect('body')}
                      className="w-full flex items-center gap-2.5 px-4 py-2.5 text-left text-sm text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] transition-colors cursor-pointer"
                    >
                      <Scale className="w-4 h-4 text-[var(--text-secondary)] shrink-0" />
                      <span>Body Stats</span>
                    </button>
                  </div>

                  {hasProfile && onRequestRemoveProfile && (
                    <div className="py-1.5 border-t border-[var(--border-subtle)]">
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setProfileMenuOpen(false);
                          onRequestRemoveProfile();
                        }}
                        className="w-full flex items-center gap-2.5 px-4 py-2.5 text-left text-sm text-red-500 dark:text-red-400 hover:bg-red-500/10 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4 shrink-0" />
                        <span>Remove Profile</span>
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Viewport Content */}
        <main className="flex-1 w-full max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-24 lg:pb-10">
          <div key={activeSection} className="animate-view-in">
            {children}
          </div>
        </main>
      </div>

      {/* Mobile Bottom Navigation Bar (4 primary tabs — Profile is in top-right circle, More removed) */}
      <nav
        aria-label="Quick mobile navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 h-15 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 backdrop-blur-sm grid grid-cols-4"
      >
        {MOBILE_PRIMARY_IDS.map((id) => {
          const item = NAV_ITEMS.find((n) => n.id === id)!;
          const Icon = item.icon;
          const isActive = activeSection === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => handleSelect(id)}
              className={`flex flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors cursor-pointer min-h-[44px] ${
                isActive ? 'text-[var(--accent-text)]' : 'text-[var(--text-muted)]'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="truncate">{item.shortLabel}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
};
