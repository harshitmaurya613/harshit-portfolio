import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ACCENT_COLORS,
  DEFAULT_SETTINGS,
  INITIAL_FS_NODES,
  INITIAL_RECYCLE_ITEMS,
  PROJECTS,
  WALLPAPERS,
} from './data/portfolioData';
import {
  AppId,
  FsNode,
  GameId,
  IconSize,
  OsSettings,
  RecycleItem,
  SettingsTab,
  SnapLayout,
  ToastNotice,
  WindowInstance,
} from './types/os';
import { osSounds } from './utils/sound';
import { OsIcon } from './components/OsIcons';
import { getSnapGeometry, WindowFrame } from './components/WindowFrame';
import { Taskbar } from './components/Taskbar';
import { StartMenu } from './components/StartMenu';
import { CalendarFlyout, QuickSettingsFlyout } from './components/SystemFlyouts';
import { ContextMenu } from './components/ContextMenu';
import { TaskViewOverlay } from './components/TaskViewOverlay';
import { LockScreen } from './components/LockScreen';
import { FileExplorerApp } from './components/apps/FileExplorerApp';
import { ProjectsApp } from './components/apps/ProjectsApp';
import { AchievementsApp } from './components/apps/AchievementsApp';
import { GamesApp } from './components/apps/GamesApp';
import { SettingsApp } from './components/apps/SettingsApp';
import { TerminalApp } from './components/apps/TerminalApp';
import { NotepadApp } from './components/apps/NotepadApp';
import { ResumeApp } from './components/apps/ResumeApp';
import { RecycleBinApp } from './components/apps/RecycleBinApp';
import { MusicPlayerApp } from './components/apps/MusicPlayerApp';
import { BrowserApp } from './components/apps/BrowserApp';
import { AiAssistantApp } from './components/apps/AiAssistantApp';
import { MailApp } from './components/apps/MailApp';
import { CameraApp } from './components/apps/CameraApp';
import { GalleryApp } from './components/apps/GalleryApp';
import { MobileShell } from './components/MobileShell';

const STORAGE_SETTINGS_KEY = 'harshit_os_settings_v3';
const STORAGE_FS_KEY = 'harshit_os_fs_v3';

const APP_DEFAULTS: Record<AppId, { title: string; width: number; height: number; minW: number; minH: number }> = {
  explorer: { title: 'File Explorer', width: 880, height: 540, minW: 480, minH: 340 },
  projects: { title: 'Projects Showcase', width: 920, height: 580, minW: 480, minH: 360 },
  achievements: { title: 'Achievements & Milestones', width: 860, height: 560, minW: 440, minH: 340 },
  games: { title: 'Arcade Games', width: 640, height: 580, minW: 360, minH: 460 },
  settings: { title: 'Settings', width: 860, height: 560, minW: 480, minH: 380 },
  terminal: { title: 'Windows Terminal', width: 720, height: 460, minW: 400, minH: 260 },
  notepad: { title: 'Visitor Notes & Notepad', width: 820, height: 580, minW: 400, minH: 360 },
  resume: { title: 'Resume — 2026', width: 800, height: 590, minW: 440, minH: 360 },
  'recycle-bin': { title: 'Recycle Bin', width: 640, height: 440, minW: 380, minH: 280 },
  music: { title: 'Soundify — Music Player', width: 840, height: 580, minW: 460, minH: 400 },
  browser: { title: 'Harshit Browser', width: 940, height: 600, minW: 460, minH: 360 },
  ai: { title: 'Harshit AI', width: 980, height: 620, minW: 440, minH: 420 },
  mail: { title: 'Contact Mail', width: 760, height: 540, minW: 440, minH: 380 },
  camera: { title: 'Camera', width: 720, height: 560, minW: 360, minH: 420 },
  gallery: { title: 'Gallery', width: 880, height: 580, minW: 400, minH: 380 },
};

