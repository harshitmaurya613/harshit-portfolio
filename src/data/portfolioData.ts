import {
  AccentOption,
  AchievementItem,
  FsNode,
  OsSettings,
  ProjectItem,
  RecycleItem,
  TrackItem,
  WallpaperOption,
} from '../types/os';

export const WALLPAPERS: WallpaperOption[] = [
  {
    id: 'virat-signature-video',
    name: 'Virat Kohli Signature',
    category: 'Live Video',
    videoSrc: '/assets/aistudio/virat_kholi_signature_96f16295.mp4',
    recommendedTheme: 'dark',
  },
  {
    id: 'bloom-dark',
    name: 'Midnight Bloom',
    category: 'Signature',
    src: '/src/assets/images/wallpaper_bloom_dark_1798463904347.jpg',
    recommendedTheme: 'dark',
  },
  {
    id: 'bloom-light',
    name: 'Glacial Bloom',
    category: 'Signature',
    src: '/src/assets/images/wallpaper_bloom_light_1798463904848.jpg',
    recommendedTheme: 'light',
  },
  {
    id: 'alpine-dusk',
    name: 'Alpine Dusk',
    category: 'Landscapes',
    src: '/src/assets/images/wallpaper_alpine_dusk_1798463904847.jpg',
    recommendedTheme: 'dark',
  },
  {
    id: 'desert-minimal',
    name: 'Morning Dunes',
    category: 'Landscapes',
    src: '/src/assets/images/wallpaper_desert_minimal_1798463905268.jpg',
    recommendedTheme: 'light',
  },
  {
    id: 'slate-gradient',
    name: 'Studio Slate',
    category: 'Solid',
    cssBackground: 'radial-gradient(circle at 20% 20%, #1e293b 0%, #0f172a 55%, #090d16 100%)',
    recommendedTheme: 'dark',
  },
  {
    id: 'pearl-gradient',
    name: 'Paper Mist',
    category: 'Solid',
    cssBackground: 'radial-gradient(circle at 80% 15%, #dbeafe 0%, #eff6ff 45%, #e2e8f0 100%)',
    recommendedTheme: 'light',
  },
];

export const OWNER_AVATAR_SRC = '/assets/aistudio/WhatsApp_Image_2026-12-28_at_7.23.19_PM_e9baadae.jpeg';
export const CERTIFICATE_PDF_SRC = '/assets/aistudio/certificate_da516d14.pdf';
export const PROJECT_HERO_SRC = '/src/assets/images/project_showcase_visual_1798463906703.jpg';
export const ALBUM_STAGE_SRC = '/src/assets/images/album_punjabi_stage_1798465276522.jpg';
export const ALBUM_DRIVE_SRC = '/src/assets/images/album_night_drive_1798465278334.jpg';

export const SOCIAL_LINKS = [
  { id: 'github', label: 'GitHub', handle: '@harshitmaurya613', url: 'https://github.com/harshitmaurya613' },
  { id: 'linkedin', label: 'LinkedIn', handle: 'Harshit Maurya', url: 'https://www.linkedin.com/in/harshit-maurya-5271bb42a/' },
  { id: 'hackerrank', label: 'HackerRank', handle: '@harshitmaurya613', url: 'https://www.hackerrank.com/profile/harshitmaurya613' },
  { id: 'leetcode', label: 'LeetCode', handle: 'kcOs6k5cEC', url: 'https://leetcode.com/u/kcOs6k5cEC/' },
];

