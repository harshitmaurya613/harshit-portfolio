import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  BatteryCharging,
  BellOff,
  Camera,
  ChevronLeft,
  Layers,
  Lock,
  Moon,
  Settings,
  Signal,
  Sun,
  Volume2,
  VolumeX,
  Wifi,
  WifiOff,
  X,
} from 'lucide-react';
import { AppId, OsSettings, WindowInstance } from '../types/os';
import { getAppIconName, OsIcon } from './OsIcons';

interface MobileShellProps {
  settings: OsSettings;
  windows: WindowInstance[];
  activeWindowId: string | null;
  onOpenApp: (appId: AppId) => void;
  onFocusWindow: (id: string) => void;
  onCloseWindow: (id: string) => void;
  onGoHome: () => void;
  onUpdateSettings: (patch: Partial<OsSettings>) => void;
  onLock: () => void;
  renderAppContent: (win: WindowInstance) => React.ReactNode;
}

const HOME_GRID_APPS: { appId: AppId; label: string; icon: string }[] = [
  { appId: 'projects', label: 'Projects', icon: 'showcase' },
  { appId: 'gallery', label: 'Gallery', icon: 'gallery' },
  { appId: 'achievements', label: 'Awards', icon: 'achievements' },
  { appId: 'explorer', label: 'Files', icon: 'folder-blue' },
  { appId: 'notepad', label: 'Notes', icon: 'sticky-note' },
  { appId: 'ai', label: 'Harshit AI', icon: 'ai' },
  { appId: 'games', label: 'Games', icon: 'games' },
  { appId: 'resume', label: 'Resume', icon: 'resume' },
  { appId: 'terminal', label: 'Terminal', icon: 'terminal' },
  { appId: 'settings', label: 'Settings', icon: 'settings' },
  { appId: 'recycle-bin', label: 'Bin', icon: 'recycle-bin' },
];

const DOCK_APPS: { appId: AppId; label: string; icon: string }[] = [
  { appId: 'mail', label: 'Mail', icon: 'mail' },
  { appId: 'browser', label: 'Browser', icon: 'browser' },
  { appId: 'music', label: 'Soundify', icon: 'music' },
  { appId: 'camera', label: 'Camera', icon: 'camera' },
];

