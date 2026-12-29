import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, ChevronDown, Eye, EyeOff, Lock, ArrowLeft } from 'lucide-react';
import { OWNER_AVATAR_SRC, WALLPAPERS } from '../data/portfolioData';
import { OsSettings } from '../types/os';

interface LockScreenProps {
  locked: boolean;
  restarting: boolean;
  isMobile: boolean;
  settings: OsSettings;
  onUnlock: () => void;
}

const SWIPE_THRESHOLD = 55;

export const LockScreen: React.FC<LockScreenProps> = ({ locked, restarting, isMobile, settings, onUnlock }) => {
  const [now, setNow] = useState(new Date());
  const [stage, setStage] = useState<'clock' | 'password'>(() =>
    isMobile ? 'clock' : settings.lockEnabled ? 'password' : 'clock'
  );
  const [password, setPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [shakeKey, setShakeKey] = useState(0);
  const [dragOffsetY, setDragOffsetY] = useState(0);

  const inputRef = useRef<HTMLInputElement>(null);
  const swipeStartRef = useRef<{ x: number; y: number; active: boolean }>({
    x: 0,
    y: 0,
    active: false,
  });

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  // Mobile starts on clean clock screen until user swipes; Desktop goes directly to password screen
  useEffect(() => {
    if (locked && !restarting) {
      setStage(isMobile ? 'clock' : settings.lockEnabled ? 'password' : 'clock');
      setPassword('');
      setError(null);
      setDragOffsetY(0);
    }
  }, [locked, restarting, isMobile, settings.lockEnabled]);

  // Focus password input once on password stage
  useEffect(() => {
    if (locked && !restarting && stage === 'password' && settings.lockEnabled) {
      window.setTimeout(() => inputRef.current?.focus(), 180);
    }
  }, [locked, restarting, stage, settings.lockEnabled]);

  // Keyboard shortcuts for desktop ergonomics
  useEffect(() => {
    if (!locked || restarting) return;
    const onKey = (e: KeyboardEvent) => {
      if (isMobile && stage === 'password' && e.key === 'Escape') {
        setStage('clock');
        setPassword('');
        setError(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [locked, restarting, isMobile, stage]);

  const revealPasswordOrUnlock = () => {
    setDragOffsetY(0);
    if (settings.lockEnabled) {
      setStage('password');
    } else {
      onUnlock();
    }
  };

  const attemptUnlock = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!settings.lockEnabled) {
      onUnlock();
      return;
    }
    if (password === settings.lockPassword) {
      setError(null);
      setPassword('');
      onUnlock();
    } else {
      setError('Incorrect password. Please try again.');
      setPassword('');
      setShakeKey((k) => k + 1);
      inputRef.current?.focus();
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isMobile || restarting || stage !== 'clock') return;
    if ((e.target as HTMLElement).closest('input, button')) return;
    swipeStartRef.current = { x: e.clientX, y: e.clientY, active: true };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const s = swipeStartRef.current;
    if (!isMobile || !s.active || stage !== 'clock') return;
    const dy = e.clientY - s.y;
    setDragOffsetY(Math.max(-130, Math.min(130, dy)));
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const s = swipeStartRef.current;
    if (!isMobile || !s.active) return;
    s.active = false;
    const dx = e.clientX - s.x;
    const dy = e.clientY - s.y;
    setDragOffsetY(0);

    // Swipe down, swipe up, or straight swipe reveals the password prompt (never bypasses password)
    if (Math.abs(dy) >= SWIPE_THRESHOLD || Math.abs(dx) >= 75) {
      revealPasswordOrUnlock();
    }
  };

  const wallpaper = WALLPAPERS.find((w) => w.id === settings.wallpaperId) ?? WALLPAPERS[0];
  const bgStyle = settings.customWallpaper
    ? { backgroundImage: `url(${settings.customWallpaper})` }
    : wallpaper.src
    ? { backgroundImage: `url(${wallpaper.src})` }
    : { background: wallpaper.cssBackground };

  const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
  const dateStr = now.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' });
  const dragProgress = Math.min(1, Math.abs(dragOffsetY) / SWIPE_THRESHOLD);

  const showMobileClock = isMobile && stage === 'clock';

  return (
    <AnimatePresence>
      {(locked || restarting) && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, y: -24 }}
          transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className={`fixed inset-0 z-[2000] flex flex-col items-center justify-center bg-slate-950 text-white select-none ${
            showMobileClock ? 'touch-none' : ''
          }`}
        >
          {restarting ? (
            <div className="flex flex-col items-center gap-5">
              <div className="w-10 h-10 rounded-full border-2 border-white/25 border-t-sky-400 animate-spin" />
              <p className="text-sm font-medium text-slate-200 tracking-wide">Restarting Harshit OS...</p>
            </div>
          ) : (
            <>
              {/* Live / Static Wallpaper Background */}
              {!settings.customWallpaper && wallpaper.videoSrc ? (
                <video
                  src={wallpaper.videoSrc}
                  autoPlay
                  loop
                  muted
                  playsInline
                  className="absolute inset-0 w-full h-full object-cover scale-105"
                />
              ) : (
                <div className="absolute inset-0 bg-cover bg-center scale-105" style={bgStyle} />
              )}

              {/* Subtle scrim on mobile clock stage; deeper blurred scrim on password/desktop screen */}
              <div
                className={`absolute inset-0 transition-all duration-300 ${
                  showMobileClock
                    ? 'bg-gradient-to-b from-black/40 via-black/15 to-black/55'
                    : isMobile
                    ? 'bg-slate-950/65 backdrop-blur-md'
                    : 'bg-slate-950/50 backdrop-blur-[3px]'
                }`}
              />

              <AnimatePresence mode="wait">
                {showMobileClock ? (
                  /* NORMAL CLEAN LOCK SCREEN (No password box until user swipes) */
                  <motion.div
                    key="lock-clock"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -16 }}
                    transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                    style={{
                      transform: `translateY(${dragOffsetY * 0.4}px)`,
                      opacity: Math.max(0.55, 1 - dragProgress * 0.35),
                    }}
                    className="relative z-10 flex flex-col items-center justify-between w-full h-full py-12 px-6 text-center"
                  >
                    {/* Top subtle lock icon + clock/date */}
                    <div className="flex flex-col items-center pt-4">
                      <Lock size={16} className="text-white/80 mb-4 drop-shadow" />
                      <div className="text-[72px] sm:text-[84px] font-light tracking-tight tabular-nums leading-none text-white drop-shadow-[0_4px_24px_rgba(0,0,0,0.45)]">
                        {timeStr}
                      </div>
                      <p className="text-base font-medium text-white/95 mt-2 drop-shadow-[0_2px_10px_rgba(0,0,0,0.5)]">
                        {dateStr}
                      </p>
                      <p className="text-xs text-white/75 mt-1 drop-shadow-[0_1px_6px_rgba(0,0,0,0.55)]">
                        {settings.ownerName}
                      </p>
                    </div>

                    {/* Bottom swipe cue */}
                    <button
                      type="button"
                      onClick={revealPasswordOrUnlock}
                      className="flex flex-col items-center gap-2 pb-2 group cursor-pointer"
                    >
                      <div className="flex items-center gap-1.5 text-xs font-medium text-white/90 px-4 py-2 rounded-full bg-black/25 backdrop-blur-md border border-white/20 group-hover:bg-black/40 transition-colors">
                        <ChevronDown
                          size={15}
                          className="transition-transform group-hover:translate-y-0.5"
                        />
                        <span>
                          {settings.lockEnabled ? 'Swipe to enter password' : 'Swipe to unlock'}
                        </span>
                      </div>
                      <span className="w-28 h-1 rounded-full bg-white/65" />
                    </button>
                  </motion.div>
                ) : (
                  /* PASSWORD / PIN PROMPT (Shown only after swiping) */
                  <motion.div
                    key="lock-password"
                    initial={{ opacity: 0, y: 28, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 18, scale: 0.96 }}
                    transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                    className="relative z-10 flex flex-col items-center justify-center text-center px-6 w-full h-full"
                  >
                    {isMobile && (
                      <button
                        type="button"
                        onClick={() => {
                          setStage('clock');
                          setPassword('');
                          setError(null);
                        }}
                        className="absolute top-6 left-5 flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-white/85 hover:text-white hover:bg-white/10 transition-colors"
                      >
                        <ArrowLeft size={15} />
                        <span>Back</span>
                      </button>
                    )}

                    <div className="flex flex-col items-center w-full max-w-sm">
                    <div className={`${isMobile ? 'text-2xl font-light mb-6' : 'text-6xl sm:text-7xl font-semibold mb-2'} tabular-nums text-white/90`}>
                      {timeStr}
                    </div>
                    {!isMobile && (
                      <p className="text-sm font-medium text-white/85 mb-8">{dateStr}</p>
                    )}

                    <img
                      src={OWNER_AVATAR_SRC}
                      alt={settings.ownerName}
                      referrerPolicy="no-referrer"
                      className="w-24 h-24 rounded-full object-cover border-2 border-white/50 shadow-2xl mb-4"
                    />
                    <h2 className="text-xl font-semibold mb-1">{settings.ownerName}</h2>
                    <p className="text-xs text-white/75 mb-5">{settings.ownerRole}</p>

                    {settings.lockEnabled ? (
                      <motion.form
                        key={shakeKey}
                        initial={shakeKey > 0 ? { x: -10 } : false}
                        animate={shakeKey > 0 ? { x: [0, -10, 10, -6, 6, 0] } : { x: 0 }}
                        transition={{ duration: 0.35 }}
                        onSubmit={attemptUnlock}
                        className="w-full space-y-2.5"
                      >
                        <div className="relative flex items-center">
                          <Lock size={14} className="absolute left-3.5 text-white/60 pointer-events-none" />
                          <input
                            ref={inputRef}
                            type={showPwd ? 'text' : 'password'}
                            value={password}
                            onChange={(e) => {
                              setPassword(e.target.value);
                              if (error) setError(null);
                            }}
                            placeholder="Enter password / PIN"
                            aria-label="Lock screen password"
                            className="w-full h-11 pl-10 pr-20 rounded-xl bg-white/15 focus:bg-white/20 backdrop-blur-md border border-white/30 text-sm text-white placeholder:text-white/65 outline-none focus:ring-2 focus:ring-sky-400"
                          />
                          <div className="absolute right-1.5 flex items-center gap-1">
                            <button
                              type="button"
                              aria-label={showPwd ? 'Hide password' : 'Show password'}
                              onClick={() => setShowPwd((s) => !s)}
                              className="h-8 w-8 flex items-center justify-center rounded-lg text-white/75 hover:bg-white/15"
                            >
                              {showPwd ? <EyeOff size={14} /> : <Eye size={14} />}
                            </button>
                            <button
                              type="submit"
                              aria-label="Unlock"
                              className="h-8 w-8 flex items-center justify-center rounded-lg bg-white/20 hover:bg-white/30 text-white transition-colors"
                            >
                              <ArrowRight size={15} />
                            </button>
                          </div>
                        </div>

                        {error && (
                          <p className="text-xs text-rose-300 font-medium">{error}</p>
                        )}

                        <p className="text-[11px] text-white/70 pt-1">
                          Hint: {settings.passwordHint || 'Default PIN: 1234'}
                        </p>
                      </motion.form>
                    ) : (
                      <button
                        type="button"
                        onClick={onUnlock}
                        className="flex items-center gap-2 px-6 py-2.5 rounded-md bg-white/15 hover:bg-white/25 backdrop-blur-md border border-white/25 text-sm font-medium text-white transition-colors"
                      >
                        <span>Sign in</span>
                        <ArrowRight size={15} />
                      </button>
                    )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
};