export const PLAYLIST_TRACKS: TrackItem[] = [
  {
    id: 'brown-rang',
    title: 'Brown Rang',
    artist: 'Yo Yo Honey Singh',
    album: 'International Villager',
    year: '2011',
    durationSec: 210,
    audioSrc: '/assets/aistudio/Brown_Rang_-_Yo_Yo_Honey_Singh_4c0a49d6.mp3',
    coverSrc: ALBUM_DRIVE_SRC,
    accent: '#f59e0b',
    spotifySearchUrl: 'https://open.spotify.com/search/Brown%20Rang%20Yo%20Yo%20Honey%20Singh',
    youtubeSearchUrl: 'https://www.youtube.com/results?search_query=Brown+Rang+Yo+Yo+Honey+Singh+official',
  },
  {
    id: 'high-rated-gabru',
    title: 'High Rated Gabru',
    artist: 'Guru Randhawa',
    album: 'Single · Urban Beat',
    year: '2017',
    durationSec: 213,
    audioSrc: '/assets/aistudio/High_Rated_Gabru_-_Guru_Randhawa_8611d7bf.mp3',
    coverSrc: ALBUM_STAGE_SRC,
    accent: '#3b82f6',
    spotifySearchUrl: 'https://open.spotify.com/search/High%20Rated%20Gabru%20Guru%20Randhawa',
    youtubeSearchUrl: 'https://www.youtube.com/results?search_query=High+Rated+Gabru+Guru+Randhawa+official',
  },
  {
    id: 'lahore-gulab-sidhu',
    title: 'Lahore',
    artist: 'Gulab Sidhu',
    album: 'Single · Punjabi Pop',
    year: '2024',
    durationSec: 175,
    audioSrc: '/assets/aistudio/Lahore_-_Gulab_Sidhu_1e712d0b.mp3',
    coverSrc: ALBUM_DRIVE_SRC,
    accent: '#ec4899',
    spotifySearchUrl: 'https://open.spotify.com/search/Lahore%20Gulab%20Sidhu',
    youtubeSearchUrl: 'https://www.youtube.com/results?search_query=Lahore+Gulab+Sidhu+official',
  },
  {
    id: 'suit-suit',
    title: 'Suit Suit (feat. Arjun)',
    artist: 'Guru Randhawa',
    album: 'Hindi Medium',
    year: '2016',
    durationSec: 190,
    audioSrc: '/assets/aistudio/Suit_Suit__feat._Arjun___-_Guru_Randhawa_47a861de.mp3',
    coverSrc: ALBUM_STAGE_SRC,
    accent: '#10b981',
    spotifySearchUrl: 'https://open.spotify.com/search/Suit%20Suit%20Arjun%20Guru%20Randhawa',
    youtubeSearchUrl: 'https://www.youtube.com/results?search_query=Suit+Suit+Arjun+Guru+Randhawa+official',
  },
];

export const ACCENT_COLORS: AccentOption[] = [
  {
    id: 'cobalt',
    name: 'Windows Blue',
    lightHex: '#2563eb',
    darkHex: '#60a5fa',
    lightHover: '#1d4ed8',
    darkHover: '#3b82f6',
  },
  {
    id: 'indigo',
    name: 'Royal Indigo',
    lightHex: '#4f46e5',
    darkHex: '#818cf8',
    lightHover: '#4338ca',
    darkHover: '#6366f1',
  },
  {
    id: 'emerald',
    name: 'Forest Mint',
    lightHex: '#059669',
    darkHex: '#34d399',
    lightHover: '#047857',
    darkHover: '#10b981',
  },
  {
    id: 'rose',
    name: 'Crimson Rose',
    lightHex: '#e11d48',
    darkHex: '#fb7185',
    lightHover: '#be123c',
    darkHover: '#f43f5e',
  },
  {
    id: 'amber',
    name: 'Warm Amber',
    lightHex: '#d97706',
    darkHex: '#fbbf24',
    lightHover: '#b45309',
    darkHover: '#f59e0b',
  },
  {
    id: 'teal',
    name: 'Ocean Teal',
    lightHex: '#0d9488',
    darkHex: '#2dd4bf',
    lightHover: '#0f766e',
    darkHover: '#14b8a6',
  },
];

