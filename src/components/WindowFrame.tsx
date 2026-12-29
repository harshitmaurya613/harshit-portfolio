import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Minus, Square, Copy, X } from 'lucide-react';
import { SnapLayout, WindowInstance } from '../types/os';
import { getAppIconName, OsIcon } from './OsIcons';

interface WindowFrameProps {
  win: WindowInstance;
  isActive: boolean;
  reducedMotion: boolean;
  onFocus: (id: string) => void;
  onClose: (id: string) => void;
  onMinimize: (id: string) => void;
  onMaximizeToggle: (id: string) => void;
  onSnap: (id: string, layout: SnapLayout) => void;
  onMoveResize: (id: string, rect: Partial<Pick<WindowInstance, 'x' | 'y' | 'width' | 'height'>>) => void;
  onSnapPreviewChange: (layout: SnapLayout) => void;
  children: React.ReactNode;
}

const TASKBAR_HEIGHT = 48;

export function getSnapGeometry(layout: SnapLayout): { x: number; y: number; width: number; height: number } {
  const vw = window.innerWidth;
  const vh = window.innerHeight - TASKBAR_HEIGHT;
  const gap = 4;

  switch (layout) {
    case 'maximize':
      return { x: 0, y: 0, width: vw, height: vh };
    case 'left':
      return { x: gap, y: gap, width: Math.floor(vw / 2) - gap * 1.5, height: vh - gap * 2 };
    case 'right':
      return { x: Math.floor(vw / 2) + gap * 0.5, y: gap, width: Math.floor(vw / 2) - gap * 1.5, height: vh - gap * 2 };
    case 'top-left':
      return { x: gap, y: gap, width: Math.floor(vw / 2) - gap * 1.5, height: Math.floor(vh / 2) - gap * 1.5 };
    case 'top-right':
      return {
        x: Math.floor(vw / 2) + gap * 0.5,
        y: gap,
        width: Math.floor(vw / 2) - gap * 1.5,
        height: Math.floor(vh / 2) - gap * 1.5,
      };
    case 'bottom-left':
      return {
        x: gap,
        y: Math.floor(vh / 2) + gap * 0.5,
        width: Math.floor(vw / 2) - gap * 1.5,
        height: Math.floor(vh / 2) - gap * 1.5,
      };
    case 'bottom-right':
      return {
        x: Math.floor(vw / 2) + gap * 0.5,
        y: Math.floor(vh / 2) + gap * 0.5,
        width: Math.floor(vw / 2) - gap * 1.5,
        height: Math.floor(vh / 2) - gap * 1.5,
      };
    default:
      return { x: 80, y: 50, width: Math.min(920, vw - 40), height: Math.min(600, vh - 40) };
  }
}

