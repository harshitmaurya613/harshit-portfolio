import React, { useState } from 'react';
import { Download, Copy, Check, Mail, MapPin, ExternalLink, FileText } from 'lucide-react';
import {
  ACHIEVEMENTS,
  CERTIFICATE_PDF_SRC,
  OWNER_AVATAR_SRC,
  PROJECTS,
  SKILLS_GROUPS,
  SOCIAL_LINKS,
} from '../../data/portfolioData';
import { OsSettings } from '../../types/os';

interface ResumeAppProps {
  settings: OsSettings;
}

export const ResumeApp: React.FC<ResumeAppProps> = ({ settings }) => {
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = () => {
    navigator.clipboard?.writeText(settings.ownerEmail).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  const handleDownload = () => {
    const content = `${settings.ownerName}
${settings.ownerRole}
Email: ${settings.ownerEmail} | Location: ${settings.ownerLocation}

EDUCATION
B.Tech in Computer Science & Engineering (2nd Year) — Arya College of Engineering, Jaipur

LINKS
${SOCIAL_LINKS.map((l) => `- ${l.label}: ${l.url}`).join('\n')}

SELECTED PROJECTS
${PROJECTS.map((p) => `- ${p.title} (${p.year}) — ${p.category}\n  ${p.summary}\n  Live: ${p.liveUrl}\n  Stack: ${p.stack.join(', ')}`).join('\n\n')}

ACHIEVEMENTS & CERTIFICATIONS
${ACHIEVEMENTS.map((a) => `- ${a.title} (${a.date}) — ${a.organization} | ${a.metric}${a.credentialId ? ` | Cert ID: ${a.credentialId}` : ''}`).join('\n')}

SKILLS
${SKILLS_GROUPS.map((g) => `${g.category}: ${g.items.map((i) => i.name).join(', ')}`).join('\n')}

INTERESTS
Playing cricket & big cricket fan, Generative AI, AI agents, hackathons (SIH).
`;
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${settings.ownerName.replace(/\s+/g, '_')}_Resume_2026.txt`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="h-full overflow-y-auto win-scroll bg-slate-100/70 dark:bg-slate-950/50 p-4 sm:p-6">
      <div className="max-w-3xl mx-auto">
        {/* Top Action Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Resume Preview · 2026 Edition
          </span>
          <div className="flex flex-wrap items-center gap-2">
            <a
              href={CERTIFICATE_PDF_SRC}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-slate-300 dark:border-white/15 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-white/10 transition-colors"
            >
              <FileText size={13} />
              <span>Certificate PDF</span>
            </a>
            <button
              type="button"
              onClick={handleCopyEmail}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-slate-300 dark:border-white/15 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-white/10 transition-colors"
            >
              {copied ? <Check size={13} /> : <Copy size={13} />}
              <span>{copied ? 'Email copied' : 'Copy email'}</span>
            </button>
            <button
              type="button"
              onClick={handleDownload}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-md bg-[var(--accent)] text-[var(--accent-contrast)] text-xs font-medium hover:opacity-90 transition-opacity"
            >
              <Download size={13} />
              <span>Download resume</span>
            </button>
          </div>
        </div>

        {/* Printable Paper Sheet */}
        <article className="bg-white dark:bg-[#1a1f2b] border border-slate-200 dark:border-white/10 rounded-xl p-6 sm:p-9 shadow-sm">
          <header className="flex flex-col sm:flex-row sm:items-center gap-5 pb-6 border-b border-slate-200 dark:border-white/10 mb-6">
            <img
              src={OWNER_AVATAR_SRC}
              alt={settings.ownerName}
              referrerPolicy="no-referrer"
              className="w-20 h-20 rounded-xl object-cover shrink-0 border border-slate-200 dark:border-white/15"
            />
            <div className="min-w-0">
              <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-white">
                {settings.ownerName}
              </h1>
              <p className="text-sm text-[var(--accent)] font-medium mt-0.5">{settings.ownerRole}</p>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 dark:text-slate-400 mt-2">
                <span className="flex items-center gap-1.5">
                  <Mail size={12} />
                  {settings.ownerEmail}
                </span>
                <span className="flex items-center gap-1.5">
                  <MapPin size={12} />
                  {settings.ownerLocation}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs mt-2.5">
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
            </div>
          </header>

          <section className="mb-6">
            <h2 className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2">Profile</h2>
            <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-300">
              Second-year B.Tech Computer Science &amp; Engineering student at Arya College of Engineering,
              Jaipur. Full-stack developer passionate about interactive web UI, Generative AI, and building
              AI agents. Participated in Smart India Hackathon (SIH) and multiple hackathons. Completed a
              Python Programming internship at Grras Solutions Pvt. Ltd. with distinction.
            </p>
          </section>

          <section className="mb-6 grid grid-cols-1 sm:grid-cols-2 gap-4 py-4 border-y border-slate-200 dark:border-white/10">
            <div>
              <h2 className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">Education</h2>
              <p className="text-xs font-semibold text-slate-900 dark:text-white">
                B.Tech, Computer Science &amp; Engineering
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                Arya College of Engineering, Jaipur · 2nd Year
              </p>
            </div>
            <div>
              <h2 className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">Interests</h2>
              <p className="text-xs text-slate-700 dark:text-slate-300">
                Playing cricket &amp; cricket fan · Generative AI · AI Agents · Hackathons (SIH)
              </p>
            </div>
          </section>

          <section className="mb-6">
            <h2 className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-3">
              Selected Projects
            </h2>
            <div className="space-y-4">
              {PROJECTS.slice(0, 4).map((p) => (
                <div key={p.id}>
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-white">{p.title}</h3>
                    <span className="text-xs tabular-nums text-slate-500 dark:text-slate-400 shrink-0">
                      {p.year}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                    {p.summary}
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                    {p.stack.join(' · ')}
                  </p>
                </div>
              ))}
            </div>
          </section>

          <section className="mb-6">
            <h2 className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-3">
              Awards & Certifications
            </h2>
            <div className="space-y-2.5">
              {ACHIEVEMENTS.slice(0, 4).map((a) => (
                <div key={a.id} className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 text-xs">
                  <span className="font-medium text-slate-900 dark:text-white">
                    {a.title} · <span className="font-normal text-slate-500 dark:text-slate-400">{a.organization}</span>
                  </span>
                  <span className="tabular-nums text-slate-500 dark:text-slate-400 shrink-0">{a.date}</span>
                </div>
              ))}
            </div>
          </section>

          <section>
            <h2 className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2">Core Stack</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-slate-700 dark:text-slate-300">
              {SKILLS_GROUPS.map((g) => (
                <div key={g.category}>
                  <div className="font-semibold text-slate-900 dark:text-white mb-1">{g.category}</div>
                  <div>{g.items.map((i) => i.name).join(' · ')}</div>
                </div>
              ))}
            </div>
          </section>
        </article>
      </div>
    </div>
  );
};