export const DEFAULT_SETTINGS: OsSettings = {
  theme: 'dark',
  accentId: 'cobalt',
  wallpaperId: 'virat-signature-video',
  customWallpaper: null,
  wallpaperMuted: true,
  brightness: 100,
  volume: 65,
  soundEnabled: true,
  nightLight: false,
  wifiEnabled: true,
  focusAssist: false,
  reducedMotion: false,
  taskbarAlign: 'center',
  iconSize: 'medium',
  ownerName: 'Harshit Maurya',
  ownerRole: '2nd Year B.Tech CSE · Full-Stack & GenAI Developer',
  ownerEmail: 'harshitmaurya613@gmail.com',
  ownerLocation: 'Arya College of Engineering, Jaipur',
  lockEnabled: true,
  lockPassword: '1234',
  passwordHint: 'Default PIN: 1234',
};

export const PROJECTS: ProjectItem[] = [
  {
    id: 'proj-window-os',
    title: 'KPR Verse — Interactive Web Experience',
    category: 'Motion & UI',
    year: '2026',
    role: 'Full-Stack & Motion Developer',
    summary:
      'High-impact interactive storytelling web platform exploring bold kinetic typography, smooth scene transitions, and immersive responsive layout choreography.',
    problem:
      'Modern creative web experiences need to combine heavy visual energy with crisp 60 fps scrolling and seamless navigation across desktop and mobile.',
    solution:
      'Engineered modular animated views with GPU-composited transforms, responsive viewport scaling, and snappy interactive navigation.',
    metrics: ['Live production showcase', '60 fps animated scenes', 'Responsive desktop & mobile UI'],
    stack: ['React', 'TypeScript', 'GSAP', 'Framer Motion', 'Tailwind CSS'],
    liveUrl: 'https://kprverse.com/',
    repoUrl: 'https://github.com/harshitmaurya613',
    hasHeroImage: true,
    accentHue: '#2563eb',
    pattern: 'frames',
  },
  {
    id: 'proj-prometheus',
    title: 'Prometheus Fuels AI',
    category: 'Full-Stack',
    year: '2026',
    role: 'Full-Stack & GenAI Developer',
    summary:
      'Clean technology showcase and AI-driven interactive web experience highlighting carbon-neutral innovation with refined visual hierarchy and fast performance.',
    problem:
      'Communicating deep technical and climate-tech concepts clearly requires clean storytelling and responsive interactive modules.',
    solution:
      'Structured clear modular sections with smooth data reveals, crisp typographic contrast, and accessible cross-device performance.',
    metrics: ['Live deployment linked', 'Clean technical storytelling', 'Optimized responsive assets'],
    stack: ['React', 'Node.js', 'Generative AI', 'Tailwind CSS'],
    liveUrl: 'https://prometheusfuels.ai/',
    repoUrl: 'https://github.com/harshitmaurya613',
    accentHue: '#0d9488',
    pattern: 'bars',
  },
  {
    id: 'proj-makemepulse',
    title: 'Interactive Nomadic Experience',
    category: 'Motion & UI',
    year: '2025',
    role: 'Creative Frontend Engineer',
    summary:
      'Playful interactive annual digital experience built around experimental transitions, tactile micro-interactions, and expressive narrative pacing.',
    problem:
      'Standard landing pages rarely hold attention or demonstrate creative engineering craft beyond static templates.',
    solution:
      'Combined custom motion timelines, interactive story cards, and audio-ready feedback to make exploration feel memorable and tactile.',
    metrics: ['Live interactive web experience', 'Rich motion choreography', 'Smooth touch & pointer support'],
    stack: ['JavaScript', 'GSAP', 'Framer Motion', 'Web Audio'],
    liveUrl: 'https://2019.makemepulse.com/',
    repoUrl: 'https://github.com/harshitmaurya613',
    accentHue: '#4f46e5',
    pattern: 'waves',
  },
  {
    id: 'proj-mana-yerba',
    title: 'Mana Yerba Mate Storefront',
    category: 'Web Apps',
    year: '2025',
    role: 'Full-Stack Developer',
    summary:
      'Vibrant, personality-packed brand website and product showcase with crisp color storytelling, lively hover physics, and mobile-first navigation.',
    problem:
      'Balancing expressive brand visuals with effortless product browsing and quick mobile usability can easily degrade page speed.',
    solution:
      'Crafted lightweight animated sections, clear product navigation, and fast responsive grids tuned for both phones and wide displays.',
    metrics: ['Live brand storefront linked', 'Mobile-first responsive layout', 'Expressive visual polish'],
    stack: ['React', 'TypeScript', 'Tailwind CSS', 'Motion UI'],
    liveUrl: 'https://en.manayerbamate.com/',
    repoUrl: 'https://github.com/harshitmaurya613',
    accentHue: '#d97706',
    pattern: 'grid',
  },
];

