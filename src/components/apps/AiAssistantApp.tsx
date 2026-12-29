import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Search,
  Home,
  Briefcase,
  Trophy,
  StickyNote,
  FileText,
  Settings,
  RotateCcw,
  Plus,
  Send,
  Copy,
  Check,
  MessageSquare,
  Mail,
  Music,
  Globe,
  SlidersHorizontal,
  ArrowUpRight,
} from 'lucide-react';
import { OWNER_AVATAR_SRC } from '../../data/portfolioData';
import { AppId, OsSettings } from '../../types/os';

interface AiAssistantAppProps {
  settings: OsSettings;
  onOpenApp?: (appId: AppId) => void;
}

interface AgentPersona {
  id: string;
  name: string;
  color: string;
  ring: string;
  description: string;
}

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  isError?: boolean;
}

interface SavedThread {
  id: string;
  title: string;
  agentId: string;
  messages: ChatMessage[];
  updatedAt: string;
}

const THREADS_KEY = 'harshit_os_ai_threads_v1';

const AGENTS: AgentPersona[] = [
  {
    id: 'harshit',
    name: 'Harshit',
    color: 'from-amber-200 via-orange-300 to-rose-300',
    ring: '#fdba74',
    description: 'Portfolio guide and helpful everyday AI assistant for Harshit OS.',
  },
  {
    id: 'aether',
    name: 'Aether',
    color: 'from-sky-300 via-cyan-300 to-blue-400',
    ring: '#7dd3fc',
    description: 'Software architecture specialist focused on clean React and TypeScript systems.',
  },
  {
    id: 'syntax',
    name: 'Syntax',
    color: 'from-emerald-300 via-teal-300 to-sky-300',
    ring: '#6ee7b7',
    description: 'Concise coding debugger offering direct fixes and code explanations.',
  },
  {
    id: 'theo',
    name: 'Theo',
    color: 'from-violet-300 via-purple-300 to-fuchsia-300',
    ring: '#c4b5fd',
    description: 'Creative UI/UX motion director specializing in GSAP and Framer Motion ideas.',
  },
  {
    id: 'clara',
    name: 'Clara',
    color: 'from-rose-300 via-pink-300 to-amber-200',
    ring: '#fda4af',
    description: 'Writing partner for crisp emails, resumes, project summaries, and notes.',
  },
];

const QUICK_ACTIONS = [
  { label: 'Review projects', prompt: 'Summarize Harshit Maurya’s top projects in this portfolio.' },
  { label: 'Write intro email', prompt: 'Draft a short, friendly intro email I can send to Harshit Maurya.' },
  { label: 'Explain tech stack', prompt: 'What technologies and motion libraries power Harshit OS?' },
  { label: 'Suggest UI ideas', prompt: 'Give me 3 creative motion UI upgrades for a Windows-style portfolio.' },
  { label: 'Achievements list', prompt: 'Highlight Harshit’s key awards, hackathons, and certifications.' },
];

const SUGGESTED_APPS: { appId: AppId; name: string; desc: string; iconBg: string; icon: React.ComponentType<{ size?: number; className?: string }> }[] = [
  {
    appId: 'projects',
    name: 'Projects',
    desc: 'Browse interactive full-stack & motion case studies.',
    iconBg: 'bg-indigo-500/20 text-indigo-300',
    icon: Briefcase,
  },
  {
    appId: 'music',
    name: 'Soundify',
    desc: 'Play Harshit’s full MP3 playlist directly in the OS.',
    iconBg: 'bg-emerald-500/20 text-emerald-300',
    icon: Music,
  },
  {
    appId: 'browser',
    name: 'Browser',
    desc: 'Search the web and open bookmarks in tabs.',
    iconBg: 'bg-sky-500/20 text-sky-300',
    icon: Globe,
  },
  {
    appId: 'mail',
    name: 'Contact Mail',
    desc: 'Compose and email Harshit directly from the OS.',
    iconBg: 'bg-rose-500/20 text-rose-300',
    icon: Mail,
  },
];

