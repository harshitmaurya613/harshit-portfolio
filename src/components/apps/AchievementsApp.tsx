import React, { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { Award, Trophy, Mic, GitPullRequest, FileText, ExternalLink, Download, X } from 'lucide-react';
import { ACHIEVEMENTS, CERTIFICATE_PDF_SRC, PROJECTS, SKILLS_GROUPS, SOCIAL_LINKS } from '../../data/portfolioData';
import { AchievementItem } from '../../types/os';

interface AchievementsAppProps {
  initialOpenCert?: boolean;
}

const FILTERS: ('All' | AchievementItem['category'])[] = [
  'All',
  'Awards',
  'Certifications',
  'Open Source',
  'Speaking',
];

function getCatIcon(cat: AchievementItem['category']) {
  switch (cat) {
    case 'Awards':
      return Trophy;
    case 'Certifications':
      return Award;
    case 'Speaking':
      return Mic;
    default:
      return GitPullRequest;
  }
}

export const AchievementsApp: React.FC<AchievementsAppProps> = ({ initialOpenCert = false }) => {
  const [filter, setFilter] = useState<'All' | AchievementItem['category']>('All');
  const [showCertModal, setShowCertModal] = useState(initialOpenCert);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (initialOpenCert) setShowCertModal(true);
  }, [initialOpenCert]);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.ach-bar',
        { scaleX: 0 },
        { scaleX: 1, duration: 0.75, stagger: 0.06, ease: 'power3.out', transformOrigin: 'left center' }
      );
      gsap.fromTo(
        '.ach-card',
        { y: 12, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.45, stagger: 0.05, ease: 'power2.out' }
      );
    }, rootRef);
    return () => ctx.revert();
  }, [filter]);

  const filtered = useMemo(() => {
    if (filter === 'All') return ACHIEVEMENTS;
    return ACHIEVEMENTS.filter((a) => a.category === filter);
  }, [filter]);

  return (
    <div ref={rootRef} className="relative h-full overflow-y-auto win-scroll p-4 sm:p-6">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-slate-200 dark:border-white/10 mb-6">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">
              Achievements & Milestones
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Hackathon wins, certifications, talks, and core engineering skills.
            </p>
          </div>
          <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-white/5 overflow-x-auto max-w-full">
            {FILTERS.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setFilter(cat)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                  filter === cat
                    ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Summary KPI Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pb-6 mb-6 border-b border-slate-200 dark:border-white/10">
          <div>
            <div className="text-2xl font-semibold tabular-nums text-slate-900 dark:text-white">
              {PROJECTS.length}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400">Live projects</div>
          </div>
          <div>
            <div className="text-2xl font-semibold tabular-nums text-slate-900 dark:text-white">1</div>
            <div className="text-xs text-slate-500 dark:text-slate-400">Internship cert</div>
          </div>
          <div>
            <div className="text-2xl font-semibold text-slate-900 dark:text-white">SIH</div>
            <div className="text-xs text-slate-500 dark:text-slate-400">&amp; hackathons</div>
          </div>
          <div>
            <div className="text-2xl font-semibold text-slate-900 dark:text-white">2nd Yr</div>
            <div className="text-xs text-slate-500 dark:text-slate-400">B.Tech CSE</div>
          </div>
        </div>

        {/* Achievements List */}
        <div className="space-y-3 mb-8">
          {filtered.map((item) => {
            const Icon = getCatIcon(item.category);
            return (
              <div
                key={item.id}
                className="ach-card flex flex-col sm:flex-row sm:items-start gap-4 p-4 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/[0.03]"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[var(--accent-soft)] text-[var(--accent)]">
                  <Icon size={18} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400 mb-1">
                    <span>{item.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{item.organization}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{item.date}</span>
                  </div>
                  <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-50">
                    {item.title}
                  </h2>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                    {item.description}
                  </p>
                  <div className="flex flex-wrap items-center gap-3 mt-2 text-[11px] font-medium text-slate-700 dark:text-slate-200 tabular-nums">
                    <span>{item.metric}</span>
                    {item.credentialId && (
                      <>
                        <span className="text-slate-400" aria-hidden="true">·</span>
                        <span className="font-mono text-slate-500 dark:text-slate-400">
                          ID {item.credentialId}
                        </span>
                      </>
                    )}
                  </div>
                  {item.id === 'ach-grras-python' && (
                    <div className="flex flex-wrap items-center gap-2 mt-3">
                      <button
                        type="button"
                        onClick={() => setShowCertModal(true)}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[var(--accent)] text-[var(--accent-contrast)] text-xs font-medium hover:opacity-90 transition-opacity"
                      >
                        <FileText size={13} />
                        <span>View Certificate PDF</span>
                      </button>
                      <a
                        href={CERTIFICATE_PDF_SRC}
                        download="Harshit_Maurya_Grras_Python_Certificate.pdf"
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-slate-300 dark:border-white/15 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors"
                      >
                        <Download size={13} />
                        <span>Download</span>
                      </a>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* GSAP Animated Skill Proficiency Bars */}
        <div className="pt-6 border-t border-slate-200 dark:border-white/10">
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-50 mb-4">
            Technical Proficiency
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {SKILLS_GROUPS.map((group) => (
              <div key={group.category} className="space-y-3">
                <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  {group.category}
                </h3>
                {group.items.map((skill) => (
                  <div key={skill.name}>
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="font-medium text-slate-800 dark:text-slate-100">{skill.name}</span>
                      <span className="tabular-nums text-slate-500 dark:text-slate-400">{skill.level}%</span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden">
                      <div
                        className="ach-bar h-full rounded-full bg-[var(--accent)]"
                        style={{ width: `${skill.level}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
        {/* Coding & Social Profiles */}
        <div className="pt-6 mt-8 border-t border-slate-200 dark:border-white/10">
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-50 mb-3">
            Coding &amp; Social Profiles
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {SOCIAL_LINKS.map((link) => (
              <a
                key={link.id}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between gap-2 p-3 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/[0.03] hover:border-[var(--accent)] transition-colors"
              >
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                    {link.label}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                    {link.handle}
                  </div>
                </div>
                <ExternalLink size={13} className="text-slate-400 shrink-0" />
              </a>
            ))}
          </div>
        </div>
      </div>

      {/* Inline Certificate PDF Preview Modal */}
      {showCertModal && (
        <div
          className="fixed inset-0 z-[1200] bg-black/70 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6"
          onClick={() => setShowCertModal(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-4xl h-[82dvh] rounded-xl bg-white dark:bg-[#161a24] border border-slate-200 dark:border-white/15 shadow-2xl flex flex-col overflow-hidden"
          >
            <div className="flex items-center justify-between gap-2 px-4 py-2.5 border-b border-slate-200 dark:border-white/10">
              <div className="min-w-0">
                <div className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-white truncate">
                  Grras Solutions — Python Programming Internship Certificate
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono">
                  Unique Certificate No. 1364101529760
                </div>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <a
                  href={CERTIFICATE_PDF_SRC}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-slate-300 dark:border-white/15 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/10"
                >
                  <ExternalLink size={12} />
                  <span className="hidden sm:inline">Open tab</span>
                </a>
                <a
                  href={CERTIFICATE_PDF_SRC}
                  download="Harshit_Maurya_Grras_Python_Certificate.pdf"
                  className="flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-[var(--accent)] text-[var(--accent-contrast)] text-xs font-medium hover:opacity-90"
                >
                  <Download size={12} />
                  <span className="hidden sm:inline">Download</span>
                </a>
                <button
                  type="button"
                  aria-label="Close certificate preview"
                  onClick={() => setShowCertModal(false)}
                  className="h-8 w-8 flex items-center justify-center rounded-md text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-white/10"
                >
                  <X size={15} />
                </button>
              </div>
            </div>
            <iframe
              src={CERTIFICATE_PDF_SRC}
              title="Grras Solutions Python Internship Certificate"
              className="flex-1 w-full bg-slate-100 dark:bg-slate-900 border-0"
            />
          </div>
        </div>
      )}
    </div>
  );
};
