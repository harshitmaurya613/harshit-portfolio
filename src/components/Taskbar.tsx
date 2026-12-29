import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Search,
  Layers,
  Wifi,
  WifiOff,
  Volume2,
  VolumeX,
  ChevronUp,
  Sun,
  Moon,
  Lock,
} from 'lucide-react';
import { AppId, OsSettings, WindowInstance } from '../types/os';
import { getAppIconName, OsIcon } from './OsIcons';

interface TaskbarProps {
  settings: OsSettings;
  windows: WindowInstance[];
  activeWindowId: string | null;
  startOpen: boolean;
  quickSettingsOpen: boolean;
  calendarOpen: boolean;
  taskViewOpen: boolean;
  onToggleStart: () => void;
  onOpenSearch: () => void;
  onToggleTaskView: () => void;
  onToggleQuickSettings: () => void;
  onToggleCalendar: () => void;
  onTaskbarAppClick: (appId: AppId) => void;
  onToggleTheme: () => void;
  onLock: () => void;
  onShowDesktop: () => void;
}

const PINNED_APPS: { appId: AppId; label: string }[] = [
  { appId: 'explorer', label: 'File Explorer' },
  { appId: 'browser', label: 'Browser' },
  { appId: 'music', label: 'Soundify' },
  { appId: 'ai', label: 'Harshit AI' },
  { appId: 'camera', label: 'Camera' },
  { appId: 'gallery', label: 'Gallery' },
  { appId: 'notepad', label: 'Visitor Notes' },
  { appId: 'games', label: 'Arcade Games' },
  { appId: 'mail', label: 'Contact Mail' },
  { appId: 'settings', label: 'Settings' },
];

const EXTRA_LABELS: Record<AppId, string> = {
  explorer: 'File Explorer',
  projects: 'Projects',
  achievements: 'Achievements',
  games: 'Arcade Games',
  settings: 'Settings',
  terminal: 'Terminal',
  notepad: 'Visitor Notes',
  resume: 'Resume',
  'recycle-bin': 'Recycle Bin',
  music: 'Soundify',
  browser: 'Browser',
  ai: 'Harshit AI',
  mail: 'Contact Mail',
  camera: 'Camera',
  gallery: 'Gallery',
};

