import {
  ArrowUturnLeftIcon,
  ArrowUturnRightIcon,
  BookmarkSquareIcon,
  ChatBubbleBottomCenterTextIcon,
  CursorArrowRaysIcon,
  MinusIcon,
  PencilIcon,
  PlusIcon,
} from '@heroicons/react/20/solid';
import { ChevronDownIcon } from '@heroicons/react/16/solid';
import { HIGHLIGHT_COLORS, type LineStyle, type Tool } from '../types';
import { classNames } from '../utils/classNames';

type EditorToolbarProps = {
  activeTool: Tool;
  activeColor: string;
  lineStyle: LineStyle;
  lineWeight: number;
  zoomLabel: string;
  onToolChange: (tool: Tool) => void;
  onColorChange: (color: string) => void;
  onLineStyleChange: (style: LineStyle) => void;
  onLineWeightChange: (weight: number) => void;
  onZoomChange: (delta: number) => void;
  onUndo: () => void;
  onRedo: () => void;
};

const tools: { id: Tool; label: string; icon: typeof CursorArrowRaysIcon }[] = [
  { id: 'select', label: 'Select', icon: CursorArrowRaysIcon },
  { id: 'highlight', label: 'Highlight', icon: BookmarkSquareIcon },
  { id: 'note', label: 'Note', icon: ChatBubbleBottomCenterTextIcon },
  { id: 'draw', label: 'Draw', icon: PencilIcon },
];

const lineStyles: { id: LineStyle; label: string }[] = [
  { id: 'solid', label: '—' },
  { id: 'wavy', label: '∿' },
  { id: 'dashed', label: '┄' },
];

export default function EditorToolbar({
  activeTool,
  activeColor,
  lineStyle,
  lineWeight,
  zoomLabel,
  onToolChange,
  onColorChange,
  onLineStyleChange,
  onLineWeightChange,
  onZoomChange,
  onUndo,
  onRedo,
}: EditorToolbarProps) {
  return (
    <div className="flex flex-wrap items-center gap-3 border-b border-white/10 bg-gray-900/80 px-4 py-2">
      <nav
        aria-label="Annotation tools"
        className="isolate flex divide-x divide-white/10 rounded-lg bg-gray-800/50 outline -outline-offset-1 outline-white/10"
      >
        {tools.map((tool, idx) => {
          const Icon = tool.icon;
          const active = activeTool === tool.id;
          return (
            <button
              key={tool.id}
              type="button"
              onClick={() => onToolChange(tool.id)}
              className={classNames(
                'group relative flex min-w-0 items-center gap-1.5 overflow-hidden px-3 py-2.5 text-sm font-medium focus:z-10',
                idx === 0 && 'rounded-l-lg',
                idx === tools.length - 1 && 'rounded-r-lg',
                active
                  ? 'bg-indigo-500/25 text-indigo-200'
                  : 'text-gray-400 hover:bg-white/5 hover:text-white',
              )}
            >
              <Icon className="size-4 shrink-0" />
              <span>{tool.label}</span>
              <span
                aria-hidden="true"
                className={classNames(
                  'absolute inset-x-0 bottom-0 h-0.5',
                  active ? 'bg-indigo-400' : 'bg-transparent',
                )}
              />
            </button>
          );
        })}
      </nav>

      <div className="flex items-center gap-1.5">
        {HIGHLIGHT_COLORS.map((c) => (
          <button
            key={c.value}
            type="button"
            title={c.label}
            onClick={() => onColorChange(c.value)}
            className={classNames(
              'size-4 rounded-full border border-black/20 transition',
              activeColor === c.value && 'ring-2 ring-white ring-offset-1 ring-offset-gray-900',
            )}
            style={{ backgroundColor: c.value }}
          />
        ))}
      </div>

      <span className="isolate inline-flex rounded-md">
        {lineStyles.map((s, idx) => (
          <button
            key={s.id}
            type="button"
            title={s.id}
            onClick={() => onLineStyleChange(s.id)}
            className={classNames(
              'relative -ml-px inline-flex items-center bg-white/10 px-2.5 py-2 text-sm font-semibold inset-ring-1 inset-ring-gray-700 hover:bg-white/20 focus:z-10',
              idx === 0 && 'ml-0 rounded-l-md',
              idx === lineStyles.length - 1 && 'rounded-r-md',
              lineStyle === s.id ? 'text-indigo-300' : 'text-white',
            )}
          >
            {s.label}
          </button>
        ))}
      </span>

      <div className="grid grid-cols-1">
        <select
          value={lineWeight}
          onChange={(e) => onLineWeightChange(Number(e.target.value))}
          aria-label="Line weight"
          className="col-start-1 row-start-1 w-full appearance-none rounded-md bg-white/5 py-2 pr-8 pl-3 text-sm text-gray-100 outline-1 -outline-offset-1 outline-white/10 *:bg-gray-800 focus:outline-2 focus:-outline-offset-2 focus:outline-indigo-500"
        >
          {[1, 2, 3, 4, 5].map((w) => (
            <option key={w} value={w}>
              {w}px
            </option>
          ))}
        </select>
        <ChevronDownIcon className="pointer-events-none col-start-1 row-start-1 mr-2 size-4 self-center justify-self-end fill-gray-400" />
      </div>

      <span className="isolate inline-flex rounded-md">
        <button
          type="button"
          onClick={() => onZoomChange(-0.1)}
          className="relative inline-flex items-center rounded-l-md bg-white/10 px-2.5 py-2 text-white inset-ring-1 inset-ring-gray-700 hover:bg-white/20"
        >
          <MinusIcon className="size-4" />
        </button>
        <span className="relative -ml-px inline-flex items-center bg-white/10 px-3 py-2 text-sm text-gray-300 inset-ring-1 inset-ring-gray-700">
          {zoomLabel}
        </span>
        <button
          type="button"
          onClick={() => onZoomChange(0.1)}
          className="relative -ml-px inline-flex items-center rounded-r-md bg-white/10 px-2.5 py-2 text-white inset-ring-1 inset-ring-gray-700 hover:bg-white/20"
        >
          <PlusIcon className="size-4" />
        </button>
      </span>

      <div className="ml-auto flex items-center gap-1">
        <button
          type="button"
          onClick={onUndo}
          className="rounded-md bg-white/10 p-2 text-gray-400 inset-ring inset-ring-white/5 hover:bg-white/20 hover:text-white"
        >
          <ArrowUturnLeftIcon className="size-4" />
        </button>
        <button
          type="button"
          onClick={onRedo}
          className="rounded-md bg-white/10 p-2 text-gray-400 inset-ring inset-ring-white/5 hover:bg-white/20 hover:text-white"
        >
          <ArrowUturnRightIcon className="size-4" />
        </button>
      </div>
    </div>
  );
}
