import React from 'react';
import { RotateCcw, Trash2 } from 'lucide-react';
import { RecycleItem } from '../../types/os';
import { OsIcon } from '../OsIcons';

interface RecycleBinAppProps {
  items: RecycleItem[];
  onRestore: (id: string) => void;
  onEmpty: () => void;
}

export const RecycleBinApp: React.FC<RecycleBinAppProps> = ({ items, onRestore, onEmpty }) => {
  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-white/[0.02]">
        <span className="text-xs font-medium text-slate-700 dark:text-slate-200 tabular-nums">
          {items.length} deleted item{items.length === 1 ? '' : 's'}
        </span>
        <button
          type="button"
          disabled={items.length === 0}
          onClick={onEmpty}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-slate-300 dark:border-white/15 text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 disabled:opacity-40 transition-colors"
        >
          <Trash2 size={13} />
          <span>Empty Recycle Bin</span>
        </button>
      </div>

      <div className="flex-1 overflow-y-auto win-scroll p-4">
        {items.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center py-12">
            <OsIcon name="recycle-bin" size={50} className="opacity-55 mb-3" />
            <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
              Recycle Bin is empty
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Restored notes appear automatically in your Documents folder.
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {items.map((item) => (
              <div
                key={item.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-lg border border-slate-200 dark:border-white/10 bg-white dark:bg-white/[0.03]"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <OsIcon name="text-file" size={28} />
                  <div className="min-w-0">
                    <div className="text-xs font-medium text-slate-900 dark:text-slate-100 truncate">
                      {item.name}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                      {item.originalLocation} · Deleted {item.deletedDate} · {item.sizeLabel}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onRestore(item.id)}
                  className="flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-md bg-slate-100 dark:bg-white/10 hover:bg-[var(--accent)] hover:text-[var(--accent-contrast)] text-xs font-medium transition-colors shrink-0"
                >
                  <RotateCcw size={12} />
                  <span>Restore</span>
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
