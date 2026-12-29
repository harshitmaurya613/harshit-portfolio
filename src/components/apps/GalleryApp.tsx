import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Camera,
  ChevronLeft,
  ChevronRight,
  Download,
  Heart,
  ImagePlus,
  Images,
  Trash2,
  Wallpaper,
  X,
} from 'lucide-react';
import { OsSettings } from '../../types/os';
import {
  GALLERY_EVENT,
  GALLERY_KEY,
  GalleryPhoto,
  loadGalleryPhotos,
  saveGalleryPhotos,
} from '../../utils/galleryStorage';

interface GalleryAppProps {
  settings: OsSettings;
  onUpdateSettings: (patch: Partial<OsSettings>) => void;
  onOpenCamera: () => void;
  onNotify?: (title: string, message: string) => void;
}

type FilterTab = 'all' | 'favorites' | 'camera' | 'import';

export const GalleryApp: React.FC<GalleryAppProps> = ({
  settings: _settings,
  onUpdateSettings,
  onOpenCamera,
  onNotify,
}) => {
  const [photos, setPhotos] = useState<GalleryPhoto[]>(() => loadGalleryPhotos());
  const [filter, setFilter] = useState<FilterTab>('all');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Sync live whenever Camera captures a photo or another tab updates localStorage
  useEffect(() => {
    const sync = () => setPhotos(loadGalleryPhotos());
    const onStorage = (e: StorageEvent) => {
      if (e.key === GALLERY_KEY) sync();
    };
    window.addEventListener(GALLERY_EVENT, sync);
    window.addEventListener('storage', onStorage);
    return () => {
      window.removeEventListener(GALLERY_EVENT, sync);
      window.removeEventListener('storage', onStorage);
    };
  }, []);

  const filteredPhotos = useMemo(() => {
    switch (filter) {
      case 'favorites':
        return photos.filter((p) => p.favorite);
      case 'camera':
        return photos.filter((p) => p.source === 'camera');
      case 'import':
        return photos.filter((p) => p.source === 'import');
      default:
        return photos;
    }
  }, [photos, filter]);

  const selectedIndex = selectedId
    ? filteredPhotos.findIndex((p) => p.id === selectedId)
    : -1;
  const activePhoto = selectedIndex >= 0 ? filteredPhotos[selectedIndex] : null;

  // Keyboard navigation in lightbox
  useEffect(() => {
    if (!activePhoto) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedId(null);
      if (e.key === 'ArrowRight' && filteredPhotos.length > 1) {
        setSelectedId(filteredPhotos[(selectedIndex + 1) % filteredPhotos.length].id);
      }
      if (e.key === 'ArrowLeft' && filteredPhotos.length > 1) {
        setSelectedId(
          filteredPhotos[(selectedIndex - 1 + filteredPhotos.length) % filteredPhotos.length].id
        );
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activePhoto, filteredPhotos, selectedIndex]);

  const handleImportFiles = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;

    Promise.all(
      files.map(
        (file, idx) =>
          new Promise<GalleryPhoto | null>((resolve) => {
            const reader = new FileReader();
            reader.onload = () => {
              if (typeof reader.result === 'string') {
                resolve({
                  id: `import-${Date.now()}-${idx}`,
                  dataUrl: reader.result,
                  takenAt: new Date().toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                  }),
                  createdAtMs: Date.now(),
                  filterLabel: 'Original',
                  source: 'import',
                  favorite: false,
                });
              } else {
                resolve(null);
              }
            };
            reader.onerror = () => resolve(null);
            reader.readAsDataURL(file);
          })
      )
    ).then((loaded) => {
      const valid = loaded.filter((p): p is GalleryPhoto => p !== null);
      if (valid.length === 0) return;
      const next = [...valid, ...loadGalleryPhotos()].slice(0, 24);
      saveGalleryPhotos(next);
      setPhotos(next);
      onNotify?.(
        valid.length === 1 ? 'Photo imported' : `${valid.length} photos imported`,
        'Added to your Gallery.'
      );
    });

    e.target.value = '';
  };

  const handleToggleFavorite = (id: string) => {
    const next = photos.map((p) => (p.id === id ? { ...p, favorite: !p.favorite } : p));
    saveGalleryPhotos(next);
    setPhotos(next);
  };

  const handleDelete = (id: string) => {
    const next = photos.filter((p) => p.id !== id);
    saveGalleryPhotos(next);
    setPhotos(next);
    if (selectedId === id) {
      const remaining = filteredPhotos.filter((p) => p.id !== id);
      if (remaining.length === 0) {
        setSelectedId(null);
      } else {
        const nextIdx = Math.min(selectedIndex, remaining.length - 1);
        setSelectedId(remaining[nextIdx].id);
      }
    }
    onNotify?.('Photo deleted', 'Removed from your Gallery.');
  };

  const handleSetWallpaper = (dataUrl: string) => {
    onUpdateSettings({ customWallpaper: dataUrl });
    onNotify?.('Wallpaper updated', 'Selected photo is now your wallpaper.');
  };

  const favoriteCount = photos.filter((p) => p.favorite).length;
  const cameraCount = photos.filter((p) => p.source === 'camera').length;
  const importCount = photos.filter((p) => p.source === 'import').length;

  const tabs: { id: FilterTab; label: string; count: number }[] = [
    { id: 'all', label: 'All', count: photos.length },
    { id: 'favorites', label: 'Favorites', count: favoriteCount },
    { id: 'camera', label: 'Camera', count: cameraCount },
    { id: 'import', label: 'Imported', count: importCount },
  ];

  // Fullscreen Lightbox View
  if (activePhoto) {
    const formattedDate = new Date(activePhoto.createdAtMs).toLocaleDateString([], {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });

    return (
      <div className="flex flex-col h-full bg-black text-white select-none">
        {/* Top Bar */}
        <div className="shrink-0 flex items-center justify-between px-3 sm:px-4 h-12 bg-black/90 border-b border-white/10">
          <button
            type="button"
            onClick={() => setSelectedId(null)}
            className="flex items-center gap-1 text-sm font-medium text-white hover:text-sky-400 transition-colors min-h-[36px] pr-2"
          >
            <ChevronLeft size={18} />
            <span>Gallery</span>
          </button>

          <div className="text-xs text-white/70 tabular-nums truncate px-2">
            {selectedIndex + 1} / {filteredPhotos.length} · {formattedDate} · {activePhoto.takenAt}
          </div>

          <button
            type="button"
            aria-label="Close viewer"
            onClick={() => setSelectedId(null)}
            className="flex h-8 w-8 items-center justify-center rounded-full text-white/75 hover:bg-white/10 hover:text-white transition-colors"
          >
            <X size={17} />
          </button>
        </div>

        {/* Main Image Stage */}
        <div className="relative flex-1 min-h-0 flex items-center justify-center p-3 sm:p-5 bg-black">
          <img
            src={activePhoto.dataUrl}
            alt={`Gallery photo taken at ${activePhoto.takenAt}`}
            className="max-w-full max-h-full object-contain rounded-xl"
          />

          {filteredPhotos.length > 1 && (
            <>
              <button
                type="button"
                aria-label="Previous photo"
                onClick={() =>
                  setSelectedId(
                    filteredPhotos[
                      (selectedIndex - 1 + filteredPhotos.length) % filteredPhotos.length
                    ].id
                  )
                }
                className="absolute left-3 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full bg-black/60 text-white border border-white/15 hover:bg-black/80 transition-colors"
              >
                <ChevronLeft size={20} />
              </button>
              <button
                type="button"
                aria-label="Next photo"
                onClick={() =>
                  setSelectedId(filteredPhotos[(selectedIndex + 1) % filteredPhotos.length].id)
                }
                className="absolute right-3 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full bg-black/60 text-white border border-white/15 hover:bg-black/80 transition-colors"
              >
                <ChevronRight size={20} />
              </button>
            </>
          )}
        </div>

        {/* Metadata line */}
        <div className="shrink-0 text-center text-[11px] text-white/60 pb-1">
          {activePhoto.source === 'camera' ? 'Camera capture' : 'Imported photo'} ·{' '}
          {activePhoto.filterLabel}
        </div>

        {/* Action Toolbar */}
        <div className="shrink-0 bg-black/90 border-t border-white/10 px-4 py-3 flex flex-wrap items-center justify-center gap-2.5">
          <button
            type="button"
            onClick={() => handleToggleFavorite(activePhoto.id)}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-medium transition-colors min-h-[38px] ${
              activePhoto.favorite
                ? 'bg-rose-500/20 text-rose-300 border border-rose-400/30'
                : 'bg-white/12 text-white hover:bg-white/20'
            }`}
          >
            <Heart size={14} className={activePhoto.favorite ? 'fill-rose-400 text-rose-400' : ''} />
            <span>{activePhoto.favorite ? 'Favorited' : 'Favorite'}</span>
          </button>

          <a
            href={activePhoto.dataUrl}
            download={`harshit-photo-${activePhoto.id}.jpg`}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white text-black text-xs font-semibold hover:bg-slate-200 transition-colors min-h-[38px]"
          >
            <Download size={14} />
            <span>Download</span>
          </a>

          <button
            type="button"
            onClick={() => handleSetWallpaper(activePhoto.dataUrl)}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/12 text-white text-xs font-medium hover:bg-white/20 transition-colors min-h-[38px]"
          >
            <Wallpaper size={14} />
            <span>Wallpaper</span>
          </button>

          <button
            type="button"
            onClick={() => handleDelete(activePhoto.id)}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/10 text-rose-300 text-xs font-medium hover:bg-rose-500/20 transition-colors min-h-[38px]"
          >
            <Trash2 size={14} />
            <span>Delete</span>
          </button>
        </div>

        {/* Filmstrip */}
        {filteredPhotos.length > 1 && (
          <div className="shrink-0 bg-black px-4 pb-3 flex items-center gap-2 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {filteredPhotos.map((p) => {
              const active = p.id === activePhoto.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setSelectedId(p.id)}
                  className={`w-12 h-12 rounded-lg overflow-hidden shrink-0 border-2 transition-all ${
                    active
                      ? 'border-sky-400 scale-105 opacity-100'
                      : 'border-transparent opacity-55 hover:opacity-90'
                  }`}
                >
                  <img src={p.dataUrl} alt="Thumbnail" className="w-full h-full object-cover" />
                </button>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        multiple
        onChange={handleImportFiles}
        className="hidden"
      />

      {/* Header */}
      <div className="shrink-0 px-4 sm:px-6 pt-4 pb-3 border-b border-slate-200 dark:border-white/10 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">Gallery</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
            {photos.length} {photos.length === 1 ? 'photo' : 'photos'} · Camera captures &amp; imports
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-slate-100 dark:bg-white/10 text-slate-800 dark:text-slate-100 hover:bg-slate-200 dark:hover:bg-white/15 transition-colors whitespace-nowrap"
          >
            <ImagePlus size={14} />
            <span>Import</span>
          </button>
          <button
            type="button"
            onClick={onOpenCamera}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-[var(--accent)] text-[var(--accent-contrast)] hover:opacity-90 transition-opacity whitespace-nowrap"
          >
            <Camera size={14} />
            <span>Camera</span>
          </button>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="shrink-0 px-4 sm:px-6 py-2.5 border-b border-slate-100 dark:border-white/5 flex items-center gap-1.5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {tabs.map((tab) => {
          const active = filter === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors tabular-nums ${
                active
                  ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-950'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/10 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {tab.label} · {tab.count}
            </button>
          );
        })}
      </div>

      {/* Grid / Empty State */}
      <div className="flex-1 min-h-0 overflow-y-auto win-scroll p-4 sm:p-6">
        {filteredPhotos.length === 0 ? (
          <div className="h-full min-h-[260px] flex flex-col items-center justify-center text-center gap-3 px-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100 dark:bg-white/8 text-slate-400 dark:text-slate-500">
              <Images size={30} strokeWidth={1.6} />
            </div>
            <div>
              <h2 className="text-base font-semibold">
                {filter === 'all' ? 'No photos yet' : `No ${filter} photos`}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-xs leading-relaxed">
                {filter === 'all'
                  ? 'Take a picture with the Camera app or import photos from your device.'
                  : filter === 'favorites'
                  ? 'Tap the heart on any photo to save it to Favorites.'
                  : 'Switch to All to see the rest of your gallery.'}
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2.5 mt-1">
              <button
                type="button"
                onClick={onOpenCamera}
                className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-[var(--accent)] text-[var(--accent-contrast)] hover:opacity-90 transition-opacity"
              >
                <Camera size={14} />
                <span>Open Camera</span>
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-medium bg-slate-100 dark:bg-white/10 text-slate-800 dark:text-slate-100 hover:bg-slate-200 dark:hover:bg-white/15 transition-colors"
              >
                <ImagePlus size={14} />
                <span>Import Photos</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5 sm:gap-3">
            {filteredPhotos.map((photo) => (
              <div
                key={photo.id}
                onClick={() => setSelectedId(photo.id)}
                className="group relative aspect-square rounded-xl overflow-hidden bg-slate-100 dark:bg-slate-900 border border-slate-200/70 dark:border-white/10 cursor-pointer"
              >
                <img
                  src={photo.dataUrl}
                  alt={`Photo captured at ${photo.takenAt}`}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                />

                {/* Subtle bottom scrim on hover / mobile touch metadata */}
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/30 to-transparent p-2.5 flex items-end justify-between opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                  <span className="text-[11px] font-medium text-white tabular-nums truncate">
                    {photo.takenAt} · {photo.filterLabel}
                  </span>
                </div>

                {/* Quick Favorite Toggle */}
                <button
                  type="button"
                  aria-label={photo.favorite ? 'Remove favorite' : 'Add to favorites'}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleToggleFavorite(photo.id);
                  }}
                  className={`absolute top-2 right-2 flex h-7 w-7 items-center justify-center rounded-full backdrop-blur-md transition-opacity ${
                    photo.favorite
                      ? 'bg-black/55 text-rose-400 opacity-100'
                      : 'bg-black/45 text-white opacity-90 sm:opacity-0 sm:group-hover:opacity-100'
                  }`}
                >
                  <Heart size={13} className={photo.favorite ? 'fill-rose-400' : ''} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
