import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Copy, Check, ExternalLink, Code2 } from 'lucide-react';
import { PROJECT_HERO_SRC, PROJECTS } from '../../data/portfolioData';
import { ProjectItem } from '../../types/os';

interface ProjectsAppProps {
  initialProjectId?: string;
}

const CATEGORIES: ('All' | ProjectItem['category'])[] = [
  'All',
  'Motion & UI',
  'Full-Stack',
  'Web Apps',
];

const PatternGraphic: React.FC<{ pattern: ProjectItem['pattern']; hue: string; title: string }> = ({
  pattern,
  hue,
  title,
}) => {
  return (
    <div
      className="relative h-full w-full overflow-hidden flex items-end p-5"
      style={{
        background: `linear-gradient(135deg, ${hue}26 0%, #0f172a 100%)`,
      }}
    >
      <svg
        viewBox="0 0 320 180"
        className="absolute inset-0 w-full h-full opacity-55"
        preserveAspectRatio="xMidYMid slice"
      >
        {pattern === 'bars' && (
          <>
            {[36, 78, 120, 162, 204, 246].map((x, idx) => (
              <rect
                key={x}
                x={x}
                y={135 - [45, 78, 62, 102, 85, 118][idx]}
                width="26"
                height={[45, 78, 62, 102, 85, 118][idx]}
                rx="4"
                fill={hue}
                fillOpacity={0.35 + idx * 0.1}
              />
            ))}
            <line x1="20" y1="142" x2="300" y2="142" stroke="#94a3b8" strokeOpacity="0.3" />
          </>
        )}
        {pattern === 'waves' && (
          <>
            {[0, 1, 2, 3].map((i) => (
              <path
                key={i}
                d={`M0 ${90 + i * 16} Q 80 ${35 + i * 18}, 160 ${90 + i * 12} T 320 ${78 + i * 16}`}
                fill="none"
                stroke={hue}
                strokeWidth="2.5"
                strokeOpacity={0.85 - i * 0.18}
              />
            ))}
          </>
        )}
        {pattern === 'grid' && (
          <>
            {[0, 1, 2, 3, 4].map((r) =>
              [0, 1, 2, 3, 4, 5, 6].map((c) => (
                <rect
                  key={`${r}-${c}`}
                  x={26 + c * 40}
                  y={22 + r * 30}
                  width="26"
                  height="18"
                  rx="3"
                  fill={hue}
                  fillOpacity={(r + c) % 3 === 0 ? 0.55 : 0.14}
                />
              ))
            )}
          </>
        )}
        {pattern === 'nodes' && (
          <>
            <line x1="60" y1="90" x2="150" y2="48" stroke={hue} strokeOpacity="0.55" strokeWidth="2" />
            <line x1="150" y1="48" x2="248" y2="88" stroke={hue} strokeOpacity="0.55" strokeWidth="2" />
            <line x1="60" y1="90" x2="160" y2="132" stroke={hue} strokeOpacity="0.55" strokeWidth="2" />
            <line x1="160" y1="132" x2="248" y2="88" stroke={hue} strokeOpacity="0.55" strokeWidth="2" />
            {[
              [60, 90],
              [150, 48],
              [248, 88],
              [160, 132],
            ].map(([cx, cy]) => (
              <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="10" fill={hue} fillOpacity="0.85" />
            ))}
          </>
        )}
        {pattern === 'orbit' && (
          <>
            <circle cx="160" cy="90" r="64" fill="none" stroke={hue} strokeOpacity="0.35" strokeWidth="1.5" />
            <circle cx="160" cy="90" r="40" fill="none" stroke={hue} strokeOpacity="0.55" strokeWidth="1.5" />
            <circle cx="160" cy="90" r="14" fill={hue} fillOpacity="0.7" />
            <circle cx="224" cy="90" r="6" fill="#f8fafc" fillOpacity="0.9" />
            <circle cx="126" cy="112" r="5" fill={hue} />
          </>
        )}
        {pattern === 'frames' && (
          <>
            <rect x="44" y="30" width="136" height="92" rx="8" fill={hue} fillOpacity="0.28" stroke={hue} strokeOpacity="0.6" />
            <rect x="140" y="54" width="136" height="92" rx="8" fill="#0f172a" fillOpacity="0.75" stroke="#94a3b8" strokeOpacity="0.45" />
          </>
        )}
      </svg>
      <div className="relative z-10 text-[11px] font-medium text-white/80 truncate">{title}</div>
    </div>
  );
};

