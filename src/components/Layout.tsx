import React, { useState } from 'react';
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
} from 'lucide-react';
import { NavSection } from '../types/gym';

interface NavItem {
  id: NavSection;
  label: string;
  shortLabel: string;
  icon: React.ComponentType<{ className?: string }>;
}

export const NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', shortLabel: 'Home', icon: LayoutDashboard },
  { id: 'logger', label: 'Log Workout', shortLabel: 'Log', icon: PlusCircle },
  { id: 'timer', label: 'Workout Timer', shortLabel: 'Timer', icon: Timer },
  { id: 'animations', label: 'Exercise Animations', shortLabel: 'Demos', icon: PlayCircle },
  { id: 'history', label: 'Workout History', shortLabel: 'History', icon: History },
  { id: 'weekly', label: 'Weekly Progress', shortLabel: 'Weekly', icon: CalendarRange },
  { id: 'exercises', label: 'Exercise Library', shortLabel: 'Exercises', icon: Dumbbell },
  { id: 'predictions', label: 'Next Week Prediction', shortLabel: 'Targets', icon: TrendingUp },
  { id: 'records', label: 'Personal Records', shortLabel: 'Records', icon: Trophy },
  { id: 'analytics', label: 'Analytics', shortLabel: 'Analytics', icon: BarChart3 },
  { id: 'settings', label: 'Settings', shortLabel: 'Settings', icon: Settings },
];

const MOBILE_PRIMARY_IDS: NavSection[] = ['dashboard', 'logger', 'timer', 'animations'];

interface LayoutProps {
  activeSection: NavSection;
  onSelectSection: (section: NavSection) => void;
  totalWorkouts: number;
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({
  activeSection,
  onSelectSection,
  totalWorkouts,
  children,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const currentItem =
    NAV_ITEMS.find((n) => n.id === activeSection) ?? NAV_ITEMS[0];

  const handleSelect = (id: NavSection) => {
    onSelectSection(id);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 border-r border-[var(--border-subtle)] bg-[var(--bg-surface)] sticky top-0 h-screen">
        <div className="px-6 pt-6 pb-5 border-b border-[var(--border-subtle)]">
          <button
            type="button"
            onClick={() => handleSelect('dashboard')}
            className="text-left group cursor-pointer focus:outline-none"
          >
            <span className="font-display text-3xl font-bold tracking-tight leading-none text-[var(--text-primary)] block whitespace-nowrap">
              GYM <span className="text-[var(--accent-text)]">JOURNAL</span>
            </span>
          </button>
          <p className="mt-1.5 text-[11px] font-medium tracking-[0.06em] text-[var(--text-muted)]">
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
                {currentItem.label}
              </h1>
              <span className="hidden sm:inline text-xs text-[var(--text-muted)] whitespace-nowrap shrink-0">
                GYM JOURNAL
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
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
          </div>
        </header>

        {/* Viewport Content */}
        <main className="flex-1 w-full max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-24 lg:pb-10">
          <div key={activeSection} className="animate-view-in">
            {children}
          </div>
        </main>
      </div>

      {/* Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Quick mobile navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 h-15 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 backdrop-blur-sm grid grid-cols-5"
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
              className={`flex flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors cursor-pointer ${
                isActive ? 'text-[var(--accent-text)]' : 'text-[var(--text-muted)]'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="truncate">{item.shortLabel}</span>
            </button>
          );
        })}
        <button
          type="button"
          onClick={() => setMobileMenuOpen(true)}
          className={`flex flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors cursor-pointer ${
            !MOBILE_PRIMARY_IDS.includes(activeSection)
              ? 'text-[var(--accent-text)]'
              : 'text-[var(--text-muted)]'
          }`}
        >
          <Menu className="w-4 h-4 shrink-0" />
          <span>More</span>
        </button>
      </nav>
    </div>
  );
};
