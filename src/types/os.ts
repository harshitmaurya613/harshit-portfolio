export type AppId =
  | 'explorer'
  | 'projects'
  | 'achievements'
  | 'games'
  | 'settings'
  | 'terminal'
  | 'notepad'
  | 'resume'
  | 'recycle-bin'
  | 'music'
  | 'browser'
  | 'ai'
  | 'mail'
  | 'camera'
  | 'gallery';

export type SnapLayout =
  | 'none'
  | 'maximize'
  | 'left'
  | 'right'
  | 'top-left'
  | 'top-right'
  | 'bottom-left'
  | 'bottom-right';

export interface WindowInstance {
  id: string;
  appId: AppId;
  title: string;
  x: number;
  y: number;
  width: number;
  height: number;
  minWidth: number;
  minHeight: number;
  zIndex: number;
  isMinimized: boolean;
  isMaximized: boolean;
  snapLayout: SnapLayout;
  payload?: {
    folderId?: string;
    fileId?: string;
    projectId?: string;
    settingsTab?: SettingsTab;
    gameId?: GameId;
    notepadMode?: 'guestbook' | 'editor';
    openCertPdf?: boolean;
  };
}

export type VisitorNoteCategory = 'Appreciation' | 'Idea' | 'Feedback' | 'Hello';
export type NoteColorId = 'butter' | 'sky' | 'mint' | 'rose' | 'violet' | 'paper';

export interface VisitorNoteReply {
  id: string;
  author: string;
  text: string;
  createdAt: string;
}

export interface VisitorNote {
  id: string;
  author: string;
  category: VisitorNoteCategory;
  color: NoteColorId;
  rating: number;
  message: string;
  likes: number;
  likedByMe: boolean;
  rotation: number;
  createdAt: string;
  replies: VisitorNoteReply[];
}

export type SettingsTab = 'system' | 'personalization' | 'sound' | 'storage' | 'about';
export type GameId = 'minesweeper' | 'snake' | 'memory';
export type IconSize = 'small' | 'medium' | 'large';
export type TaskbarAlign = 'center' | 'left';
export type ThemeMode = 'dark' | 'light';

export interface AccentOption {
  id: string;
  name: string;
  lightHex: string;
  darkHex: string;
  lightHover: string;
  darkHover: string;
}

export interface WallpaperOption {
  id: string;
  name: string;
  category: string;
  src?: string;
  videoSrc?: string;
  cssBackground?: string;
  recommendedTheme: ThemeMode;
}

export interface OsSettings {
  theme: ThemeMode;
  accentId: string;
  wallpaperId: string;
  customWallpaper: string | null;
  wallpaperMuted: boolean;
  brightness: number; // 50 - 115
  volume: number; // 0 - 100
  soundEnabled: boolean;
  nightLight: boolean;
  wifiEnabled: boolean;
  focusAssist: boolean;
  reducedMotion: boolean;
  taskbarAlign: TaskbarAlign;
  iconSize: IconSize;
  ownerName: string;
  ownerRole: string;
  ownerEmail: string;
  ownerLocation: string;
  lockEnabled: boolean;
  lockPassword: string;
  passwordHint: string;
}

export interface TrackItem {
  id: string;
  title: string;
  artist: string;
  album: string;
  year: string;
  durationSec: number;
  audioSrc: string;
  coverSrc: string;
  accent: string;
  spotifySearchUrl: string;
  youtubeSearchUrl: string;
}

export interface SentMailItem {
  id: string;
  senderName: string;
  senderEmail: string;
  subject: string;
  body: string;
  sentAt: string;
}

export type FsNodeType = 'folder' | 'text' | 'project' | 'achievement' | 'certificate' | 'app';

export interface FsNode {
  id: string;
  parentId: string | null;
  name: string;
  type: FsNodeType;
  icon: string;
  dateModified: string;
  sizeLabel: string;
  content?: string;
  appId?: AppId;
  projectId?: string;
  achievementId?: string;
  isPinned?: boolean;
  isDesktop?: boolean;
  color?: string;
}

export interface ProjectItem {
  id: string;
  title: string;
  category: 'Web Apps' | 'Motion & UI' | 'Full-Stack' | 'Tools';
  year: string;
  role: string;
  summary: string;
  problem: string;
  solution: string;
  metrics: string[];
  stack: string[];
  liveUrl: string;
  repoUrl: string;
  hasHeroImage?: boolean;
  accentHue: string;
  pattern: 'grid' | 'waves' | 'bars' | 'nodes' | 'frames' | 'orbit';
}

export interface AchievementItem {
  id: string;
  title: string;
  organization: string;
  date: string;
  category: 'Awards' | 'Certifications' | 'Speaking' | 'Open Source';
  description: string;
  metric: string;
  credentialId?: string;
}

export interface RecycleItem {
  id: string;
  name: string;
  originalLocation: string;
  deletedDate: string;
  sizeLabel: string;
  type: 'text' | 'archive' | 'code' | 'document';
  content: string;
}

export interface ToastNotice {
  id: string;
  title: string;
  message: string;
}
