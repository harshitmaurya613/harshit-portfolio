import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Camera,
  CameraOff,
  FlipHorizontal2,
  Grid3x3,
  ImagePlus,
  RefreshCw,
  Timer,
} from 'lucide-react';
import { OsSettings } from '../../types/os';
import { osSounds } from '../../utils/sound';
import {
  addGalleryPhoto,
  GALLERY_EVENT,
  GALLERY_KEY,
  GalleryPhoto,
  loadGalleryPhotos,
} from '../../utils/galleryStorage';

interface CameraAppProps {
  settings: OsSettings;
  onUpdateSettings: (patch: Partial<OsSettings>) => void;
  onOpenGallery?: () => void;
  onNotify?: (title: string, message: string) => void;
}

const FILTERS: { id: string; label: string; css: string }[] = [
  { id: 'normal', label: 'Normal', css: 'none' },
  { id: 'vivid', label: 'Vivid', css: 'saturate(1.38) contrast(1.08)' },
  { id: 'bw', label: 'Mono', css: 'grayscale(1) contrast(1.15)' },
  { id: 'warm', label: 'Warm', css: 'sepia(0.28) saturate(1.22) brightness(1.03)' },
  { id: 'cool', label: 'Cool', css: 'hue-rotate(12deg) saturate(1.08) brightness(1.02)' },
  { id: 'vintage', label: 'Film', css: 'sepia(0.35) contrast(0.95) brightness(1.05)' },
];

