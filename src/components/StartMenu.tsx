import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Power, Lock, RotateCcw, ArrowRight } from 'lucide-react';
import { ACHIEVEMENTS, OWNER_AVATAR_SRC, PROJECTS } from '../data/portfolioData';
import { AppId, OsSettings } from '../types/os';
import { getAppIconName, OsIcon } from './OsIcons';

interface StartMenuProps {
  open: boolean;
  focusSearchTrigger: number;
  settings: OsSettings;
  onClose: () => void;
  onOpenApp: (appId: AppId, payload?: { folderId?: string; projectId?: string; fileId?: string }) => void;
  onLock: () => void;
  onRestart: () => void;
}

const PINNED_ITEMS: { label: string; appId: AppId; folderId?: string; icon: string }[] = [
  { label: 'Explorer', appId: 'explorer', icon: 'folder-blue' },
  { label: 'Projects', appId: 'projects', icon: 'showcase' },
  { label: 'Soundify', appId: 'music', icon: 'music' },
  { label: 'Browser', appId: 'browser', icon: 'browser' },
  { label: 'Harshit AI', appId: 'ai', icon: 'ai' },
  { label: 'Contact Mail', appId: 'mail', icon: 'mail' },
  { label: 'Camera', appId: 'camera', icon: 'camera' },
  { label: 'Gallery', appId: 'gallery', icon: 'gallery' },
  { label: 'Visitor Notes', appId: 'notepad', icon: 'sticky-note' },
  { label: 'Achievements', appId: 'achievements', icon: 'achievements' },
  { label: 'Arcade Games', appId: 'games', icon: 'games' },
  { label: 'Settings', appId: 'settings', icon: 'settings' },
  { label: 'Terminal', appId: 'terminal', icon: 'terminal' },
  { label: 'Resume', appId: 'resume', icon: 'resume' },
];

