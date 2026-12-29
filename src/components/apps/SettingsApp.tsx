import React, { useRef, useState } from 'react';
import {
  Monitor,
  Palette,
  Volume2,
  HardDrive,
  Info,
  Sun,
  Moon,
  Check,
  RotateCcw,
  Upload,
  Lock,
  Trash2,
} from 'lucide-react';
import { ACCENT_COLORS, OWNER_AVATAR_SRC, WALLPAPERS } from '../../data/portfolioData';
import { IconSize, OsSettings, SettingsTab, TaskbarAlign } from '../../types/os';
import { osSounds } from '../../utils/sound';

interface SettingsAppProps {
  settings: OsSettings;
  initialTab?: SettingsTab;
  projectCount: number;
  folderCount: number;
  fileCount: number;
  onUpdateSettings: (patch: Partial<OsSettings>) => void;
  onResetDefaults: () => void;
}

const NAV_ITEMS: { id: SettingsTab; label: string; icon: React.ComponentType<{ size?: number }> }[] = [
  { id: 'system', label: 'System', icon: Monitor },
  { id: 'personalization', label: 'Personalization', icon: Palette },
  { id: 'sound', label: 'Sound', icon: Volume2 },
  { id: 'storage', label: 'Storage', icon: HardDrive },
  { id: 'about', label: 'About', icon: Info },
];

