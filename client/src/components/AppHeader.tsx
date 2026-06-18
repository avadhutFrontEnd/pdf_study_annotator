import {
  ArrowDownTrayIcon,
  ArrowUpTrayIcon,
  CloudArrowUpIcon,
  TrashIcon,
} from '@heroicons/react/24/outline';
import type { SaveStatus } from '../types';

type AppHeaderProps = {
  fileName: string | null;
  saveStatus: SaveStatus;
  onOpenPdf: () => void;
  onClear: () => void;
};

const saveLabel: Record<SaveStatus, string> = {
  saved: 'Saved',
  saving: 'Saving…',
  unsaved: 'Unsaved',
};

const saveColor: Record<SaveStatus, string> = {
  saved: 'text-emerald-400',
  saving: 'text-amber-400',
  unsaved: 'text-gray-400',
};

export default function AppHeader({ fileName, saveStatus, onOpenPdf, onClear }: AppHeaderProps) {
  return (
    <header className="flex items-center gap-4 border-b border-white/10 bg-gray-900 px-4 py-2.5">
      <div className="flex min-w-0 items-center gap-3">
        <div className="flex size-8 items-center justify-center rounded-lg bg-indigo-500/20 ring-1 ring-indigo-400/30">
          <span className="text-sm font-bold text-indigo-300">◆</span>
        </div>
        <span className="text-sm font-semibold text-white">PDF Study Annotator</span>
      </div>

      <div className="mx-auto flex min-w-0 items-center gap-2 rounded-full bg-white/5 px-3 py-1.5 ring-1 ring-inset ring-white/10">
        <span className="truncate text-sm text-gray-300">
          {fileName ?? 'No document open'}
        </span>
        {fileName && (
          <>
            <span className="text-gray-600">·</span>
            <span className={`text-xs font-medium ${saveColor[saveStatus]}`}>
              {saveLabel[saveStatus]}
            </span>
          </>
        )}
      </div>

      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={onOpenPdf}
          title="Open PDF"
          className="rounded-md bg-white/10 p-2 text-gray-300 inset-ring inset-ring-white/5 hover:bg-white/20 hover:text-white"
        >
          <span className="sr-only">Open PDF</span>
          <CloudArrowUpIcon className="size-5" />
        </button>
        <button
          type="button"
          title="Export"
          className="rounded-md bg-white/10 p-2 text-gray-300 inset-ring inset-ring-white/5 hover:bg-white/20 hover:text-white"
        >
          <span className="sr-only">Export</span>
          <ArrowDownTrayIcon className="size-5" />
        </button>
        <button
          type="button"
          onClick={onClear}
          title="Clear annotations"
          className="rounded-md bg-white/10 p-2 text-gray-300 inset-ring inset-ring-white/5 hover:bg-white/20 hover:text-white"
        >
          <span className="sr-only">Clear</span>
          <TrashIcon className="size-5" />
        </button>
        <button
          type="button"
          onClick={onOpenPdf}
          className="ml-1 hidden items-center gap-1.5 rounded-md bg-indigo-500 px-3 py-2 text-sm font-semibold text-white hover:bg-indigo-400 sm:inline-flex"
        >
          <ArrowUpTrayIcon className="size-4" />
          Open PDF
        </button>
      </div>
    </header>
  );
}
