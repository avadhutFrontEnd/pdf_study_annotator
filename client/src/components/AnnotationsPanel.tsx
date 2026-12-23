import { Menu, MenuButton, MenuItem, MenuItems } from '@headlessui/react';
import {
  ArrowTopRightOnSquareIcon,
  DocumentDuplicateIcon,
  EllipsisVerticalIcon,
  TrashIcon,
} from '@heroicons/react/20/solid';
import { AdjustmentsHorizontalIcon, MagnifyingGlassIcon } from '@heroicons/react/24/outline';
import { useMemo, useState } from 'react';
import type { AnnotationFilter, AnnotationListItem, RightPanelTab } from '../types';
import { classNames } from '../utils/classNames';

type AnnotationsPanelProps = {
  items: AnnotationListItem[];
  onItemClick?: (item: AnnotationListItem) => void;
  onDeleteItem?: (item: AnnotationListItem) => void;
  onCopyItem?: (item: AnnotationListItem) => void;
};

const panelTabs: { id: RightPanelTab; label: string }[] = [
  { id: 'annotations', label: 'Annotations' },
  { id: 'properties', label: 'Properties' },
  { id: 'links', label: 'Links' },
];

const filters: { id: AnnotationFilter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'highlights', label: 'Highlights' },
  { id: 'notes', label: 'Notes' },
  { id: 'drawings', label: 'Drawings' },
];

const kindLabel = {
  highlight: 'Highlight',
  note: 'Note',
  drawing: 'Drawing',
} as const;