const AgentDot: React.FC<{ color: string; size?: number }> = ({ color, size = 14 }) => (
  <span
    style={{ width: size, height: size }}
    className={`relative inline-flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br ${color} shadow-sm`}
  >
    <span className="h-[38%] w-[38%] rounded-full bg-[#0c0c0e]/75" />
  </span>
);

function loadThreads(): SavedThread[] {
  try {
    const raw = localStorage.getItem(THREADS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {}
  return [];
}

function getGreeting(): string {
  const hr = new Date().getHours();
  if (hr < 12) return 'Good morning';
  if (hr < 18) return 'Good afternoon';
  return 'Good evening';
}

export const AiAssistantApp: React.FC<AiAssistantAppProps> = ({ settings, onOpenApp }) => {
  const [activeAgentId, setActiveAgentId] = useState<string>('harshit');
  const [threads, setThreads] = useState<SavedThread[]>(loadThreads);
  const [currentThreadId, setCurrentThreadId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [sidebarSearch, setSidebarSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  const activeAgent = AGENTS.find((a) => a.id === activeAgentId) ?? AGENTS[0];
  const firstName = settings.ownerName.split(/\s+/)[0] || 'there';

  useEffect(() => {
    try {
      localStorage.setItem(THREADS_KEY, JSON.stringify(threads.slice(0, 12)));
    } catch {}
  }, [threads]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const filteredThreads = useMemo(() => {
    const q = sidebarSearch.trim().toLowerCase();
    if (!q) return threads.slice(0, 4);
    return threads.filter((t) => t.title.toLowerCase().includes(q)).slice(0, 6);
  }, [threads, sidebarSearch]);

  const startFresh = () => {
    setCurrentThreadId(null);
    setMessages([]);
    setInput('');
  };

  const openThread = (thread: SavedThread) => {
    setCurrentThreadId(thread.id);
    setActiveAgentId(thread.agentId);
    setMessages(thread.messages);
  };

  const sendMessage = async (rawText: string) => {
    const prompt = rawText.trim();
    if (!prompt || loading) return;

    const userMsg: ChatMessage = { id: `u-${Date.now()}`, role: 'user', text: prompt };
    const nextHistory = [...messages.filter((m) => !m.isError), userMsg];
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    const threadId = currentThreadId ?? `thread-${Date.now()}`;
    if (!currentThreadId) setCurrentThreadId(threadId);

    try {
      const res = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: prompt,
          persona: `${activeAgent.name}: ${activeAgent.description}`,
          history: nextHistory.slice(-8).map((m) => ({ role: m.role, text: m.text })),
        }),
      });
      const data = (await res.json()) as { reply?: string; error?: string };

      const replyMsg: ChatMessage = !res.ok || !data.reply
        ? {
            id: `err-${Date.now()}`,
            role: 'assistant',
            text: data.error || 'Could not reach the AI service right now.',
            isError: true,
          }
        : {
            id: `a-${Date.now()}`,
            role: 'assistant',
            text: data.reply,
          };

      const finalMessages = [...nextHistory, replyMsg];
      setMessages(finalMessages);

      if (!replyMsg.isError) {
        setThreads((prev) => {
          const existing = prev.find((t) => t.id === threadId);
          const updated: SavedThread = {
            id: threadId,
            title: existing?.title ?? prompt.slice(0, 56),
            agentId: activeAgentId,
            messages: finalMessages,
            updatedAt: new Date().toLocaleDateString([], { month: 'short', day: 'numeric' }),
          };
          return [updated, ...prev.filter((t) => t.id !== threadId)].slice(0, 12);
        });
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: 'assistant',
          text: 'Network error while contacting the AI backend. Please try again.',
          isError: true,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedId(id);
    window.setTimeout(() => setCopiedId(null), 1500);
  };

  return (
    <div className="flex h-full bg-[#0b0b0c] text-zinc-100">
      {/* Left Workspace Sidebar */}
      <aside className="hidden md:flex flex-col w-52 shrink-0 bg-[#101012] border-r border-white/[0.07] p-3">
        {/* Workspace Title */}
        <div className="flex items-center gap-2.5 px-2 py-1.5 mb-3 rounded-lg bg-white/[0.04] border border-white/[0.06]">
          <span className="h-5 w-5 rounded-md bg-gradient-to-br from-amber-300 via-rose-400 to-indigo-400 shrink-0" />
          <span className="text-xs font-medium text-zinc-100 truncate">Harshit OS</span>
        </div>

        {/* Sidebar Search */}
        <div className="relative mb-3">
          <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-zinc-500" />
          <input
            type="text"
            value={sidebarSearch}
            onChange={(e) => setSidebarSearch(e.target.value)}
            placeholder="Search chats"
            className="w-full h-8 pl-8 pr-2 rounded-lg bg-[#161619] border border-white/[0.06] text-xs text-zinc-200 placeholder:text-zinc-500 focus:outline-none focus:border-white/20"
          />
        </div>

        {/* Nav Items */}
        <nav className="space-y-0.5 text-xs">
          <button
            type="button"
            onClick={startFresh}
            className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg bg-white/[0.07] text-white font-medium"
          >
            <Home size={14} className="text-amber-300" />
            <span>Agents</span>
          </button>

          {[
            { label: 'Projects', icon: Briefcase, appId: 'projects' as AppId },
            { label: 'Achievements', icon: Trophy, appId: 'achievements' as AppId },
            { label: 'Visitor Notes', icon: StickyNote, appId: 'notepad' as AppId },
            { label: 'Resume', icon: FileText, appId: 'resume' as AppId },
            { label: 'Settings', icon: Settings, appId: 'settings' as AppId },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.label}
                type="button"
                onClick={() => onOpenApp?.(item.appId)}
                className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-zinc-400 hover:text-zinc-100 hover:bg-white/[0.04] transition-colors"
              >
                <Icon size={14} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Bottom Profile */}
        <div className="mt-auto pt-3 border-t border-white/[0.07] flex items-center gap-2.5 px-1.5">
          <img
            src={OWNER_AVATAR_SRC}
            alt={settings.ownerName}
            referrerPolicy="no-referrer"
            className="w-7 h-7 rounded-full object-cover border border-white/15 shrink-0"
          />
          <div className="min-w-0">
            <div className="text-xs font-medium text-zinc-200 truncate">{settings.ownerName}</div>
            <div className="text-[10px] text-zinc-500 truncate">Workspace</div>
          </div>
        </div>
      </aside>

      {/* Main AI Workspace */}
      <div className="flex-1 min-w-0 flex flex-col bg-[#0b0b0c]">
        {/* Top Bar */}
        <div className="flex items-center justify-between gap-2 px-4 py-2.5 border-b border-white/[0.07] bg-[#0e0e10]">
          <div className="flex items-center gap-2 min-w-0">
            <AgentDot color={activeAgent.color} size={14} />
            <span className="text-xs font-medium text-zinc-100 truncate">
              Ask {activeAgent.name}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="hidden sm:flex items-center -space-x-1.5 mr-1">
              {AGENTS.slice(0, 4).map((a) => (
                <span
                  key={a.id}
                  className={`h-4 w-4 rounded-full bg-gradient-to-br ${a.color} ring-2 ring-[#0e0e10]`}
                />
              ))}
            </div>
            <button
              type="button"
              onClick={startFresh}
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] text-zinc-400 hover:text-zinc-100 hover:bg-white/[0.06] transition-colors"
            >
              <RotateCcw size={12} />
              <span className="hidden sm:inline">Start from scratch</span>
            </button>
          </div>
        </div>

        {/* Agent Switcher Strip */}
        <div className="flex items-center gap-1 px-4 py-2 border-b border-white/[0.06] overflow-x-auto">
          {AGENTS.map((agent) => {
            const selected = agent.id === activeAgentId;
            return (
              <button
                key={agent.id}
                type="button"
                onClick={() => setActiveAgentId(agent.id)}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs whitespace-nowrap shrink-0 transition-colors ${
                  selected
                    ? 'bg-white/[0.08] text-white font-medium border border-white/[0.08]'
                    : 'text-zinc-400 hover:text-zinc-200 hover:bg-white/[0.03] border border-transparent'
                }`}
              >
                <AgentDot color={agent.color} size={11} />
                <span>{agent.name}</span>
              </button>
            );
          })}
        </div>

        {/* Content Body */}
        {messages.length === 0 ? (
          <div className="flex-1 overflow-y-auto win-scroll px-5 py-6 sm:px-8 flex flex-col justify-between">
            {/* Hero Greeting & Composer */}
            <div className="max-w-2xl w-full mx-auto my-auto pt-4 pb-8">
              <div className="text-center mb-6">
                <h1 className="text-3xl sm:text-4xl font-light tracking-tight text-zinc-50 mb-1.5">
                  {getGreeting()}, {firstName}
                </h1>
                <p className="text-xs text-zinc-400">
                  I&apos;m {activeAgent.name}, where should we start today?
                </p>
              </div>

              {/* Studio Composer Card */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  sendMessage(input);
                }}
                className="rounded-2xl bg-[#131316] border border-white/[0.11] focus-within:border-white/25 transition-colors p-3.5 shadow-xl"
              >
                <textarea
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      sendMessage(input);
                    }
                  }}
                  rows={2}
                  placeholder={`Ask ${activeAgent.name} about projects, code, design, or write an email...`}
                  className="w-full resize-none bg-transparent text-sm text-zinc-100 placeholder:text-zinc-500 outline-none leading-relaxed"
                />

                <div className="flex items-center justify-between gap-2 pt-2 mt-1 border-t border-white/[0.06]">
                  <div className="flex items-center gap-2 text-[11px] text-zinc-400">
                    <button
                      type="button"
                      onClick={() => onOpenApp?.('explorer')}
                      title="Open Files"
                      className="h-7 w-7 flex items-center justify-center rounded-md hover:bg-white/[0.08] text-zinc-300 transition-colors"
                    >
                      <Plus size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() => sendMessage('List all skills and technologies in this portfolio.')}
                      className="flex items-center gap-1.5 px-2 py-1 rounded-md hover:bg-white/[0.08] text-zinc-300 transition-colors"
                    >
                      <SlidersHorizontal size={12} />
                      <span>Skills</span>
                    </button>
                    <div className="hidden sm:flex items-center gap-1.5 pl-2 border-l border-white/10">
                      <div className="flex items-center -space-x-1">
                        <span className="h-3.5 w-3.5 rounded-full bg-gradient-to-br from-amber-300 to-rose-400" />
                        <span className="h-3.5 w-3.5 rounded-full bg-gradient-to-br from-sky-300 to-indigo-400" />
                        <span className="h-3.5 w-3.5 rounded-full bg-gradient-to-br from-emerald-300 to-cyan-400" />
                      </div>
                      <span className="text-zinc-300 font-medium">Model Fusion</span>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={!input.trim() || loading}
                    aria-label="Send message"
                    className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-zinc-950 hover:bg-zinc-200 disabled:opacity-35 transition-colors shrink-0"
                  >
                    <Send size={14} />
                  </button>
                </div>
              </form>

              {/* Quick Action Chips */}
              <div className="flex flex-wrap items-center justify-center gap-2 mt-4">
                {QUICK_ACTIONS.map((qa) => (
                  <button
                    key={qa.label}
                    type="button"
                    onClick={() => sendMessage(qa.prompt)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#141417] hover:bg-white/[0.09] border border-white/[0.08] text-[11px] text-zinc-300 transition-colors whitespace-nowrap"
                  >
                    <MessageSquare size={11} className="opacity-70" />
                    <span>{qa.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Bottom Shelves: Previous Chats & Suggested Applications */}
            <div className="max-w-4xl w-full mx-auto space-y-5 pt-2">
              {filteredThreads.length > 0 && (
                <div>
                  <div className="flex items-center justify-between mb-2.5">
                    <span className="text-xs font-medium text-zinc-300">
                      Previous chats ({threads.length})
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setThreads([]);
                        startFresh();
                      }}
                      className="text-[11px] text-zinc-500 hover:text-zinc-300 transition-colors"
                    >
                      Clear history
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                    {filteredThreads.map((t) => {
                      const ag = AGENTS.find((a) => a.id === t.agentId) ?? AGENTS[0];
                      return (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => openThread(t)}
                          className="text-left p-3 rounded-xl bg-[#131316] hover:bg-white/[0.07] border border-white/[0.07] transition-colors"
                        >
                          <div className="flex items-center justify-between mb-2">
                            <AgentDot color={ag.color} size={11} />
                            <span className="text-[10px] text-zinc-500 tabular-nums">
                              {t.updatedAt}
                            </span>
                          </div>
                          <p className="text-xs text-zinc-200 line-clamp-2 leading-snug">
                            {t.title}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <div>
                <div className="flex items-center justify-between mb-2.5">
                  <span className="text-xs font-medium text-zinc-300">
                    Suggested applications
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                  {SUGGESTED_APPS.map((app) => {
                    const Icon = app.icon;
                    return (
                      <button
                        key={app.name}
                        type="button"
                        onClick={() => onOpenApp?.(app.appId)}
                        className="group text-left p-3 rounded-xl bg-[#131316] hover:bg-white/[0.07] border border-white/[0.07] transition-colors"
                      >
                        <div className="flex items-center justify-between gap-2 mb-2">
                          <div className="flex items-center gap-2 min-w-0">
                            <span className={`flex h-6 w-6 items-center justify-center rounded-md shrink-0 ${app.iconBg}`}>
                              <Icon size={13} />
                            </span>
                            <span className="text-xs font-medium text-zinc-100 truncate">
                              {app.name}
                            </span>
                          </div>
                          <ArrowUpRight size={12} className="text-zinc-500 group-hover:text-zinc-200 shrink-0" />
                        </div>
                        <p className="text-[11px] text-zinc-400 line-clamp-2 leading-snug">
                          {app.desc}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        ) : (
          <>
            {/* Active Conversation Stream */}
            <div className="flex-1 overflow-y-auto win-scroll px-5 py-5 space-y-4">
              <div className="max-w-3xl mx-auto space-y-4">
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex items-start gap-3 ${msg.role === 'user' ? 'justify-end' : ''}`}
                  >
                    {msg.role === 'assistant' && (
                      <div className="mt-1">
                        <AgentDot color={activeAgent.color} size={18} />
                      </div>
                    )}

                    <div
                      className={`max-w-[82%] rounded-2xl px-4 py-2.5 text-xs sm:text-[13px] leading-relaxed whitespace-pre-wrap break-words ${
                        msg.role === 'user'
                          ? 'bg-white text-zinc-950 font-medium'
                          : msg.isError
                          ? 'bg-rose-500/10 border border-rose-500/30 text-rose-300'
                          : 'bg-[#141417] border border-white/[0.08] text-zinc-100'
                      }`}
                    >
                      {msg.text}
                      {msg.role === 'assistant' && !msg.isError && (
                        <button
                          type="button"
                          aria-label="Copy reply"
                          onClick={() => handleCopy(msg.id, msg.text)}
                          className="ml-2 inline-flex align-middle p-0.5 text-zinc-400 hover:text-white transition-colors"
                        >
                          {copiedId === msg.id ? <Check size={12} /> : <Copy size={12} />}
                        </button>
                      )}
                    </div>
                  </div>
                ))}

                {loading && (
                  <div className="flex items-center gap-3 text-xs text-zinc-400">
                    <AgentDot color={activeAgent.color} size={18} />
                    <span>{activeAgent.name} is thinking...</span>
                  </div>
                )}
                <div ref={bottomRef} />
              </div>
            </div>

            {/* Pinned Bottom Composer */}
            <div className="p-4 border-t border-white/[0.07] bg-[#0e0e10]">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  sendMessage(input);
                }}
                className="max-w-3xl mx-auto flex items-center gap-2 rounded-xl bg-[#161619] border border-white/[0.11] px-3 py-2 focus-within:border-white/25"
              >
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  disabled={loading}
                  placeholder={`Reply to ${activeAgent.name}...`}
                  className="flex-1 bg-transparent text-xs sm:text-sm text-zinc-100 placeholder:text-zinc-500 outline-none"
                />
                <button
                  type="submit"
                  disabled={loading || !input.trim()}
                  aria-label="Send message"
                  className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-zinc-950 hover:bg-zinc-200 disabled:opacity-35 transition-colors shrink-0"
                >
                  <Send size={14} />
                </button>
              </form>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