export const StartMenu: React.FC<StartMenuProps> = ({
  open,
  focusSearchTrigger,
  settings,
  onClose,
  onOpenApp,
  onLock,
  onRestart,
}) => {
  const [query, setQuery] = useState('');
  const [showPowerMenu, setShowPowerMenu] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setShowPowerMenu(false);
      if (focusSearchTrigger > 0) {
        window.setTimeout(() => inputRef.current?.focus(), 60);
      }
    } else {
      setQuery('');
    }
  }, [open, focusSearchTrigger]);

  const searchResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const results: {
      id: string;
      title: string;
      subtitle: string;
      icon: string;
      onSelect: () => void;
    }[] = [];

    PINNED_ITEMS.forEach((item) => {
      if (item.label.toLowerCase().includes(q)) {
        results.push({
          id: `app-${item.label}`,
          title: item.label,
          subtitle: 'App / Folder',
          icon: item.icon,
          onSelect: () => {
            onOpenApp(item.appId, item.folderId ? { folderId: item.folderId } : undefined);
            onClose();
          },
        });
      }
    });

    PROJECTS.forEach((p) => {
      if (
        p.title.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.stack.some((s) => s.toLowerCase().includes(q))
      ) {
        results.push({
          id: `proj-${p.id}`,
          title: p.title,
          subtitle: `Project · ${p.category}`,
          icon: 'project-file',
          onSelect: () => {
            onOpenApp('projects', { projectId: p.id });
            onClose();
          },
        });
      }
    });

    ACHIEVEMENTS.forEach((a) => {
      if (a.title.toLowerCase().includes(q) || a.organization.toLowerCase().includes(q)) {
        results.push({
          id: `ach-${a.id}`,
          title: a.title,
          subtitle: `${a.category} · ${a.date}`,
          icon: a.category === 'Certifications' ? 'cert-file' : 'trophy-file',
          onSelect: () => {
            onOpenApp('achievements');
            onClose();
          },
        });
      }
    });

    return results.slice(0, 8);
  }, [query, onClose, onOpenApp]);

  const leftAlign = settings.taskbarAlign === 'left';

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={settings.reducedMotion ? { opacity: 0 } : { opacity: 0, y: 24, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={settings.reducedMotion ? { opacity: 0 } : { opacity: 0, y: 18, scale: 0.97 }}
          transition={{ type: 'spring', stiffness: 460, damping: 34 }}
          className={`fixed bottom-14 z-[950] w-[min(560px,calc(100vw-16px))] max-h-[calc(100dvh-64px)] overflow-y-auto win-scroll rounded-xl win-flyout border border-slate-300/80 dark:border-white/15 shadow-[0_24px_64px_rgba(0,0,0,0.38)] ${
            leftAlign ? 'left-2' : 'left-1/2 -translate-x-1/2'
          }`}
        >
          <div className="p-5 pb-4">
            {/* Search bar */}
            <div className="relative mb-5">
              <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 dark:text-slate-400" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search apps, projects, achievements, or files"
                className="w-full h-9 pl-10 pr-4 rounded-full bg-white/85 dark:bg-slate-900/70 border border-slate-300/80 dark:border-white/10 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-500 dark:placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
              />
            </div>

            {query.trim() ? (
              <div className="min-h-[290px]">
                <p className="text-xs font-semibold text-slate-600 dark:text-slate-300 mb-3 px-1">
                  Search results
                </p>
                {searchResults.length === 0 ? (
                  <p className="text-xs text-slate-500 dark:text-slate-400 py-10 text-center">
                    No matching apps, folders, or projects found.
                  </p>
                ) : (
                  <div className="space-y-1">
                    {searchResults.map((res) => (
                      <button
                        key={res.id}
                        type="button"
                        onClick={res.onSelect}
                        className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-left hover:bg-slate-200/75 dark:hover:bg-white/10 transition-colors"
                      >
                        <OsIcon name={res.icon} size={26} />
                        <div className="min-w-0 flex-1">
                          <div className="text-xs font-medium text-slate-900 dark:text-slate-100 truncate">
                            {res.title}
                          </div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                            {res.subtitle}
                          </div>
                        </div>
                        <ArrowRight size={13} className="text-slate-400 shrink-0" />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <>
                {/* Pinned Grid */}
                <div className="flex items-center justify-between mb-3 px-1">
                  <span className="text-xs font-semibold text-slate-800 dark:text-slate-100">Pinned</span>
                  <button
                    type="button"
                    onClick={() => {
                      onOpenApp('explorer', { folderId: 'folder-desktop' });
                      onClose();
                    }}
                    className="text-[11px] font-medium px-2.5 py-1 rounded-md bg-slate-200/70 dark:bg-white/10 text-slate-700 dark:text-slate-200 hover:bg-slate-300/70 dark:hover:bg-white/15 transition-colors"
                  >
                    All files
                  </button>
                </div>

                <div className="grid grid-cols-4 sm:grid-cols-6 gap-1.5 mb-5">
                  {PINNED_ITEMS.map((item) => (
                    <button
                      key={item.label}
                      type="button"
                      onClick={() => {
                        onOpenApp(item.appId, item.folderId ? { folderId: item.folderId } : undefined);
                        onClose();
                      }}
                      className="flex flex-col items-center gap-1.5 py-2.5 px-1 rounded-lg hover:bg-slate-200/70 dark:hover:bg-white/10 transition-colors"
                    >
                      <OsIcon name={item.icon} size={30} />
                      <span className="text-[11px] text-slate-800 dark:text-slate-200 truncate w-full text-center">
                        {item.label}
                      </span>
                    </button>
                  ))}
                </div>

                {/* Recommended */}
                <div className="flex items-center justify-between mb-2.5 px-1">
                  <span className="text-xs font-semibold text-slate-800 dark:text-slate-100">Recommended</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      onOpenApp('projects', { projectId: PROJECTS[0].id });
                      onClose();
                    }}
                    className="flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-left hover:bg-slate-200/70 dark:hover:bg-white/10 transition-colors"
                  >
                    <OsIcon name={getAppIconName('projects')} size={24} />
                    <div className="min-w-0">
                      <div className="text-xs font-medium text-slate-900 dark:text-slate-100 truncate">
                        {PROJECTS[0].title}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">Recently viewed</div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      onOpenApp('notepad', { fileId: 'doc-about' });
                      onClose();
                    }}
                    className="flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-left hover:bg-slate-200/70 dark:hover:bg-white/10 transition-colors"
                  >
                    <OsIcon name="text-file" size={24} />
                    <div className="min-w-0">
                      <div className="text-xs font-medium text-slate-900 dark:text-slate-100 truncate">
                        About_Me.txt
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">Documents folder</div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      onOpenApp('games');
                      onClose();
                    }}
                    className="flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-left hover:bg-slate-200/70 dark:hover:bg-white/10 transition-colors"
                  >
                    <OsIcon name="games" size={24} />
                    <div className="min-w-0">
                      <div className="text-xs font-medium text-slate-900 dark:text-slate-100 truncate">
                        Minesweeper & Snake
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">Arcade Games</div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      onOpenApp('achievements');
                      onClose();
                    }}
                    className="flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-left hover:bg-slate-200/70 dark:hover:bg-white/10 transition-colors"
                  >
                    <OsIcon name="achievements" size={24} />
                    <div className="min-w-0">
                      <div className="text-xs font-medium text-slate-900 dark:text-slate-100 truncate">
                        Hackathon & Awards
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">Achievements</div>
                    </div>
                  </button>
                </div>
              </>
            )}
          </div>

          {/* Footer Profile & Power */}
          <div className="relative flex items-center justify-between px-6 py-3 bg-slate-200/50 dark:bg-black/25 border-t border-slate-300/70 dark:border-white/10">
            <button
              type="button"
              onClick={() => {
                onOpenApp('resume');
                onClose();
              }}
              className="flex items-center gap-2.5 rounded-md py-1 px-2 -ml-2 hover:bg-slate-300/60 dark:hover:bg-white/10 transition-colors"
            >
              <img
                src={OWNER_AVATAR_SRC}
                alt={settings.ownerName}
                referrerPolicy="no-referrer"
                className="w-7 h-7 rounded-full object-cover border border-white/40"
              />
              <span className="text-xs font-medium text-slate-900 dark:text-slate-100">
                {settings.ownerName}
              </span>
            </button>

            <div className="relative">
              <button
                type="button"
                aria-label="Power options"
                onClick={() => setShowPowerMenu((p) => !p)}
                className="flex h-8 w-8 items-center justify-center rounded-md text-slate-700 dark:text-slate-200 hover:bg-slate-300/60 dark:hover:bg-white/10 transition-colors"
              >
                <Power size={16} />
              </button>

              <AnimatePresence>
                {showPowerMenu && (
                  <motion.div
                    initial={{ opacity: 0, y: 6, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.96 }}
                    transition={{ duration: 0.14 }}
                    className="absolute right-0 bottom-10 w-36 rounded-lg win-flyout border border-slate-300/80 dark:border-white/15 shadow-xl p-1"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setShowPowerMenu(false);
                        onClose();
                        onLock();
                      }}
                      className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-md text-xs text-slate-800 dark:text-slate-100 hover:bg-slate-200/80 dark:hover:bg-white/10 transition-colors"
                    >
                      <Lock size={13} />
                      <span>Lock</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setShowPowerMenu(false);
                        onClose();
                        onRestart();
                      }}
                      className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-md text-xs text-slate-800 dark:text-slate-100 hover:bg-slate-200/80 dark:hover:bg-white/10 transition-colors"
                    >
                      <RotateCcw size={13} />
                      <span>Restart</span>
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