function loadInitialSettings(): OsSettings {
  try {
    const raw = localStorage.getItem(STORAGE_SETTINGS_KEY);
    if (raw) return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {}
  return DEFAULT_SETTINGS;
}

function loadInitialFs(): FsNode[] {
  try {
    const raw = localStorage.getItem(STORAGE_FS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        const requiredIds = [
          'desk-visitor-notes',
          'desk-music',
          'desk-browser',
          'desk-ai',
          'desk-mail',
          'desk-camera',
          'desk-gallery',
        ];
        const existingIds = new Set(parsed.map((n: FsNode) => n.id));
        const missing = INITIAL_FS_NODES.filter(
          (n) => requiredIds.includes(n.id) && !existingIds.has(n.id)
        );
        return missing.length > 0 ? [...parsed, ...missing] : parsed;
      }
    }
  } catch {}
  return INITIAL_FS_NODES;
}

export default function App() {
  const [settings, setSettings] = useState<OsSettings>(loadInitialSettings);
  const [fsNodes, setFsNodes] = useState<FsNode[]>(loadInitialFs);
  const [recycleItems, setRecycleItems] = useState<RecycleItem[]>(INITIAL_RECYCLE_ITEMS);
  const [isMobile, setIsMobile] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)');
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  const [windows, setWindows] = useState<WindowInstance[]>(() => {
    const vw = typeof window !== 'undefined' ? window.innerWidth : 1280;
    const vh = typeof window !== 'undefined' ? window.innerHeight : 760;
    if (vw < 768) {
      return [];
    }
    const width = Math.min(860, vw - 80);
    const height = Math.min(540, vh - 120);
    return [
      {
        id: 'win-init-explorer',
        appId: 'explorer',
        title: 'File Explorer — Desktop',
        x: Math.max(24, Math.floor((vw - width) / 2) + 40),
        y: Math.max(24, Math.floor((vh - 48 - height) / 2) - 10),
        width,
        height,
        minWidth: 480,
        minHeight: 340,
        zIndex: 10,
        isMinimized: false,
        isMaximized: false,
        snapLayout: 'none',
        payload: { folderId: 'folder-desktop' },
      },
    ];
  });
  const [activeWindowId, setActiveWindowId] = useState<string | null>(() =>
    typeof window !== 'undefined' && window.innerWidth < 768 ? null : 'win-init-explorer'
  );
  const zCounterRef = useRef(12);

  // Desktop UI overlays
  const [startOpen, setStartOpen] = useState(false);
  const [searchTrigger, setSearchTrigger] = useState(0);
  const [quickSettingsOpen, setQuickSettingsOpen] = useState(false);
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [taskViewOpen, setTaskViewOpen] = useState(false);
  const [contextMenu, setContextMenu] = useState<{ x: number; y: number } | null>(null);
  const [selectedDesktopIds, setSelectedDesktopIds] = useState<string[]>([]);
  const [snapPreview, setSnapPreview] = useState<SnapLayout>('none');
  const [locked, setLocked] = useState<boolean>(() => loadInitialSettings().lockEnabled);
  const [restarting, setRestarting] = useState(false);
  const [toasts, setToasts] = useState<ToastNotice[]>([]);

  // Marquee selection box
  const [selectionBox, setSelectionBox] = useState<{
    x: number;
    y: number;
    w: number;
    h: number;
  } | null>(null);

  const desktopRef = useRef<HTMLDivElement>(null);
  const wallpaperRef = useRef<HTMLDivElement>(null);

  // Persist settings and virtual filesystem
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_SETTINGS_KEY, JSON.stringify(settings));
    } catch {}
  }, [settings]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_FS_KEY, JSON.stringify(fsNodes));
    } catch {}
  }, [fsNodes]);

  // Apply Tailwind v4 .dark class and dynamic --accent CSS custom properties
  useEffect(() => {
    const root = document.documentElement;
    if (settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    const accent = ACCENT_COLORS.find((a) => a.id === settings.accentId) ?? ACCENT_COLORS[0];
    root.style.setProperty('--accent', settings.theme === 'dark' ? accent.darkHex : accent.lightHex);
    root.style.setProperty(
      '--accent-hover',
      settings.theme === 'dark' ? accent.darkHover : accent.lightHover
    );
    root.style.setProperty(
      '--accent-soft',
      settings.theme === 'dark' ? `${accent.darkHex}2e` : `${accent.lightHex}1f`
    );
    root.style.setProperty('--accent-contrast', settings.theme === 'dark' ? '#0f172a' : '#ffffff');
  }, [settings.theme, settings.accentId]);

  // GSAP Desktop Entrance Choreography
  useEffect(() => {
    if (settings.reducedMotion) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        wallpaperRef.current,
        { scale: 1.05, opacity: 0.7 },
        { scale: 1, opacity: 1, duration: 1.0, ease: 'power3.out' }
      );
      gsap.fromTo(
        '.desktop-icon-tile',
        { y: 16, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.45, stagger: 0.04, ease: 'power2.out', clearProps: 'transform' }
      );
      gsap.fromTo(
        '#os-taskbar',
        { y: 48, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.5, ease: 'power3.out', delay: 0.08, clearProps: 'transform' }
      );
    }, desktopRef);
    return () => ctx.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const pushToast = useCallback(
    (title: string, message: string) => {
      if (settings.focusAssist) return;
      const id = `toast-${Date.now()}-${Math.random()}`;
      setToasts((prev) => [...prev.slice(-2), { id, title, message }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3200);
    },
    [settings.focusAssist]
  );

  const updateSettings = useCallback((patch: Partial<OsSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  const closeAllFlyouts = useCallback(() => {
    setStartOpen(false);
    setQuickSettingsOpen(false);
    setCalendarOpen(false);
    setContextMenu(null);
  }, []);

  const focusWindow = useCallback((id: string) => {
    zCounterRef.current += 1;
    const nextZ = zCounterRef.current;
    setWindows((prev) =>
      prev.map((w) => (w.id === id ? { ...w, zIndex: nextZ, isMinimized: false } : w))
    );
    setActiveWindowId(id);
  }, []);

  const openApp = useCallback(
    (
      appId: AppId,
      payload?: {
        folderId?: string;
        fileId?: string;
        projectId?: string;
        settingsTab?: SettingsTab;
        gameId?: GameId;
        notepadMode?: 'guestbook' | 'editor';
        openCertPdf?: boolean;
      }
    ) => {
      closeAllFlyouts();
      setTaskViewOpen(false);
      osSounds.open(settings.soundEnabled, settings.volume);

      setWindows((prev) => {
        // Reuse existing non-notepad/non-explorer window for clean UX
        if (appId !== 'explorer' && appId !== 'notepad') {
          const existing = prev.find((w) => w.appId === appId);
          if (existing) {
            zCounterRef.current += 1;
            const nextZ = zCounterRef.current;
            setActiveWindowId(existing.id);
            return prev.map((w) =>
              w.id === existing.id
                ? {
                    ...w,
                    zIndex: nextZ,
                    isMinimized: false,
                    payload: payload ? { ...w.payload, ...payload } : w.payload,
                  }
                : w
            );
          }
        }

        const def = APP_DEFAULTS[appId];
        const vw = window.innerWidth;
        const vh = window.innerHeight - 48;
        const offset = (prev.length % 6) * 24;
        const width = Math.min(def.width, vw - 32);
        const height = Math.min(def.height, vh - 24);
        const x = Math.max(12, Math.min(vw - width - 12, Math.floor((vw - width) / 2) - 40 + offset));
        const y = Math.max(12, Math.min(vh - height - 12, Math.floor((vh - height) / 2) - 16 + offset));

        zCounterRef.current += 1;
        const id = `win-${appId}-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
        const customTitle =
          appId === 'explorer' && payload?.folderId
            ? `File Explorer — ${fsNodes.find((n) => n.id === payload.folderId)?.name ?? 'Folder'}`
            : appId === 'notepad' && payload?.fileId
            ? `${fsNodes.find((n) => n.id === payload.fileId)?.name ?? 'Note'} — Notepad`
            : appId === 'notepad' && payload?.notepadMode === 'guestbook'
            ? 'Visitor Notes & Feedback'
            : def.title;

        setActiveWindowId(id);
        return [
          ...prev,
          {
            id,
            appId,
            title: customTitle,
            x,
            y,
            width,
            height,
            minWidth: def.minW,
            minHeight: def.minH,
            zIndex: zCounterRef.current,
            isMinimized: false,
            isMaximized: false,
            snapLayout: 'none',
            payload,
          },
        ];
      });
    },
    [closeAllFlyouts, fsNodes, settings.soundEnabled, settings.volume]
  );

  const closeWindow = useCallback(
    (id: string) => {
      osSounds.close(settings.soundEnabled, settings.volume);
      setWindows((prev) => prev.filter((w) => w.id !== id));
      setActiveWindowId((curr) => (curr === id ? null : curr));
    },
    [settings.soundEnabled, settings.volume]
  );

  const minimizeWindow = useCallback((id: string) => {
    setWindows((prev) => prev.map((w) => (w.id === id ? { ...w, isMinimized: true } : w)));
    setActiveWindowId((curr) => (curr === id ? null : curr));
  }, []);

  const maximizeToggle = useCallback((id: string) => {
    setWindows((prev) =>
      prev.map((w) =>
        w.id === id
          ? {
              ...w,
              isMaximized: !w.isMaximized,
              snapLayout: !w.isMaximized ? 'maximize' : 'none',
            }
          : w
      )
    );
  }, []);

  const snapWindow = useCallback((id: string, layout: SnapLayout) => {
    setWindows((prev) =>
      prev.map((w) =>
        w.id === id
          ? {
              ...w,
              snapLayout: layout,
              isMaximized: layout === 'maximize',
            }
          : w
      )
    );
  }, []);

  const moveResizeWindow = useCallback(
    (id: string, rect: Partial<Pick<WindowInstance, 'x' | 'y' | 'width' | 'height'>>) => {
      setWindows((prev) => prev.map((w) => (w.id === id ? { ...w, ...rect } : w)));
    },
    []
  );

  const handleTaskbarAppClick = useCallback(
    (appId: AppId) => {
      closeAllFlyouts();
      const matching = windows.filter((w) => w.appId === appId);
      if (matching.length === 0) {
        openApp(appId);
        return;
      }
      const top = matching.reduce((a, b) => (a.zIndex > b.zIndex ? a : b));
      if (top.id === activeWindowId && !top.isMinimized) {
        minimizeWindow(top.id);
      } else {
        focusWindow(top.id);
      }
    },
    [windows, activeWindowId, closeAllFlyouts, openApp, minimizeWindow, focusWindow]
  );

  const handleOpenFsNode = useCallback(
    (node: FsNode) => {
      if (node.type === 'folder') {
        openApp('explorer', { folderId: node.id });
      } else if (node.type === 'app' && node.appId) {
        if (node.id === 'desk-visitor-notes') {
          openApp('notepad', { notepadMode: 'guestbook' });
        } else {
          openApp(node.appId);
        }
      } else if (node.type === 'project') {
        openApp('projects', { projectId: node.projectId });
      } else if (node.type === 'certificate') {
        openApp('achievements', { openCertPdf: true });
      } else if (node.type === 'achievement') {
        openApp('achievements');
      } else if (node.type === 'text') {
        openApp('notepad', { fileId: node.id, notepadMode: 'editor' });
      }
    },
    [openApp]
  );

  const handleCreateFolder = useCallback(
    (parentId: string, customName?: string) => {
      const existingNames = new Set(
        fsNodes.filter((n) => n.parentId === parentId).map((n) => n.name)
      );
      let name = customName || 'New Folder';
      let counter = 2;
      while (existingNames.has(name)) {
        name = `${customName || 'New Folder'} (${counter})`;
        counter++;
      }
      const newFolder: FsNode = {
        id: `folder-custom-${Date.now()}`,
        parentId,
        name,
        type: 'folder',
        icon: 'folder-blue',
        dateModified: 'Just now',
        sizeLabel: '0 items',
        isDesktop: parentId === 'folder-desktop',
      };
      setFsNodes((prev) => [...prev, newFolder]);
      pushToast('Folder created', `"${name}" was added to ${parentId === 'folder-desktop' ? 'Desktop' : 'current folder'}.`);
    },
    [fsNodes, pushToast]
  );

  const handleSaveNote = useCallback(
    (fileId: string | null, name: string, content: string) => {
      const safeName = name.endsWith('.txt') || name.endsWith('.md') ? name : `${name}.txt`;
      const sizeLabel = `${Math.max(1, Math.ceil(content.length / 1024))} KB`;
      if (fileId && fsNodes.some((n) => n.id === fileId)) {
        setFsNodes((prev) =>
          prev.map((n) =>
            n.id === fileId ? { ...n, name: safeName, content, sizeLabel, dateModified: 'Just now' } : n
          )
        );
      } else {
        const newNode: FsNode = {
          id: `doc-user-${Date.now()}`,
          parentId: 'folder-documents',
          name: safeName,
          type: 'text',
          icon: 'text-file',
          dateModified: 'Just now',
          sizeLabel,
          content,
        };
        setFsNodes((prev) => [...prev, newNode]);
      }
      pushToast('Note saved', `"${safeName}" saved to Documents.`);
    },
    [fsNodes, pushToast]
  );

  const handleRestoreRecycle = useCallback(
    (id: string) => {
      const item = recycleItems.find((i) => i.id === id);
      if (!item) return;
      setRecycleItems((prev) => prev.filter((i) => i.id !== id));
      setFsNodes((prev) => [
        ...prev,
        {
          id: `restored-${Date.now()}`,
          parentId: 'folder-documents',
          name: item.name,
          type: 'text',
          icon: 'text-file',
          dateModified: 'Restored',
          sizeLabel: item.sizeLabel,
          content: item.content,
        },
      ]);
      pushToast('File restored', `"${item.name}" moved back to Documents.`);
    },
    [recycleItems, pushToast]
  );

  const handleRefreshDesktop = useCallback(() => {
    osSounds.click(settings.soundEnabled, settings.volume);
    if (!settings.reducedMotion) {
      gsap.fromTo(
        '.desktop-icon-tile',
        { opacity: 0.25, y: 6 },
        { opacity: 1, y: 0, duration: 0.35, stagger: 0.025, ease: 'power2.out', clearProps: 'transform' }
      );
    }
    pushToast('Desktop refreshed', 'All icons and folders are up to date.');
  }, [pushToast, settings.reducedMotion, settings.soundEnabled, settings.volume]);

  const handleSortDesktop = useCallback(
    (by: 'name' | 'type') => {
      setFsNodes((prev) => {
        const desktop = prev.filter((n) => n.isDesktop);
        const others = prev.filter((n) => !n.isDesktop);
        const sorted = [...desktop].sort((a, b) =>
          by === 'name' ? a.name.localeCompare(b.name) : a.type.localeCompare(b.type)
        );
        return [...sorted, ...others];
      });
      pushToast('Sorted icons', `Desktop arranged by ${by}.`);
    },
    [pushToast]
  );

  const handleRestart = useCallback(() => {
    setRestarting(true);
    window.setTimeout(() => {
      setRestarting(false);
      setLocked(true);
    }, 1800);
  }, []);

  const handleResetDefaults = useCallback(() => {
    setSettings(DEFAULT_SETTINGS);
    setFsNodes(INITIAL_FS_NODES);
    setRecycleItems(INITIAL_RECYCLE_ITEMS);
    try {
      localStorage.removeItem(STORAGE_SETTINGS_KEY);
      localStorage.removeItem(STORAGE_FS_KEY);
    } catch {}
    pushToast('Defaults restored', 'Theme, wallpaper, and dummy folders reset.');
  }, [pushToast]);

  // Keyboard shortcuts
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeAllFlyouts();
        setTaskViewOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [closeAllFlyouts]);

  // Marquee drag box on empty desktop
  const handleDesktopPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('.desktop-icon-tile')) return;
    closeAllFlyouts();
    setSelectedDesktopIds([]);

    if (e.button !== 0 || window.innerWidth < 768) return;
    const startX = e.clientX;
    const startY = e.clientY;

    const onMove = (ev: PointerEvent) => {
      const x = Math.min(startX, ev.clientX);
      const y = Math.min(startY, ev.clientY);
      const w = Math.abs(ev.clientX - startX);
      const h = Math.abs(ev.clientY - startY);
      if (w > 6 || h > 6) setSelectionBox({ x, y, w, h });
    };
    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      setSelectionBox(null);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  const wallpaper = useMemo(
    () => WALLPAPERS.find((w) => w.id === settings.wallpaperId) ?? WALLPAPERS[0],
    [settings.wallpaperId]
  );

  const desktopNodes = useMemo(() => fsNodes.filter((n) => n.isDesktop), [fsNodes]);
  const folderCount = useMemo(() => fsNodes.filter((n) => n.type === 'folder').length, [fsNodes]);
  const fileCount = useMemo(() => fsNodes.filter((n) => n.type !== 'folder').length, [fsNodes]);

  const iconSizing: Record<IconSize, { box: string; icon: number }> = {
    small: { box: 'w-full md:w-[76px]', icon: 34 },
    medium: { box: 'w-full md:w-[86px]', icon: 42 },
    large: { box: 'w-full md:w-[98px]', icon: 50 },
  };

  const renderWindowContent = (win: WindowInstance) => {
    switch (win.appId) {
      case 'explorer':
        return (
          <FileExplorerApp
            fsNodes={fsNodes}
            initialFolderId={win.payload?.folderId}
            onOpenNode={handleOpenFsNode}
            onCreateFolder={handleCreateFolder}
            onOpenRecycleBin={() => openApp('recycle-bin')}
          />
        );
      case 'projects':
        return <ProjectsApp initialProjectId={win.payload?.projectId} />;
      case 'achievements':
        return <AchievementsApp initialOpenCert={win.payload?.openCertPdf} />;
      case 'games':
        return (
          <GamesApp
            settings={settings}
            initialGameId={win.payload?.gameId}
            onUpdateSettings={updateSettings}
          />
        );
      case 'settings':
        return (
          <SettingsApp
            settings={settings}
            initialTab={win.payload?.settingsTab}
            projectCount={PROJECTS.length}
            folderCount={folderCount}
            fileCount={fileCount}
            onUpdateSettings={updateSettings}
            onResetDefaults={handleResetDefaults}
          />
        );
      case 'terminal':
        return (
          <TerminalApp
            settings={settings}
            fsNodes={fsNodes}
            onOpenApp={openApp}
            onSetTheme={(theme) => updateSettings({ theme })}
          />
        );
      case 'notepad': {
        const fileNode = win.payload?.fileId
          ? fsNodes.find((n) => n.id === win.payload!.fileId)
          : undefined;
        return (
          <NotepadApp
            fileNode={fileNode}
            initialMode={win.payload?.notepadMode ?? 'guestbook'}
            settings={settings}
            onSaveFile={handleSaveNote}
          />
        );
      }
      case 'resume':
        return <ResumeApp settings={settings} />;
      case 'recycle-bin':
        return (
          <RecycleBinApp
            items={recycleItems}
            onRestore={handleRestoreRecycle}
            onEmpty={() => {
              setRecycleItems([]);
              pushToast('Recycle Bin emptied', 'All temporary deleted files removed.');
            }}
          />
        );
      case 'music':
        return <MusicPlayerApp settings={settings} onUpdateSettings={updateSettings} />;
      case 'browser':
        return <BrowserApp onOpenApp={openApp} />;
      case 'ai':
        return <AiAssistantApp settings={settings} onOpenApp={openApp} />;
      case 'mail':
        return <MailApp settings={settings} />;
      case 'camera':
        return (
          <CameraApp
            settings={settings}
            onUpdateSettings={updateSettings}
            onOpenGallery={() => openApp('gallery')}
            onNotify={pushToast}
          />
        );
      case 'gallery':
        return (
          <GalleryApp
            settings={settings}
            onUpdateSettings={updateSettings}
            onOpenCamera={() => openApp('camera')}
            onNotify={pushToast}
          />
        );
    }
  };

  const snapRect = snapPreview !== 'none' ? getSnapGeometry(snapPreview) : null;

  return (
    <div
      ref={desktopRef}
      onContextMenu={(e) => {
        e.preventDefault();
        closeAllFlyouts();
        setContextMenu({ x: e.clientX, y: e.clientY });
      }}
      onPointerDown={handleDesktopPointerDown}
      className="relative w-full h-full overflow-hidden select-none bg-slate-950"
    >
      {/* Active Wallpaper Background */}
      <div
        ref={wallpaperRef}
        className="absolute inset-0 overflow-hidden bg-slate-950 transition-[filter] duration-300"
        style={{ filter: `brightness(${settings.brightness}%)` }}
      >
        {!settings.customWallpaper && wallpaper.videoSrc ? (
          <video
            src={wallpaper.videoSrc}
            autoPlay
            loop
            muted={settings.wallpaperMuted}
            playsInline
            className="w-full h-full object-cover"
          />
        ) : (
          <div
            className="w-full h-full bg-cover bg-center"
            style={
              settings.customWallpaper
                ? { backgroundImage: `url(${settings.customWallpaper})` }
                : wallpaper.src
                ? { backgroundImage: `url(${wallpaper.src})` }
                : { background: wallpaper.cssBackground }
            }
          />
        )}
      </div>

      {/* Night light warm overlay */}
      {settings.nightLight && (
        <div className="pointer-events-none fixed inset-0 z-[1500] bg-amber-400/15 mix-blend-multiply" />
      )}

      {/* Subtle scrim so desktop icon text always reads clearly */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/20 via-transparent to-black/30" />

      {isMobile ? (
        <MobileShell
          settings={settings}
          windows={windows}
          activeWindowId={activeWindowId}
          onOpenApp={(appId) => openApp(appId)}
          onFocusWindow={focusWindow}
          onCloseWindow={closeWindow}
          onGoHome={() => {
            if (activeWindowId) {
              minimizeWindow(activeWindowId);
            }
          }}
          onUpdateSettings={updateSettings}
          onLock={() => setLocked(true)}
          renderAppContent={renderWindowContent}
        />
      ) : (
        <>
      {/* Desktop Icon Grid */}
      <div className="relative z-10 h-[calc(100%-48px)] p-4 flex flex-col flex-wrap w-fit max-w-full overflow-x-auto overflow-y-hidden gap-2 content-start [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {desktopNodes.map((node) => {
          const isSelected = selectedDesktopIds.includes(node.id);
          const sz = iconSizing[settings.iconSize];
          return (
            <button
              key={node.id}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                closeAllFlyouts();
                setSelectedDesktopIds([node.id]);
                // Single-tap open on touch/mobile widths for effortless usability
                if (window.innerWidth < 768) {
                  handleOpenFsNode(node);
                }
              }}
              onDoubleClick={(e) => {
                e.stopPropagation();
                handleOpenFsNode(node);
              }}
              className={`desktop-icon-tile ${sz.box} flex flex-col items-center gap-1.5 py-2.5 px-1.5 rounded-lg border transition-colors ${
                isSelected
                  ? 'bg-white/20 border-white/35 backdrop-blur-sm'
                  : 'border-transparent hover:bg-white/12'
              }`}
            >
              <OsIcon name={node.icon} size={sz.icon} />
              <span className="text-[11px] font-medium text-white desktop-icon-label text-center leading-tight line-clamp-2 break-words w-full">
                {node.name}
              </span>
            </button>
          );
        })}
      </div>

      {/* Marquee Selection Rectangle */}
      {selectionBox && (
        <div
          style={{
            left: selectionBox.x,
            top: selectionBox.y,
            width: selectionBox.w,
            height: selectionBox.h,
          }}
          className="fixed z-20 pointer-events-none rounded-sm border border-sky-400/90 bg-sky-400/20"
        />
      )}

      {/* Window Snap Preview Guide */}
      <AnimatePresence>
        {snapRect && (
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.14 }}
            style={{
              left: snapRect.x + 6,
              top: snapRect.y + 6,
              width: snapRect.width - 12,
              height: snapRect.height - 12,
            }}
            className="fixed z-[850] pointer-events-none rounded-xl border-2 border-[var(--accent)] bg-[var(--accent-soft)] backdrop-blur-md"
          />
        )}
      </AnimatePresence>

      {/* Active Windows Layer */}
      <AnimatePresence>
        {windows.map((win) => (
          <WindowFrame
            key={win.id}
            win={win}
            isActive={win.id === activeWindowId}
            reducedMotion={settings.reducedMotion}
            onFocus={focusWindow}
            onClose={closeWindow}
            onMinimize={minimizeWindow}
            onMaximizeToggle={maximizeToggle}
            onSnap={snapWindow}
            onMoveResize={moveResizeWindow}
            onSnapPreviewChange={setSnapPreview}
          >
            {renderWindowContent(win)}
          </WindowFrame>
        ))}
      </AnimatePresence>

      {/* Desktop Right-Click Context Menu */}
      <ContextMenu
        menu={contextMenu}
        iconSize={settings.iconSize}
        onClose={() => setContextMenu(null)}
        onChangeIconSize={(iconSize) => updateSettings({ iconSize })}
        onSort={handleSortDesktop}
        onRefresh={handleRefreshDesktop}
        onNewFolder={() => handleCreateFolder('folder-desktop')}
        onOpenDisplay={() => openApp('settings', { settingsTab: 'system' })}
        onOpenPersonalize={() => openApp('settings', { settingsTab: 'personalization' })}
        onOpenTerminal={() => openApp('terminal')}
        onOpenAbout={() => openApp('settings', { settingsTab: 'about' })}
      />

      {/* Start Menu */}
      <StartMenu
        open={startOpen}
        focusSearchTrigger={searchTrigger}
        settings={settings}
        onClose={() => setStartOpen(false)}
        onOpenApp={openApp}
        onLock={() => setLocked(true)}
        onRestart={handleRestart}
      />

      {/* System Tray Flyouts */}
      <QuickSettingsFlyout
        open={quickSettingsOpen}
        settings={settings}
        onUpdateSettings={updateSettings}
        onOpenSettings={(settingsTab) => openApp('settings', { settingsTab })}
        onClose={() => setQuickSettingsOpen(false)}
      />
      <CalendarFlyout open={calendarOpen} reducedMotion={settings.reducedMotion} />

      {/* Task View Switcher Overlay */}
      <TaskViewOverlay
        open={taskViewOpen}
        windows={windows}
        onClose={() => setTaskViewOpen(false)}
        onSelectWindow={focusWindow}
        onCloseWindow={closeWindow}
      />

      {/* Toast Notifications */}
      <div className="fixed right-3 bottom-16 z-[960] flex flex-col gap-2 pointer-events-none">
        <AnimatePresence>
          {toasts.map((t) => (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 40 }}
              transition={{ duration: 0.2 }}
              className="w-72 rounded-xl win-flyout border border-slate-300/80 dark:border-white/15 shadow-xl px-4 py-3 text-xs pointer-events-auto"
            >
              <div className="font-semibold text-slate-900 dark:text-white">{t.title}</div>
              <div className="text-slate-600 dark:text-slate-300 mt-0.5">{t.message}</div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Taskbar */}
      <Taskbar
        settings={settings}
        windows={windows}
        activeWindowId={activeWindowId}
        startOpen={startOpen}
        quickSettingsOpen={quickSettingsOpen}
        calendarOpen={calendarOpen}
        taskViewOpen={taskViewOpen}
        onToggleStart={() => {
          setQuickSettingsOpen(false);
          setCalendarOpen(false);
          setContextMenu(null);
          setTaskViewOpen(false);
          setStartOpen((o) => !o);
        }}
        onOpenSearch={() => {
          setQuickSettingsOpen(false);
          setCalendarOpen(false);
          setContextMenu(null);
          setTaskViewOpen(false);
          setStartOpen(true);
          setSearchTrigger((n) => n + 1);
        }}
        onToggleTaskView={() => {
          closeAllFlyouts();
          setTaskViewOpen((o) => !o);
        }}
        onToggleQuickSettings={() => {
          setStartOpen(false);
          setCalendarOpen(false);
          setContextMenu(null);
          setTaskViewOpen(false);
          setQuickSettingsOpen((o) => !o);
        }}
        onToggleCalendar={() => {
          setStartOpen(false);
          setQuickSettingsOpen(false);
          setContextMenu(null);
          setTaskViewOpen(false);
          setCalendarOpen((o) => !o);
        }}
        onTaskbarAppClick={handleTaskbarAppClick}
        onToggleTheme={() =>
          updateSettings({ theme: settings.theme === 'dark' ? 'light' : 'dark' })
        }
        onLock={() => setLocked(true)}
        onShowDesktop={() => {
          closeAllFlyouts();
          setTaskViewOpen(false);
          setWindows((prev) => prev.map((w) => ({ ...w, isMinimized: true })));
          setActiveWindowId(null);
        }}
      />
        </>
      )}

      {/* Lock Screen / Restart Screen */}
      <LockScreen
        locked={locked}
        restarting={restarting}
        isMobile={isMobile}
        settings={settings}
        onUnlock={() => {
          osSounds.chime(settings.soundEnabled, settings.volume);
          setLocked(false);
        }}
      />
    </div>
  );
}
