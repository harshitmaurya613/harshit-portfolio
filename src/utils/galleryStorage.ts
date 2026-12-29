export interface GalleryPhoto {
  id: string;
  dataUrl: string;
  takenAt: string;
  createdAtMs: number;
  filterLabel: string;
  source: 'camera' | 'import';
  favorite?: boolean;
}

export const GALLERY_KEY = 'harshit_os_camera_gallery_v1';
export const GALLERY_EVENT = 'harshit-gallery-updated';
const MAX_PHOTOS = 24;

export function loadGalleryPhotos(): GalleryPhoto[] {
  try {
    const raw = localStorage.getItem(GALLERY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.map((item) => ({
      id: String(item.id ?? `photo-${Date.now()}`),
      dataUrl: String(item.dataUrl ?? ''),
      takenAt: String(item.takenAt ?? ''),
      createdAtMs: typeof item.createdAtMs === 'number' ? item.createdAtMs : Date.now(),
      filterLabel: String(item.filterLabel ?? 'Normal'),
      source: (item.source === 'import' || item.filterLabel === 'Imported' ? 'import' : 'camera') as 'camera' | 'import',
      favorite: Boolean(item.favorite),
    })).filter((p) => p.dataUrl.length > 0);
  } catch {
    return [];
  }
}

export function saveGalleryPhotos(photos: GalleryPhoto[]): void {
  const trimmed = photos.slice(0, MAX_PHOTOS);
  try {
    localStorage.setItem(GALLERY_KEY, JSON.stringify(trimmed));
  } catch {
    // If storage quota fills up, keep the newest subset so writes still succeed
    try {
      localStorage.setItem(GALLERY_KEY, JSON.stringify(trimmed.slice(0, 10)));
    } catch {}
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event(GALLERY_EVENT));
  }
}

export function addGalleryPhoto(photo: GalleryPhoto): GalleryPhoto[] {
  const existing = loadGalleryPhotos();
  const next = [photo, ...existing.filter((p) => p.id !== photo.id)].slice(0, MAX_PHOTOS);
  saveGalleryPhotos(next);
  return next;
}
