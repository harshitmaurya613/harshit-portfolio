import React, { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Save,
  Download,
  ZoomIn,
  ZoomOut,
  FilePlus2,
  Check,
  Heart,
  MessageSquare,
  Send,
  Star,
  Trash2,
  Copy,
  StickyNote,
  FileText,
} from 'lucide-react';
import {
  FsNode,
  NoteColorId,
  OsSettings,
  VisitorNote,
  VisitorNoteCategory,
} from '../../types/os';
import { osSounds } from '../../utils/sound';

interface NotepadAppProps {
  fileNode?: FsNode;
  initialMode?: 'guestbook' | 'editor';
  settings: OsSettings;
  onSaveFile: (fileId: string | null, name: string, content: string) => void;
}

const NOTES_STORAGE_KEY = 'harshit_os_visitor_notes_v1';

const NOTE_PALETTES: Record<
  NoteColorId,
  { name: string; swatch: string; cardBg: string; border: string; text: string; muted: string }
> = {
  butter: {
    name: 'Butter',
    swatch: '#fde68a',
    cardBg: 'bg-amber-100/95 dark:bg-amber-200/95',
    border: 'border-amber-300/80',
    text: 'text-slate-900',
    muted: 'text-amber-900/70',
  },
  sky: {
    name: 'Sky',
    swatch: '#bae6fd',
    cardBg: 'bg-sky-100/95 dark:bg-sky-200/95',
    border: 'border-sky-300/80',
    text: 'text-slate-900',
    muted: 'text-sky-900/70',
  },
  mint: {
    name: 'Mint',
    swatch: '#bbf7d0',
    cardBg: 'bg-emerald-100/95 dark:bg-emerald-200/95',
    border: 'border-emerald-300/80',
    text: 'text-slate-900',
    muted: 'text-emerald-900/70',
  },
  rose: {
    name: 'Rose',
    swatch: '#fecdd3',
    cardBg: 'bg-rose-100/95 dark:bg-rose-200/95',
    border: 'border-rose-300/80',
    text: 'text-slate-900',
    muted: 'text-rose-900/70',
  },
  violet: {
    name: 'Lavender',
    swatch: '#ddd6fe',
    cardBg: 'bg-violet-100/95 dark:bg-violet-200/95',
    border: 'border-violet-300/80',
    text: 'text-slate-900',
    muted: 'text-violet-900/70',
  },
  paper: {
    name: 'Paper',
    swatch: '#f1f5f9',
    cardBg: 'bg-slate-100/95 dark:bg-slate-200/95',
    border: 'border-slate-300/90',
    text: 'text-slate-900',
    muted: 'text-slate-700/75',
  },
};

const CATEGORIES: VisitorNoteCategory[] = ['Appreciation', 'Idea', 'Feedback', 'Hello'];

const QUICK_PROMPTS = [
  'Loved the Windows desktop feel!',
  'Suggestion: add a music player or calculator app',
  'The GSAP & Framer Motion transitions feel super smooth',
  'Beat my score in Minesweeper!',
];