export const Taskbar: React.FC<TaskbarProps> = ({
  settings,
  windows,
  activeWindowId,
  startOpen,
  quickSettingsOpen,
  calendarOpen,
  taskViewOpen,
  onToggleStart,
  onOpenSearch,
  onToggleTaskView,
  onToggleQuickSettings,
  onToggleCalendar,
  onTaskbarAppClick,
  onToggleTheme,
  onLock,
  onShowDesktop,
}) => {
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const dateStr = now.toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' });

  const extraOpenIds = Array.from(
    new Set(
      windows
        .map((w) => w.appId)
        .filter((id) => !PINNED_APPS.some((p) => p.appId === id))
    )
  );
  const displayApps: { appId: AppId; label: string }[] = [
    ...PINNED_APPS,
    ...extraOpenIds.map((appId) => ({
      appId,
      label: EXTRA_LABELS[appId] ?? appId,
    })),
  ];

  const isAlignedLeft = settings.taskbarAlign === 'left';

  return (
    <div
      id="os-taskbar"
      className="fixed bottom-0 left-0 right-0 h-12 z-[900] bg-white/75 dark:bg-slate-950/72 backdrop-blur-2xl border-t border-slate-300/75 dark:border-white/12 shadow-[0_-6px_28px_rgba(0,0,0,0.08)] dark:shadow-[0_-6px_32px_rgba(0,0,0,0.4)] flex items-center pl-3 pr-0 select-none"
    >
      {/* Left utility cluster (Theme & Lock) when taskbar is centered */}
      {!isAlignedLeft && (
        <div className="flex items-center gap-1 flex-1 min-w-0">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={`Switch to ${settings.theme === 'dark' ? 'Light' : 'Dark'} mode`}
            className="flex items-center gap-1.5 h-8 px-2.5 rounded-lg text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-900/8 dark:hover:bg-white/12 transition-colors whitespace-nowrap shrink-0"
          >
            {settings.theme === 'dark' ? <Sun size={14} /> : <Moon size={14} />}
            <span className="hidden lg:inline">
              {settings.theme === 'dark' ? 'Light' : 'Dark'}
            </span>
          </button>

          <button
            type="button"
            onClick={onLock}
            aria-label="Lock screen"
            className="group relative flex h-8 w-8 items-center justify-center rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-900/8 dark:hover:bg-white/12 transition-colors shrink-0"
          >
            <Lock size={14} />
            <span className="pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-150 absolute -top-9 left-1/2 -translate-x-1/2 px-2 py-1 rounded-md text-[11px] font-medium whitespace-nowrap bg-slate-900 dark:bg-slate-800 text-white border border-white/10 shadow-lg">
              Lock screen
            </span>
          </button>
        </div>
      )}

      {/* Center / Left App Dock */}
      <div
        className={`flex items-center gap-0.5 lg:gap-1 ${
          isAlignedLeft ? 'justify-start flex-1' : 'justify-center shrink-0'
        }`}
      >
        {/* Start button */}
        <motion.button
          type="button"
          whileHover={{ y: -1 }}
          whileTap={{ scale: 0.9 }}
          onClick={onToggleStart}
          aria-label="Start Menu"
          className={`group relative flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition-colors ${
            startOpen
              ? 'bg-slate-900/12 dark:bg-white/18'
              : 'hover:bg-slate-900/8 dark:hover:bg-white/12'
          }`}
        >
          <OsIcon name="windows-logo" size={20} />
          <span className="pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-150 absolute -top-9 left-1/2 -translate-x-1/2 px-2 py-1 rounded-md text-[11px] font-medium whitespace-nowrap bg-slate-900 dark:bg-slate-800 text-white border border-white/10 shadow-lg">
            Start
          </span>
        </motion.button>

        {/* Search Pill (compact on md, expanded pill on lg+) */}
        <motion.button
          type="button"
          whileTap={{ scale: 0.96 }}
          onClick={onOpenSearch}
          aria-label="Search portfolio"
          className="group relative flex items-center justify-center lg:justify-start gap-2 h-8 w-9 lg:w-40 lg:px-3 rounded-full bg-slate-900/6 dark:bg-white/10 border border-slate-300/70 dark:border-white/12 text-slate-600 dark:text-slate-300 hover:bg-slate-900/10 dark:hover:bg-white/15 transition-colors shrink-0"
        >
          <Search size={14} />
          <span className="hidden lg:inline text-xs text-slate-600 dark:text-slate-300 truncate">
            Search
          </span>
          <span className="pointer-events-none lg:hidden opacity-0 group-hover:opacity-100 transition-opacity duration-150 absolute -top-9 left-1/2 -translate-x-1/2 px-2 py-1 rounded-md text-[11px] font-medium whitespace-nowrap bg-slate-900 dark:bg-slate-800 text-white border border-white/10 shadow-lg">
            Search
          </span>
        </motion.button>

        {/* Task View */}
        <motion.button
          type="button"
          whileHover={{ y: -1 }}
          whileTap={{ scale: 0.9 }}
          onClick={onToggleTaskView}
          aria-label="Task View"
          className={`group relative flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition-colors ${
            taskViewOpen
              ? 'bg-slate-900/12 dark:bg-white/18 text-[var(--accent)]'
              : 'text-slate-700 dark:text-slate-200 hover:bg-slate-900/8 dark:hover:bg-white/12'
          }`}
        >
          <Layers size={16} />
          <span className="pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-150 absolute -top-9 left-1/2 -translate-x-1/2 px-2 py-1 rounded-md text-[11px] font-medium whitespace-nowrap bg-slate-900 dark:bg-slate-800 text-white border border-white/10 shadow-lg">
            Task View
          </span>
        </motion.button>

        <div className="h-5 w-px bg-slate-300/80 dark:bg-white/15 mx-1.5 shrink-0" />

        {/* Pinned & Running Apps */}
        {displayApps.map(({ appId, label }) => {
          const matching = windows.filter((w) => w.appId === appId);
          const isOpen = matching.length > 0;
          const isFocused = matching.some((w) => w.id === activeWindowId && !w.isMinimized);

          return (
            <motion.button
              key={appId}
              type="button"
              whileHover={settings.reducedMotion ? undefined : { y: -2 }}
              whileTap={{ scale: 0.88 }}
              onClick={() => onTaskbarAppClick(appId)}
              aria-label={label}
              className={`group relative flex h-9 w-8.5 lg:w-9.5 shrink-0 items-center justify-center rounded-lg transition-colors ${
                isFocused
                  ? 'bg-slate-900/12 dark:bg-white/16 shadow-[inset_0_1px_0_rgba(255,255,255,0.18)]'
                  : 'hover:bg-slate-900/8 dark:hover:bg-white/12'
              }`}
            >
              <OsIcon name={getAppIconName(appId)} size={22} />

              {/* Instant Hover Tooltip */}
              <span className="pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-150 absolute -top-9 left-1/2 -translate-x-1/2 px-2 py-1 rounded-md text-[11px] font-medium whitespace-nowrap bg-slate-900 dark:bg-slate-800 text-white border border-white/10 shadow-lg">
                {label}
              </span>

              {/* Running Window Indicator */}
              {isOpen && (
                <span
                  className={`absolute bottom-[3px] rounded-full transition-all duration-200 ${
                    isFocused
                      ? 'w-4 h-[3px] bg-[var(--accent)]'
                      : 'w-1.5 h-[3px] bg-slate-500 dark:bg-slate-400'
                  }`}
                />
              )}
            </motion.button>
          );
        })}
      </div>

      {/* System Tray */}
      <div
        className={`flex items-center gap-1 shrink-0 ${
          isAlignedLeft ? 'ml-auto' : 'flex-1 justify-end'
        }`}
      >
        <button
          type="button"
          onClick={onToggleQuickSettings}
          aria-label="Quick Settings"
          className={`flex items-center gap-2 h-8 px-2.5 rounded-lg text-slate-700 dark:text-slate-200 transition-colors ${
            quickSettingsOpen
              ? 'bg-slate-900/12 dark:bg-white/18'
              : 'hover:bg-slate-900/8 dark:hover:bg-white/12'
          }`}
        >
          <ChevronUp size={13} className="opacity-65" />
          {settings.wifiEnabled ? <Wifi size={14} /> : <WifiOff size={14} className="opacity-55" />}
          {settings.soundEnabled && settings.volume > 0 ? (
            <Volume2 size={14} />
          ) : (
            <VolumeX size={14} className="opacity-55" />
          )}
        </button>

        <button
          type="button"
          onClick={onToggleCalendar}
          aria-label="Calendar and Clock"
          className={`flex flex-col items-end justify-center h-8 px-2.5 rounded-lg leading-tight transition-colors ${
            calendarOpen
              ? 'bg-slate-900/12 dark:bg-white/18'
              : 'hover:bg-slate-900/8 dark:hover:bg-white/12'
          }`}
        >
          <span className="text-[11px] font-semibold tabular-nums text-slate-900 dark:text-slate-100 whitespace-nowrap">
            {timeStr}
          </span>
          <span className="text-[10px] tabular-nums text-slate-600 dark:text-slate-400 whitespace-nowrap">
            {dateStr}
          </span>
        </button>

        {/* Show Desktop Far-Right Sliver */}
        <button
          type="button"
          onClick={onShowDesktop}
          title="Show desktop"
          aria-label="Show desktop"
          className="h-12 w-2 ml-0.5 border-l border-slate-300/70 dark:border-white/12 hover:bg-slate-900/10 dark:hover:bg-white/15 transition-colors shrink-0"
        />
      </div>
    </div>
  );
};
