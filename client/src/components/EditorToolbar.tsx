import { ArrowUturnLeftIcon, ArrowUturnRightIcon, MinusIcon, PlusIcon } from '@heroicons/react/20/solid';
import { ChevronDownIcon } from '@heroicons/react/16/solid';
import { HIGHLIGHT_COLORS, type LineStyle, type Tool } from '../types';
import { classNames } from '../utils/classNames';
import {
  DashedLineIcon,
  DrawIcon,
  HighlightIcon,
  NoteIcon,
  SelectIcon,
  SolidLineIcon,
  WavyLineIcon,
} from './icons';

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
  canUndo?: boolean;
  canRedo?: boolean;
};

const tools: { id: Tool; label: string; Icon: typeof SelectIcon }[] = [
  { id: 'select', label: 'Select', Icon: SelectIcon },
  { id: 'highlight', label: 'Highlight', Icon: HighlightIcon },
  { id: 'note', label: 'Note', Icon: NoteIcon },
  { id: 'draw', label: 'Draw', Icon: DrawIcon },
];

const lineStyles: { id: LineStyle; Icon: typeof SolidLineIcon }[] = [
  { id: 'solid', Icon: SolidLineIcon },
  { id: 'wavy', Icon: WavyLineIcon },
  { id: 'dashed', Icon: DashedLineIcon },
];

function Divider() {
  return <span aria-hidden="true" className="mx-1 h-7 w-px bg-white/10" />;
}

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
  canUndo = false,
  canRedo = false,
}: EditorToolbarProps) {
  return (
    <div className="flex flex-wrap items-center gap-2 border-b border-white/10 bg-gray-900 px-4 py-2">
      <div className="flex items-center gap-1.5">
        {tools.map((tool) => {
          const { Icon } = tool;
          const active = activeTool === tool.id;
          return (
            <button
              key={tool.id}
              type="button"
              onClick={() => onToolChange(tool.id)}
              className={classNames(
                'inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition',
                active
                  ? 'bg-violet-600 text-white shadow-sm shadow-violet-900/40'
                  : 'text-gray-300 hover:bg-white/5 hover:text-white',
              )}
            >
              <Icon className="size-4 shrink-0" />
              <span>{tool.label}</span>
            </button>
          );
        })}
      </div>

      <Divider />

      <div className="flex items-center gap-2">
        {HIGHLIGHT_COLORS.map((c) => (
          <button
            key={c.value}
            type="button"
            title={c.label}
            onClick={() => onColorChange(c.value)}
            className={classNames(
              'size-5 rounded-full ring-1 ring-black/30 transition',
              activeColor === c.value &&
                'ring-2 ring-white ring-offset-2 ring-offset-gray-900',
            )}
            style={{ backgroundColor: c.value }}
          />
        ))}
      </div>

      <Divider />

      <span className="isolate inline-flex rounded-lg bg-white/5 p-0.5 ring-1 ring-inset ring-white/10">
        {lineStyles.map((s) => {
          const { Icon } = s;
          const active = lineStyle === s.id;
          return (
            <button
              key={s.id}
              type="button"
              title={s.id}
              onClick={() => onLineStyleChange(s.id)}
              className={classNames(
                'inline-flex items-center rounded-md px-2.5 py-1.5 transition',
                active
                  ? 'bg-violet-600/20 text-violet-200 ring-1 ring-inset ring-violet-500'
                  : 'text-gray-400 hover:text-white',
              )}
            >
              <Icon className="h-4 w-6" />
            </button>
          );
        })}
      </span>

      <div className="relative">
        <select
          value={lineWeight}
          onChange={(e) => onLineWeightChange(Number(e.target.value))}
          aria-label="Line weight"
          className="appearance-none rounded-lg bg-white/5 py-1.5 pr-8 pl-3 text-sm text-gray-200 ring-1 ring-inset ring-white/10 *:bg-gray-800 focus:outline-2 focus:-outline-offset-2 focus:outline-violet-500"
        >
          {[1, 2, 3, 4, 5].map((w) => (
            <option key={w} value={w}>
              {w}px
            </option>
          ))}
        </select>
        <ChevronDownIcon className="pointer-events-none absolute top-1/2 right-2 size-4 -translate-y-1/2 fill-gray-400" />
      </div>

      <Divider />

      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={() => onZoomChange(-0.1)}
          className="rounded-lg p-1.5 text-gray-300 transition hover:bg-white/10 hover:text-white"
        >
          <MinusIcon className="size-4" />
        </button>
        <span className="min-w-12 text-center text-sm text-gray-300">{zoomLabel}</span>
        <button
          type="button"
          onClick={() => onZoomChange(0.1)}
          className="rounded-lg p-1.5 text-gray-300 transition hover:bg-white/10 hover:text-white"
        >
          <PlusIcon className="size-4" />
        </button>
      </div>

      <div className="ml-auto flex items-center gap-1">
        <button
          type="button"
          onClick={onUndo}
          disabled={!canUndo}
          title="Undo"
          className="rounded-lg p-2 text-gray-400 transition hover:bg-white/10 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ArrowUturnLeftIcon className="size-4" />
        </button>
        <button
          type="button"
          onClick={onRedo}
          disabled={!canRedo}
          title="Redo"
          className="rounded-lg p-2 text-gray-400 transition hover:bg-white/10 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ArrowUturnRightIcon className="size-4" />
        </button>
      </div>
    </div>
  );
}
