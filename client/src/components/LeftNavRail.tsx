import {
  BookOpenIcon,
  CalendarDaysIcon,
  Cog6ToothIcon,
  DocumentDuplicateIcon,
  DocumentTextIcon,
  MagnifyingGlassIcon,
  QuestionMarkCircleIcon,
} from '@heroicons/react/24/outline';
import { LeafLogo } from './icons';

const topItems = [
  { icon: DocumentTextIcon, label: 'Document', active: true },
  { icon: DocumentDuplicateIcon, label: 'Library' },
  { icon: BookOpenIcon, label: 'Reading list' },
  { icon: CalendarDaysIcon, label: 'Schedule' },
  { icon: MagnifyingGlassIcon, label: 'Search' },
];

const bottomItems = [
  { icon: QuestionMarkCircleIcon, label: 'Help' },
  { icon: Cog6ToothIcon, label: 'Settings' },
];

export default function LeftNavRail() {
  return (
    <nav
      aria-label="App navigation"
      className="flex w-14 shrink-0 flex-col items-center border-r border-white/10 bg-gray-900 py-3"
    >
      <LeafLogo className="mb-4 size-6 text-emerald-400" />

      <div className="flex flex-1 flex-col items-center gap-1">
        {topItems.map(({ icon: Icon, label, active }) => (
          <button
            key={label}
            type="button"
            title={label}
            className={`rounded-lg p-2.5 transition ${
              active
                ? 'bg-violet-600/20 text-violet-300'
                : 'text-gray-500 hover:bg-white/5 hover:text-gray-300'
            }`}
          >
            <Icon className="size-5" />
            <span className="sr-only">{label}</span>
          </button>
        ))}
      </div>

      <div className="flex flex-col items-center gap-1">
        {bottomItems.map(({ icon: Icon, label }) => (
          <button
            key={label}
            type="button"
            title={label}
            className="rounded-lg p-2.5 text-gray-500 transition hover:bg-white/5 hover:text-gray-300"
          >
            <Icon className="size-5" />
            <span className="sr-only">{label}</span>
          </button>
        ))}
      </div>
    </nav>
  );
}
