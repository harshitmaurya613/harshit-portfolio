import React, { useEffect, useRef, useState } from 'react';
import { ACHIEVEMENTS, PROJECTS, SKILLS_GROUPS, SOCIAL_LINKS } from '../../data/portfolioData';
import { AppId, FsNode, OsSettings, ThemeMode } from '../../types/os';

interface TerminalAppProps {
  settings: OsSettings;
  fsNodes: FsNode[];
  onOpenApp: (appId: AppId, payload?: { folderId?: string; fileId?: string }) => void;
  onSetTheme: (theme: ThemeMode) => void;
}

interface Line {
  id: number;
  type: 'input' | 'output' | 'accent' | 'error';
  text: string;
}

export const TerminalApp: React.FC<TerminalAppProps> = ({
  settings,
  fsNodes,
  onOpenApp,
  onSetTheme,
}) => {
  const [cwdId, setCwdId] = useState<string>('folder-desktop');
  const [input, setInput] = useState('');
  const [history, setHistory] = useState<string[]>([]);
  const [histCursor, setHistCursor] = useState<number>(-1);
  const [lines, setLines] = useState<Line[]>([
    { id: 1, type: 'accent', text: 'Harshit OS Shell — PowerShell Portfolio Edition' },
    { id: 2, type: 'output', text: 'Type "help" to see available commands.' },
  ]);

  const inputRef = useRef<HTMLInputElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const nextIdRef = useRef(3);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [lines]);

  const currentFolder = fsNodes.find((n) => n.id === cwdId);
  const promptPath =
    cwdId === 'folder-desktop'
      ? `C:\\Users\\Harshit\\Desktop>`
      : `C:\\Users\\Harshit\\${currentFolder?.name ?? 'Desktop'}>`;

  const push = (type: Line['type'], text: string) => {
    setLines((prev) => [...prev, { id: nextIdRef.current++, type, text }]);
  };

  const runCommand = (raw: string) => {
    const trimmed = raw.trim();
    push('input', `${promptPath} ${trimmed}`);
    if (!trimmed) return;

    setHistory((h) => [trimmed, ...h].slice(0, 30));
    setHistCursor(-1);

    const [cmdRaw, ...rest] = trimmed.split(/\s+/);
    const cmd = cmdRaw.toLowerCase();
    const arg = rest.join(' ');

    switch (cmd) {
      case 'help':
        push(
          'output',
          [
            'Available commands:',
            '  help                 Show this command reference',
            '  about                Display portfolio owner summary',
            '  projects             List all featured projects',
            '  achievements         List awards, certs & milestones',
            '  skills               Show core technology stack',
            '  social               Show GitHub, LinkedIn, HackerRank & LeetCode links',
            '  ls / dir             List items in the current folder',
            '  cd <folder>          Enter folder (or "cd .." to go up)',
            '  cat <file>           Read a text file in this folder',
            '  open <app>           Launch explorer, projects, achievements, games, settings, notepad, resume',
            '  theme <dark|light>   Switch system color theme immediately',
            '  contact              Show email and location',
            '  date                 Print current local date & time',
            '  clear / cls          Clear terminal output',
          ].join('\n')
        );
        break;

      case 'about':
      case 'whoami':
        push(
          'output',
          `${settings.ownerName} — ${settings.ownerRole}\nCollege: ${settings.ownerLocation}\nCertificate: Grras Solutions Python Internship (#1364101529760)\nInterests: Full-stack, Generative AI, AI agents, SIH & hackathons, Cricket!\nEmail: ${settings.ownerEmail}`
        );
        break;

      case 'social':
      case 'links':
        push(
          'output',
          SOCIAL_LINKS.map((l) => `${l.label.padEnd(11)} ${l.url}`).join('\n')
        );
        break;

      case 'contact':
        push(
          'output',
          `Email: ${settings.ownerEmail}\nCollege: ${settings.ownerLocation}\n` +
            SOCIAL_LINKS.map((l) => `${l.label}: ${l.url}`).join('\n')
        );
        break;

      case 'date':
        push('output', new Date().toString());
        break;

      case 'projects':
        push(
          'output',
          PROJECTS.map((p, idx) => `${idx + 1}. ${p.title} (${p.year}) — ${p.category}`).join('\n')
        );
        break;

      case 'achievements':
        push(
          'output',
          ACHIEVEMENTS.map((a) => `• ${a.title} [${a.category} · ${a.date}]`).join('\n')
        );
        break;

      case 'skills':
        push(
          'output',
          SKILLS_GROUPS.map(
            (g) => `${g.category}:\n  ${g.items.map((i) => `${i.name} (${i.level}%)`).join(', ')}`
          ).join('\n\n')
        );
        break;

      case 'ls':
      case 'dir': {
        const children = fsNodes.filter((n) => n.parentId === cwdId);
        if (children.length === 0) {
          push('output', '(empty folder)');
        } else {
          push(
            'output',
            children
              .map((c) => `${c.type === 'folder' ? '<DIR> ' : '      '}${c.name}`)
              .join('\n')
          );
        }
        break;
      }

      case 'cd': {
        if (!arg || arg === '~' || arg === '\\') {
          setCwdId('folder-desktop');
          break;
        }
        if (arg === '..') {
          if (currentFolder?.parentId) setCwdId(currentFolder.parentId);
          break;
        }
        const target = fsNodes.find(
          (n) =>
            n.type === 'folder' &&
            n.name.toLowerCase() === arg.toLowerCase() &&
            (n.parentId === cwdId || cwdId === 'folder-desktop')
        );
        if (target) {
          setCwdId(target.id);
        } else {
          push('error', `Folder not found: ${arg}`);
        }
        break;
      }

      case 'cat': {
        if (!arg) {
          push('error', 'Usage: cat <filename>');
          break;
        }
        const file = fsNodes.find(
          (n) => n.type === 'text' && n.name.toLowerCase() === arg.toLowerCase()
        );
        if (file && file.content) {
          push('output', file.content);
        } else {
          push('error', `Text file not found: ${arg}`);
        }
        break;
      }

      case 'open': {
        const target = arg.toLowerCase();
        const valid: Record<string, AppId> = {
          explorer: 'explorer',
          files: 'explorer',
          projects: 'projects',
          achievements: 'achievements',
          games: 'games',
          arcade: 'games',
          settings: 'settings',
          notepad: 'notepad',
          notes: 'notepad',
          resume: 'resume',
          recycle: 'recycle-bin',
          music: 'music',
          soundify: 'music',
          browser: 'browser',
          ai: 'ai',
          mail: 'mail',
          contact: 'mail',
        };
        if (valid[target]) {
          onOpenApp(valid[target]);
          push('accent', `Launched ${target}.`);
        } else {
          push('error', `Unknown app "${arg}". Try: explorer, projects, music, browser, ai, mail, games, settings, notepad, resume.`);
        }
        break;
      }

      case 'theme': {
        if (arg.toLowerCase() === 'dark' || arg.toLowerCase() === 'light') {
          onSetTheme(arg.toLowerCase() as ThemeMode);
          push('accent', `Theme switched to ${arg.toLowerCase()} mode.`);
        } else {
          push('error', 'Usage: theme dark | theme light');
        }
        break;
      }

      case 'echo':
        push('output', arg);
        break;

      case 'clear':
      case 'cls':
        setLines([]);
        break;

      default:
        push('error', `'${cmd}' is not recognized. Type "help" for available commands.`);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      runCommand(input);
      setInput('');
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (history.length > 0) {
        const nextIdx = Math.min(history.length - 1, histCursor + 1);
        setHistCursor(nextIdx);
        setInput(history[nextIdx]);
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (histCursor > 0) {
        const nextIdx = histCursor - 1;
        setHistCursor(nextIdx);
        setInput(history[nextIdx]);
      } else {
        setHistCursor(-1);
        setInput('');
      }
    }
  };

  return (
    <div
      onClick={() => inputRef.current?.focus()}
      className="h-full flex flex-col bg-[#0c0f16] text-slate-200 font-mono text-xs leading-relaxed cursor-text"
    >
      <div className="flex-1 overflow-y-auto win-scroll p-4 space-y-2">
        {lines.map((line) => (
          <pre
            key={line.id}
            className={`whitespace-pre-wrap break-words font-mono m-0 ${
              line.type === 'input'
                ? 'text-slate-100 font-medium'
                : line.type === 'accent'
                ? 'text-sky-400'
                : line.type === 'error'
                ? 'text-rose-400'
                : 'text-slate-300'
            }`}
          >
            {line.text}
          </pre>
        ))}

        <div className="flex items-center gap-2 pt-0.5">
          <span className="text-emerald-400 shrink-0">{promptPath}</span>
          <input
            ref={inputRef}
            autoFocus
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            spellCheck={false}
            aria-label="Terminal command input"
            className="flex-1 bg-transparent border-none outline-none text-slate-100 font-mono text-xs caret-sky-400"
          />
        </div>
        <div ref={bottomRef} />
      </div>
    </div>
  );
};
