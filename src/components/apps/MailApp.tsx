import React, { useEffect, useState } from 'react';
import { Send, Copy, Check, Mail, Inbox, Trash2, ExternalLink } from 'lucide-react';
import { SOCIAL_LINKS } from '../../data/portfolioData';
import { OsSettings, SentMailItem } from '../../types/os';
import { osSounds } from '../../utils/sound';

interface MailAppProps {
  settings: OsSettings;
}

const SENT_KEY = 'harshit_os_sent_mail_v1';

function loadSent(): SentMailItem[] {
  try {
    const raw = localStorage.getItem(SENT_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export const MailApp: React.FC<MailAppProps> = ({ settings }) => {
  const [view, setView] = useState<'compose' | 'sent'>('compose');
  const [senderName, setSenderName] = useState('');
  const [senderEmail, setSenderEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [sentItems, setSentItems] = useState<SentMailItem[]>(loadSent);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [copiedDraft, setCopiedDraft] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(SENT_KEY, JSON.stringify(sentItems));
    } catch {}
  }, [sentItems]);

  const handleCopyEmail = () => {
    navigator.clipboard?.writeText(settings.ownerEmail).catch(() => {});
    setCopiedEmail(true);
    window.setTimeout(() => setCopiedEmail(false), 1600);
  };

  const handleCopyDraft = () => {
    const text = `To: ${settings.ownerEmail}\nFrom: ${senderName || 'Visitor'} (${senderEmail || 'no email provided'})\nSubject: ${subject || 'Message from Harshit OS'}\n\n${body}`;
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedDraft(true);
    window.setTimeout(() => setCopiedDraft(false), 1600);
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!body.trim()) return;

    const cleanSubject = subject.trim() || `Hello from ${senderName.trim() || 'your portfolio'}`;
    const fullBody = `${body.trim()}\n\n—\nFrom: ${senderName.trim() || 'Visitor'}${
      senderEmail.trim() ? ` (${senderEmail.trim()})` : ''
    }`;

    // Save receipt locally
    const item: SentMailItem = {
      id: `mail-${Date.now()}`,
      senderName: senderName.trim() || 'Visitor',
      senderEmail: senderEmail.trim(),
      subject: cleanSubject,
      body: body.trim(),
      sentAt: new Date().toLocaleString([], {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }),
    };
    setSentItems((prev) => [item, ...prev]);

    // Trigger user's default mail client using mailto link
    const mailtoUrl = `mailto:${encodeURIComponent(settings.ownerEmail)}?subject=${encodeURIComponent(
      cleanSubject
    )}&body=${encodeURIComponent(fullBody)}`;
    const link = document.createElement('a');
    link.href = mailtoUrl;
    link.click();

    osSounds.chime(settings.soundEnabled, settings.volume);
    setStatusMsg('Opened your email app with the message pre-filled and saved a copy in Sent.');
    setSubject('');
    setBody('');
    window.setTimeout(() => setStatusMsg(null), 5000);
  };

  return (
    <div className="flex flex-col sm:flex-row h-full">
      {/* Sidebar */}
      <aside className="sm:w-48 shrink-0 border-b sm:border-b-0 sm:border-r border-slate-200 dark:border-white/10 p-3 bg-slate-50/60 dark:bg-white/[0.015] flex sm:flex-col gap-1">
        <button
          type="button"
          onClick={() => setView('compose')}
          className={`flex items-center gap-2 px-3 py-2 rounded-md text-xs font-medium transition-colors ${
            view === 'compose'
              ? 'bg-[var(--accent)] text-[var(--accent-contrast)]'
              : 'text-slate-700 dark:text-slate-200 hover:bg-slate-200/70 dark:hover:bg-white/10'
          }`}
        >
          <Send size={13} />
          <span>Compose Mail</span>
        </button>

        <button
          type="button"
          onClick={() => setView('sent')}
          className={`flex items-center justify-between gap-2 px-3 py-2 rounded-md text-xs font-medium transition-colors ${
            view === 'sent'
              ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
              : 'text-slate-700 dark:text-slate-200 hover:bg-slate-200/70 dark:hover:bg-white/10'
          }`}
        >
          <span className="flex items-center gap-2">
            <Inbox size={13} />
            <span>Sent</span>
          </span>
          <span className="tabular-nums text-[11px] opacity-75">{sentItems.length}</span>
        </button>

        <div className="hidden sm:block mt-auto pt-4 border-t border-slate-200 dark:border-white/10 space-y-3">
          <div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400 mb-1.5 px-1">
              Direct email
            </div>
            <button
              type="button"
              onClick={handleCopyEmail}
              className="w-full flex items-center gap-1.5 px-2 py-1.5 rounded-md bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 text-[11px] text-slate-700 dark:text-slate-200 hover:border-[var(--accent)] transition-colors"
            >
              {copiedEmail ? <Check size={12} className="text-emerald-500 shrink-0" /> : <Copy size={12} className="shrink-0" />}
              <span className="truncate">{copiedEmail ? 'Copied!' : settings.ownerEmail}</span>
            </button>
          </div>
          <div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400 mb-1.5 px-1">
              Profiles
            </div>
            <div className="space-y-1">
              {SOCIAL_LINKS.map((link) => (
                <a
                  key={link.id}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between gap-2 px-2 py-1 rounded-md text-[11px] text-slate-700 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-white/10 transition-colors"
                >
                  <span className="truncate">{link.label}</span>
                  <ExternalLink size={11} className="opacity-60 shrink-0" />
                </a>
              ))}
            </div>
          </div>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 min-w-0 overflow-y-auto win-scroll p-5">
        {view === 'compose' ? (
          <form onSubmit={handleSend} className="max-w-xl space-y-4">
            <div>
              <h1 className="text-lg font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                <Mail size={18} className="text-[var(--accent)]" />
                <span>Contact {settings.ownerName}</span>
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Write your message below to email {settings.ownerEmail} directly.
              </p>
            </div>

            {statusMsg && (
              <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2.5 text-xs text-emerald-700 dark:text-emerald-300">
                {statusMsg}
              </div>
            )}

            <div className="rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/[0.03] divide-y divide-slate-200 dark:divide-white/10 overflow-hidden text-xs">
              <div className="flex items-center px-3.5 py-2.5 gap-3">
                <span className="w-16 text-slate-500 dark:text-slate-400 shrink-0">To</span>
                <span className="font-medium text-slate-800 dark:text-slate-100 truncate">
                  {settings.ownerEmail}
                </span>
              </div>

              <div className="flex items-center px-3.5 py-2 gap-3">
                <span className="w-16 text-slate-500 dark:text-slate-400 shrink-0">Name</span>
                <input
                  type="text"
                  value={senderName}
                  onChange={(e) => setSenderName(e.target.value)}
                  placeholder="Your name"
                  className="flex-1 bg-transparent outline-none text-slate-900 dark:text-white"
                />
              </div>

              <div className="flex items-center px-3.5 py-2 gap-3">
                <span className="w-16 text-slate-500 dark:text-slate-400 shrink-0">Your Email</span>
                <input
                  type="email"
                  value={senderEmail}
                  onChange={(e) => setSenderEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="flex-1 bg-transparent outline-none text-slate-900 dark:text-white"
                />
              </div>

              <div className="flex items-center px-3.5 py-2 gap-3">
                <span className="w-16 text-slate-500 dark:text-slate-400 shrink-0">Subject</span>
                <input
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Project inquiry, feedback, or hello"
                  className="flex-1 bg-transparent outline-none text-slate-900 dark:text-white font-medium"
                />
              </div>

              <textarea
                value={body}
                onChange={(e) => setBody(e.target.value)}
                required
                rows={8}
                placeholder="Write your message here..."
                className="w-full p-3.5 bg-transparent outline-none resize-none text-sm leading-relaxed text-slate-900 dark:text-white"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={handleCopyDraft}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 dark:border-white/15 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors"
              >
                {copiedDraft ? <Check size={13} /> : <Copy size={13} />}
                <span>{copiedDraft ? 'Draft copied' : 'Copy message'}</span>
              </button>

              <button
                type="submit"
                disabled={!body.trim()}
                className="flex items-center gap-2 px-5 py-2 rounded-lg bg-[var(--accent)] text-[var(--accent-contrast)] text-xs font-medium hover:opacity-90 disabled:opacity-40 transition-opacity"
              >
                <Send size={13} />
                <span>Send email</span>
              </button>
            </div>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 pt-2 sm:hidden text-xs border-t border-slate-200 dark:border-white/10">
              {SOCIAL_LINKS.map((link) => (
                <a
                  key={link.id}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 font-medium text-[var(--accent)] hover:underline"
                >
                  <span>{link.label}</span>
                  <ExternalLink size={11} />
                </a>
              ))}
            </div>
          </form>
        ) : (
          <div className="max-w-xl space-y-3">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white mb-2">
              Sent History
            </h2>
            {sentItems.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400 py-10 text-center">
                No messages sent from this browser yet.
              </p>
            ) : (
              sentItems.map((m) => (
                <div
                  key={m.id}
                  className="p-4 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/[0.03]"
                >
                  <div className="flex items-start justify-between gap-2 mb-1">
                    <div className="text-sm font-semibold text-slate-900 dark:text-white">
                      {m.subject}
                    </div>
                    <button
                      type="button"
                      aria-label="Delete sent item"
                      onClick={() => setSentItems((prev) => prev.filter((x) => x.id !== m.id))}
                      className="p-1 text-slate-400 hover:text-rose-500"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 mb-2">
                    From {m.senderName} {m.senderEmail ? `(${m.senderEmail})` : ''} · {m.sentAt}
                  </div>
                  <p className="text-xs text-slate-700 dark:text-slate-300 whitespace-pre-wrap leading-relaxed">
                    {m.body}
                  </p>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
};
