import type { SVGProps } from 'react';

type IconProps = SVGProps<SVGSVGElement>;

/** Emerald leaf / quill logo mark used in the header and nav rail. */
export function LeafLogo(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" {...props}>
      <path
        d="M5 19c0-7 5-13 14-14 0 9-4 14-11 14a6 6 0 0 1-3-0Z"
        fill="currentColor"
        opacity="0.9"
      />
      <path
        d="M5 19C8 13 12 9 17 7"
        stroke="#0b3b2e"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** Cursor / select arrow. */
export function SelectIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" {...props}>
      <path
        d="M5 3.5 18.5 11l-6 1.4L9.5 18 5 3.5Z"
        fill="currentColor"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Highlighter marker pen. */
export function HighlightIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" {...props}>
      <path
        d="m14.5 5.5 4 4-7.2 7.2-4-4L14.5 5.5Z"
        fill="currentColor"
        opacity="0.35"
      />
      <path
        d="m14.5 5.5 4 4M11.3 16.7l-4-4-2.3 5.1a.6.6 0 0 0 .8.8l5.5-1.9Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M4 20.5h6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

/** Sticky note. */
export function NoteIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" {...props}>
      <path
        d="M5 4.5h14v9l-5.5 5.5H5v-14.5Z"
        fill="currentColor"
        opacity="0.3"
      />
      <path
        d="M19 13.5 13.5 19M5 4.5h14v9l-5.5 5.5H5v-14.5Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path d="M8 9h8M8 12h4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

/** Pen / draw. */
export function DrawIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" {...props}>
      <path
        d="m15.5 5 3.5 3.5-9 9L6 18l.5-4 9-9Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path d="M14 6.5 17.5 10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

/** Line-style glyphs for the toolbar. */
export function SolidLineIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" {...props}>
      <path d="M4 12h16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function WavyLineIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" {...props}>
      <path
        d="M4 13c2-3 4-3 6 0s4 3 6 0 4-3 4-3"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function DashedLineIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" {...props}>
      <path
        d="M4 12h3M10.5 12h3M17 12h3"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}