export const ACHIEVEMENTS: AchievementItem[] = [
  {
    id: 'ach-grras-python',
    title: 'Certificate of Internship — Python Programming',
    organization: 'Grras Solutions Pvt. Ltd., Jaipur',
    date: '10 Jun — 30 Jul 2026 (Issued 13 Nov 2026)',
    category: 'Certifications',
    description:
      'Awarded with distinction for completing the Python Programming internship at Grras Solutions Pvt. Ltd., Jaipur, delivering project work on schedule with strong self-motivation and technical rigor.',
    metric: 'Completed with distinction',
    credentialId: '1364101529760',
  },
  {
    id: 'ach-sih',
    title: 'Smart India Hackathon (SIH) & Multi-Hackathon Participant',
    organization: 'Smart India Hackathon · College & National Teams',
    date: '2025 — 2026',
    category: 'Awards',
    description:
      'Actively participated in SIH and multiple competitive hackathons, building full-stack web apps, Generative AI prototypes, and autonomous AI agent workflows under tight deadlines.',
    metric: 'SIH & hackathons',
  },
  {
    id: 'ach-genai-agents',
    title: 'Full-Stack & Generative AI Agent Builder',
    organization: 'Arya College of Engineering · CSE',
    date: '2025 — Present',
    category: 'Open Source',
    description:
      'Second-year B.Tech CSE student actively building full-stack applications while learning and shipping Generative AI workflows, tool-using AI agents, and interactive desktop web experiences.',
    metric: 'B.Tech CSE · 2nd Year',
  },
  {
    id: 'ach-coding-profiles',
    title: 'Competitive Programming & Problem Solving',
    organization: 'HackerRank · LeetCode · GitHub',
    date: '2024 — 2026',
    category: 'Speaking',
    description:
      'Consistent practice across data structures, algorithms, and Python/JavaScript problem solving on LeetCode and HackerRank, with open projects published on GitHub.',
    metric: 'Active coder',
  },
];

export const SKILLS_GROUPS = [
  {
    category: 'Frontend, Motion & UI',
    items: [
      { name: 'React, TypeScript & JavaScript', level: 92 },
      { name: 'GSAP & Framer Motion', level: 90 },
      { name: 'Tailwind CSS & Responsive UI', level: 94 },
      { name: 'HTML5, CSS3 & Interactive Design', level: 93 },
    ],
  },
  {
    category: 'Backend, Python & AI',
    items: [
      { name: 'Python Programming', level: 90 },
      { name: 'Node.js & Express APIs', level: 82 },
      { name: 'Generative AI & AI Agents', level: 84 },
      { name: 'Git, GitHub & Problem Solving', level: 86 },
    ],
  },
];

