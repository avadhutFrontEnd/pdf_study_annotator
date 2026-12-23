import { Menu, MenuButton, MenuItem, MenuItems } from '@headlessui/react';
import {
  ArrowDownTrayIcon,
  CloudArrowUpIcon,
  DocumentTextIcon,
  EllipsisVerticalIcon,
  TrashIcon,
} from '@heroicons/react/24/outline';
import type { SaveStatus } from '../types';
import { LeafLogo } from './icons';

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

const saveDot: Record<SaveStatus, string> = {
  saved: 'bg-emerald-400',
  saving: 'bg-amber-400',
  unsaved: 'bg-gray-500',
};

const saveText: Record<SaveStatus, string> = {
  saved: 'text-emerald-400',
  saving: 'text-amber-400',
  unsaved: 'text-gray-400',
};

export default function AppHeader({ fileName, saveStatus, onOpenPdf, onClear }: AppHeaderProps) {
  return (
    <header className="flex items-center gap-4 border-b border-white/10 bg-gray-900 px-4 py-2.5">
      <div className="flex shrink-0 items-center gap-2.5">
        <LeafLogo className="size-7 text-emerald-400" />
        <span className="text-[15px] font-semibold tracking-tight text-white">
          PDF Study Annotator
        </span>
      </div>

      {fileName && (
        <div className="flex min-w-0 items-center gap-2 rounded-lg bg-white/5 px-3 py-1.5 ring-1 ring-inset ring-white/10">
          <DocumentTextIcon className="size-4 shrink-0 text-gray-400" />
          <span className="truncate text-sm text-gray-200">{fileName}</span>
          <span className={`size-1.5 shrink-0 rounded-full ${saveDot[saveStatus]}`} />
          <span className={`text-xs font-medium ${saveText[saveStatus]}`}>
            {saveLabel[saveStatus]}
          </span>
        </div>
      )}

      <div className="ml-auto flex items-center gap-1">
        <button
          type="button"
          onClick={onOpenPdf}
          title="Open PDF"
          className="rounded-md p-2 text-gray-400 transition hover:bg-white/10 hover:text-white"
        >
          <span className="sr-only">Open PDF</span>
          <CloudArrowUpIcon className="size-5" />
        </button>
        <button
          type="button"
          title="Export annotations"
          className="rounded-md p-2 text-gray-400 transition hover:bg-white/10 hover:text-white"
        >
          <span className="sr-only">Export</span>
          <ArrowDownTrayIcon className="size-5" />
        </button>
        <button
          type="button"
          onClick={onClear}
          title="Clear annotations"
          className="rounded-md p-2 text-gray-400 transition hover:bg-white/10 hover:text-white"
        >
          <span className="sr-only">Clear</span>
          <TrashIcon className="size-5" />
        </button>
        <Menu as="div" className="relative">
          <MenuButton className="rounded-md p-2 text-gray-400 transition hover:bg-white/10 hover:text-white">
            <span className="sr-only">More</span>
            <EllipsisVerticalIcon className="size-5" />
          </MenuButton>
          <MenuItems className="absolute right-0 z-30 mt-2 w-48 origin-top-right rounded-md bg-gray-800 py-1 outline-1 -outline-offset-1 outline-white/10">
            <MenuItem>
              <button
                type="button"
                onClick={onOpenPdf}
                className="block w-full px-4 py-2 text-left text-sm text-gray-300 data-focus:bg-white/5 data-focus:text-white"
              >
                Open PDF…
              </button>
            </MenuItem>
            <MenuItem>
              <button
                type="button"
                className="block w-full px-4 py-2 text-left text-sm text-gray-300 data-focus:bg-white/5 data-focus:text-white"
              >
                Export annotations
              </button>
            </MenuItem>
            <MenuItem>
              <button
                type="button"
                onClick={onClear}
                className="block w-full px-4 py-2 text-left text-sm text-red-400 data-focus:bg-white/5"
              >
                Clear all
              </button>
            </MenuItem>
          </MenuItems>
        </Menu>
      </div>
    </header>
  );
}
