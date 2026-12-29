import React from 'react';
import {
  Award,
  FileText,
  Folder,
  Gamepad2,
  Globe,
  Monitor,
  Settings,
  Terminal,
  Trash2,
  Trophy,
  UserCheck,
  Briefcase,
  FileCode2,
  Music,
  Mail,
  Camera,
  Images,
} from 'lucide-react';
import { AppId } from '../types/os';

interface IconProps {
  name: string;
  size?: number;
  className?: string;
}

/** Authentic layered Windows 11-style vector icons for desktop, taskbar, and Explorer */
export const OsIcon: React.FC<IconProps> = ({ name, size = 36, className = '' }) => {
  const s = size;

  switch (name) {
    case 'windows-logo':
      return (
        <svg width={s} height={s} viewBox="0 0 24 24" fill="none" className={className}>
          <rect x="2" y="2" width="9.2" height="9.2" rx="1.6" fill="#38bdf8" />
          <rect x="12.8" y="2" width="9.2" height="9.2" rx="1.6" fill="#2563eb" />
          <rect x="2" y="12.8" width="9.2" height="9.2" rx="1.6" fill="#0ea5e9" />
          <rect x="12.8" y="12.8" width="9.2" height="9.2" rx="1.6" fill="#1d4ed8" />
        </svg>
      );

    case 'folder-blue':
    case 'folder-gold':
    case 'folder-teal':
    case 'folder-indigo': {
      const palette =
        name === 'folder-gold'
          ? { back: '#d97706', front: '#fbbf24', edge: '#fde68a' }
          : name === 'folder-teal'
          ? { back: '#0f766e', front: '#2dd4bf', edge: '#99f6e4' }
          : name === 'folder-indigo'
          ? { back: '#4338ca', front: '#818cf8', edge: '#c7d2fe' }
          : { back: '#1d4ed8', front: '#60a5fa', edge: '#bfdbfe' };
      return (
        <svg width={s} height={s} viewBox="0 0 48 48" fill="none" className={className}>
          <path
            d="M4 11C4 8.79086 5.79086 7 8 7H17.5C18.66 7 19.76 7.5 20.52 8.38L23 11.2H40C42.2091 11.2 44 12.9909 44 15.2V37C44 39.2091 42.2091 41 40 41H8C5.79086 41 4 39.2091 4 37V11Z"
            fill={palette.back}
          />
          <rect x="7" y="13.5" width="34" height="5" rx="2" fill="#f8fafc" fillOpacity="0.9" />
          <path
            d="M4 18.5C4 16.8431 5.34315 15.5 7 15.5H41C42.6569 15.5 44 16.8431 44 18.5V37C44 39.2091 42.2091 41 40 41H8C5.79086 41 4 39.2091 4 37V18.5Z"
            fill={palette.front}
          />
          <rect x="4" y="15.5" width="40" height="2" rx="1" fill={palette.edge} fillOpacity="0.65" />
        </svg>
      );
    }

    case 'explorer':
    case 'pc':
      return (
        <svg width={s} height={s} viewBox="0 0 48 48" fill="none" className={className}>
          <rect x="6" y="8" width="36" height="24" rx="3" fill="#1e293b" stroke="#64748b" strokeWidth="2" />
          <rect x="9" y="11" width="30" height="18" rx="1.5" fill="url(#pcGrad)" />
          <rect x="19" y="32" width="10" height="5" fill="#94a3b8" />
          <rect x="14" y="37" width="20" height="3.5" rx="1.75" fill="#cbd5e1" />
          <defs>
            <linearGradient id="pcGrad" x1="9" y1="11" x2="39" y2="29" gradientUnits="userSpaceOnUse">
              <stop stopColor="#38bdf8" />
              <stop offset="1" stopColor="#2563eb" />
            </linearGradient>
          </defs>
        </svg>
      );

    case 'showcase':
    case 'projects':
      return (
        <div
          style={{ width: s, height: s }}
          className={`flex items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 text-white shadow-sm ${className}`}
        >
          <Briefcase size={Math.round(s * 0.52)} strokeWidth={1.9} />
        </div>
      );

    case 'achievements':
    case 'trophy-file':
      return (
        <div
          style={{ width: s, height: s }}
          className={`flex items-center justify-center rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 text-slate-950 shadow-sm ${className}`}
        >
          <Trophy size={Math.round(s * 0.52)} strokeWidth={1.9} />
        </div>
      );

    case 'cert-file':
      return (
        <div
          style={{ width: s, height: s }}
          className={`flex items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-sm ${className}`}
        >
          <Award size={Math.round(s * 0.52)} strokeWidth={1.9} />
        </div>
      );

    case 'games':
      return (
        <div
          style={{ width: s, height: s }}
          className={`flex items-center justify-center rounded-xl bg-gradient-to-br from-rose-500 to-amber-500 text-white shadow-sm ${className}`}
        >
          <Gamepad2 size={Math.round(s * 0.54)} strokeWidth={1.9} />
        </div>
      );

    case 'settings':
      return (
        <div
          style={{ width: s, height: s }}
          className={`flex items-center justify-center rounded-xl bg-gradient-to-br from-slate-500 to-slate-700 text-white shadow-sm ${className}`}
        >
          <Settings size={Math.round(s * 0.54)} strokeWidth={1.8} />
        </div>
      );

    case 'terminal':
      return (
        <div
          style={{ width: s, height: s }}
          className={`flex items-center justify-center rounded-xl bg-gradient-to-br from-slate-800 to-slate-950 text-sky-400 border border-slate-600/40 shadow-sm ${className}`}
        >
          <Terminal size={Math.round(s * 0.54)} strokeWidth={2} />
        </div>
      );

    case 'notepad':
    case 'text-file':
      return (
        <div
          style={{ width: s, height: s }}
          className={`flex items-center justify-center rounded-xl bg-gradient-to-br from-sky-400 to-cyan-600 text-white shadow-sm ${className}`}
        >
          <FileText size={Math.round(s * 0.52)} strokeWidth={1.9} />
        </div>
      );

    case 'sticky-note':
      return (
        <svg width={s} height={s} viewBox="0 0 48 48" fill="none" className={className}>
          <rect x="6" y="6" width="36" height="36" rx="7" fill="#fbbf24" />
          <path d="M6 13C6 9.13401 9.13401 6 13 6H35C38.866 6 42 9.13401 42 13V15H6V13Z" fill="#f59e0b" />
          <rect x="13" y="21" width="22" height="2.8" rx="1.4" fill="#78350f" fillOpacity="0.55" />
          <rect x="13" y="27.5" width="16" height="2.8" rx="1.4" fill="#78350f" fillOpacity="0.45" />
          <path d="M31 42L42 31V35C42 38.866 38.866 42 35 42H31Z" fill="#fde68a" />
        </svg>
      );

    case 'resume':
      return (
        <div
          style={{ width: s, height: s }}
          className={`flex items-center justify-center rounded-xl bg-gradient-to-br from-red-500 to-rose-700 text-white shadow-sm ${className}`}
        >
          <UserCheck size={Math.round(s * 0.52)} strokeWidth={1.9} />
        </div>
      );

    case 'recycle':
    case 'recycle-bin':
      return (
        <div
          style={{ width: s, height: s }}
          className={`flex items-center justify-center rounded-xl bg-gradient-to-br from-slate-200 to-slate-400 dark:from-slate-600 dark:to-slate-800 text-slate-800 dark:text-slate-100 border border-white/40 dark:border-slate-500/40 shadow-sm ${className}`}
        >
          <Trash2 size={Math.round(s * 0.5)} strokeWidth={1.8} />
        </div>
      );

    case 'project-file':
      return (
        <div
          style={{ width: s, height: s }}
          className={`flex items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-cyan-500 text-white shadow-sm ${className}`}
        >
          <FileCode2 size={Math.round(s * 0.52)} strokeWidth={1.9} />
        </div>
      );

    case 'monitor':
      return <Monitor size={Math.round(s * 0.65)} className={className} />;

    case 'globe':
      return <Globe size={Math.round(s * 0.65)} className={className} />;

    case 'music':
      return (
        <div
          style={{ width: s, height: s }}
          className={`flex items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-green-700 text-white shadow-sm ${className}`}
        >
          <Music size={Math.round(s * 0.54)} strokeWidth={2} />
        </div>
      );

    case 'browser':
      return (
        <svg width={s} height={s} viewBox="0 0 48 48" fill="none" className={className}>
          <defs>
            <linearGradient id="edgeBottom" x1="8" y1="30" x2="38" y2="42" gradientUnits="userSpaceOnUse">
              <stop stopColor="#0e4582" />
              <stop offset="1" stopColor="#0d9488" />
            </linearGradient>
            <linearGradient id="edgeMid" x1="6" y1="14" x2="30" y2="42" gradientUnits="userSpaceOnUse">
              <stop stopColor="#0078d4" />
              <stop offset="0.6" stopColor="#1d9bf0" />
              <stop offset="1" stopColor="#0ea5e9" />
            </linearGradient>
            <linearGradient id="edgeTop" x1="12" y1="4" x2="44" y2="28" gradientUnits="userSpaceOnUse">
              <stop stopColor="#34d399" />
              <stop offset="0.52" stopColor="#22d3ee" />
              <stop offset="1" stopColor="#3b82f6" />
            </linearGradient>
          </defs>
          <path
            d="M39.5 34.4C36.6 39.9 30.8 43.7 24.1 43.7C14.7 43.7 7.1 36.1 7.1 26.7C7.1 23.2 8.2 19.9 10 17.2C8.9 25.1 14.3 31.7 22.1 32.1C27.2 32.4 31.9 30.6 35.1 28.4C37.2 26.9 40.3 29.7 39.5 34.4Z"
            fill="url(#edgeBottom)"
          />
          <path
            d="M23.5 4.3C12.7 4.3 4 13.1 4 24C4 30.4 7 36.1 11.7 39.7C10.5 36.6 10.6 32.6 12.6 28.9C15.2 24.1 20.6 21 26.5 21.4C24.4 17.8 20.2 16 16.5 16.6C19.8 11.8 25.7 9.4 31.2 10.9C28.9 6.9 26.4 4.3 23.5 4.3Z"
            fill="url(#edgeMid)"
          />
          <path
            d="M44 24.3C44 13.3 35.1 4.3 24 4.3C17.4 4.3 11.5 7.6 7.9 12.6C12.4 9.1 18.7 8.1 24.2 10.7C29.4 13.1 32.4 18.1 32 23.2C31.7 26.9 29.1 29.9 25.5 30.3C30.8 31.4 36.9 29.9 41.3 26.5C43 25.8 44 25.1 44 24.3Z"
            fill="url(#edgeTop)"
          />
        </svg>
      );

    case 'ai':
      return (
        <svg width={s} height={s} viewBox="0 0 48 48" fill="none" className={className}>
          <rect width="48" height="48" rx="12" fill="#131316" />
          <defs>
            <linearGradient id="aiOrb" x1="10" y1="10" x2="38" y2="38" gradientUnits="userSpaceOnUse">
              <stop stopColor="#fdba74" />
              <stop offset="0.5" stopColor="#f472b6" />
              <stop offset="1" stopColor="#60a5fa" />
            </linearGradient>
          </defs>
          <circle cx="24" cy="24" r="6" fill="url(#aiOrb)" />
          <g stroke="url(#aiOrb)" strokeWidth="2.8" strokeLinecap="round">
            <line x1="24" y1="8.5" x2="24" y2="14" />
            <line x1="24" y1="34" x2="24" y2="39.5" />
            <line x1="8.5" y1="24" x2="14" y2="24" />
            <line x1="34" y1="24" x2="39.5" y2="24" />
            <line x1="13" y1="13" x2="16.9" y2="16.9" />
            <line x1="31.1" y1="31.1" x2="35" y2="35" />
            <line x1="35" y1="13" x2="31.1" y2="16.9" />
            <line x1="16.9" y1="31.1" x2="13" y2="35" />
          </g>
        </svg>
      );

    case 'mail':
      return (
        <div
          style={{ width: s, height: s }}
          className={`flex items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-sky-600 text-white shadow-sm ${className}`}
        >
          <Mail size={Math.round(s * 0.52)} strokeWidth={1.9} />
        </div>
      );

    case 'camera':
      return (
        <div
          style={{ width: s, height: s }}
          className={`flex items-center justify-center rounded-xl bg-gradient-to-br from-zinc-700 via-zinc-800 to-zinc-950 text-white border border-white/15 shadow-sm ${className}`}
        >
          <Camera size={Math.round(s * 0.52)} strokeWidth={1.8} />
        </div>
      );

    case 'gallery':
      return (
        <div
          style={{ width: s, height: s }}
          className={`flex items-center justify-center rounded-xl bg-gradient-to-br from-fuchsia-500 via-rose-500 to-amber-400 text-white shadow-sm ${className}`}
        >
          <Images size={Math.round(s * 0.52)} strokeWidth={1.9} />
        </div>
      );

    default:
      return <Folder size={Math.round(s * 0.68)} className={className} />;
  }
};

export function getAppIconName(appId: AppId): string {
  switch (appId) {
    case 'explorer':
      return 'folder-blue';
    case 'projects':
      return 'showcase';
    case 'achievements':
      return 'achievements';
    case 'games':
      return 'games';
    case 'settings':
      return 'settings';
    case 'terminal':
      return 'terminal';
    case 'notepad':
      return 'notepad';
    case 'resume':
      return 'resume';
    case 'recycle-bin':
      return 'recycle-bin';
    case 'music':
      return 'music';
    case 'browser':
      return 'browser';
    case 'ai':
      return 'ai';
    case 'mail':
      return 'mail';
    case 'camera':
      return 'camera';
    case 'gallery':
      return 'gallery';
  }
}