export const INITIAL_FS_NODES: FsNode[] = [
  // Root Virtual Folders
  {
    id: 'folder-desktop',
    parentId: null,
    name: 'Desktop',
    type: 'folder',
    icon: 'monitor',
    dateModified: 'Dec 2026',
    sizeLabel: '8 items',
  },
  {
    id: 'folder-projects',
    parentId: 'folder-desktop',
    name: 'Projects',
    type: 'folder',
    icon: 'folder-blue',
    dateModified: 'Dec 2026',
    sizeLabel: '6 items',
    isDesktop: true,
    isPinned: true,
  },
  {
    id: 'folder-achievements',
    parentId: 'folder-desktop',
    name: 'Achievements',
    type: 'folder',
    icon: 'folder-gold',
    dateModified: 'Dec 2026',
    sizeLabel: '6 items',
    isDesktop: true,
    isPinned: true,
  },
  {
    id: 'folder-documents',
    parentId: 'folder-desktop',
    name: 'Documents',
    type: 'folder',
    icon: 'folder-teal',
    dateModified: 'Nov 2026',
    sizeLabel: '4 items',
    isDesktop: true,
    isPinned: true,
  },
  {
    id: 'folder-certificates',
    parentId: 'folder-documents',
    name: 'Certificates',
    type: 'folder',
    icon: 'folder-indigo',
    dateModified: 'Jul 2025',
    sizeLabel: '2 items',
  },
  {
    id: 'folder-skills',
    parentId: 'folder-documents',
    name: 'Skills & Stack',
    type: 'folder',
    icon: 'folder-blue',
    dateModified: 'Oct 2026',
    sizeLabel: '2 items',
  },
  // Desktop Shortcuts to Apps
  {
    id: 'desk-this-pc',
    parentId: 'folder-desktop',
    name: 'This PC',
    type: 'app',
    icon: 'pc',
    appId: 'explorer',
    dateModified: 'Dec 2026',
    sizeLabel: 'System',
    isDesktop: true,
  },
  {
    id: 'desk-projects-app',
    parentId: 'folder-desktop',
    name: 'Showcase',
    type: 'app',
    icon: 'showcase',
    appId: 'projects',
    dateModified: 'Dec 2026',
    sizeLabel: 'Application',
    isDesktop: true,
  },
  {
    id: 'desk-games',
    parentId: 'folder-desktop',
    name: 'Arcade Games',
    type: 'app',
    icon: 'games',
    appId: 'games',
    dateModified: 'Dec 2026',
    sizeLabel: '3 games',
    isDesktop: true,
  },
  {
    id: 'desk-resume',
    parentId: 'folder-desktop',
    name: 'Resume.pdf',
    type: 'app',
    icon: 'resume',
    appId: 'resume',
    dateModified: 'Dec 2026',
    sizeLabel: '184 KB',
    isDesktop: true,
  },
  {
    id: 'desk-settings',
    parentId: 'folder-desktop',
    name: 'Settings',
    type: 'app',
    icon: 'settings',
    appId: 'settings',
    dateModified: 'Dec 2026',
    sizeLabel: 'System',
    isDesktop: true,
  },
  {
    id: 'desk-terminal',
    parentId: 'folder-desktop',
    name: 'Terminal',
    type: 'app',
    icon: 'terminal',
    appId: 'terminal',
    dateModified: 'Dec 2026',
    sizeLabel: 'Shell',
    isDesktop: true,
  },
  {
    id: 'desk-visitor-notes',
    parentId: 'folder-desktop',
    name: 'Visitor Notes',
    type: 'app',
    icon: 'sticky-note',
    appId: 'notepad',
    dateModified: 'Dec 2026',
    sizeLabel: 'Guestbook',
    isDesktop: true,
  },
  {
    id: 'desk-music',
    parentId: 'folder-desktop',
    name: 'Soundify',
    type: 'app',
    icon: 'music',
    appId: 'music',
    dateModified: 'Dec 2026',
    sizeLabel: '4 tracks',
    isDesktop: true,
  },
  {
    id: 'desk-browser',
    parentId: 'folder-desktop',
    name: 'Browser',
    type: 'app',
    icon: 'browser',
    appId: 'browser',
    dateModified: 'Dec 2026',
    sizeLabel: 'Web',
    isDesktop: true,
  },
  {
    id: 'desk-ai',
    parentId: 'folder-desktop',
    name: 'Harshit AI',
    type: 'app',
    icon: 'ai',
    appId: 'ai',
    dateModified: 'Dec 2026',
    sizeLabel: 'Assistant',
    isDesktop: true,
  },
  {
    id: 'desk-mail',
    parentId: 'folder-desktop',
    name: 'Contact Mail',
    type: 'app',
    icon: 'mail',
    appId: 'mail',
    dateModified: 'Dec 2026',
    sizeLabel: 'Send email',
    isDesktop: true,
  },
  {
    id: 'desk-camera',
    parentId: 'folder-desktop',
    name: 'Camera',
    type: 'app',
    icon: 'camera',
    appId: 'camera',
    dateModified: 'Dec 2026',
    sizeLabel: 'Photo',
    isDesktop: true,
  },
  {
    id: 'desk-gallery',
    parentId: 'folder-desktop',
    name: 'Gallery',
    type: 'app',
    icon: 'gallery',
    appId: 'gallery',
    dateModified: 'Dec 2026',
    sizeLabel: 'Photos',
    isDesktop: true,
  },
  {
    id: 'desk-recycle',
    parentId: 'folder-desktop',
    name: 'Recycle Bin',
    type: 'app',
    icon: 'recycle',
    appId: 'recycle-bin',
    dateModified: 'Dec 2026',
    sizeLabel: '4 items',
    isDesktop: true,
  },
  // Projects inside Projects folder
  ...PROJECTS.map((proj) => ({
    id: `fs-${proj.id}`,
    parentId: 'folder-projects',
    name: proj.title,
    type: 'project' as const,
    icon: 'project-file',
    projectId: proj.id,
    dateModified: proj.year,
    sizeLabel: proj.category,
  })),
  // Achievements inside Achievements folder
  ...ACHIEVEMENTS.map((ach) => ({
    id: `fs-${ach.id}`,
    parentId: 'folder-achievements',
    name: ach.title,
    type: 'achievement' as const,
    icon: ach.category === 'Certifications' ? 'cert-file' : 'trophy-file',
    achievementId: ach.id,
    dateModified: ach.date,
    sizeLabel: ach.category,
  })),
  // Certificates shortcut folder entries
  {
    id: 'fs-cert-grras',
    parentId: 'folder-certificates',
    name: 'Grras_Python_Internship_Certificate.pdf',
    type: 'certificate',
    icon: 'cert-file',
    achievementId: 'ach-grras-python',
    dateModified: '13 Nov 2026',
    sizeLabel: 'Cert #1364101529760',
  },
  // Documents text files
  {
    id: 'doc-about',
    parentId: 'folder-documents',
    name: 'About_Me.txt',
    type: 'text',
    icon: 'text-file',
    dateModified: 'Dec 2026',
    sizeLabel: '2 KB',
    content: `Harshit Maurya — 2nd Year B.Tech CSE Student
Arya College of Engineering, Jaipur
Full-Stack Developer · Learning & Building Generative AI & AI Agents
Email: harshitmaurya613@gmail.com

Hi! I'm Harshit Maurya. I'm passionate about full-stack engineering, modern motion UI, Generative AI, and autonomous AI agents.
I have participated in Smart India Hackathon (SIH) and multiple hackathons, and completed my Python Programming Internship at Grras Solutions Pvt. Ltd., Jaipur with distinction (Cert No: 1364101529760).

Off the keyboard, I love playing cricket and I'm a huge cricket fan!

Connect with me:
- GitHub: https://github.com/harshitmaurya613
- LinkedIn: https://www.linkedin.com/in/harshit-maurya-5271bb42a/
- HackerRank: https://www.hackerrank.com/profile/harshitmaurya613
- LeetCode: https://leetcode.com/u/kcOs6k5cEC/`,
  },
  {
    id: 'doc-roadmap',
    parentId: 'folder-documents',
    name: '2026_Goals.txt',
    type: 'text',
    icon: 'text-file',
    dateModified: 'Nov 2026',
    sizeLabel: '1 KB',
    content: `Engineering & Creative Roadmap — 2026

1. Build even richer motion choreography libraries combining GSAP and React.
2. Ship accessible, high-performance design systems with zero runtime bloat.
3. Contribute more documentation and starters to open-source tooling.
4. Collaborate with thoughtful product teams solving meaningful problems.`,
  },
  {
    id: 'doc-design-notes',
    parentId: 'folder-documents',
    name: 'Motion_Principles.txt',
    type: 'text',
    icon: 'text-file',
    dateModified: 'Oct 2026',
    sizeLabel: '1 KB',
    content: `How I Approach UI Motion

- Purpose first: motion should clarify spatial relationships (where a window came from and where it minimizes).
- Speed matters: routine transitions settle inside 180–260ms.
- Compositor only: stick to transform and opacity for crisp 60 fps dragging and reveals.
- Respect preferences: honor reduced-motion toggles everywhere.`,
  },
  {
    id: 'doc-skills-fe',
    parentId: 'folder-skills',
    name: 'Frontend_Motion_Stack.txt',
    type: 'text',
    icon: 'text-file',
    dateModified: 'Dec 2026',
    sizeLabel: '1 KB',
    content: `Frontend & Motion Engineering Stack

- React 19 / TypeScript / Next.js / Vite
- GSAP (Timelines, ScrollTrigger, Morphing, Staggers)
- Framer Motion (Spring physics, AnimatePresence, Gestures)
- Tailwind CSS v4, CSS Custom Properties, Dual Light/Dark Theming
- HTML5 Canvas, Web Audio API, WCAG Accessibility`,
  },
  {
    id: 'doc-skills-be',
    parentId: 'folder-skills',
    name: 'Backend_Cloud_Stack.txt',
    type: 'text',
    icon: 'text-file',
    dateModified: 'Dec 2026',
    sizeLabel: '1 KB',
    content: `Backend, Data & Cloud Stack

- Node.js & Express APIs
- PostgreSQL & relational schema modeling
- REST & real-time WebSocket patterns
- Automated builds with esbuild / Vite / GitHub Actions
- Cloud deployment, edge caching, and performance monitoring`,
  },
  {
    id: 'doc-readme',
    parentId: 'folder-desktop',
    name: 'Welcome.txt',
    type: 'text',
    icon: 'text-file',
    dateModified: 'Dec 2026',
    sizeLabel: '1 KB',
    isDesktop: true,
    content: `Welcome to Harshit OS!

Quick tips to explore this interactive portfolio:
1. Double-click any icon or folder on the desktop to open it.
2. Drag windows by their title bar, resize from the bottom-right edge, or hover the Maximize button for Windows Snap Layouts.
3. Right-click anywhere on the desktop to change icon size, sort items, create a new folder, or open Personalization.
4. Click the Clock or Quick Settings icons in the bottom-right taskbar for live theme switching, brightness, and sound.
5. Open "Arcade Games" to play Minesweeper, Snake, or Memory Flip with synthesized sound effects!`,
  },
];