export const CameraApp: React.FC<CameraAppProps> = ({
  settings,
  onOpenGallery,
  onNotify,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('user');
  const [mirror, setMirror] = useState(true);
  const [showGrid, setShowGrid] = useState(false);
  const [filterId, setFilterId] = useState('normal');
  const [timerSec, setTimerSec] = useState<0 | 3 | 5>(0);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [flash, setFlash] = useState(false);
  const [status, setStatus] = useState<'starting' | 'ready' | 'error'>('starting');
  const [errorMsg, setErrorMsg] = useState('');
  const [photos, setPhotos] = useState<GalleryPhoto[]>(() => loadGalleryPhotos());

  const activeFilter = FILTERS.find((f) => f.id === filterId) ?? FILTERS[0];

  // Keep latest thumbnail synced with Gallery app changes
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

  const stopStream = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  }, []);

  const startCamera = useCallback(
    async (mode: 'user' | 'environment') => {
      stopStream();
      setStatus('starting');
      setErrorMsg('');

      if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
        setStatus('error');
        setErrorMsg('Camera access is not supported in this browser.');
        return;
      }

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: { ideal: mode },
            width: { ideal: 1280 },
            height: { ideal: 720 },
          },
          audio: false,
        });
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play().catch(() => {});
        }
        setStatus('ready');
      } catch (err) {
        const name = err instanceof Error ? err.name : '';
        if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
          setErrorMsg('Camera permission was denied. Allow camera access and tap Retry.');
        } else if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
          setErrorMsg('No camera device was detected on this device.');
        } else {
          setErrorMsg('Could not start the camera stream. Try again or import a photo.');
        }
        setStatus('error');
      }
    },
    [stopStream]
  );

  useEffect(() => {
    startCamera(facingMode);
    return () => stopStream();
  }, [facingMode, startCamera, stopStream]);

  const captureFrame = useCallback(() => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas || video.videoWidth === 0 || video.videoHeight === 0) return;

    const w = video.videoWidth;
    const h = video.videoHeight;
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.save();
    ctx.filter = activeFilter.css;
    if (mirror) {
      ctx.translate(w, 0);
      ctx.scale(-1, 1);
    }
    ctx.drawImage(video, 0, 0, w, h);
    ctx.restore();

    const dataUrl = canvas.toDataURL('image/jpeg', 0.86);
    const nextPhoto: GalleryPhoto = {
      id: `photo-${Date.now()}`,
      dataUrl,
      takenAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      createdAtMs: Date.now(),
      filterLabel: activeFilter.label,
      source: 'camera',
      favorite: false,
    };

    osSounds.click(settings.soundEnabled, settings.volume);
    setFlash(true);
    window.setTimeout(() => setFlash(false), 180);

    const updated = addGalleryPhoto(nextPhoto);
    setPhotos(updated);
    onNotify?.('Photo saved', 'Saved to Gallery.');
  }, [activeFilter, mirror, onNotify, settings.soundEnabled, settings.volume]);

  const handleShutter = () => {
    if (status !== 'ready' || countdown !== null) return;
    if (timerSec === 0) {
      captureFrame();
      return;
    }

    let remaining = timerSec;
    setCountdown(remaining);
    const id = window.setInterval(() => {
      remaining -= 1;
      if (remaining <= 0) {
        window.clearInterval(id);
        setCountdown(null);
        captureFrame();
      } else {
        setCountdown(remaining);
      }
    }, 1000);
  };

  const handleSwitchCamera = () => {
    const nextMode = facingMode === 'user' ? 'environment' : 'user';
    setFacingMode(nextMode);
    setMirror(nextMode === 'user');
  };

  const handleCycleTimer = () => {
    setTimerSec((t) => (t === 0 ? 3 : t === 3 ? 5 : 0));
  };

  const handleImportPhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        const nextPhoto: GalleryPhoto = {
          id: `import-${Date.now()}`,
          dataUrl: reader.result,
          takenAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          createdAtMs: Date.now(),
          filterLabel: 'Original',
          source: 'import',
          favorite: false,
        };
        const updated = addGalleryPhoto(nextPhoto);
        setPhotos(updated);
        onNotify?.('Photo imported', 'Added to Gallery.');
        onOpenGallery?.();
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  return (
    <div className="relative flex flex-col h-full bg-black text-white select-none overflow-hidden">
      <canvas ref={canvasRef} className="hidden" />
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleImportPhoto}
        className="hidden"
      />

      {/* Top Camera Controls */}
      <div className="relative z-20 flex items-center justify-between px-4 py-2.5 bg-gradient-to-b from-black/80 to-transparent shrink-0">
        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label="Toggle rule of thirds grid"
            onClick={() => setShowGrid((g) => !g)}
            className={`flex h-9 w-9 items-center justify-center rounded-full transition-colors ${
              showGrid ? 'bg-amber-400 text-black' : 'bg-white/10 text-white hover:bg-white/20'
            }`}
          >
            <Grid3x3 size={16} />
          </button>
          <button
            type="button"
            aria-label="Toggle mirror"
            onClick={() => setMirror((m) => !m)}
            className={`flex h-9 w-9 items-center justify-center rounded-full transition-colors ${
              mirror ? 'bg-white/25 text-white' : 'bg-white/10 text-white/75 hover:bg-white/20'
            }`}
          >
            <FlipHorizontal2 size={16} />
          </button>
        </div>

        <button
          type="button"
          onClick={handleCycleTimer}
          className={`flex items-center gap-1 h-9 px-3 rounded-full text-xs font-medium tabular-nums transition-colors ${
            timerSec > 0 ? 'bg-amber-400 text-black' : 'bg-white/10 text-white hover:bg-white/20'
          }`}
        >
          <Timer size={15} />
          <span>{timerSec === 0 ? 'Off' : `${timerSec}s`}</span>
        </button>

        <button
          type="button"
          aria-label="Import photo to Gallery"
          onClick={() => fileInputRef.current?.click()}
          className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors"
        >
          <ImagePlus size={16} />
        </button>
      </div>

      {/* Viewfinder */}
      <div className="relative flex-1 min-h-0 flex items-center justify-center bg-black overflow-hidden">
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          style={{
            filter: activeFilter.css,
            transform: mirror ? 'scaleX(-1)' : 'none',
          }}
          className={`w-full h-full object-cover transition-opacity duration-300 ${
            status === 'ready' ? 'opacity-100' : 'opacity-0'
          }`}
        />

        {/* Rule of Thirds Grid */}
        {status === 'ready' && showGrid && (
          <div className="pointer-events-none absolute inset-0 grid grid-cols-3 grid-rows-3">
            <div className="border-r border-b border-white/25" />
            <div className="border-r border-b border-white/25" />
            <div className="border-b border-white/25" />
            <div className="border-r border-b border-white/25" />
            <div className="border-r border-b border-white/25" />
            <div className="border-b border-white/25" />
            <div className="border-r border-white/25" />
            <div className="border-r border-white/25" />
            <div />
          </div>
        )}

        {/* Shutter Flash */}
        {flash && <div className="pointer-events-none absolute inset-0 bg-white/90 z-30" />}

        {/* Countdown Overlay */}
        {countdown !== null && (
          <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center bg-black/25">
            <span className="text-8xl font-light tabular-nums text-white drop-shadow-lg">
              {countdown}
            </span>
          </div>
        )}

        {/* Loading State */}
        {status === 'starting' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-white/75">
            <Camera size={32} className="opacity-70" />
            <p className="text-sm font-medium">Starting camera…</p>
          </div>
        )}

        {/* Error / No Permission State */}
        {status === 'error' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 px-6 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-white/10 text-white/80">
              <CameraOff size={28} />
            </div>
            <div>
              <h2 className="text-base font-semibold text-white">Camera Unavailable</h2>
              <p className="text-xs text-white/65 mt-1 max-w-xs leading-relaxed">{errorMsg}</p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={() => startCamera(facingMode)}
                className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-white text-black text-xs font-semibold hover:bg-slate-200 transition-colors min-h-[40px]"
              >
                <RefreshCw size={13} />
                <span>Retry Camera</span>
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/15 text-white text-xs font-medium hover:bg-white/25 transition-colors min-h-[40px]"
              >
                <ImagePlus size={13} />
                <span>Import Photo</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Filter Selector Strip */}
      <div className="shrink-0 bg-black/90 px-3 pt-2.5 pb-1 flex items-center justify-start sm:justify-center gap-2 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {FILTERS.map((f) => {
          const active = f.id === filterId;
          return (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilterId(f.id)}
              className={`px-3 py-1 rounded-full text-[11px] font-medium whitespace-nowrap shrink-0 transition-colors ${
                active
                  ? 'bg-amber-400 text-black'
                  : 'bg-white/10 text-white/75 hover:bg-white/20 hover:text-white'
              }`}
            >
              {f.label}
            </button>
          );
        })}
      </div>

      {/* Bottom Shutter Controls */}
      <div className="shrink-0 bg-black px-8 py-4 pb-5 flex items-center justify-between">
        {/* Opens Dedicated Gallery App */}
        <button
          type="button"
          aria-label="Open Gallery"
          onClick={() => onOpenGallery?.()}
          className="relative flex h-12 w-12 items-center justify-center rounded-xl overflow-hidden bg-white/10 border border-white/25 hover:border-white/50 transition-transform active:scale-95"
        >
          {photos[0] ? (
            <img src={photos[0].dataUrl} alt="Latest photo in Gallery" className="w-full h-full object-cover" />
          ) : (
            <span className="text-[10px] font-medium text-white/75">Gallery</span>
          )}
        </button>

        {/* Shutter Button */}
        <button
          type="button"
          aria-label="Take photo"
          disabled={status !== 'ready' || countdown !== null}
          onClick={handleShutter}
          className="relative flex h-[70px] w-[70px] items-center justify-center rounded-full border-4 border-white/90 disabled:opacity-40 active:scale-90 transition-transform"
        >
          <span className="h-[54px] w-[54px] rounded-full bg-white" />
        </button>

        {/* Switch Front/Rear Camera */}
        <button
          type="button"
          aria-label="Switch camera"
          onClick={handleSwitchCamera}
          className="flex h-12 w-12 items-center justify-center rounded-full bg-white/12 text-white hover:bg-white/20 active:scale-95 transition-all"
        >
          <RefreshCw size={20} />
        </button>
      </div>
    </div>
  );
};
