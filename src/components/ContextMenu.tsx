import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  RefreshCw,
  FolderPlus,
  Monitor,
  Palette,
  Terminal,
  ArrowUpDown,
  LayoutGrid,
  Info,
} from 'lucide-react';
import { IconSize } from '../types/os';

interface ContextMenuProps {
  menu: { x: number; y: number } | null;
  iconSize: IconSize;
  onClose: () => void;
  onChangeIconSize: (size: IconSize) => void;
  onSort: (by: 'name' | 'type') => void;
  onRefresh: () => void;
  onNewFolder: () => void;
  onOpenDisplay: () => void;
  onOpenPersonalize: () => void;
  onOpenTerminal: () => void;
  onOpenAbout: () => void;
}

export const ContextMenu: React.FC<ContextMenuProps> = ({
  menu,
  iconSize,
  onClose,
  onChangeIconSize,
  onSort,
  onRefresh,
  onNewFolder,
  onOpenDisplay,
  onOpenPersonalize,
  onOpenTerminal,
  onOpenAbout,
}) => {
  const safeX = menu ? Math.min(menu.x, window.innerWidth - 228) : 0;
  const safeY = menu ? Math.min(menu.y, window.innerHeight - 360) : 0;

  return (
    <AnimatePresence>
      {menu && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: -4 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96 }}
          transition={{ duration: 0.12 }}
          style={{ left: Math.max(8, safeX), top: Math.max(8, safeY) }}
          onPointerDown={(e) => e.stopPropagation()}
          className="fixed z-[980] w-56 rounded-xl win-flyout border border-slate-300/85 dark:border-white/15 shadow-2xl p-1.5 text-xs text-slate-800 dark:text-slate-100"
        >
          {/* View size selector */}
          <div className="px-2 py-1.5">
            <div className="flex items-center gap-2 text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1.5">
              <LayoutGrid size={12} />
              <span>Icon size</span>
            </div>
            <div className="grid grid-cols-3 gap-1 bg-slate-200/70 dark:bg-white/5 p-0.5 rounded-md">
              {(['small', 'medium', 'large'] as IconSize[]).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => {
                    onChangeIconSize(s);
                    onClose();
                  }}
                  className={`py-1 rounded text-[11px] capitalize transition-colors ${
                    iconSize === s
                      ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white font-medium shadow-sm'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <div className="my-1 h-px bg-slate-200 dark:bg-white/10" />

          <button
            type="button"
            onClick={() => {
              onSort('name');
              onClose();
            }}
            className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-md hover:bg-slate-200/80 dark:hover:bg-white/10 transition-colors"
          >
            <ArrowUpDown size={13} className="text-slate-500 dark:text-slate-400" />
            <span>Sort by Name</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onSort('type');
              onClose();
            }}
            className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-md hover:bg-slate-200/80 dark:hover:bg-white/10 transition-colors"
          >
            <ArrowUpDown size={13} className="text-slate-500 dark:text-slate-400" />
            <span>Sort by Type</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onRefresh();
              onClose();
            }}
            className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-md hover:bg-slate-200/80 dark:hover:bg-white/10 transition-colors"
          >
            <RefreshCw size={13} className="text-slate-500 dark:text-slate-400" />
            <span>Refresh</span>
          </button>

          <div className="my-1 h-px bg-slate-200 dark:bg-white/10" />

          <button
            type="button"
            onClick={() => {
              onNewFolder();
              onClose();
            }}
            className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-md hover:bg-slate-200/80 dark:hover:bg-white/10 transition-colors"
          >
            <FolderPlus size={13} className="text-[var(--accent)]" />
            <span>New Folder</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onOpenTerminal();
              onClose();
            }}
            className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-md hover:bg-slate-200/80 dark:hover:bg-white/10 transition-colors"
          >
            <Terminal size={13} className="text-slate-500 dark:text-slate-400" />
            <span>Open in Terminal</span>
          </button>

          <div className="my-1 h-px bg-slate-200 dark:bg-white/10" />

          <button
            type="button"
            onClick={() => {
              onOpenDisplay();
              onClose();
            }}
            className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-md hover:bg-slate-200/80 dark:hover:bg-white/10 transition-colors"
          >
            <Monitor size={13} className="text-slate-500 dark:text-slate-400" />
            <span>Display settings</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onOpenPersonalize();
              onClose();
            }}
            className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-md hover:bg-slate-200/80 dark:hover:bg-white/10 transition-colors"
          >
            <Palette size={13} className="text-slate-500 dark:text-slate-400" />
            <span>Personalize</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onOpenAbout();
              onClose();
            }}
            className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-md hover:bg-slate-200/80 dark:hover:bg-white/10 transition-colors"
          >
            <Info size={13} className="text-slate-500 dark:text-slate-400" />
            <span>About Harshit OS</span>
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
