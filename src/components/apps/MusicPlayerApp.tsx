import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Shuffle,
  Repeat,
  Heart,
  Volume2,
  VolumeX,
  Search,
  ExternalLink,
} from 'lucide-react';
import { ALBUM_STAGE_SRC, PLAYLIST_TRACKS } from '../../data/portfolioData';
import { OsSettings } from '../../types/os';

interface MusicPlayerAppProps {
  settings: OsSettings;
  onUpdateSettings: (patch: Partial<OsSettings>) => void;
}

const LIKES_KEY = 'harshit_os_music_likes_v1';

function formatTime(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const s = Math.floor(sec);
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}:${String(rem).padStart(2, '0')}`;
}

export const MusicPlayerApp: React.FC<MusicPlayerAppProps> = ({ settings, onUpdateSettings }) => {
  const [trackIndex, setTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progressSec, setProgressSec] = useState(0);
  const [durationsById, setDurationsById] = useState<Record<string, number>>({});
  const [shuffle, setShuffle] = useState(false);
  const [repeat, setRepeat] = useState(false);
  const [search, setSearch] = useState('');
  const [likedIds, setLikedIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(LIKES_KEY);
      return raw ? JSON.parse(raw) : ['brown-rang', 'high-rated-gabru'];
    } catch {
      return ['brown-rang', 'high-rated-gabru'];
    }
  });

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const track = PLAYLIST_TRACKS[trackIndex] ?? PLAYLIST_TRACKS[0];
  const activeDuration = durationsById[track.id] ?? track.durationSec;

  useEffect(() => {
    try {
      localStorage.setItem(LIKES_KEY, JSON.stringify(likedIds));
    } catch {}
  }, [likedIds]);

  // Preload metadata for all tracks so the tracklist displays exact MP3 durations
  useEffect(() => {
    const probes: { el: HTMLAudioElement; handler: () => void }[] = [];
    PLAYLIST_TRACKS.forEach((item) => {
      const el = new Audio();
      el.preload = 'metadata';
      const handler = () => {
        if (Number.isFinite(el.duration) && el.duration > 0) {
          setDurationsById((prev) =>
            prev[item.id] === el.duration ? prev : { ...prev, [item.id]: el.duration }
          );
        }
      };
      el.addEventListener('loadedmetadata', handler);
      el.src = item.audioSrc;
      probes.push({ el, handler });
    });

    return () => {
      probes.forEach(({ el, handler }) => {
        el.removeEventListener('loadedmetadata', handler);
        el.src = '';
      });
    };
  }, []);

  // Sync audio volume and mute state with OS settings
  useEffect(() => {
    const el = audioRef.current;
    if (!el) return;
    const clampedVol = Math.max(0, Math.min(1, settings.volume / 100));
    el.volume = settings.soundEnabled ? clampedVol : 0;
    el.muted = !settings.soundEnabled;
  }, [settings.volume, settings.soundEnabled]);

  // Sync play/pause and track switching with the real HTML5 <audio> element
  useEffect(() => {
    const el = audioRef.current;
    if (!el) return;

    if (isPlaying) {
      const playPromise = el.play();
      if (playPromise !== undefined) {
        playPromise.catch(() => {
          setIsPlaying(false);
        });
      }
    } else {
      el.pause();
    }
  }, [isPlaying, track.audioSrc]);

  const handleNext = () => {
    setProgressSec(0);
    if (audioRef.current) {
      audioRef.current.currentTime = 0;
    }
    if (shuffle && PLAYLIST_TRACKS.length > 1) {
      let next = Math.floor(Math.random() * PLAYLIST_TRACKS.length);
      if (next === trackIndex) {
        next = (next + 1) % PLAYLIST_TRACKS.length;
      }
      setTrackIndex(next);
    } else {
      setTrackIndex((i) => (i + 1) % PLAYLIST_TRACKS.length);
    }
  };

  const handlePrev = () => {
    if (progressSec > 3) {
      setProgressSec(0);
      if (audioRef.current) {
        audioRef.current.currentTime = 0;
      }
      return;
    }
    setProgressSec(0);
    if (audioRef.current) {
      audioRef.current.currentTime = 0;
    }
    setTrackIndex((i) => (i - 1 + PLAYLIST_TRACKS.length) % PLAYLIST_TRACKS.length);
  };

  const handleEnded = () => {
    const el = audioRef.current;
    if (repeat && el) {
      el.currentTime = 0;
      setProgressSec(0);
      el.play().catch(() => setIsPlaying(false));
      return;
    }
    handleNext();
  };

  const handleSeek = (value: number) => {
    setProgressSec(value);
    if (audioRef.current) {
      audioRef.current.currentTime = value;
    }
  };

  const toggleLike = (id: string) => {
    setLikedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const filteredTracks = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return PLAYLIST_TRACKS;
    return PLAYLIST_TRACKS.filter(
      (t) =>
        t.title.toLowerCase().includes(q) ||
        t.artist.toLowerCase().includes(q) ||
        t.album.toLowerCase().includes(q)
    );
  }, [search]);

  return (
    <div className="flex flex-col h-full bg-[#121212] text-slate-100">
      <audio
        ref={audioRef}
        src={track.audioSrc}
        preload="metadata"
        onLoadedMetadata={(e) => {
          const d = e.currentTarget.duration;
          if (Number.isFinite(d) && d > 0) {
            setDurationsById((prev) =>
              prev[track.id] === d ? prev : { ...prev, [track.id]: d }
            );
          }
        }}
        onTimeUpdate={(e) => {
          setProgressSec(e.currentTarget.currentTime);
        }}
        onEnded={handleEnded}
      />

      <div className="flex flex-1 min-h-0">
        {/* Main Content */}
        <div className="flex-1 min-w-0 overflow-y-auto win-scroll p-4 sm:p-5">
          {/* Playlist Hero Banner */}
          <div className="relative rounded-2xl overflow-hidden mb-5 border border-white/10">
            <img
              src={ALBUM_STAGE_SRC}
              alt="Harshit's Punjabi Hits Playlist"
              referrerPolicy="no-referrer"
              className="w-full h-40 sm:h-44 object-cover opacity-80"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#121212] via-[#121212]/55 to-transparent flex flex-col justify-end p-4 sm:p-5">
              <p className="text-[11px] font-medium text-emerald-400 mb-1">
                Harshit’s Playlist
              </p>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
                Punjabi Hits
              </h1>
              <p className="text-xs text-slate-300 mt-1">
                {PLAYLIST_TRACKS.length} tracks · Full audio built-in · Yo Yo Honey Singh, Guru Randhawa &amp; Gulab Sidhu
              </p>
            </div>
          </div>

          {/* Search Bar */}
          <div className="relative max-w-xs mb-4">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search tracks or artists..."
              className="w-full h-8 pl-9 pr-3 rounded-full bg-white/10 border border-white/10 text-xs text-white placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-emerald-400"
            />
          </div>

          {/* Tracklist */}
          <div className="space-y-1">
            {filteredTracks.length === 0 ? (
              <p className="text-xs text-slate-400 py-6 text-center">No matching tracks found.</p>
            ) : (
              filteredTracks.map((item) => {
                const realIdx = PLAYLIST_TRACKS.findIndex((t) => t.id === item.id);
                const active = realIdx === trackIndex;
                const liked = likedIds.includes(item.id);
                const itemDuration = durationsById[item.id] ?? item.durationSec;

                return (
                  <div
                    key={item.id}
                    onClick={() => {
                      if (active) {
                        setIsPlaying((p) => !p);
                      } else {
                        setTrackIndex(realIdx);
                        setProgressSec(0);
                        if (audioRef.current) {
                          audioRef.current.currentTime = 0;
                        }
                        setIsPlaying(true);
                      }
                    }}
                    className={`group flex items-center gap-3 px-3 py-2 rounded-lg cursor-pointer transition-colors ${
                      active ? 'bg-white/15' : 'hover:bg-white/[0.07]'
                    }`}
                  >
                    <div className="w-6 text-center text-xs tabular-nums text-slate-400 shrink-0">
                      {active && isPlaying ? (
                        <div className="flex items-end justify-center gap-[2px] h-3.5">
                          <span className="w-[3px] h-2 bg-emerald-400 animate-pulse rounded-full" />
                          <span className="w-[3px] h-3.5 bg-emerald-400 animate-pulse rounded-full" />
                          <span className="w-[3px] h-2.5 bg-emerald-400 animate-pulse rounded-full" />
                        </div>
                      ) : (
                        <span>{realIdx + 1}</span>
                      )}
                    </div>

                    <img
                      src={item.coverSrc}
                      alt={item.title}
                      referrerPolicy="no-referrer"
                      className="w-10 h-10 rounded-md object-cover shrink-0 border border-white/10"
                    />

                    <div className="min-w-0 flex-1">
                      <div
                        className={`text-sm font-medium truncate ${
                          active ? 'text-emerald-400' : 'text-white'
                        }`}
                      >
                        {item.title}
                      </div>
                      <div className="text-[11px] text-slate-400 truncate">
                        {item.artist} · {item.year}
                      </div>
                    </div>

                    <div className="hidden sm:flex items-center gap-1.5 shrink-0">
                      <a
                        href={item.spotifySearchUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="px-2 py-1 rounded text-[11px] bg-emerald-500/15 hover:bg-emerald-500/30 text-emerald-300 transition-colors flex items-center gap-1"
                      >
                        Spotify <ExternalLink size={10} />
                      </a>
                      <a
                        href={item.youtubeSearchUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="px-2 py-1 rounded text-[11px] bg-white/10 hover:bg-white/20 text-slate-200 transition-colors flex items-center gap-1"
                      >
                        YouTube <ExternalLink size={10} />
                      </a>
                    </div>

                    <button
                      type="button"
                      aria-label={liked ? 'Unlike track' : 'Like track'}
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleLike(item.id);
                      }}
                      className="p-1.5 text-slate-400 hover:text-emerald-400 transition-colors shrink-0"
                    >
                      <Heart
                        size={15}
                        className={liked ? 'fill-emerald-400 text-emerald-400' : ''}
                      />
                    </button>

                    <span className="text-xs tabular-nums text-slate-400 w-10 text-right shrink-0">
                      {formatTime(itemDuration)}
                    </span>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* Bottom Now Playing Bar */}
      <div className="shrink-0 bg-[#181818] border-t border-white/10 px-4 py-3 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-[160px] flex-1">
          <img
            src={track.coverSrc}
            alt={track.title}
            referrerPolicy="no-referrer"
            className="w-11 h-11 rounded-md object-cover border border-white/10 shrink-0"
          />
          <div className="min-w-0">
            <div className="text-xs font-semibold text-white truncate">{track.title}</div>
            <div className="text-[11px] text-slate-400 truncate">
              {track.artist}
            </div>
          </div>
          <button
            type="button"
            aria-label="Toggle favorite"
            onClick={() => toggleLike(track.id)}
            className="p-1 text-slate-400 hover:text-emerald-400 shrink-0"
          >
            <Heart
              size={14}
              className={likedIds.includes(track.id) ? 'fill-emerald-400 text-emerald-400' : ''}
            />
          </button>
        </div>

        <div className="flex flex-col items-center gap-1.5 flex-[1.5] min-w-[220px]">
          <div className="flex items-center gap-4">
            <button
              type="button"
              aria-label="Shuffle"
              onClick={() => setShuffle((s) => !s)}
              className={shuffle ? 'text-emerald-400' : 'text-slate-400 hover:text-white'}
            >
              <Shuffle size={14} />
            </button>
            <button
              type="button"
              aria-label="Previous track"
              onClick={handlePrev}
              className="text-slate-300 hover:text-white"
            >
              <SkipBack size={16} />
            </button>
            <button
              type="button"
              aria-label={isPlaying ? 'Pause' : 'Play'}
              onClick={() => {
                if (!isPlaying && !settings.soundEnabled) {
                  onUpdateSettings({ soundEnabled: true });
                }
                setIsPlaying((p) => !p);
              }}
              className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-slate-950 hover:scale-105 transition-transform"
            >
              {isPlaying ? <Pause size={15} /> : <Play size={15} className="ml-0.5" />}
            </button>
            <button
              type="button"
              aria-label="Next track"
              onClick={handleNext}
              className="text-slate-300 hover:text-white"
            >
              <SkipForward size={16} />
            </button>
            <button
              type="button"
              aria-label="Repeat"
              onClick={() => setRepeat((r) => !r)}
              className={repeat ? 'text-emerald-400' : 'text-slate-400 hover:text-white'}
            >
              <Repeat size={14} />
            </button>
          </div>

          <div className="flex items-center gap-2 w-full max-w-md text-[10px] tabular-nums text-slate-400">
            <span>{formatTime(progressSec)}</span>
            <input
              type="range"
              min={0}
              max={activeDuration}
              step={0.1}
              value={Math.min(progressSec, activeDuration)}
              aria-label="Track progress"
              onChange={(e) => handleSeek(Number(e.target.value))}
              className="w-full h-1 accent-emerald-400 cursor-pointer"
            />
            <span>{formatTime(activeDuration)}</span>
          </div>
        </div>

        <div className="hidden md:flex items-center justify-end gap-2 flex-1 min-w-[120px]">
          <button
            type="button"
            aria-label="Mute toggle"
            onClick={() => onUpdateSettings({ soundEnabled: !settings.soundEnabled })}
            className="text-slate-300 hover:text-white"
          >
            {settings.soundEnabled && settings.volume > 0 ? (
              <Volume2 size={15} />
            ) : (
              <VolumeX size={15} />
            )}
          </button>
          <input
            type="range"
            min={0}
            max={100}
            value={settings.soundEnabled ? settings.volume : 0}
            aria-label="Player volume"
            onChange={(e) => {
              const v = Number(e.target.value);
              onUpdateSettings({ volume: v, soundEnabled: v > 0 });
            }}
            className="w-24 h-1 accent-emerald-400 cursor-pointer"
          />
        </div>
      </div>
    </div>
  );
};
