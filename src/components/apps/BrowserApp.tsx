import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  RotateCw,
  Home,
  Plus,
  X,
  ExternalLink,
  Search,
  Globe,
  ShieldCheck,
} from 'lucide-react';
import { PROJECTS, SOCIAL_LINKS } from '../../data/portfolioData';
import { AppId } from '../../types/os';

interface BrowserAppProps {
  onOpenApp: (appId: AppId) => void;
}

interface BrowserTab {
  id: string;
  title: string;
  url: string;
}

const BOOKMARKS = [
  ...PROJECTS.map((p) => ({
    title: p.title.split('—')[0].trim(),
    url: p.liveUrl,
    desc: p.category,
  })),
  ...SOCIAL_LINKS.map((s) => ({
    title: s.label,
    url: s.url,
    desc: s.handle,
  })),
];

export const BrowserApp: React.FC<BrowserAppProps> = ({ onOpenApp }) => {
  const [tabs, setTabs] = useState<BrowserTab[]>([
    { id: 'tab-1', title: 'New Tab', url: 'home://start' },
  ]);
  const [activeTabId, setActiveTabId] = useState('tab-1');
  const [addressInput, setAddressInput] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  const activeTab = tabs.find((t) => t.id === activeTabId) ?? tabs[0];

  const navigate = (rawInput: string) => {
    let target = rawInput.trim();
    if (!target || target === 'home://start') {
      target = 'home://start';
    } else if (/^https?:\/\//i.test(target)) {
      // keep as is
    } else if (target.includes('.') && !target.includes(' ')) {
      target = `https://${target}`;
    } else {
      target = `https://duckduckgo.com/?q=${encodeURIComponent(target)}`;
    }

    const title =
      target === 'home://start'
        ? 'New Tab'
        : (() => {
            try {
              return new URL(target).hostname.replace(/^www\./, '');
            } catch {
              return target;
            }
          })();

    setTabs((prev) =>
      prev.map((t) => (t.id === activeTab.id ? { ...t, url: target, title } : t))
    );
    setAddressInput(target === 'home://start' ? '' : target);
  };

  const addTab = () => {
    const id = `tab-${Date.now()}`;
    setTabs((prev) => [...prev, { id, title: 'New Tab', url: 'home://start' }]);
    setActiveTabId(id);
    setAddressInput('');
  };

  const closeTab = (id: string) => {
    if (tabs.length === 1) {
      navigate('home://start');
      return;
    }
    const next = tabs.filter((t) => t.id !== id);
    setTabs(next);
    if (activeTabId === id) {
      const fallback = next[next.length - 1];
      setActiveTabId(fallback.id);
      setAddressInput(fallback.url === 'home://start' ? '' : fallback.url);
    }
  };

  const selectTab = (tab: BrowserTab) => {
    setActiveTabId(tab.id);
    setAddressInput(tab.url === 'home://start' ? '' : tab.url);
  };

  return (
    <div className="flex flex-col h-full">
      {/* Tab Strip */}
      <div className="flex items-center gap-1 px-2 pt-1.5 bg-slate-200/75 dark:bg-slate-900/90 border-b border-slate-300/60 dark:border-white/10 overflow-x-auto">
        {tabs.map((tab) => {
          const isActive = tab.id === activeTab.id;
          return (
            <div
              key={tab.id}
              onClick={() => selectTab(tab)}
              className={`group flex items-center gap-2 h-8 px-3 rounded-t-lg text-xs max-w-[180px] min-w-[110px] cursor-pointer transition-colors ${
                isActive
                  ? 'bg-white dark:bg-[#1a1f2b] text-slate-900 dark:text-white font-medium shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-white/50 dark:hover:bg-white/5'
              }`}
            >
              <Globe size={12} className="shrink-0 opacity-75" />
              <span className="truncate flex-1">{tab.title}</span>
              <button
                type="button"
                aria-label={`Close ${tab.title}`}
                onClick={(e) => {
                  e.stopPropagation();
                  closeTab(tab.id);
                }}
                className="p-0.5 rounded hover:bg-slate-300/70 dark:hover:bg-white/15 opacity-70 group-hover:opacity-100"
              >
                <X size={11} />
              </button>
            </div>
          );
        })}

        <button
          type="button"
          aria-label="New tab"
          onClick={addTab}
          className="h-7 w-7 flex items-center justify-center rounded-md text-slate-600 dark:text-slate-300 hover:bg-slate-300/60 dark:hover:bg-white/10 shrink-0 ml-1"
        >
          <Plus size={14} />
        </button>
      </div>

      {/* Navigation Bar */}
      <div className="flex items-center gap-2 px-3 py-2 bg-white dark:bg-[#1a1f2b] border-b border-slate-200 dark:border-white/10">
        <div className="flex items-center gap-0.5 shrink-0">
          <button
            type="button"
            aria-label="Back"
            onClick={() => navigate('home://start')}
            className="h-7 w-7 flex items-center justify-center rounded-md text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10"
          >
            <ArrowLeft size={14} />
          </button>
          <button
            type="button"
            aria-label="Forward"
            onClick={() => {}}
            className="h-7 w-7 flex items-center justify-center rounded-md text-slate-400 dark:text-slate-500 cursor-default"
          >
            <ArrowRight size={14} />
          </button>
          <button
            type="button"
            aria-label="Reload"
            onClick={() => setReloadKey((k) => k + 1)}
            className="h-7 w-7 flex items-center justify-center rounded-md text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10"
          >
            <RotateCw size={13} />
          </button>
          <button
            type="button"
            aria-label="Home"
            onClick={() => navigate('home://start')}
            className="h-7 w-7 flex items-center justify-center rounded-md text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10"
          >
            <Home size={14} />
          </button>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            navigate(addressInput);
          }}
          className="flex-1 relative"
        >
          <ShieldCheck
            size={13}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            type="text"
            value={addressInput}
            onChange={(e) => setAddressInput(e.target.value)}
            placeholder="Search the web or enter URL (e.g. wikipedia.org)"
            className="w-full h-8 pl-8 pr-3 rounded-full bg-slate-100 dark:bg-slate-900/80 border border-slate-200 dark:border-white/10 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
          />
        </form>

        {activeTab.url !== 'home://start' && (
          <a
            href={activeTab.url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1 h-8 px-2.5 rounded-md text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10 whitespace-nowrap shrink-0"
          >
            <span className="hidden sm:inline">Open externally</span>
            <ExternalLink size={12} />
          </a>
        )}
      </div>

      {/* Viewport */}
      <div className="flex-1 min-h-0 overflow-y-auto win-scroll bg-slate-50 dark:bg-[#121620]">
        {activeTab.url === 'home://start' ? (
          <div className="max-w-3xl mx-auto px-6 py-12 text-center">
            <h1 className="text-3xl font-semibold tracking-tight text-slate-900 dark:text-white mb-2">
              Harshit Browser
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-6">
              Search the web, open bookmarks, or launch portfolio tools.
            </p>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                navigate(addressInput);
              }}
              className="relative max-w-lg mx-auto mb-10"
            >
              <Search size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={addressInput}
                onChange={(e) => setAddressInput(e.target.value)}
                placeholder="Search DuckDuckGo or paste a website address"
                className="w-full h-11 pl-11 pr-24 rounded-full bg-white dark:bg-slate-800 border border-slate-300 dark:border-white/15 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
              />
              <button
                type="submit"
                className="absolute right-1.5 top-1/2 -translate-y-1/2 h-8 px-4 rounded-full bg-[var(--accent)] text-[var(--accent-contrast)] text-xs font-medium hover:opacity-90"
              >
                Go
              </button>
            </form>

            {/* Quick Portfolio App Shortcuts */}
            <div className="flex flex-wrap items-center justify-center gap-2 mb-8">
              {[
                { label: 'Projects', app: 'projects' as AppId },
                { label: 'Harshit AI', app: 'ai' as AppId },
                { label: 'Soundify', app: 'music' as AppId },
                { label: 'Visitor Notes', app: 'notepad' as AppId },
                { label: 'Contact Mail', app: 'mail' as AppId },
              ].map((s) => (
                <button
                  key={s.label}
                  type="button"
                  onClick={() => onOpenApp(s.app)}
                  className="px-3.5 py-1.5 rounded-lg bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs font-medium text-slate-800 dark:text-slate-100 hover:border-[var(--accent)] transition-colors"
                >
                  {s.label}
                </button>
              ))}
            </div>

            {/* Bookmarks Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-left">
              {BOOKMARKS.map((bm) => (
                <button
                  key={bm.title}
                  type="button"
                  onClick={() => navigate(bm.url)}
                  className="p-3.5 rounded-xl bg-white dark:bg-white/[0.04] border border-slate-200 dark:border-white/10 hover:border-[var(--accent)] transition-colors"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-medium text-slate-900 dark:text-white truncate">
                      {bm.title}
                    </span>
                    <Globe size={13} className="text-slate-400 shrink-0" />
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 truncate">
                    {bm.desc}
                  </p>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="relative h-full w-full flex flex-col">
            <div className="px-4 py-1.5 bg-amber-500/10 border-b border-amber-500/20 text-[11px] text-amber-800 dark:text-amber-300 flex items-center justify-between gap-2">
              <span className="truncate">
                Some websites restrict embedded viewing. Use &ldquo;Open externally&rdquo; if a page stays blank.
              </span>
              <a
                href={activeTab.url}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium underline whitespace-nowrap shrink-0"
              >
                Launch tab
              </a>
            </div>
            <iframe
              key={`${activeTab.id}-${activeTab.url}-${reloadKey}`}
              src={activeTab.url}
              title={activeTab.title}
              sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
              className="flex-1 w-full bg-white border-0"
            />
          </div>
        )}
      </div>
    </div>
  );
};
