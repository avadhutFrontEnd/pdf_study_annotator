import { CheckCircleIcon } from '@heroicons/react/20/solid';

type StatusBarProps = {
  hint: string;
  saveMessage: string;
};

export default function StatusBar({ hint, saveMessage }: StatusBarProps) {
  return (
    <footer className="flex items-center justify-between border-t border-white/10 bg-gray-900 px-4 py-1.5 text-xs text-gray-400">
      <div className="flex items-center gap-2">
        <span className="size-1.5 rounded-full bg-emerald-400" />
        <span>{hint}</span>
      </div>
      <div className="flex items-center gap-1.5 text-gray-500">
        <CheckCircleIcon className="size-3.5 text-emerald-500/80" />
        <span>{saveMessage}</span>
      </div>
    </footer>
  );
}