export const ProjectsApp: React.FC<ProjectsAppProps> = ({ initialProjectId }) => {
  const [filter, setFilter] = useState<'All' | ProjectItem['category']>('All');
  const [selectedId, setSelectedId] = useState<string | null>(initialProjectId ?? null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    if (filter === 'All') return PROJECTS;
    return PROJECTS.filter((p) => p.category === filter);
  }, [filter]);

  const selected = PROJECTS.find((p) => p.id === selectedId) ?? null;

  const handleCopy = (id: string, value: string) => {
    navigator.clipboard?.writeText(value).catch(() => {});
    setCopiedId(id);
    window.setTimeout(() => setCopiedId(null), 1800);
  };

  return (
    <div className="h-full overflow-y-auto win-scroll">
      <AnimatePresence mode="wait">
        {selected ? (
          <motion.div
            key={selected.id}
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -16 }}
            transition={{ duration: 0.2 }}
            className="max-w-4xl mx-auto p-4 sm:p-6"
          >
            <button
              type="button"
              onClick={() => setSelectedId(null)}
              className="flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-[var(--accent)] mb-5 transition-colors"
            >
              <ArrowLeft size={14} />
              <span>Back to all projects</span>
            </button>

            <div className="rounded-xl overflow-hidden h-56 sm:h-72 border border-slate-200 dark:border-white/10 mb-6 bg-slate-900">
              {selected.hasHeroImage ? (
                <img
                  src={PROJECT_HERO_SRC}
                  alt={selected.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              ) : (
                <PatternGraphic
                  pattern={selected.pattern}
                  hue={selected.accentHue}
                  title={selected.title}
                />
              )}
            </div>

            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mb-2">
              <span>{selected.category}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{selected.year}</span>
              <span aria-hidden="true">·</span>
              <span>{selected.role}</span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-50 mb-3">
              {selected.title}
            </h1>
            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300 max-w-2xl mb-6">
              {selected.summary}
            </p>

            {/* Key outcomes row */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 py-4 border-y border-slate-200 dark:border-white/10 mb-6">
              {selected.metrics.map((m) => (
                <div key={m} className="text-xs font-medium text-slate-800 dark:text-slate-100 tabular-nums">
                  {m}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <div>
                <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-2">
                  The Challenge
                </h2>
                <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  {selected.problem}
                </p>
              </div>
              <div>
                <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-2">
                  The Solution
                </h2>
                <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  {selected.solution}
                </p>
              </div>
            </div>

            <div className="mb-7">
              <h2 className="text-xs font-semibold text-slate-900 dark:text-slate-100 mb-2">
                Technologies
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                {selected.stack.join('  ·  ')}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
              <a
                href={selected.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 px-4 py-2 rounded-md bg-[var(--accent)] text-[var(--accent-contrast)] text-xs font-medium hover:opacity-90 transition-opacity"
              >
                <ExternalLink size={14} />
                <span>Open live site</span>
              </a>
              <button
                type="button"
                onClick={() => handleCopy(`live-${selected.id}`, selected.liveUrl)}
                className="flex items-center gap-2 px-4 py-2 rounded-md border border-slate-300 dark:border-white/15 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors"
              >
                {copiedId === `live-${selected.id}` ? <Check size={14} /> : <Copy size={14} />}
                <span>{copiedId === `live-${selected.id}` ? 'Link copied' : 'Copy link'}</span>
              </button>
              <a
                href={selected.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 px-4 py-2 rounded-md border border-slate-300 dark:border-white/15 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors"
              >
                <Code2 size={14} />
                <span>GitHub profile</span>
              </a>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="grid"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="max-w-5xl mx-auto p-4 sm:p-6"
          >
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-slate-200 dark:border-white/10 mb-6">
              <div>
                <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">
                  Selected Projects
                </h1>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Interactive systems, motion experiments, and full-stack web applications.
                </p>
              </div>

              <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-white/5 overflow-x-auto max-w-full">
                {CATEGORIES.map((cat) => (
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

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {filtered.map((proj, idx) => (
                <button
                  key={proj.id}
                  type="button"
                  onClick={() => setSelectedId(proj.id)}
                  className={`group text-left rounded-xl overflow-hidden border border-slate-200 dark:border-white/10 bg-white dark:bg-white/[0.03] hover:border-[var(--accent)]/60 transition-colors ${
                    idx === 0 && filter === 'All' ? 'md:col-span-2' : ''
                  }`}
                >
                  <div
                    className={`w-full overflow-hidden bg-slate-900 ${
                      idx === 0 && filter === 'All' ? 'h-56' : 'h-40'
                    }`}
                  >
                    {proj.hasHeroImage ? (
                      <img
                        src={PROJECT_HERO_SRC}
                        alt={proj.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                      />
                    ) : (
                      <PatternGraphic pattern={proj.pattern} hue={proj.accentHue} title={proj.category} />
                    )}
                  </div>
                  <div className="p-4">
                    <div className="flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400 mb-1.5">
                      <span>{proj.category}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{proj.year}</span>
                      <span aria-hidden="true">·</span>
                      <span>{proj.role}</span>
                    </div>
                    <h2 className="text-base font-semibold text-slate-900 dark:text-slate-50 group-hover:text-[var(--accent)] transition-colors">
                      {proj.title}
                    </h2>
                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-1.5 line-clamp-2 leading-relaxed">
                      {proj.summary}
                    </p>
                    <div className="flex items-center gap-1.5 mt-3 text-[11px] text-slate-500 dark:text-slate-400">
                      <Code2 size={12} />
                      <span className="truncate">{proj.stack.slice(0, 4).join(' · ')}</span>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
