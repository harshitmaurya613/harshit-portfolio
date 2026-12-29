import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ChevronRight,
  FolderPlus,
  LayoutGrid,
  List,
  Search,
  Home,
  Monitor,
  Folder,
  Trophy,
  FileText,
  Award,
  Trash2,
} from 'lucide-react';
import { FsNode } from '../../types/os';
import { OsIcon } from '../OsIcons';

interface FileExplorerAppProps {
  fsNodes: FsNode[];
  initialFolderId?: string;
  onOpenNode: (node: FsNode) => void;
  onCreateFolder: (parentId: string, name?: string) => void;
  onOpenRecycleBin: () => void;
}

const SIDEBAR_LINKS = [
  { id: 'folder-desktop', label: 'Desktop', icon: Monitor },
  { id: 'folder-projects', label: 'Projects', icon: Folder },
  { id: 'folder-achievements', label: 'Achievements', icon: Trophy },
  { id: 'folder-documents', label: 'Documents', icon: FileText },
  { id: 'folder-certificates', label: 'Certificates', icon: Award },
  { id: 'folder-skills', label: 'Skills & Stack', icon: Home },
];

export const FileExplorerApp: React.FC<FileExplorerAppProps> = ({
  fsNodes,
  initialFolderId = 'folder-desktop',
  onOpenNode,
  onCreateFolder,
  onOpenRecycleBin,
}) => {
  const [history, setHistory] = useState<string[]>([initialFolderId]);
  const [historyIdx, setHistoryIdx] = useState(0);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const currentFolderId = history[historyIdx] ?? 'folder-desktop';
  const currentFolder = fsNodes.find((n) => n.id === currentFolderId);

  const navigateTo = (folderId: string) => {
    if (folderId === currentFolderId) return;
    const next = history.slice(0, historyIdx + 1);
    next.push(folderId);
    setHistory(next);
    setHistoryIdx(next.length - 1);
    setSelectedId(null);
    setSearch('');
  };

  const canBack = historyIdx > 0;
  const canForward = historyIdx < history.length - 1;
  const parentId = currentFolder?.parentId ?? null;

  const breadcrumbs = useMemo(() => {
    const chain: FsNode[] = [];
    let cursor = fsNodes.find((n) => n.id === currentFolderId);
    let safety = 0;
    while (cursor && safety < 10) {
      chain.unshift(cursor);
      cursor = cursor.parentId ? fsNodes.find((n) => n.id === cursor!.parentId) : undefined;
      safety++;
    }
    return chain;
  }, [fsNodes, currentFolderId]);

  const items = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = fsNodes.filter((n) => n.parentId === currentFolderId);
    if (!q) return list;
    return fsNodes.filter(
      (n) => n.parentId !== null && n.name.toLowerCase().includes(q)
    );
  }, [fsNodes, currentFolderId, search]);

  return (
    <div className="flex flex-col h-full">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-2 px-3 py-2 border-b border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-white/[0.02]">
        <div className="flex items-center gap-0.5 shrink-0">
          <button
            type="button"
            disabled={!canBack}
            aria-label="Back"
            onClick={() => canBack && setHistoryIdx((i) => i - 1)}
            className="flex h-7 w-7 items-center justify-center rounded-md text-slate-700 dark:text-slate-200 hover:bg-slate-200/80 dark:hover:bg-white/10 disabled:opacity-35 transition-colors"
          >
            <ArrowLeft size={14} />
          </button>
          <button
            type="button"
            disabled={!canForward}
            aria-label="Forward"
            onClick={() => canForward && setHistoryIdx((i) => i + 1)}
            className="flex h-7 w-7 items-center justify-center rounded-md text-slate-700 dark:text-slate-200 hover:bg-slate-200/80 dark:hover:bg-white/10 disabled:opacity-35 transition-colors"
          >
            <ArrowRight size={14} />
          </button>
          <button
            type="button"
            disabled={!parentId}
            aria-label="Up one folder"
            onClick={() => parentId && navigateTo(parentId)}
            className="flex h-7 w-7 items-center justify-center rounded-md text-slate-700 dark:text-slate-200 hover:bg-slate-200/80 dark:hover:bg-white/10 disabled:opacity-35 transition-colors"
          >
            <ArrowUp size={14} />
          </button>
        </div>

        {/* Breadcrumb Address Bar */}
        <div className="flex-1 min-w-[160px] flex items-center gap-1 h-8 px-2.5 rounded-md bg-white dark:bg-slate-900/70 border border-slate-200 dark:border-white/10 text-xs overflow-x-auto">
          <span className="text-slate-500 dark:text-slate-400 shrink-0">This PC</span>
          {breadcrumbs.map((b) => (
            <React.Fragment key={b.id}>
              <ChevronRight size={12} className="text-slate-400 shrink-0" />
              <button
                type="button"
                onClick={() => navigateTo(b.id)}
                className="text-slate-800 dark:text-slate-100 hover:underline whitespace-nowrap shrink-0 font-medium"
              >
                {b.name}
              </button>
            </React.Fragment>
          ))}
        </div>

        {/* Search */}
        <div className="relative w-44 hidden sm:block">
          <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search files"
            className="w-full h-8 pl-8 pr-2.5 rounded-md bg-white dark:bg-slate-900/70 border border-slate-200 dark:border-white/10 text-xs focus:outline-none focus:ring-1 focus:ring-[var(--accent)]"
          />
        </div>

        {/* Actions */}
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => onCreateFolder(currentFolderId)}
            className="flex items-center gap-1.5 h-8 px-2.5 rounded-md text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-200/80 dark:hover:bg-white/10 transition-colors whitespace-nowrap"
          >
            <FolderPlus size={14} className="text-[var(--accent)]" />
            <span className="hidden md:inline">New folder</span>
          </button>

          <div className="flex items-center bg-slate-200/70 dark:bg-white/5 p-0.5 rounded-md">
            <button
              type="button"
              aria-label="Grid view"
              onClick={() => setViewMode('grid')}
              className={`p-1.5 rounded ${
                viewMode === 'grid'
                  ? 'bg-white dark:bg-slate-700 shadow-sm text-slate-900 dark:text-white'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              <LayoutGrid size={13} />
            </button>
            <button
              type="button"
              aria-label="List view"
              onClick={() => setViewMode('list')}
              className={`p-1.5 rounded ${
                viewMode === 'list'
                  ? 'bg-white dark:bg-slate-700 shadow-sm text-slate-900 dark:text-white'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              <List size={13} />
            </button>
          </div>
        </div>
      </div>

      {/* Main Split Body */}
      <div className="flex flex-1 min-h-0">
        {/* Sidebar */}
        <aside className="hidden sm:flex flex-col w-44 shrink-0 border-r border-slate-200 dark:border-white/10 p-2 gap-0.5 bg-slate-50/40 dark:bg-white/[0.015] overflow-y-auto win-scroll">
          <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400 px-2.5 py-1.5">
            Quick access
          </p>
          {SIDEBAR_LINKS.map((link) => {
            const Icon = link.icon;
            const active = currentFolderId === link.id;
            return (
              <button
                key={link.id}
                type="button"
                onClick={() => navigateTo(link.id)}
                className={`flex items-center gap-2.5 px-2.5 py-2 rounded-md text-xs font-medium text-left transition-colors ${
                  active
                    ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                    : 'text-slate-700 dark:text-slate-200 hover:bg-slate-200/65 dark:hover:bg-white/10'
                }`}
              >
                <Icon size={14} className="shrink-0" />
                <span className="truncate">{link.label}</span>
              </button>
            );
          })}

          <div className="my-2 h-px bg-slate-200 dark:bg-white/10 mx-2" />

          <button
            type="button"
            onClick={onOpenRecycleBin}
            className="flex items-center gap-2.5 px-2.5 py-2 rounded-md text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-200/65 dark:hover:bg-white/10 transition-colors"
          >
            <Trash2 size={14} className="shrink-0" />
            <span>Recycle Bin</span>
          </button>
        </aside>

        {/* Folder Content Area */}
        <div
          className="flex-1 min-w-0 overflow-y-auto win-scroll p-4"
          onClick={() => setSelectedId(null)}
        >
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <OsIcon name="folder-blue" size={44} className="opacity-60 mb-3" />
              <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
                This folder is empty
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                {search ? 'Try a different search keyword.' : 'Click "New folder" above to add a dummy folder.'}
              </p>
            </div>
          ) : viewMode === 'grid' ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
              {items.map((node) => {
                const isSelected = selectedId === node.id;
                return (
                  <button
                    key={node.id}
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedId(node.id);
                    }}
                    onDoubleClick={() => {
                      if (node.type === 'folder') {
                        navigateTo(node.id);
                      } else {
                        onOpenNode(node);
                      }
                    }}
                    className={`group flex flex-col items-center text-center p-3 rounded-lg border transition-colors ${
                      isSelected
                        ? 'bg-[var(--accent-soft)] border-[var(--accent)]/40'
                        : 'border-transparent hover:bg-slate-100 dark:hover:bg-white/5'
                    }`}
                  >
                    <OsIcon name={node.icon} size={42} className="mb-2" />
                    <span className="text-xs font-medium text-slate-800 dark:text-slate-100 line-clamp-2 break-words w-full">
                      {node.name}
                    </span>
                    <span className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 truncate w-full">
                      {node.sizeLabel}
                    </span>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="w-full overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-white/10 text-slate-500 dark:text-slate-400">
                    <th className="py-2 px-3 font-medium">Name</th>
                    <th className="py-2 px-3 font-medium hidden sm:table-cell">Date modified</th>
                    <th className="py-2 px-3 font-medium hidden md:table-cell">Type</th>
                    <th className="py-2 px-3 font-medium text-right">Info</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((node) => {
                    const isSelected = selectedId === node.id;
                    return (
                      <tr
                        key={node.id}
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedId(node.id);
                        }}
                        onDoubleClick={() => {
                          if (node.type === 'folder') {
                            navigateTo(node.id);
                          } else {
                            onOpenNode(node);
                          }
                        }}
                        className={`cursor-pointer border-b border-slate-100 dark:border-white/5 transition-colors ${
                          isSelected
                            ? 'bg-[var(--accent-soft)]'
                            : 'hover:bg-slate-100/80 dark:hover:bg-white/5'
                        }`}
                      >
                        <td className="py-2 px-3 flex items-center gap-2.5 font-medium text-slate-800 dark:text-slate-100">
                          <OsIcon name={node.icon} size={20} />
                          <span className="truncate">{node.name}</span>
                        </td>
                        <td className="py-2 px-3 text-slate-500 dark:text-slate-400 tabular-nums hidden sm:table-cell">
                          {node.dateModified}
                        </td>
                        <td className="py-2 px-3 text-slate-500 dark:text-slate-400 capitalize hidden md:table-cell">
                          {node.type}
                        </td>
                        <td className="py-2 px-3 text-right text-slate-500 dark:text-slate-400 tabular-nums">
                          {node.sizeLabel}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Quiet status footer */}
      <div className="flex items-center justify-between px-4 py-1.5 border-t border-slate-200 dark:border-white/10 text-[11px] text-slate-500 dark:text-slate-400 bg-slate-50/50 dark:bg-white/[0.015]">
        <span className="tabular-nums">{items.length} item{items.length === 1 ? '' : 's'}</span>
        <span>Double-click any folder or file to open</span>
      </div>
    </div>
  );
};