export default function AnnotationsPanel({
  items,
  onItemClick,
  onDeleteItem,
  onCopyItem,
}: AnnotationsPanelProps) {
  const [tab, setTab] = useState<RightPanelTab>('annotations');
  const [filter, setFilter] = useState<AnnotationFilter>('all');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    let list = items;
    if (filter === 'highlights') list = list.filter((i) => i.kind === 'highlight');
    if (filter === 'notes') list = list.filter((i) => i.kind === 'note');
    if (filter === 'drawings') list = list.filter((i) => i.kind === 'drawing');
    if (query.trim()) {
      const q = query.toLowerCase();
      list = list.filter((i) => i.text.toLowerCase().includes(q));
    }
    return list;
  }, [items, filter, query]);

  return (
    <aside className="flex w-80 min-w-72 shrink-0 flex-col border-l border-white/10 bg-gray-800">
      <nav
        aria-label="Panel tabs"
        className="isolate flex divide-x divide-white/10 border-b border-white/10 bg-gray-800/50 outline -outline-offset-1 outline-white/10"
      >
        {panelTabs.map((t, idx) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={classNames(
              'group relative min-w-0 flex-1 px-2 py-3 text-center text-xs font-medium',
              idx === 0 && 'rounded-tl-lg',
              tab === t.id ? 'text-white' : 'text-gray-400 hover:bg-white/5 hover:text-white',
            )}
          >
            <span className="inline-flex items-center gap-1">
              {t.label}
              {t.id === 'annotations' && items.length > 0 && (
                <span className="rounded-full bg-violet-600 px-1.5 text-[10px] font-semibold text-white">
                  {items.length}
                </span>
              )}
            </span>
            <span
              className={classNames(
                'absolute inset-x-0 bottom-0 h-0.5',
                tab === t.id ? 'bg-violet-500' : 'bg-transparent',
              )}
            />
          </button>
        ))}
      </nav>

      {tab === 'annotations' && (
        <>
          <div className="border-b border-white/10 p-2">
            <span className="isolate inline-flex w-full rounded-md">
              {filters.map((f, idx) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setFilter(f.id)}
                  className={classNames(
                    'relative flex-1 px-2 py-1.5 text-xs font-semibold inset-ring-1 inset-ring-gray-700',
                    idx === 0 && 'rounded-l-md',
                    idx === filters.length - 1 && 'rounded-r-md',
                    idx > 0 && '-ml-px',
                    filter === f.id
                      ? 'z-10 bg-violet-600 text-white'
                      : 'bg-white/10 text-gray-400 hover:bg-white/20',
                  )}
                >
                  {f.label}
                </button>
              ))}
            </span>
          </div>

          <div className="flex-1 overflow-y-auto p-2">
            {filtered.length === 0 ? (
              <div className="px-2 py-6">
                <h3 className="text-sm font-semibold text-white">No annotations yet</h3>
                <p className="mt-1 text-sm text-gray-400">
                  Highlights, notes, and drawings will appear here as you study.
                </p>
              </div>
            ) : (
              <ul role="list" className="m-0 list-none divide-y divide-white/5 p-0">
                {filtered.map((item) => (
                  <li key={item.id} className="m-0 py-2 first:pt-0 last:pb-0">
                    <div className="group rounded-lg bg-white/5 px-3 py-2.5 ring-1 ring-white/5 hover:bg-white/[0.07]">
                      <div className="flex items-start justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => onItemClick?.(item)}
                          className="min-w-0 flex-1 text-left"
                        >
                          <div className="flex items-center gap-2">
                            <span
                              className="size-2 shrink-0 rounded-full"
                              style={{ backgroundColor: item.color ?? '#fde68a' }}
                            />
                            <span className="text-xs text-gray-400">
                              Page {item.page} · {kindLabel[item.kind]}
                            </span>
                            <span className="text-xs text-gray-600">{item.time}</span>
                          </div>
                          <p
                            className="mt-1.5 line-clamp-2 text-sm text-gray-200"
                            style={
                              item.kind === 'highlight' && item.color
                                ? {
                                    backgroundColor: `${item.color}22`,
                                    borderRadius: 4,
                                    padding: '2px 6px',
                                  }
                                : undefined
                            }
                          >
                            {item.text}
                          </p>
                        </button>
                        <Menu as="div" className="relative">
                          <MenuButton className="rounded p-1 text-gray-500 hover:bg-white/10 hover:text-white">
                            <EllipsisVerticalIcon className="size-4" />
                          </MenuButton>
                          <MenuItems className="absolute right-0 z-20 mt-1 w-40 origin-top-right divide-y divide-white/10 rounded-md bg-gray-800 py-1 outline-1 -outline-offset-1 outline-white/10">
                            <MenuItem>
                              <button
                                type="button"
                                onClick={() => onItemClick?.(item)}
                                className="group flex w-full items-center px-3 py-2 text-sm text-gray-300 data-focus:bg-white/5 data-focus:text-white"
                              >
                                <ArrowTopRightOnSquareIcon className="mr-2 size-4 text-gray-500" />
                                Go to page
                              </button>
                            </MenuItem>
                            <MenuItem>
                              <button
                                type="button"
                                onClick={() => onCopyItem?.(item)}
                                className="group flex w-full items-center px-3 py-2 text-sm text-gray-300 data-focus:bg-white/5 data-focus:text-white"
                              >
                                <DocumentDuplicateIcon className="mr-2 size-4 text-gray-500" />
                                Copy text
                              </button>
                            </MenuItem>
                            <MenuItem>
                              <button
                                type="button"
                                onClick={() => onDeleteItem?.(item)}
                                className="group flex w-full items-center px-3 py-2 text-sm text-red-400 data-focus:bg-white/5"
                              >
                                <TrashIcon className="mr-2 size-4" />
                                Delete
                              </button>
                            </MenuItem>
                          </MenuItems>
                        </Menu>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="border-t border-white/10 p-2">
            <div className="flex items-center gap-2">
              <div className="relative flex-1">
                <MagnifyingGlassIcon className="pointer-events-none absolute top-2.5 left-2.5 size-4 text-gray-500" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search annotations…"
                  className="w-full rounded-md bg-white/5 py-2 pr-3 pl-9 text-sm text-white outline-1 -outline-offset-1 outline-white/10 placeholder:text-gray-500 focus:outline-2 focus:-outline-offset-2 focus:outline-violet-500"
                />
              </div>
              <button
                type="button"
                title="Filter"
                className="rounded-md bg-white/5 p-2 text-gray-400 ring-1 ring-inset ring-white/10 hover:bg-white/10 hover:text-white"
              >
                <AdjustmentsHorizontalIcon className="size-4" />
              </button>
            </div>
          </div>
        </>
      )}

      {tab === 'properties' && (
        <div className="flex-1 overflow-y-auto p-4">
          <h3 className="text-sm font-semibold text-white">Document properties</h3>
          <dl className="mt-3 divide-y divide-white/10 border-t border-b border-white/10 text-sm">
            <div className="flex justify-between py-2.5">
              <dt className="text-gray-400">Annotations</dt>
              <dd className="text-white">{items.length}</dd>
            </div>
            <div className="flex justify-between py-2.5">
              <dt className="text-gray-400">Storage</dt>
              <dd className="text-white">PostgreSQL</dd>
            </div>
          </dl>
        </div>
      )}

      {tab === 'links' && (
        <div className="flex-1 overflow-y-auto p-4">
          <h3 className="text-sm font-semibold text-white">Study links</h3>
          <p className="mt-1 text-sm text-gray-400">No linked references yet.</p>
        </div>
      )}
    </aside>
  );
}