function loadNotes(): VisitorNote[] {
  try {
    const raw = localStorage.getItem(NOTES_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {}
  return [];
}

export const NotepadApp: React.FC<NotepadAppProps> = ({
  fileNode,
  initialMode = 'guestbook',
  settings,
  onSaveFile,
}) => {
  const [mode, setMode] = useState<'guestbook' | 'editor'>(fileNode ? 'editor' : initialMode);

  // Classic editor state
  const [title, setTitle] = useState(fileNode?.name ?? 'Untitled.txt');
  const [text, setText] = useState(fileNode?.content ?? '');
  const [fontSize, setFontSize] = useState(15);
  const [savedNotice, setSavedNotice] = useState(false);

  // Creative Visitor Notes Board state
  const [notes, setNotes] = useState<VisitorNote[]>(loadNotes);
  const [author, setAuthor] = useState('');
  const [category, setCategory] = useState<VisitorNoteCategory>('Appreciation');
  const [noteColor, setNoteColor] = useState<NoteColorId>('butter');
  const [rating, setRating] = useState(5);
  const [message, setMessage] = useState('');
  const [filterCat, setFilterCat] = useState<'All' | VisitorNoteCategory>('All');
  const [replyOpenId, setReplyOpenId] = useState<string | null>(null);
  const [replyDraft, setReplyDraft] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [justPosted, setJustPosted] = useState(false);

  useEffect(() => {
    if (fileNode) {
      setTitle(fileNode.name);
      setText(fileNode.content ?? '');
      setMode('editor');
    }
  }, [fileNode?.id]);

  useEffect(() => {
    try {
      localStorage.setItem(NOTES_STORAGE_KEY, JSON.stringify(notes));
    } catch {}
  }, [notes]);

  const wordCount = text.trim() ? text.trim().split(/\s+/).length : 0;

  const filteredNotes = useMemo(() => {
    if (filterCat === 'All') return notes;
    return notes.filter((n) => n.category === filterCat);
  }, [notes, filterCat]);

  const handleSave = () => {
    onSaveFile(fileNode?.id ?? null, title.trim() || 'Untitled.txt', text);
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 1500);
  };

  const handleDownloadNote = () => {
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = title.endsWith('.txt') ? title : `${title}.txt`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handlePostNote = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = message.trim();
    if (!cleaned) return;

    const tiltChoices = [-1.8, -0.8, 0, 0.9, 1.7];
    const rotation = tiltChoices[Math.floor(Math.random() * tiltChoices.length)];
    const nowLabel = new Date().toLocaleDateString([], {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });

    const newNote: VisitorNote = {
      id: `note-${Date.now()}`,
      author: author.trim() || 'Anonymous Visitor',
      category,
      color: noteColor,
      rating,
      message: cleaned.slice(0, 280),
      likes: 0,
      likedByMe: false,
      rotation,
      createdAt: nowLabel,
      replies: [],
    };

    setNotes((prev) => [newNote, ...prev]);
    setMessage('');
    osSounds.chime(settings.soundEnabled, settings.volume);
    setJustPosted(true);
    window.setTimeout(() => setJustPosted(false), 1600);
  };

  const handleToggleLike = (id: string) => {
    osSounds.point(settings.soundEnabled, settings.volume * 0.5);
    setNotes((prev) =>
      prev.map((n) =>
        n.id === id
          ? {
              ...n,
              likedByMe: !n.likedByMe,
              likes: n.likedByMe ? Math.max(0, n.likes - 1) : n.likes + 1,
            }
          : n
      )
    );
  };

  const handleDeleteNote = (id: string) => {
    osSounds.close(settings.soundEnabled, settings.volume);
    setNotes((prev) => prev.filter((n) => n.id !== id));
  };

  const handleAddReply = (noteId: string) => {
    const cleaned = replyDraft.trim();
    if (!cleaned) return;
    setNotes((prev) =>
      prev.map((n) =>
        n.id === noteId
          ? {
              ...n,
              replies: [
                ...n.replies,
                {
                  id: `rep-${Date.now()}`,
                  author: author.trim() || 'Visitor',
                  text: cleaned.slice(0, 140),
                  createdAt: new Date().toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                  }),
                },
              ],
            }
          : n
      )
    );
    setReplyDraft('');
    setReplyOpenId(null);
    osSounds.click(settings.soundEnabled, settings.volume);
  };

  const handleCopyNote = (note: VisitorNote) => {
    navigator.clipboard?.writeText(`${note.message} — ${note.author}`).catch(() => {});
    setCopiedId(note.id);
    window.setTimeout(() => setCopiedId(null), 1500);
  };

  const handleExportAllNotes = () => {
    if (notes.length === 0) return;
    const body = notes
      .map(
        (n) =>
          `[${n.category}] ${n.author} · ${n.rating}/5 · ${n.createdAt}\n"${n.message}"${
            n.replies.length
              ? '\n  Replies:\n' + n.replies.map((r) => `  - ${r.author}: ${r.text}`).join('\n')
              : ''
          }`
      )
      .join('\n\n---\n\n');
    const blob = new Blob([body], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'Harshit_OS_Visitor_Notes.txt';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex flex-col h-full">
      {/* Top Mode Tab Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 border-b border-slate-200 dark:border-white/10 bg-slate-50/80 dark:bg-white/[0.02]">
        <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-200/70 dark:bg-white/5">
          <button
            type="button"
            onClick={() => setMode('guestbook')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors ${
              mode === 'guestbook'
                ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <StickyNote size={13} />
            <span>Visitor Notes</span>
          </button>
          <button
            type="button"
            onClick={() => setMode('editor')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors ${
              mode === 'editor'
                ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <FileText size={13} />
            <span>Text Editor</span>
          </button>
        </div>

        {mode === 'guestbook' ? (
          <div className="flex items-center gap-2">
            <span className="text-[11px] text-slate-500 dark:text-slate-400 hidden sm:inline">
              Saved locally in this browser
            </span>
            <button
              type="button"
              disabled={notes.length === 0}
              onClick={handleExportAllNotes}
              className="flex items-center gap-1.5 h-7 px-2.5 rounded-md border border-slate-300 dark:border-white/15 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-white/10 disabled:opacity-40 transition-colors"
            >
              <Download size={12} />
              <span>Export</span>
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-1">
            <button
              type="button"
              aria-label="Zoom out"
              onClick={() => setFontSize((s) => Math.max(12, s - 1))}
              className="h-7 w-7 flex items-center justify-center rounded-md text-slate-600 dark:text-slate-300 hover:bg-slate-200/80 dark:hover:bg-white/10"
            >
              <ZoomOut size={13} />
            </button>
            <span className="text-[11px] tabular-nums w-9 text-center text-slate-500 dark:text-slate-400">
              {fontSize}px
            </span>
            <button
              type="button"
              aria-label="Zoom in"
              onClick={() => setFontSize((s) => Math.min(24, s + 1))}
              className="h-7 w-7 flex items-center justify-center rounded-md text-slate-600 dark:text-slate-300 hover:bg-slate-200/80 dark:hover:bg-white/10"
            >
              <ZoomIn size={13} />
            </button>
          </div>
        )}
      </div>

      {mode === 'guestbook' ? (
        <div className="flex-1 overflow-y-auto win-scroll p-4 sm:p-5 bg-slate-100/70 dark:bg-[#11151d]/65">
          <div className="max-w-4xl mx-auto space-y-5">
            {/* Compose Creative Note Card */}
            <form
              onSubmit={handlePostNote}
              className={`rounded-xl border p-4 sm:p-5 shadow-sm transition-colors ${NOTE_PALETTES[noteColor].cardBg} ${NOTE_PALETTES[noteColor].border} ${NOTE_PALETTES[noteColor].text}`}
            >
              <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                <div>
                  <h2 className="text-base font-semibold tracking-tight">Leave a Creative Note</h2>
                  <p className={`text-xs ${NOTE_PALETTES[noteColor].muted}`}>
                    Share what you liked, suggest improvements, or drop a quick hello.
                  </p>
                </div>

                {/* Star Rating */}
                <div className="flex items-center gap-0.5" aria-label="Rate this portfolio">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      aria-label={`Rate ${star} star${star > 1 ? 's' : ''}`}
                      className="p-0.5 transition-transform hover:scale-110"
                    >
                      <Star
                        size={17}
                        className={
                          star <= rating
                            ? 'fill-amber-500 text-amber-500'
                            : 'text-slate-500/45'
                        }
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
                <input
                  type="text"
                  value={author}
                  onChange={(e) => setAuthor(e.target.value)}
                  maxLength={40}
                  placeholder="Your name (optional)"
                  className="h-9 px-3 rounded-lg bg-white/75 border border-black/10 text-xs text-slate-900 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-slate-900/25"
                />

                {/* Category tabs */}
                <div className="flex items-center gap-1 p-1 rounded-lg bg-black/5 overflow-x-auto">
                  {CATEGORIES.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCategory(cat)}
                      className={`flex-1 px-2 py-1 rounded-md text-[11px] font-medium whitespace-nowrap transition-colors ${
                        category === cat
                          ? 'bg-slate-900 text-white shadow-sm'
                          : 'text-slate-700 hover:bg-white/60'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                maxLength={280}
                rows={3}
                placeholder="Write your note, idea, or recommendation..."
                className="w-full resize-none rounded-lg bg-white/75 border border-black/10 p-3 text-sm text-slate-900 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-slate-900/25 leading-relaxed"
              />

              {/* Quick suggestion chips */}
              <div className="flex flex-wrap items-center gap-1.5 mt-2.5">
                {QUICK_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => setMessage((m) => (m ? `${m} ${prompt}`.slice(0, 280) : prompt))}
                    className="px-2.5 py-1 rounded-md bg-white/60 hover:bg-white/90 border border-black/10 text-[11px] text-slate-800 transition-colors"
                  >
                    + {prompt}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 mt-4 pt-3 border-t border-black/10">
                {/* Note paper color picker */}
                <div className="flex items-center gap-2">
                  <span className={`text-[11px] font-medium ${NOTE_PALETTES[noteColor].muted}`}>
                    Note color
                  </span>
                  <div className="flex items-center gap-1.5">
                    {(Object.keys(NOTE_PALETTES) as NoteColorId[]).map((cid) => (
                      <button
                        key={cid}
                        type="button"
                        title={NOTE_PALETTES[cid].name}
                        aria-label={`Color ${NOTE_PALETTES[cid].name}`}
                        onClick={() => setNoteColor(cid)}
                        style={{ backgroundColor: NOTE_PALETTES[cid].swatch }}
                        className={`w-6 h-6 rounded-full border-2 transition-transform hover:scale-110 ${
                          noteColor === cid ? 'border-slate-900 scale-110' : 'border-black/15'
                        }`}
                      />
                    ))}
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span className={`text-[11px] tabular-nums ${NOTE_PALETTES[noteColor].muted}`}>
                    {message.length}/280
                  </span>
                  <button
                    type="submit"
                    disabled={!message.trim()}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-slate-900 text-white text-xs font-medium hover:bg-slate-800 disabled:opacity-40 transition-colors"
                  >
                    {justPosted ? <Check size={13} /> : <Send size={13} />}
                    <span>{justPosted ? 'Pinned!' : 'Pin note'}</span>
                  </button>
                </div>
              </div>
            </form>

            {/* Board Filter Row */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <div className="flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-200">
                <span>Sticky Board</span>
                <span className="text-slate-400" aria-hidden="true">·</span>
                <span className="text-slate-500 dark:text-slate-400 tabular-nums">
                  {notes.length} note{notes.length === 1 ? '' : 's'}
                </span>
              </div>

              <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-200/70 dark:bg-white/5 overflow-x-auto max-w-full">
                {(['All', ...CATEGORIES] as const).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setFilterCat(cat)}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-medium whitespace-nowrap transition-colors ${
                      filterCat === cat
                        ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm'
                        : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Sticky Notes Masonry Grid */}
            {filteredNotes.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-300 dark:border-white/15 p-10 text-center bg-white/50 dark:bg-white/[0.02]">
                <StickyNote size={32} className="mx-auto mb-2.5 text-amber-500 opacity-80" />
                <p className="text-sm font-medium text-slate-800 dark:text-slate-100">
                  {notes.length === 0
                    ? 'Be the first to pin a note on the board!'
                    : 'No notes in this category yet.'}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Pick a color above, write feedback or an idea, and press Pin note.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pb-4">
                <AnimatePresence>
                  {filteredNotes.map((note) => {
                    const pal = NOTE_PALETTES[note.color] ?? NOTE_PALETTES.butter;
                    return (
                      <motion.article
                        key={note.id}
                        layout
                        initial={
                          settings.reducedMotion
                            ? { opacity: 0 }
                            : { opacity: 0, scale: 0.88, y: 12, rotate: note.rotation }
                        }
                        animate={{ opacity: 1, scale: 1, y: 0, rotate: note.rotation }}
                        exit={{ opacity: 0, scale: 0.88 }}
                        whileHover={settings.reducedMotion ? undefined : { rotate: 0, y: -3 }}
                        transition={{ type: 'spring', stiffness: 360, damping: 24 }}
                        className={`flex flex-col justify-between rounded-xl border p-4 shadow-md ${pal.cardBg} ${pal.border} ${pal.text}`}
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2 mb-2">
                            <div className={`text-[11px] font-medium ${pal.muted}`}>
                              {note.category}
                              <span className="mx-1" aria-hidden="true">·</span>
                              <span className="tabular-nums">{note.rating}/5</span>
                            </div>
                            <div className="flex items-center gap-0.5">
                              <button
                                type="button"
                                aria-label="Copy note"
                                onClick={() => handleCopyNote(note)}
                                className="p-1 rounded hover:bg-black/10 transition-colors"
                              >
                                {copiedId === note.id ? <Check size={12} /> : <Copy size={12} />}
                              </button>
                              <button
                                type="button"
                                aria-label="Delete note"
                                onClick={() => handleDeleteNote(note.id)}
                                className="p-1 rounded hover:bg-rose-500/20 hover:text-rose-700 transition-colors"
                              >
                                <Trash2 size={12} />
                              </button>
                            </div>
                          </div>

                          <p className="text-sm leading-relaxed whitespace-pre-wrap break-words mb-3 font-medium">
                            {note.message}
                          </p>
                        </div>

                        <div>
                          <div className={`text-[11px] ${pal.muted} mb-2.5`}>
                            — {note.author} · <span className="tabular-nums">{note.createdAt}</span>
                          </div>

                          <div className="flex items-center gap-2 pt-2 border-t border-black/10">
                            <button
                              type="button"
                              onClick={() => handleToggleLike(note.id)}
                              className={`flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-medium transition-colors ${
                                note.likedByMe
                                  ? 'bg-rose-500/20 text-rose-700'
                                  : 'hover:bg-black/10 text-slate-800'
                              }`}
                            >
                              <Heart
                                size={12}
                                className={note.likedByMe ? 'fill-rose-600 text-rose-600' : ''}
                              />
                              <span className="tabular-nums">{note.likes}</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => {
                                setReplyOpenId((cur) => (cur === note.id ? null : note.id));
                                setReplyDraft('');
                              }}
                              className="flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-medium hover:bg-black/10 text-slate-800 transition-colors"
                            >
                              <MessageSquare size={12} />
                              <span className="tabular-nums">{note.replies.length || 'Reply'}</span>
                            </button>
                          </div>

                          {note.replies.length > 0 && (
                            <div className="mt-2.5 space-y-1.5 pt-2 border-t border-black/10">
                              {note.replies.map((r) => (
                                <div key={r.id} className="text-[11px] leading-snug bg-white/45 rounded-md px-2.5 py-1.5">
                                  <span className="font-semibold">{r.author}:</span> {r.text}
                                </div>
                              ))}
                            </div>
                          )}

                          {replyOpenId === note.id && (
                            <div className="mt-2 flex items-center gap-1.5">
                              <input
                                type="text"
                                value={replyDraft}
                                onChange={(e) => setReplyDraft(e.target.value)}
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter') {
                                    e.preventDefault();
                                    handleAddReply(note.id);
                                  }
                                }}
                                placeholder="Write a reply..."
                                className="flex-1 min-w-0 h-7 px-2 rounded-md bg-white/80 border border-black/15 text-[11px] text-slate-900 outline-none"
                              />
                              <button
                                type="button"
                                onClick={() => handleAddReply(note.id)}
                                className="h-7 px-2.5 rounded-md bg-slate-900 text-white text-[11px] font-medium"
                              >
                                Send
                              </button>
                            </div>
                          )}
                        </div>
                      </motion.article>
                    );
                  })}
                </AnimatePresence>
              </div>
            )}
          </div>
        </div>
      ) : (
        <>
          {/* Classic Text Editor Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 border-b border-slate-200 dark:border-white/10 bg-slate-50/40 dark:bg-white/[0.015]">
            <div className="flex items-center gap-2 min-w-0">
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                aria-label="Document filename"
                className="h-7 px-2 rounded-md bg-white dark:bg-slate-900/70 border border-slate-200 dark:border-white/10 text-xs font-medium text-slate-900 dark:text-slate-100 w-44 focus:outline-none focus:ring-1 focus:ring-[var(--accent)]"
              />
              <button
                type="button"
                onClick={handleSave}
                className="flex items-center gap-1.5 h-7 px-2.5 rounded-md bg-[var(--accent)] text-[var(--accent-contrast)] text-xs font-medium hover:opacity-90 transition-opacity whitespace-nowrap"
              >
                {savedNotice ? <Check size={12} /> : <Save size={12} />}
                <span>{savedNotice ? 'Saved' : 'Save'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setTitle('Untitled.txt');
                  setText('');
                }}
                className="flex items-center gap-1 h-7 px-2 rounded-md text-xs text-slate-700 dark:text-slate-200 hover:bg-slate-200/80 dark:hover:bg-white/10 transition-colors"
                title="New blank note"
              >
                <FilePlus2 size={13} />
                <span className="hidden sm:inline">New</span>
              </button>
            </div>

            <button
              type="button"
              onClick={handleDownloadNote}
              className="flex items-center gap-1 h-7 px-2.5 rounded-md text-xs text-slate-700 dark:text-slate-200 hover:bg-slate-200/80 dark:hover:bg-white/10"
            >
              <Download size={13} />
              <span className="hidden sm:inline">Export</span>
            </button>
          </div>

          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Start typing your note..."
            style={{ fontSize }}
            className="flex-1 w-full resize-none bg-transparent p-5 outline-none leading-relaxed text-slate-800 dark:text-slate-100 font-sans win-scroll"
          />

          <div className="flex items-center justify-between px-4 py-1.5 border-t border-slate-200 dark:border-white/10 text-[11px] text-slate-500 dark:text-slate-400 bg-slate-50/50 dark:bg-white/[0.015] tabular-nums">
            <span>{wordCount} words · {text.length} characters</span>
            <span>UTF-8</span>
          </div>
        </>
      )}
    </div>
  );
};
