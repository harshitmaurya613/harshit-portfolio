import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Wifi,
  Sun,
  Moon,
  Volume2,
  VolumeX,
  Eye,
  BellOff,
  SlidersHorizontal,
  ChevronLeft,
  ChevronRight,
  Settings,
} from 'lucide-react';
import { OsSettings, SettingsTab } from '../types/os';

interface QuickSettingsProps {
  open: boolean;
  settings: OsSettings;
  onUpdateSettings: (patch: Partial<OsSettings>) => void;
  onOpenSettings: (tab?: SettingsTab) => void;
  onClose: () => void;
}

export const QuickSettingsFlyout: React.FC<QuickSettingsProps> = ({
  open,
  settings,
  onUpdateSettings,
  onOpenSettings,
  onClose,
}) => {
  const toggles = [
    {
      label: 'Wi-Fi',
      active: settings.wifiEnabled,
      icon: Wifi,
      onClick: () => onUpdateSettings({ wifiEnabled: !settings.wifiEnabled }),
    },
    {
      label: settings.theme === 'dark' ? 'Dark' : 'Light',
      active: settings.theme === 'dark',
      icon: settings.theme === 'dark' ? Moon : Sun,
      onClick: () => onUpdateSettings({ theme: settings.theme === 'dark' ? 'light' : 'dark' }),
    },
    {
      label: 'Night light',
      active: settings.nightLight,
      icon: Eye,
      onClick: () => onUpdateSettings({ nightLight: !settings.nightLight }),
    },
    {
      label: 'Focus',
      active: settings.focusAssist,
      icon: BellOff,
      onClick: () => onUpdateSettings({ focusAssist: !settings.focusAssist }),
    },
    {
      label: 'Sound',
      active: settings.soundEnabled,
      icon: settings.soundEnabled ? Volume2 : VolumeX,
      onClick: () => onUpdateSettings({ soundEnabled: !settings.soundEnabled }),
    },
    {
      label: 'Reduce motion',
      active: settings.reducedMotion,
      icon: SlidersHorizontal,
      onClick: () => onUpdateSettings({ reducedMotion: !settings.reducedMotion }),
    },
  ];

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={settings.reducedMotion ? { opacity: 0 } : { opacity: 0, y: 18, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={settings.reducedMotion ? { opacity: 0 } : { opacity: 0, y: 14, scale: 0.97 }}
          transition={{ type: 'spring', stiffness: 460, damping: 34 }}
          className="fixed right-3 bottom-14 z-[950] w-[320px] max-w-[calc(100vw-24px)] rounded-xl win-flyout border border-slate-300/80 dark:border-white/15 shadow-2xl overflow-hidden"
        >
          <div className="p-4 space-y-5">
            <div className="grid grid-cols-3 gap-2">
              {toggles.map((t) => {
                const Icon = t.icon;
                return (
                  <button
                    key={t.label}
                    type="button"
                    onClick={t.onClick}
                    className="flex flex-col items-center gap-1.5"
                  >
                    <div
                      className={`w-full h-11 rounded-lg flex items-center justify-center border transition-colors ${
                        t.active
                          ? 'bg-[var(--accent)] border-transparent text-[var(--accent-contrast)]'
                          : 'bg-slate-200/70 dark:bg-white/10 border-slate-300/60 dark:border-white/10 text-slate-700 dark:text-slate-200 hover:bg-slate-300/70 dark:hover:bg-white/15'
                      }`}
                    >
                      <Icon size={16} />
                    </div>
                    <span className="text-[11px] font-medium text-slate-700 dark:text-slate-200 whitespace-nowrap">
                      {t.label}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="space-y-3.5 pt-1">
              <div className="flex items-center gap-3">
                <Sun size={15} className="text-slate-600 dark:text-slate-300 shrink-0" />
                <input
                  type="range"
                  min={55}
                  max={115}
                  value={settings.brightness}
                  aria-label="Brightness"
                  onChange={(e) => onUpdateSettings({ brightness: Number(e.target.value) })}
                  className="w-full accent-[var(--accent)] h-1.5 bg-slate-300 dark:bg-white/20 rounded-lg cursor-pointer"
                />
                <span className="text-[11px] tabular-nums w-8 text-right text-slate-600 dark:text-slate-300">
                  {settings.brightness}%
                </span>
              </div>

              <div className="flex items-center gap-3">
                {settings.soundEnabled && settings.volume > 0 ? (
                  <Volume2 size={15} className="text-slate-600 dark:text-slate-300 shrink-0" />
                ) : (
                  <VolumeX size={15} className="text-slate-600 dark:text-slate-300 shrink-0" />
                )}
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={settings.soundEnabled ? settings.volume : 0}
                  aria-label="Volume"
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    onUpdateSettings({ volume: v, soundEnabled: v > 0 });
                  }}
                  className="w-full accent-[var(--accent)] h-1.5 bg-slate-300 dark:bg-white/20 rounded-lg cursor-pointer"
                />
                <span className="text-[11px] tabular-nums w-8 text-right text-slate-600 dark:text-slate-300">
                  {settings.soundEnabled ? settings.volume : 0}%
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between px-4 py-2.5 bg-slate-200/50 dark:bg-black/25 border-t border-slate-300/70 dark:border-white/10">
            <span className="text-[11px] text-slate-600 dark:text-slate-300">Harshit OS</span>
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenSettings('personalization');
              }}
              className="flex items-center gap-1.5 text-[11px] font-medium text-slate-700 dark:text-slate-200 hover:text-[var(--accent)] transition-colors"
            >
              <Settings size={13} />
              <span>All settings</span>
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

interface CalendarFlyoutProps {
  open: boolean;
  reducedMotion: boolean;
}

export const CalendarFlyout: React.FC<CalendarFlyoutProps> = ({ open, reducedMotion }) => {
  const today = new Date();
  const [viewDate, setViewDate] = useState(new Date(today.getFullYear(), today.getMonth(), 1));

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const cells: (number | null)[] = [];
  for (let i = 0; i < firstDay; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  const monthLabel = viewDate.toLocaleDateString([], { month: 'long', year: 'numeric' });
  const todayLabel = today.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' });

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 18, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 14, scale: 0.97 }}
          transition={{ type: 'spring', stiffness: 460, damping: 34 }}
          className="fixed right-3 bottom-14 z-[950] w-[308px] max-w-[calc(100vw-24px)] rounded-xl win-flyout border border-slate-300/80 dark:border-white/15 shadow-2xl overflow-hidden p-4"
        >
          <div className="mb-3 pb-3 border-b border-slate-200 dark:border-white/10">
            <p className="text-xs font-medium text-slate-600 dark:text-slate-300">{todayLabel}</p>
          </div>

          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">{monthLabel}</span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                aria-label="Previous month"
                onClick={() => setViewDate(new Date(year, month - 1, 1))}
                className="flex h-7 w-7 items-center justify-center rounded-md text-slate-600 dark:text-slate-300 hover:bg-slate-200/80 dark:hover:bg-white/10"
              >
                <ChevronLeft size={14} />
              </button>
              <button
                type="button"
                aria-label="Next month"
                onClick={() => setViewDate(new Date(year, month + 1, 1))}
                className="flex h-7 w-7 items-center justify-center rounded-md text-slate-600 dark:text-slate-300 hover:bg-slate-200/80 dark:hover:bg-white/10"
              >
                <ChevronRight size={14} />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-1 text-center mb-1">
            {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((d) => (
              <span key={d} className="text-[10px] font-medium text-slate-500 dark:text-slate-400 py-1">
                {d}
              </span>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1 text-center">
            {cells.map((day, idx) => {
              const isToday =
                day !== null &&
                day === today.getDate() &&
                month === today.getMonth() &&
                year === today.getFullYear();
              return (
                <div
                  key={idx}
                  className={`h-8 flex items-center justify-center rounded-full text-[11px] tabular-nums ${
                    day === null
                      ? ''
                      : isToday
                      ? 'bg-[var(--accent)] text-[var(--accent-contrast)] font-semibold'
                      : 'text-slate-800 dark:text-slate-200 hover:bg-slate-200/70 dark:hover:bg-white/10'
                  }`}
                >
                  {day ?? ''}
                </div>
              );
            })}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