export const INITIAL_RECYCLE_ITEMS: RecycleItem[] = [
  {
    id: 'rec-1',
    name: 'old_portfolio_template_v1.txt',
    originalLocation: 'C:\\Users\\Harshit\\Desktop',
    deletedDate: 'Oct 2026',
    sizeLabel: '14 KB',
    type: 'document',
    content: 'Just a static one-page resume template. Replaced by Harshit OS!',
  },
  {
    id: 'rec-2',
    name: 'final_final_resume_really_final.txt',
    originalLocation: 'C:\\Users\\Harshit\\Documents',
    deletedDate: 'Nov 2026',
    sizeLabel: '92 KB',
    type: 'document',
    content: 'Cleaned up old draft. The current version lives on Desktop as Resume.pdf.',
  },
  {
    id: 'rec-3',
    name: 'center_a_div_notes.txt',
    originalLocation: 'C:\\Users\\Harshit\\Documents',
    deletedDate: 'Sep 2026',
    sizeLabel: '1 KB',
    type: 'code',
    content: 'display: grid; place-items: center;\nProblem solved forever.',
  },
  {
    id: 'rec-4',
    name: 'unused_gradients_pack.txt',
    originalLocation: 'C:\\Users\\Harshit\\Desktop',
    deletedDate: 'Aug 2026',
    sizeLabel: '4 KB',
    type: 'archive',
    content: 'Removed loud neon gradients in favor of calm Mica surfaces.',
  },
];
