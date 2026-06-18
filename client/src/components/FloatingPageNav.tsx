import {
  ArrowsPointingOutIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  Squares2X2Icon,
  ViewColumnsIcon,
} from '@heroicons/react/20/solid';

type FloatingPageNavProps = {
  currentPage: number;
  totalPages: number;
  onPrev: () => void;
  onNext: () => void;
};

export default function FloatingPageNav({
  currentPage,
  totalPages,
  onPrev,
  onNext,
}: FloatingPageNavProps) {
  if (totalPages === 0) return null;

  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-6 flex justify-center">
      <div className="pointer-events-auto flex items-center gap-1 rounded-full bg-gray-900/90 px-2 py-1.5 shadow-lg ring-1 ring-white/10 backdrop-blur-sm">
        <button
          type="button"
          onClick={onPrev}
          disabled={currentPage <= 1}
          className="rounded-full p-1.5 text-gray-400 hover:bg-white/10 hover:text-white disabled:opacity-40"
        >
          <ChevronLeftIcon className="size-4" />
        </button>
        <span className="min-w-16 text-center text-sm text-gray-300">
          {currentPage} / {totalPages}
        </span>
        <button
          type="button"
          onClick={onNext}
          disabled={currentPage >= totalPages}
          className="rounded-full p-1.5 text-gray-400 hover:bg-white/10 hover:text-white disabled:opacity-40"
        >
          <ChevronRightIcon className="size-4" />
        </button>
        <span className="mx-1 h-4 w-px bg-white/15" />
        <button type="button" className="rounded-full p-1.5 text-gray-400 hover:bg-white/10 hover:text-white">
          <ViewColumnsIcon className="size-4" />
        </button>
        <button type="button" className="rounded-full p-1.5 text-gray-400 hover:bg-white/10 hover:text-white">
          <Squares2X2Icon className="size-4" />
        </button>
        <button type="button" className="rounded-full p-1.5 text-gray-400 hover:bg-white/10 hover:text-white">
          <ArrowsPointingOutIcon className="size-4" />
        </button>
      </div>
    </div>
  );
}