export const SettingsApp: React.FC<SettingsAppProps> = ({
  settings,
  initialTab = 'personalization',
  projectCount,
  folderCount,
  fileCount,
  onUpdateSettings,
  onResetDefaults,
}) => {
  const [tab, setTab] = useState<SettingsTab>(initialTab);
  const [wallpaperUrlInput, setWallpaperUrlInput] = useState('');
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleWallpaperUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setUploadError('Please select a valid image file (JPG, PNG, or WebP).');
      return;
    }
    setUploadError(null);
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : null;
      if (!result) return;
      // Downscale large images so they fit comfortably inside localStorage
      const img = new Image();
      img.onload = () => {
        const maxW = 1920;
        const scale = Math.min(1, maxW / img.width);
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          const compressed = canvas.toDataURL('image/jpeg', 0.82);
          onUpdateSettings({ customWallpaper: compressed });
        } else {
          onUpdateSettings({ customWallpaper: result });
        }
      };
      img.src = result;
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleApplyWallpaperUrl = (e: React.FormEvent) => {
    e.preventDefault();
    const url = wallpaperUrlInput.trim();
    if (!url || (!url.startsWith('http://') && !url.startsWith('https://') && !url.startsWith('data:image/'))) {
      setUploadError('Please paste a valid https:// image URL.');
      return;
    }
    setUploadError(null);
    onUpdateSettings({ customWallpaper: url });
    setWallpaperUrlInput('');
  };

  return (
    <div className="flex flex-col sm:flex-row h-full">
      {/* Sidebar */}
      <aside className="sm:w-52 shrink-0 border-b sm:border-b-0 sm:border-r border-slate-200 dark:border-white/10 p-3 bg-slate-50/60 dark:bg-white/[0.015]">
        <div className="flex items-center gap-2.5 px-2 pb-4 mb-2 border-b border-slate-200 dark:border-white/10">
          <img
            src={OWNER_AVATAR_SRC}
            alt={settings.ownerName}
            referrerPolicy="no-referrer"
            className="w-9 h-9 rounded-full object-cover shrink-0 border border-slate-300/60 dark:border-white/15"
          />
          <div className="min-w-0">
            <div className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
              {settings.ownerName}
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
              Local Administrator
            </div>
          </div>
        </div>

        <nav className="flex sm:flex-col gap-1 overflow-x-auto">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`flex items-center gap-2.5 px-3 py-2 rounded-md text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                    : 'text-slate-700 dark:text-slate-200 hover:bg-slate-200/70 dark:hover:bg-white/10'
                }`}
              >
                <Icon size={15} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </aside>

      {/* Main Content */}
      <div className="flex-1 min-w-0 overflow-y-auto win-scroll p-6">
        <div className="max-w-2xl space-y-6">
          {tab === 'personalization' && (
            <>
              <div>
                <h1 className="text-xl font-semibold text-slate-900 dark:text-white">
                  Personalization
                </h1>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Customize wallpaper, light or dark theme, accent color, and taskbar layout.
                </p>
              </div>

              {/* Theme switch */}
              <div className="p-4 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/[0.03] flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="text-sm font-medium text-slate-900 dark:text-white">Color mode</h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Choose between light and dark frosted window surfaces.
                  </p>
                </div>
                <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-white/5">
                  <button
                    type="button"
                    onClick={() => onUpdateSettings({ theme: 'light' })}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                      settings.theme === 'light'
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    <Sun size={13} />
                    <span>Light</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onUpdateSettings({ theme: 'dark' })}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                      settings.theme === 'dark'
                        ? 'bg-slate-700 text-white shadow-sm'
                        : 'text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    <Moon size={13} />
                    <span>Dark</span>
                  </button>
                </div>
              </div>

              {/* Wallpapers */}
              <div className="p-4 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/[0.03] space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-sm font-medium text-slate-900 dark:text-white">
                    Desktop wallpaper
                  </h2>
                  <div className="flex items-center gap-2">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleWallpaperUpload}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[var(--accent)] text-[var(--accent-contrast)] text-xs font-medium hover:opacity-90 transition-opacity"
                    >
                      <Upload size={13} />
                      <span>Upload own image</span>
                    </button>
                    {settings.customWallpaper && (
                      <button
                        type="button"
                        onClick={() => onUpdateSettings({ customWallpaper: null })}
                        className="flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-slate-300 dark:border-white/15 text-xs text-rose-600 dark:text-rose-400 hover:bg-rose-500/10"
                      >
                        <Trash2 size={12} />
                        <span>Remove</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* Custom image preview if set */}
                {settings.customWallpaper && (
                  <div className="relative rounded-lg overflow-hidden border-2 border-[var(--accent)] h-28 bg-slate-900">
                    <img
                      src={settings.customWallpaper}
                      alt="Custom uploaded wallpaper"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute bottom-0 inset-x-0 px-3 py-1.5 bg-black/55 text-[11px] font-medium text-white flex items-center justify-between">
                      <span>Custom Wallpaper Active</span>
                      <Check size={13} className="text-emerald-400" />
                    </div>
                  </div>
                )}

                {/* Paste URL option */}
                <form onSubmit={handleApplyWallpaperUrl} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={wallpaperUrlInput}
                    onChange={(e) => setWallpaperUrlInput(e.target.value)}
                    placeholder="Or paste an image URL (https://...)"
                    className="flex-1 h-8 px-3 rounded-md bg-slate-50 dark:bg-slate-900/70 border border-slate-300 dark:border-white/15 text-xs focus:outline-none focus:ring-1 focus:ring-[var(--accent)]"
                  />
                  <button
                    type="submit"
                    className="h-8 px-3 rounded-md border border-slate-300 dark:border-white/15 text-xs font-medium hover:bg-slate-100 dark:hover:bg-white/10"
                  >
                    Apply URL
                  </button>
                </form>

                {uploadError && (
                  <p className="text-[11px] text-rose-600 dark:text-rose-400">{uploadError}</p>
                )}

                {/* Live Video Audio Toggle */}
                {WALLPAPERS.find((w) => w.id === settings.wallpaperId)?.videoSrc && !settings.customWallpaper && (
                  <div className="flex items-center justify-between px-3 py-2 rounded-lg bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs">
                    <span className="font-medium text-slate-700 dark:text-slate-200">
                      Live video wallpaper sound
                    </span>
                    <button
                      type="button"
                      onClick={() => onUpdateSettings({ wallpaperMuted: !settings.wallpaperMuted })}
                      className="px-3 py-1 rounded-md bg-[var(--accent)] text-[var(--accent-contrast)] font-medium text-[11px]"
                    >
                      {settings.wallpaperMuted ? 'Muted (click for sound)' : 'Sound On'}
                    </button>
                  </div>
                )}

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {WALLPAPERS.map((wp) => {
                    const active = !settings.customWallpaper && settings.wallpaperId === wp.id;
                    return (
                      <button
                        key={wp.id}
                        type="button"
                        onClick={() => onUpdateSettings({ wallpaperId: wp.id, customWallpaper: null })}
                        className={`group relative rounded-lg overflow-hidden border-2 transition-colors text-left ${
                          active
                            ? 'border-[var(--accent)]'
                            : 'border-slate-200 dark:border-white/10 hover:border-slate-400 dark:hover:border-white/30'
                        }`}
                      >
                        <div className="h-20 w-full bg-slate-900">
                          {wp.videoSrc ? (
                            <video
                              src={wp.videoSrc}
                              muted
                              loop
                              autoPlay
                              playsInline
                              className="w-full h-full object-cover"
                            />
                          ) : wp.src ? (
                            <img
                              src={wp.src}
                              alt={wp.name}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full" style={{ background: wp.cssBackground }} />
                          )}
                        </div>
                        <div className="px-2 py-1.5 text-[11px] font-medium text-slate-800 dark:text-slate-100 bg-white dark:bg-slate-900/90 flex items-center justify-between">
                          <span className="truncate">{wp.name}</span>
                          {active && <Check size={12} className="text-[var(--accent)] shrink-0" />}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Accent Colors */}
              <div className="p-4 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/[0.03]">
                <h2 className="text-sm font-medium text-slate-900 dark:text-white mb-3">
                  Accent color
                </h2>
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
                  {ACCENT_COLORS.map((color) => {
                    const active = settings.accentId === color.id;
                    const swatch = settings.theme === 'dark' ? color.darkHex : color.lightHex;
                    return (
                      <button
                        key={color.id}
                        type="button"
                        onClick={() => onUpdateSettings({ accentId: color.id })}
                        title={color.name}
                        className={`flex flex-col items-center gap-1.5 p-2 rounded-lg border transition-colors ${
                          active
                            ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                            : 'border-transparent hover:bg-slate-100 dark:hover:bg-white/5'
                        }`}
                      >
                        <div
                          className="w-7 h-7 rounded-full flex items-center justify-center shadow-sm"
                          style={{ backgroundColor: swatch }}
                        >
                          {active && (
                            <Check
                              size={14}
                              className={settings.theme === 'dark' ? 'text-slate-950' : 'text-white'}
                            />
                          )}
                        </div>
                        <span className="text-[10px] text-slate-600 dark:text-slate-300 truncate w-full text-center">
                          {color.name.split(' ')[1]}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Taskbar & Desktop icons */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/[0.03]">
                  <h2 className="text-sm font-medium text-slate-900 dark:text-white mb-2">
                    Taskbar alignment
                  </h2>
                  <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-white/5">
                    {(['center', 'left'] as TaskbarAlign[]).map((align) => (
                      <button
                        key={align}
                        type="button"
                        onClick={() => onUpdateSettings({ taskbarAlign: align })}
                        className={`flex-1 py-1.5 rounded-md text-xs font-medium capitalize transition-colors ${
                          settings.taskbarAlign === align
                            ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm'
                            : 'text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        {align}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="p-4 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/[0.03]">
                  <h2 className="text-sm font-medium text-slate-900 dark:text-white mb-2">
                    Desktop icon size
                  </h2>
                  <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-white/5">
                    {(['small', 'medium', 'large'] as IconSize[]).map((sz) => (
                      <button
                        key={sz}
                        type="button"
                        onClick={() => onUpdateSettings({ iconSize: sz })}
                        className={`flex-1 py-1.5 rounded-md text-xs font-medium capitalize transition-colors ${
                          settings.iconSize === sz
                            ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm'
                            : 'text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        {sz}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </>
          )}

          {tab === 'system' && (
            <>
              <div>
                <h1 className="text-xl font-semibold text-slate-900 dark:text-white">System</h1>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Display brightness, night light filter, focus mode, and animation preferences.
                </p>
              </div>

              <div className="p-4 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/[0.03] space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-slate-900 dark:text-white">Brightness</span>
                    <span className="text-xs tabular-nums text-slate-500 dark:text-slate-400">
                      {settings.brightness}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={55}
                    max={115}
                    value={settings.brightness}
                    onChange={(e) => onUpdateSettings({ brightness: Number(e.target.value) })}
                    className="w-full accent-[var(--accent)] cursor-pointer"
                  />
                </div>

                {[
                  {
                    title: 'Night light',
                    desc: 'Adds a gentle warm tint to reduce eye strain.',
                    value: settings.nightLight,
                    toggle: () => onUpdateSettings({ nightLight: !settings.nightLight }),
                  },
                  {
                    title: 'Focus assist',
                    desc: 'Silence popup desktop toast notifications.',
                    value: settings.focusAssist,
                    toggle: () => onUpdateSettings({ focusAssist: !settings.focusAssist }),
                  },
                  {
                    title: 'Reduced motion',
                    desc: 'Minimize spring bounce and window entrance transitions.',
                    value: settings.reducedMotion,
                    toggle: () => onUpdateSettings({ reducedMotion: !settings.reducedMotion }),
                  },
                ].map((row) => (
                  <div
                    key={row.title}
                    className="flex items-center justify-between gap-4 pt-3 border-t border-slate-200 dark:border-white/10"
                  >
                    <div>
                      <div className="text-sm font-medium text-slate-900 dark:text-white">{row.title}</div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">{row.desc}</div>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={row.value}
                      onClick={row.toggle}
                      className={`relative h-6 w-11 rounded-full shrink-0 transition-colors ${
                        row.value ? 'bg-[var(--accent)]' : 'bg-slate-300 dark:bg-white/20'
                      }`}
                    >
                      <span
                        className={`block h-4 w-4 rounded-full bg-white shadow transform transition-transform ${
                          row.value ? 'translate-x-6' : 'translate-x-1'
                        }`}
                      />
                    </button>
                  </div>
                ))}
              </div>

              {/* Lock Screen Password Security */}
              <div className="p-4 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/[0.03] space-y-4">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-2.5">
                    <Lock size={16} className="text-[var(--accent)]" />
                    <div>
                      <div className="text-sm font-medium text-slate-900 dark:text-white">
                        Lock screen password
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        Require a PIN or password when entering the desktop.
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={settings.lockEnabled}
                    onClick={() => onUpdateSettings({ lockEnabled: !settings.lockEnabled })}
                    className={`relative h-6 w-11 rounded-full shrink-0 transition-colors ${
                      settings.lockEnabled ? 'bg-[var(--accent)]' : 'bg-slate-300 dark:bg-white/20'
                    }`}
                  >
                    <span
                      className={`block h-4 w-4 rounded-full bg-white shadow transform transition-transform ${
                        settings.lockEnabled ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>

                {settings.lockEnabled && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-200 dark:border-white/10 text-xs">
                    <label className="block">
                      <span className="text-slate-500 dark:text-slate-400 block mb-1">
                        Unlock password / PIN
                      </span>
                      <input
                        type="text"
                        value={settings.lockPassword}
                        onChange={(e) => onUpdateSettings({ lockPassword: e.target.value })}
                        placeholder="e.g. 1234"
                        className="w-full h-9 px-3 rounded-md bg-slate-50 dark:bg-slate-900/70 border border-slate-300 dark:border-white/15 focus:outline-none focus:ring-1 focus:ring-[var(--accent)]"
                      />
                    </label>
                    <label className="block">
                      <span className="text-slate-500 dark:text-slate-400 block mb-1">
                        Password hint
                      </span>
                      <input
                        type="text"
                        value={settings.passwordHint}
                        onChange={(e) => onUpdateSettings({ passwordHint: e.target.value })}
                        placeholder="Shown on the lock screen"
                        className="w-full h-9 px-3 rounded-md bg-slate-50 dark:bg-slate-900/70 border border-slate-300 dark:border-white/15 focus:outline-none focus:ring-1 focus:ring-[var(--accent)]"
                      />
                    </label>
                  </div>
                )}
              </div>
            </>
          )}

          {tab === 'sound' && (
            <>
              <div>
                <h1 className="text-xl font-semibold text-slate-900 dark:text-white">Sound</h1>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Control Web Audio feedback for clicks, window transitions, and mini-games.
                </p>
              </div>

              <div className="p-4 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/[0.03] space-y-5">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-sm font-medium text-slate-900 dark:text-white">System sound effects</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      Play gentle chimes for interactions and game feedback.
                    </div>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={settings.soundEnabled}
                    onClick={() => onUpdateSettings({ soundEnabled: !settings.soundEnabled })}
                    className={`relative h-6 w-11 rounded-full shrink-0 transition-colors ${
                      settings.soundEnabled ? 'bg-[var(--accent)]' : 'bg-slate-300 dark:bg-white/20'
                    }`}
                  >
                    <span
                      className={`block h-4 w-4 rounded-full bg-white shadow transform transition-transform ${
                        settings.soundEnabled ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-slate-900 dark:text-white">Master volume</span>
                    <span className="text-xs tabular-nums text-slate-500 dark:text-slate-400">
                      {settings.soundEnabled ? settings.volume : 0}%
                    </span>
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
                    className="w-full accent-[var(--accent)] cursor-pointer"
                  />
                </div>

                <button
                  type="button"
                  onClick={() => osSounds.chime(true, Math.max(40, settings.volume))}
                  className="px-4 py-2 rounded-md bg-[var(--accent)] text-[var(--accent-contrast)] text-xs font-medium hover:opacity-90 transition-opacity"
                >
                  Test notification chime
                </button>
              </div>
            </>
          )}

          {tab === 'storage' && (
            <>
              <div>
                <h1 className="text-xl font-semibold text-slate-900 dark:text-white">Storage</h1>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Overview of virtual portfolio folders, files, and local browser state.
                </p>
              </div>

              <div className="p-5 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/[0.03] space-y-4">
                <div className="flex items-baseline justify-between">
                  <span className="text-sm font-medium text-slate-900 dark:text-white">
                    Virtual Drive (C:)
                  </span>
                  <span className="text-xs tabular-nums text-slate-500 dark:text-slate-400">
                    {fileCount} files · {folderCount} folders
                  </span>
                </div>

                <div className="h-3 rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden flex">
                  <div className="bg-blue-500 h-full" style={{ width: '38%' }} />
                  <div className="bg-emerald-500 h-full" style={{ width: '24%' }} />
                  <div className="bg-amber-500 h-full" style={{ width: '16%' }} />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 text-xs">
                  <div>
                    <div className="font-semibold text-slate-900 dark:text-white tabular-nums">
                      {projectCount} Case studies
                    </div>
                    <div className="text-slate-500 dark:text-slate-400">Projects folder</div>
                  </div>
                  <div>
                    <div className="font-semibold text-slate-900 dark:text-white tabular-nums">
                      {folderCount} Folders
                    </div>
                    <div className="text-slate-500 dark:text-slate-400">Includes custom folders</div>
                  </div>
                  <div>
                    <div className="font-semibold text-slate-900 dark:text-white tabular-nums">
                      localStorage
                    </div>
                    <div className="text-slate-500 dark:text-slate-400">Themes, notes & scores</div>
                  </div>
                </div>
              </div>
            </>
          )}

          {tab === 'about' && (
            <>
              <div>
                <h1 className="text-xl font-semibold text-slate-900 dark:text-white">About</h1>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Customize your displayed portfolio identity and inspect system specs.
                </p>
              </div>

              <div className="p-4 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/[0.03] space-y-4">
                <h2 className="text-sm font-medium text-slate-900 dark:text-white">Owner profile</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <label className="block">
                    <span className="text-slate-500 dark:text-slate-400 block mb-1">Display name</span>
                    <input
                      type="text"
                      value={settings.ownerName}
                      onChange={(e) => onUpdateSettings({ ownerName: e.target.value })}
                      className="w-full h-9 px-3 rounded-md bg-slate-50 dark:bg-slate-900/70 border border-slate-300 dark:border-white/15 focus:outline-none focus:ring-1 focus:ring-[var(--accent)]"
                    />
                  </label>
                  <label className="block">
                    <span className="text-slate-500 dark:text-slate-400 block mb-1">Role / Headline</span>
                    <input
                      type="text"
                      value={settings.ownerRole}
                      onChange={(e) => onUpdateSettings({ ownerRole: e.target.value })}
                      className="w-full h-9 px-3 rounded-md bg-slate-50 dark:bg-slate-900/70 border border-slate-300 dark:border-white/15 focus:outline-none focus:ring-1 focus:ring-[var(--accent)]"
                    />
                  </label>
                  <label className="block">
                    <span className="text-slate-500 dark:text-slate-400 block mb-1">Email</span>
                    <input
                      type="email"
                      value={settings.ownerEmail}
                      onChange={(e) => onUpdateSettings({ ownerEmail: e.target.value })}
                      className="w-full h-9 px-3 rounded-md bg-slate-50 dark:bg-slate-900/70 border border-slate-300 dark:border-white/15 focus:outline-none focus:ring-1 focus:ring-[var(--accent)]"
                    />
                  </label>
                  <label className="block">
                    <span className="text-slate-500 dark:text-slate-400 block mb-1">Location</span>
                    <input
                      type="text"
                      value={settings.ownerLocation}
                      onChange={(e) => onUpdateSettings({ ownerLocation: e.target.value })}
                      className="w-full h-9 px-3 rounded-md bg-slate-50 dark:bg-slate-900/70 border border-slate-300 dark:border-white/15 focus:outline-none focus:ring-1 focus:ring-[var(--accent)]"
                    />
                  </label>
                </div>
              </div>

              <div className="p-4 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/[0.03] space-y-2 text-xs">
                <div className="flex justify-between py-1 border-b border-slate-100 dark:border-white/5">
                  <span className="text-slate-500 dark:text-slate-400">OS Edition</span>
                  <span className="font-medium text-slate-900 dark:text-white">Harshit OS Portfolio</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-100 dark:border-white/5">
                  <span className="text-slate-500 dark:text-slate-400">Animation Stack</span>
                  <span className="font-medium text-slate-900 dark:text-white">GSAP · Framer Motion</span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-slate-500 dark:text-slate-400">Frontend Runtime</span>
                  <span className="font-medium text-slate-900 dark:text-white">React 19 · TypeScript · Tailwind v4</span>
                </div>
              </div>

              <button
                type="button"
                onClick={onResetDefaults}
                className="flex items-center gap-2 px-4 py-2 rounded-md border border-slate-300 dark:border-white/15 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors"
              >
                <RotateCcw size={13} />
                <span>Reset settings & folders to defaults</span>
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
