import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import { WindowInstance } from '../types/os';
import { getAppIconName, OsIcon } from './OsIcons';

interface TaskViewOverlayProps {
  open: boolean;
  windows: WindowInstance[];
  onClose: () => void;
  onSelectWindow: (id: string) => void;
  onCloseWindow: (id: string) => void;
}

export const TaskViewOverlay: React.FC<TaskViewOverlayProps> = ({
  open,
  windows,
  onClose,
  onSelectWindow,
  onCloseWindow,
}) => {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={onClose}
          className="fixed inset-0 bottom-12 z-[880] bg-slate-950/55 backdrop-blur-xl flex flex-col items-center justify-center p-8"
        >
          <div className="w-full max-w-5xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6 text-white">
              <h2 className="text-base font-semibold">Open Windows ({windows.length})</h2>
              <button
                type="button"
                onClick={onClose}
                className="px-3 py-1.5 rounded-md bg-white/10 hover:bg-white/20 text-xs font-medium transition-colors"
              >
                Close Task View
              </button>
            </div>

            {windows.length === 0 ? (
              <div className="rounded-xl border border-white/15 bg-white/5 p-12 text-center text-white/75 text-sm">
                No windows are open right now. Click any desktop icon or Start menu app to launch one.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {windows.map((w) => (
                  <motion.div
                    key={w.id}
                    initial={{ scale: 0.94, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    whileHover={{ scale: 1.02 }}
                    className="group relative rounded-xl border border-white/20 bg-slate-900/75 hover:border-[var(--accent)] p-4 cursor-pointer transition-colors"
                    onClick={() => {
                      onSelectWindow(w.id);
                      onClose();
                    }}
                  >
                    <button
                      type="button"
                      aria-label={`Close ${w.title}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        onCloseWindow(w.id);
                      }}
                      className="absolute top-2.5 right-2.5 flex h-7 w-7 items-center justify-center rounded-md bg-white/10 hover:bg-[#c42b1c] text-white opacity-80 group-hover:opacity-100 transition-colors"
                    >
                      <X size={13} />
                    </button>

                    <div className="flex items-center gap-2.5 mb-3 pr-8">
                      <OsIcon name={getAppIconName(w.appId)} size={20} />
                      <span className="text-xs font-medium text-white truncate">{w.title}</span>
                    </div>

                    <div className="h-28 rounded-lg bg-gradient-to-br from-slate-800 to-slate-900 border border-white/10 flex flex-col items-center justify-center gap-2">
                      <OsIcon name={getAppIconName(w.appId)} size={36} />
                      <span className="text-[11px] text-slate-400">
                        {w.isMinimized ? 'Minimized' : w.isMaximized ? 'Maximized' : 'Active window'}
                      </span>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