const SHORT_TITLES: Record<AppId, string> = {
  explorer: 'Files',
  projects: 'Projects',
  achievements: 'Achievements',
  games: 'Games',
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

const LOCK_SWIPE_THRESHOLD = 105;
const PULL_DOWN_THRESHOLD = 46;

export const MobileShell: React.FC<MobileShellProps> = ({
  settings,
  windows,
  activeWindowId,
  onOpenApp,
  onFocusWindow,
  onCloseWindow,
  onGoHome,
  onUpdateSettings,
  onLock,
  renderAppContent,
}) => {
  const [now, setNow] = useState(new Date());
  const [controlOpen, setControlOpen] = useState(false);
  const [switcherOpen, setSwitcherOpen] = useState(false);

  // Live gesture visual feedback
  const [lockDragX, setLockDragX] = useState(0);
  const [shadeDragY, setShadeDragY] = useState(0);
  const [homePullY, setHomePullY] = useState(0);

  const gestureRef = useRef<{
    active: boolean;
    mode: 'none' | 'pull-down' | 'swipe-lock';
    startX: number;
    startY: number;
    startedAtTop: boolean;
  }>({ active: false, mode: 'none', startX: 0, startY: 0, startedAtTop: false });

  const shadeGestureRef = useRef<{ active: boolean; startY: number }>({
    active: false,
    startY: 0,
  });
  const didPullRef = useRef(false);
  const didSwipeHomeRef = useRef(false);

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const activeWin =
    windows.find((w) => w.id === activeWindowId && !w.isMinimized) ?? null;

  const isCameraActive = activeWin?.appId === 'camera';
  const statusTime = now.toLocaleTimeString([], {
    hour: 'numeric',
    minute: '2-digit',
    hour12: false,
  });
  const bigTime = now.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
  const dateLabel = now.toLocaleDateString([], {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

  const darkStatusBarText =
    Boolean(activeWin) && !isCameraActive && settings.theme === 'light';

  // Status bar pull-down handler (works both on Home Screen and inside any open app)
  const handleStatusPointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    e.currentTarget.setPointerCapture?.(e.pointerId);
    gestureRef.current = {
      active: true,
      mode: 'pull-down',
      startX: e.clientX,
      startY: e.clientY,
      startedAtTop: true,
    };
  };

  const handleStatusPointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    const g = gestureRef.current;
    if (!g.active || g.mode !== 'pull-down') return;
    const dy = e.clientY - g.startY;
    if (dy > 0) {
      setHomePullY(Math.min(120, dy));
    }
  };

  const handleStatusPointerEnd = (e: React.PointerEvent<HTMLButtonElement>) => {
    const g = gestureRef.current;
    if (!g.active) return;
    const dy = e.clientY - g.startY;
    g.active = false;
    g.mode = 'none';
    setHomePullY(0);
    if (dy >= PULL_DOWN_THRESHOLD) {
      didPullRef.current = true;
      setSwitcherOpen(false);
      setControlOpen(true);
    } else {
      didPullRef.current = false;
    }
  };

  // Home screen gestures: straight horizontal swipe = Lock, pull down = Quick Settings shade
  const handleHomePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (controlOpen || switcherOpen) return;
    // Allow tapping buttons normally; only lock into a drag once movement exceeds a threshold
    gestureRef.current = {
      active: true,
      mode: 'none',
      startX: e.clientX,
      startY: e.clientY,
      startedAtTop: e.clientY < 160,
    };
  };

  const handleHomePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const g = gestureRef.current;
    if (!g.active || controlOpen || switcherOpen) return;
    const dx = e.clientX - g.startX;
    const dy = e.clientY - g.startY;

    if (g.mode === 'none') {
      if (Math.abs(dx) > 14 && Math.abs(dx) > Math.abs(dy) * 1.3) {
        g.mode = 'swipe-lock';
      } else if (dy > 16 && dy > Math.abs(dx) * 1.2) {
        g.mode = 'pull-down';
      } else {
        return;
      }
    }

    if (g.mode === 'swipe-lock') {
      const clamped = Math.max(-160, Math.min(160, dx));
      setLockDragX(clamped);
    } else if (g.mode === 'pull-down') {
      setHomePullY(Math.max(0, Math.min(120, dy)));
    }
  };

  const handleHomePointerEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    const g = gestureRef.current;
    if (!g.active) return;
    const dx = e.clientX - g.startX;
    const dy = e.clientY - g.startY;
    const mode = g.mode;
    g.active = false;
    g.mode = 'none';

    if (mode === 'swipe-lock' && Math.abs(dx) >= LOCK_SWIPE_THRESHOLD) {
      didSwipeHomeRef.current = true;
      setLockDragX(0);
      setControlOpen(false);
      setSwitcherOpen(false);
      onLock();
      window.setTimeout(() => {
        didSwipeHomeRef.current = false;
      }, 200);
      return;
    }

    if (mode === 'swipe-lock' && Math.abs(dx) > 16) {
      didSwipeHomeRef.current = true;
      window.setTimeout(() => {
        didSwipeHomeRef.current = false;
      }, 150);
    }

    if (mode === 'pull-down' && dy >= PULL_DOWN_THRESHOLD) {
      didSwipeHomeRef.current = true;
      setHomePullY(0);
      setSwitcherOpen(false);
      setControlOpen(true);
      window.setTimeout(() => {
        didSwipeHomeRef.current = false;
      }, 200);
      return;
    }

    setLockDragX(0);
    setHomePullY(0);
  };

  // Control Center shade swipe-up-to-close gesture
  const handleShadePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    // Do not intercept slider drags
    if ((e.target as HTMLElement).closest('input[type="range"]')) return;
    shadeGestureRef.current = { active: true, startY: e.clientY };
  };

  const handleShadePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!shadeGestureRef.current.active) return;
    const dy = e.clientY - shadeGestureRef.current.startY;
    if (dy < 0) {
      setShadeDragY(Math.max(-180, dy));
    }
  };

  const handleShadePointerEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!shadeGestureRef.current.active) return;
    const dy = e.clientY - shadeGestureRef.current.startY;
    shadeGestureRef.current.active = false;
    setShadeDragY(0);
    if (dy < -42) {
      setControlOpen(false);
    }
  };

  const lockProgress = Math.min(1, Math.abs(lockDragX) / LOCK_SWIPE_THRESHOLD);

  return (
    <div className="relative z-20 flex flex-col w-full h-full overflow-hidden">
      {/* Smartphone Top Status Bar (Pull Down OR Tap for Quick Settings Shade) */}
      <button
        type="button"
        aria-label="Pull down or tap for Quick Settings"
        onPointerDown={handleStatusPointerDown}
        onPointerMove={handleStatusPointerMove}
        onPointerUp={handleStatusPointerEnd}
        onPointerCancel={handleStatusPointerEnd}
        onClick={() => {
          if (didPullRef.current) {
            didPullRef.current = false;
            return;
          }
          setSwitcherOpen(false);
          setControlOpen((o) => !o);
        }}
        className={`relative z-[100] shrink-0 h-8 px-5 flex items-center justify-between text-[12px] font-semibold tracking-tight transition-colors touch-none ${
          !activeWin
            ? 'text-white'
            : isCameraActive
            ? 'bg-black text-white'
            : darkStatusBarText
            ? 'bg-slate-100/95 text-slate-900 border-b border-slate-200/70'
            : 'bg-slate-950/95 text-white border-b border-white/10'
        }`}
      >
        <span className="tabular-nums">{statusTime}</span>
        {/* Subtle centered pull handle bar indicator */}
        <span
          className={`absolute left-1/2 -translate-x-1/2 bottom-[3px] w-8 h-[2px] rounded-full opacity-45 ${
            darkStatusBarText ? 'bg-slate-900' : 'bg-white'
          }`}
        />
        <span className="flex items-center gap-1.5">
          <Signal size={13} strokeWidth={2.3} />
          {settings.wifiEnabled ? (
            <Wifi size={13} strokeWidth={2.3} />
          ) : (
            <WifiOff size={13} strokeWidth={2} className="opacity-55" />
          )}
          <BatteryCharging size={15} strokeWidth={2.1} />
        </span>
      </button>

      {/* Main Mobile Screen Area */}
      <div className="relative flex-1 min-h-0 flex flex-col overflow-hidden">
        {/* Pull-down live preview pill */}
        {homePullY > 10 && !controlOpen && (
          <div
            style={{ transform: `translateY(${Math.min(48, homePullY * 0.45)}px)`, opacity: Math.min(1, homePullY / PULL_DOWN_THRESHOLD) }}
            className="pointer-events-none fixed top-8 left-1/2 -translate-x-1/2 z-[105] px-3.5 py-1.5 rounded-full bg-slate-900/85 text-white text-[11px] font-medium backdrop-blur-md border border-white/15 shadow-lg flex items-center gap-1.5"
          >
            <Wifi size={12} />
            <span>{homePullY >= PULL_DOWN_THRESHOLD ? 'Release for Controls' : 'Pull for Controls'}</span>
          </div>
        )}

        <AnimatePresence mode="wait">
          {!activeWin ? (
            /* HOME SCREEN */
            <motion.div
              key="mobile-home"
              initial={settings.reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={settings.reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              onPointerDown={handleHomePointerDown}
              onPointerMove={handleHomePointerMove}
              onPointerUp={handleHomePointerEnd}
              onPointerCancel={handleHomePointerEnd}
              className="relative flex flex-col flex-1 min-h-0 justify-between px-5 pt-6 pb-2 touch-none"
            >
              {/* Swipe-to-lock visual cue */}
              {Math.abs(lockDragX) > 12 && (
                <div
                  style={{ opacity: lockProgress }}
                  className={`pointer-events-none fixed top-1/2 -translate-y-1/2 z-[95] flex flex-col items-center gap-1.5 ${
                    lockDragX > 0 ? 'left-4' : 'right-4'
                  }`}
                >
                  <div
                    className={`flex h-12 w-12 items-center justify-center rounded-full backdrop-blur-xl border shadow-xl transition-colors ${
                      lockProgress >= 1
                        ? 'bg-sky-500 border-sky-300 text-white scale-110'
                        : 'bg-black/60 border-white/25 text-white'
                    }`}
                  >
                    <Lock size={20} />
                  </div>
                  <span className="text-[10px] font-medium text-white drop-shadow">
                    {lockProgress >= 1 ? 'Release to lock' : 'Lock'}
                  </span>
                </div>
              )}

              {/* Home Content shifts slightly with horizontal swipe-to-lock gesture */}
              <div
                style={{
                  transform: `translateX(${lockDragX * 0.45}px)`,
                  opacity: Math.max(0.55, 1 - lockProgress * 0.35),
                  transition: lockDragX === 0 ? 'transform 220ms cubic-bezier(0.16,1,0.3,1), opacity 220ms ease' : 'none',
                }}
                className="flex flex-col flex-1 min-h-0 justify-between"
              >
                {/* Clock & Profile Widget */}
                <div className="shrink-0 text-center pt-2 pb-4">
                  <div className="text-[64px] leading-none font-light tracking-tight tabular-nums text-white drop-shadow-[0_2px_16px_rgba(0,0,0,0.45)]">
                    {bigTime}
                  </div>
                  <div className="mt-2 text-sm font-medium text-white/95 drop-shadow-[0_1px_8px_rgba(0,0,0,0.55)]">
                    {dateLabel}
                  </div>
                  <div className="mt-0.5 text-xs text-white/80 drop-shadow-[0_1px_6px_rgba(0,0,0,0.6)]">
                    {settings.ownerName} · B.Tech CSE
                  </div>
                </div>

                {/* Smartphone App Icon Grid */}
                <div className="flex-1 min-h-0 overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden touch-pan-y">
                  <div className="grid grid-cols-4 gap-y-5 gap-x-3 justify-items-center content-start py-2">
                    {HOME_GRID_APPS.map((item) => (
                      <motion.button
                        key={item.appId}
                        type="button"
                        whileTap={{ scale: 0.88 }}
                        onClick={() => {
                          if (didSwipeHomeRef.current) return;
                          setControlOpen(false);
                          setSwitcherOpen(false);
                          onOpenApp(item.appId);
                        }}
                        className="flex flex-col items-center gap-1.5 w-full max-w-[74px] min-h-[44px]"
                      >
                        <div className="rounded-[18px] overflow-hidden shadow-[0_8px_20px_rgba(0,0,0,0.32)]">
                          <OsIcon name={item.icon} size={54} />
                        </div>
                        <span className="text-[11px] font-medium text-white leading-tight text-center truncate w-full drop-shadow-[0_1px_4px_rgba(0,0,0,0.85)]">
                          {item.label}
                        </span>
                      </motion.button>
                    ))}
                  </div>
                </div>

                {/* Subtle Gesture Hint + Floating Glass Dock */}
                <div className="shrink-0 pt-2 pb-1 flex flex-col items-center gap-2">
                  <p className="text-[10px] font-medium text-white/75 tracking-wide drop-shadow-[0_1px_4px_rgba(0,0,0,0.8)]">
                    Pull down for Controls · Swipe sideways to Lock
                  </p>
                  <div className="w-full max-w-[360px] rounded-[28px] bg-white/18 dark:bg-black/30 backdrop-blur-2xl border border-white/25 px-4 py-3 flex items-center justify-between shadow-[0_12px_32px_rgba(0,0,0,0.28)]">
                    {DOCK_APPS.map((item) => (
                      <motion.button
                        key={item.appId}
                        type="button"
                        aria-label={item.label}
                        whileTap={{ scale: 0.86 }}
                        onClick={() => {
                          if (didSwipeHomeRef.current) return;
                          setControlOpen(false);
                          setSwitcherOpen(false);
                          onOpenApp(item.appId);
                        }}
                        className="flex items-center justify-center rounded-[18px] overflow-hidden shadow-[0_6px_16px_rgba(0,0,0,0.3)] min-w-[44px] min-h-[44px]"
                      >
                        <OsIcon name={item.icon} size={54} />
                      </motion.button>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          ) : (
            /* FULL-SCREEN MOBILE APP */
            <motion.div
              key={activeWin.id}
              initial={settings.reducedMotion ? { opacity: 0 } : { opacity: 0, y: 18, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={settings.reducedMotion ? { opacity: 0 } : { opacity: 0, y: 18, scale: 0.98 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className={`flex flex-col flex-1 min-h-0 overflow-hidden ${
                isCameraActive
                  ? 'bg-black text-white'
                  : 'bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100'
              }`}
            >
              {/* Compact App Header (omitted on Camera for true edge-to-edge viewfinder) */}
              {!isCameraActive && (
                <div className="shrink-0 h-11 px-2 flex items-center justify-between bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-white/10">
                  <button
                    type="button"
                    aria-label="Back to Home"
                    onClick={() => {
                      setSwitcherOpen(false);
                      onGoHome();
                    }}
                    className="flex items-center gap-0.5 px-2 h-9 rounded-lg text-sm font-medium text-[var(--accent)] active:bg-slate-200/70 dark:active:bg-white/10 transition-colors"
                  >
                    <ChevronLeft size={19} />
                    <span>Home</span>
                  </button>

                  <span className="text-sm font-semibold truncate px-2">
                    {SHORT_TITLES[activeWin.appId] ?? activeWin.title}
                  </span>

                  <button
                    type="button"
                    aria-label="Open apps switcher"
                    onClick={() => {
                      setControlOpen(false);
                      setSwitcherOpen((s) => !s);
                    }}
                    className="relative flex items-center justify-center h-9 w-9 rounded-lg text-slate-600 dark:text-slate-300 active:bg-slate-200/70 dark:active:bg-white/10 transition-colors"
                  >
                    <Layers size={17} />
                    {windows.length > 1 && (
                      <span className="absolute top-1.5 right-1.5 text-[9px] font-bold leading-none tabular-nums">
                        {windows.length}
                      </span>
                    )}
                  </button>
                </div>
              )}

              {/* App Body */}
              <div className="flex-1 min-h-0 overflow-hidden">
                {renderAppContent(activeWin)}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Mobile Control Center / Quick Settings Shade (Pull down from top, swipe up to close) */}
        <AnimatePresence>
          {controlOpen && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setControlOpen(false)}
                className="fixed inset-0 z-[110] bg-black/50 backdrop-blur-sm"
              />
              <motion.div
                initial={{ y: '-100%', opacity: 0.7 }}
                animate={{ y: shadeDragY, opacity: 1 }}
                exit={{ y: '-100%', opacity: 0.7 }}
                transition={
                  shadeDragY !== 0
                    ? { duration: 0 }
                    : { type: 'spring', stiffness: 420, damping: 36 }
                }
                onPointerDown={handleShadePointerDown}
                onPointerMove={handleShadePointerMove}
                onPointerUp={handleShadePointerEnd}
                onPointerCancel={handleShadePointerEnd}
                className="fixed top-0 left-0 right-0 z-[120] rounded-b-[30px] bg-slate-900/95 text-white backdrop-blur-2xl border-b border-white/15 px-4 pt-9 pb-3 shadow-2xl touch-none"
              >
                <div className="flex items-center justify-between mb-4 px-1">
                  <div>
                    <div className="text-base font-semibold tabular-nums">{statusTime} · {dateLabel}</div>
                    <div className="text-[11px] text-white/60">Quick Settings &amp; Controls</div>
                  </div>
                  <button
                    type="button"
                    aria-label="Close Control Center"
                    onClick={() => setControlOpen(false)}
                    className="h-8 w-8 rounded-full bg-white/10 flex items-center justify-center hover:bg-white/20"
                  >
                    <X size={15} />
                  </button>
                </div>

                {/* Quick Toggle Grid */}
                <div className="grid grid-cols-3 gap-2.5 mb-4">
                  <button
                    type="button"
                    onClick={() => onUpdateSettings({ wifiEnabled: !settings.wifiEnabled })}
                    className={`flex items-center gap-2.5 p-3 rounded-2xl text-left transition-colors ${
                      settings.wifiEnabled ? 'bg-sky-500 text-white' : 'bg-white/10 text-white/80'
                    }`}
                  >
                    {settings.wifiEnabled ? <Wifi size={18} /> : <WifiOff size={18} />}
                    <div className="min-w-0">
                      <div className="text-xs font-semibold leading-tight">Wi-Fi</div>
                      <div className="text-[10px] opacity-80">
                        {settings.wifiEnabled ? 'On' : 'Off'}
                      </div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => onUpdateSettings({ soundEnabled: !settings.soundEnabled })}
                    className={`flex items-center gap-2.5 p-3 rounded-2xl text-left transition-colors ${
                      settings.soundEnabled ? 'bg-emerald-500 text-white' : 'bg-white/10 text-white/80'
                    }`}
                  >
                    {settings.soundEnabled ? <Volume2 size={18} /> : <VolumeX size={18} />}
                    <div className="min-w-0">
                      <div className="text-xs font-semibold leading-tight">Sound</div>
                      <div className="text-[10px] opacity-80">
                        {settings.soundEnabled ? `${settings.volume}%` : 'Muted'}
                      </div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => onUpdateSettings({ focusAssist: !settings.focusAssist })}
                    className={`flex items-center gap-2.5 p-3 rounded-2xl text-left transition-colors ${
                      settings.focusAssist ? 'bg-indigo-500 text-white' : 'bg-white/10 text-white/80'
                    }`}
                  >
                    <BellOff size={18} />
                    <div className="min-w-0">
                      <div className="text-xs font-semibold leading-tight">Focus</div>
                      <div className="text-[10px] opacity-80">
                        {settings.focusAssist ? 'On' : 'Off'}
                      </div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      onUpdateSettings({ theme: settings.theme === 'dark' ? 'light' : 'dark' })
                    }
                    className="flex items-center gap-2.5 p-3 rounded-2xl text-left bg-white/12 text-white hover:bg-white/18 transition-colors"
                  >
                    {settings.theme === 'dark' ? <Moon size={18} /> : <Sun size={18} />}
                    <div className="min-w-0">
                      <div className="text-xs font-semibold leading-tight">Theme</div>
                      <div className="text-[10px] opacity-80">
                        {settings.theme === 'dark' ? 'Dark' : 'Light'}
                      </div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => onUpdateSettings({ nightLight: !settings.nightLight })}
                    className={`flex items-center gap-2.5 p-3 rounded-2xl text-left transition-colors ${
                      settings.nightLight ? 'bg-amber-400 text-slate-950' : 'bg-white/10 text-white/80'
                    }`}
                  >
                    <Sun size={18} />
                    <div className="min-w-0">
                      <div className="text-xs font-semibold leading-tight">Night</div>
                      <div className="text-[10px] opacity-80">
                        {settings.nightLight ? 'On' : 'Off'}
                      </div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setControlOpen(false);
                      onLock();
                    }}
                    className="flex items-center gap-2.5 p-3 rounded-2xl text-left bg-white/12 text-white hover:bg-rose-500/80 transition-colors"
                  >
                    <Lock size={18} />
                    <div className="min-w-0">
                      <div className="text-xs font-semibold leading-tight">Lock</div>
                      <div className="text-[10px] opacity-80">Screen</div>
                    </div>
                  </button>
                </div>

                {/* Sliders */}
                <div className="space-y-3 mb-4 px-1">
                  <div>
                    <div className="flex items-center justify-between text-[11px] text-white/75 mb-1">
                      <span>Brightness</span>
                      <span className="tabular-nums">{settings.brightness}%</span>
                    </div>
                    <input
                      type="range"
                      min={50}
                      max={115}
                      value={settings.brightness}
                      onChange={(e) => onUpdateSettings({ brightness: Number(e.target.value) })}
                      className="w-full h-1.5 accent-sky-400 cursor-pointer"
                    />
                  </div>
                  <div>
                    <div className="flex items-center justify-between text-[11px] text-white/75 mb-1">
                      <span>Volume</span>
                      <span className="tabular-nums">{settings.soundEnabled ? settings.volume : 0}%</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={settings.soundEnabled ? settings.volume : 0}
                      onChange={(e) => {
                        const v = Number(e.target.value);
                        onUpdateSettings({ volume: v, soundEnabled: v > 0 });
                      }}
                      className="w-full h-1.5 accent-emerald-400 cursor-pointer"
                    />
                  </div>
                </div>

                {/* Quick App Shortcuts */}
                <div className="flex items-center gap-2 pt-2 border-t border-white/10">
                  <button
                    type="button"
                    onClick={() => {
                      setControlOpen(false);
                      onOpenApp('settings');
                    }}
                    className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-white/12 text-xs font-medium hover:bg-white/20"
                  >
                    <Settings size={14} />
                    <span>Settings</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setControlOpen(false);
                      onOpenApp('camera');
                    }}
                    className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-white/12 text-xs font-medium hover:bg-white/20"
                  >
                    <Camera size={14} />
                    <span>Camera</span>
                  </button>
                </div>

                {/* Bottom Grab Handle (Swipe Up to Close) */}
                <div className="flex justify-center pt-3">
                  <span className="w-12 h-1 rounded-full bg-white/35" />
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>

        {/* Mobile Recent Apps Switcher */}
        <AnimatePresence>
          {switcherOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[115] bg-slate-950/90 backdrop-blur-xl flex flex-col p-5 pt-12"
            >
              <div className="flex items-center justify-between text-white mb-4">
                <h2 className="text-base font-semibold">Open Apps</h2>
                <button
                  type="button"
                  onClick={() => setSwitcherOpen(false)}
                  className="h-8 w-8 rounded-full bg-white/10 flex items-center justify-center"
                >
                  <X size={16} />
                </button>
              </div>
              {windows.length === 0 ? (
                <p className="text-sm text-white/60 text-center py-12">No open apps.</p>
              ) : (
                <div className="grid grid-cols-2 gap-3 overflow-y-auto flex-1 content-start">
                  {windows.map((w) => (
                    <div
                      key={w.id}
                      onClick={() => {
                        onFocusWindow(w.id);
                        setSwitcherOpen(false);
                      }}
                      className={`relative rounded-2xl p-4 flex flex-col items-center gap-2.5 border cursor-pointer transition-colors ${
                        w.id === activeWindowId
                          ? 'bg-white/18 border-white/35 text-white'
                          : 'bg-white/10 border-white/15 text-white/85'
                      }`}
                    >
                      <button
                        type="button"
                        aria-label={`Close ${w.title}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          onCloseWindow(w.id);
                        }}
                        className="absolute top-2 right-2 h-6 w-6 rounded-full bg-black/45 flex items-center justify-center text-white/80"
                      >
                        <X size={12} />
                      </button>
                      <OsIcon name={getAppIconName(w.appId)} size={44} />
                      <span className="text-xs font-medium truncate w-full text-center">
                        {SHORT_TITLES[w.appId] ?? w.title}
                      </span>
                    </div>
                  ))}
                </div>
              )}
              <button
                type="button"
                onClick={() => {
                  setSwitcherOpen(false);
                  onGoHome();
                }}
                className="mt-4 w-full py-3 rounded-2xl bg-white text-slate-950 text-xs font-semibold"
              >
                Go to Home Screen
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Smartphone Home Indicator Bar */}
      <button
        type="button"
        aria-label="Home indicator"
        onClick={() => {
          setControlOpen(false);
          setSwitcherOpen(false);
          if (activeWin) onGoHome();
        }}
        className={`relative z-[100] shrink-0 h-5 w-full flex items-center justify-center ${
          !activeWin
            ? 'bg-transparent'
            : isCameraActive
            ? 'bg-black'
            : settings.theme === 'light'
            ? 'bg-white'
            : 'bg-slate-950'
        }`}
      >
        <span
          className={`w-32 h-1 rounded-full transition-colors ${
            !activeWin || isCameraActive || settings.theme === 'dark'
              ? 'bg-white/70'
              : 'bg-slate-900/40'
          }`}
        />
      </button>
    </div>
  );
};
