import {
  CalendarDaysIcon,
  Cog6ToothIcon,
  DocumentTextIcon,
  FolderIcon,
  MagnifyingGlassIcon,
  QuestionMarkCircleIcon,
} from '@heroicons/react/24/outline';

const items = [
  { icon: DocumentTextIcon, label: 'Document', active: true },
  { icon: FolderIcon, label: 'Library' },
  { icon: CalendarDaysIcon, label: 'Calendar' },
  { icon: MagnifyingGlassIcon, label: 'Search' },
  { icon: QuestionMarkCircleIcon, label: 'Help' },
  { icon: Cog6ToothIcon, label: 'Settings' },
];

export default function LeftNavRail() {
  return (
    <nav
      aria-label="App navigation"
      className="flex w-12 shrink-0 flex-col items-center gap-1 border-r border-white/10 bg-gray-900 py-3"
    >
      {items.map(({ icon: Icon, label, active }) => (
        <button
          key={label}
          type="button"
          title={label}
          className={`rounded-lg p-2 transition ${
            active
              ? 'bg-indigo-500/20 text-indigo-300'
              : 'text-gray-500 hover:bg-white/5 hover:text-gray-300'
          }`}
        >
          <Icon className="size-5" />
          <span className="sr-only">{label}</span>
        </button>
      ))}
    </nav>
  );
}