export const WindowFrame: React.FC<WindowFrameProps> = ({
  win,
  isActive,
  reducedMotion,
  onFocus,
  onClose,
  onMinimize,
  onMaximizeToggle,
  onSnap,
  onMoveResize,
  onSnapPreviewChange,
  children,
}) => {
  const [showSnapMenu, setShowSnapMenu] = useState(false);
  const snapTimerRef = useRef<number | null>(null);
  const dragRef = useRef<{
    startX: number;
    startY: number;
    origX: number;
    origY: number;
    width: number;
    height: number;
  } | null>(null);
  const resizeRef = useRef<{
    startX: number;
    startY: number;
    origW: number;
    origH: number;
    edge: 'e' | 's' | 'se';
  } | null>(null);

  const [viewport, setViewport] = useState(() => ({
    width: typeof window !== 'undefined' ? window.innerWidth : 1280,
    height: typeof window !== 'undefined' ? window.innerHeight : 760,
  }));

  useEffect(() => {
    const update = () =>
      setViewport({
        width: window.innerWidth,
        height: window.visualViewport?.height ?? window.innerHeight,
      });
    window.addEventListener('resize', update);
    window.visualViewport?.addEventListener('resize', update);
    return () => {
      window.removeEventListener('resize', update);
      window.visualViewport?.removeEventListener('resize', update);
    };
  }, []);

  const isMobileViewport = viewport.width < 768;

  const isSnapped = win.snapLayout !== 'none';
  const rect = isMobileViewport
    ? { x: 0, y: 0, width: viewport.width, height: Math.max(240, viewport.height - TASKBAR_HEIGHT) }
    : win.isMaximized
    ? getSnapGeometry('maximize')
    : isSnapped
    ? getSnapGeometry(win.snapLayout)
    : { x: win.x, y: win.y, width: win.width, height: win.height };

  const handleTitlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    if (isMobileViewport) return;
    onFocus(win.id);

    const startX = e.clientX;
    const startY = e.clientY;
    let origX = rect.x;
    let origY = rect.y;

    // If dragging a maximized or snapped window, restore softly under the pointer
    if (win.isMaximized || win.snapLayout !== 'none') {
      origX = Math.max(0, startX - win.width / 2);
      origY = Math.max(0, startY - 18);
    }

    dragRef.current = { startX, startY, origX, origY, width: win.width, height: win.height };
    let pendingSnap: SnapLayout = 'none';

    const onMove = (ev: PointerEvent) => {
      if (!dragRef.current) return;
      const dx = ev.clientX - dragRef.current.startX;
      const dy = ev.clientY - dragRef.current.startY;
      if (Math.abs(dx) < 3 && Math.abs(dy) < 3) return;

      const maxX = Math.max(0, window.innerWidth - 140);
      const maxY = Math.max(0, window.innerHeight - TASKBAR_HEIGHT - 36);
      const nextX = Math.max(-win.width + 140, Math.min(maxX, dragRef.current.origX + dx));
      const nextY = Math.max(0, Math.min(maxY, dragRef.current.origY + dy));

      if (win.isMaximized || win.snapLayout !== 'none') {
        onSnap(win.id, 'none');
      }
      onMoveResize(win.id, { x: nextX, y: nextY });

      // Detect edge snap targets
      if (ev.clientY <= 10) {
        pendingSnap = 'maximize';
      } else if (ev.clientX <= 10) {
        pendingSnap = ev.clientY < window.innerHeight * 0.25 ? 'top-left' : 'left';
      } else if (ev.clientX >= window.innerWidth - 10) {
        pendingSnap = ev.clientY < window.innerHeight * 0.25 ? 'top-right' : 'right';
      } else {
        pendingSnap = 'none';
      }
      onSnapPreviewChange(pendingSnap);
    };

    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      if (pendingSnap !== 'none') {
        onSnap(win.id, pendingSnap);
      }
      onSnapPreviewChange('none');
      dragRef.current = null;
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  const handleResizeStart = (edge: 'e' | 's' | 'se') => (e: React.PointerEvent<HTMLDivElement>) => {
    if (win.isMaximized || isMobileViewport) return;
    e.stopPropagation();
    onFocus(win.id);
    resizeRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      origW: rect.width,
      origH: rect.height,
      edge,
    };

    const onMove = (ev: PointerEvent) => {
      if (!resizeRef.current) return;
      const dx = ev.clientX - resizeRef.current.startX;
      const dy = ev.clientY - resizeRef.current.startY;
      const next: Partial<Pick<WindowInstance, 'width' | 'height'>> = {};
      if (resizeRef.current.edge === 'e' || resizeRef.current.edge === 'se') {
        next.width = Math.max(win.minWidth, Math.min(window.innerWidth - rect.x, resizeRef.current.origW + dx));
      }
      if (resizeRef.current.edge === 's' || resizeRef.current.edge === 'se') {
        next.height = Math.max(
          win.minHeight,
          Math.min(window.innerHeight - TASKBAR_HEIGHT - rect.y, resizeRef.current.origH + dy)
        );
      }
      onMoveResize(win.id, next);
    };

    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      resizeRef.current = null;
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  const handleMaxEnter = () => {
    if (isMobileViewport) return;
    if (snapTimerRef.current) window.clearTimeout(snapTimerRef.current);
    snapTimerRef.current = window.setTimeout(() => setShowSnapMenu(true), 320);
  };

  const handleMaxLeave = () => {
    if (snapTimerRef.current) window.clearTimeout(snapTimerRef.current);
    snapTimerRef.current = window.setTimeout(() => setShowSnapMenu(false), 180);
  };

  const isRounded = !win.isMaximized && !isMobileViewport;

  return (
    <motion.div
      layout={false}
      initial={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.94, y: 18 }}
      animate={
        win.isMinimized
          ? { opacity: 0, scale: 0.86, y: 80, pointerEvents: 'none' as const }
          : { opacity: 1, scale: 1, y: 0, pointerEvents: 'auto' as const }
      }
      exit={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.94, y: 14 }}
      transition={
        reducedMotion
          ? { duration: 0.1 }
          : { type: 'spring', stiffness: 420, damping: 32, mass: 0.8 }
      }
      onPointerDown={() => onFocus(win.id)}
      style={{
        position: 'fixed',
        left: rect.x,
        top: rect.y,
        width: rect.width,
        height: rect.height,
        zIndex: win.zIndex,
      }}
      className={`flex flex-col overflow-hidden win-mica border transition-shadow duration-150 ${
        isRounded ? 'rounded-xl' : 'rounded-none'
      } ${
        isActive
          ? 'border-slate-300/90 dark:border-white/15 shadow-[0_24px_64px_rgba(0,0,0,0.34)]'
          : 'border-slate-300/60 dark:border-white/10 shadow-[0_10px_32px_rgba(0,0,0,0.2)]'
      }`}
    >
      {/* Windows 11 Title Bar */}
      <div
        onPointerDown={handleTitlePointerDown}
        onDoubleClick={() => !isMobileViewport && onMaximizeToggle(win.id)}
        className={`flex h-10 md:h-9 shrink-0 items-center justify-between pl-3 pr-0 select-none border-b ${
          isActive
            ? 'border-slate-200/70 dark:border-white/10 text-slate-900 dark:text-slate-100'
            : 'border-slate-200/40 dark:border-white/5 text-slate-500 dark:text-slate-400'
        }`}
      >
        <div className="flex items-center gap-2 min-w-0">
          <OsIcon name={getAppIconName(win.appId)} size={16} />
          <span className="text-xs font-medium truncate">{win.title}</span>
        </div>

        <div className="flex h-full items-center shrink-0 relative">
          <button
            type="button"
            aria-label="Minimize window"
            onClick={() => onMinimize(win.id)}
            className="flex h-full w-11 items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-200/80 dark:hover:bg-white/10 transition-colors"
          >
            <Minus size={13} />
          </button>

          {!isMobileViewport && (
            <div
              className="relative h-full"
              onMouseEnter={handleMaxEnter}
              onMouseLeave={handleMaxLeave}
            >
              <button
                type="button"
                aria-label={win.isMaximized ? 'Restore window' : 'Maximize window'}
                onClick={() => {
                  setShowSnapMenu(false);
                  onMaximizeToggle(win.id);
                }}
                className="flex h-full w-11 items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-200/80 dark:hover:bg-white/10 transition-colors"
              >
                {win.isMaximized ? <Copy size={11} /> : <Square size={11} />}
              </button>

              {/* Snap Layouts Hover Flyout */}
              <AnimatePresence>
                {showSnapMenu && (
                  <motion.div
                    initial={{ opacity: 0, y: 4, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 4, scale: 0.96 }}
                    transition={{ duration: 0.14 }}
                    className="absolute right-0 top-10 z-50 w-52 rounded-xl border border-slate-200/90 dark:border-white/15 win-flyout p-2.5 shadow-2xl"
                  >
                    <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-2 px-0.5">
                      Snap layouts
                    </p>
                    <div className="grid grid-cols-2 gap-2">
                      {/* 50/50 split */}
                      <div className="grid grid-cols-2 gap-1 h-10 p-1 rounded-md bg-slate-200/60 dark:bg-white/5 border border-slate-300/60 dark:border-white/10">
                        <button
                          type="button"
                          aria-label="Snap Left"
                          onClick={() => {
                            onSnap(win.id, 'left');
                            setShowSnapMenu(false);
                          }}
                          className="rounded-sm bg-slate-400/50 dark:bg-slate-500/50 hover:bg-[var(--accent)] transition-colors"
                        />
                        <button
                          type="button"
                          aria-label="Snap Right"
                          onClick={() => {
                            onSnap(win.id, 'right');
                            setShowSnapMenu(false);
                          }}
                          className="rounded-sm bg-slate-400/50 dark:bg-slate-500/50 hover:bg-[var(--accent)] transition-colors"
                        />
                      </div>

                      {/* Quad grid */}
                      <div className="grid grid-cols-2 grid-rows-2 gap-1 h-10 p-1 rounded-md bg-slate-200/60 dark:bg-white/5 border border-slate-300/60 dark:border-white/10">
                        {(['top-left', 'top-right', 'bottom-left', 'bottom-right'] as SnapLayout[]).map((pos) => (
                          <button
                            key={pos}
                            type="button"
                            aria-label={`Snap ${pos}`}
                            onClick={() => {
                              onSnap(win.id, pos);
                              setShowSnapMenu(false);
                            }}
                            className="rounded-[2px] bg-slate-400/50 dark:bg-slate-500/50 hover:bg-[var(--accent)] transition-colors"
                          />
                        ))}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}

          <button
            type="button"
            aria-label="Close window"
            onClick={() => onClose(win.id)}
            className="flex h-full w-11 items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-[#c42b1c] hover:text-white transition-colors"
          >
            <X size={14} />
          </button>
        </div>
      </div>

      {/* App Content Body */}
      <div className="flex-1 min-h-0 overflow-hidden bg-white/80 dark:bg-[#171b24]/85 text-slate-900 dark:text-slate-100">
        {children}
      </div>

      {/* Resize Handles */}
      {!win.isMaximized && !isMobileViewport && (
        <>
          <div
            onPointerDown={handleResizeStart('e')}
            className="absolute right-0 top-9 bottom-3 w-1.5 cursor-ew-resize"
          />
          <div
            onPointerDown={handleResizeStart('s')}
            className="absolute bottom-0 left-3 right-3 h-1.5 cursor-ns-resize"
          />
          <div
            onPointerDown={handleResizeStart('se')}
            className="absolute right-0 bottom-0 w-3.5 h-3.5 cursor-nwse-resize"
          />
        </>
      )}
    </motion.div>
  );
};
