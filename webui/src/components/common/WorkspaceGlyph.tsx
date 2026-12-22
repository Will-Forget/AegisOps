import { useId, type ReactNode } from 'react';
import './workspace-glyph.css';

function Folder() {
  return (
    <>
      <path opacity=".6" d="M1 19V5q0-2 2-2h6l3 3h7q2 0 2 2v11Z" />
      <path d="M1 20 4 9h20l-3 11q-.4 1-2 1H3q-2 0-2-1Z" />
    </>
  );
}

// Shared silhouettes for dashboard metrics, navigation and compact actions.
const badges = {
  save: [
    'blue',
    <>
      <path d="M2 5q0-3 3-3h11l6 6v11q0 3-3 3H5q-3 0-3-3Z" />
      <path fill="white" d="M7 2h8v6H7Z" opacity=".85" />
      <circle cx="12" cy="15" r="4" fill="white" />
      <circle cx="12" cy="15" r="1.8" />
    </>,
  ],
  queue: [
    'mint',
    <>
      <path opacity=".55" d="M3 2h14v3H3zM1 7h13v3H1z" />
      <path d="M1 12h12v3H1zm2 5h10v3H3zM15 7l9 7-9 7Z" />
    </>,
  ],
  schedule: [
    'violet',
    <>
      <rect x="1" y="4" width="20" height="17" rx="4" opacity=".65" />
      <path d="M1 9V7q0-3 3-3h1V1h3v3h6V1h3v3h1q3 0 3 3v2Z" />
      <circle cx="16" cy="16" r="7" />
      <path fill="none" stroke="white" strokeWidth="2.5" d="M16 12v4l3 2" />
    </>,
  ],
  timeline: [
    'blue',
    <>
      <rect x="2" y="1" width="20" height="22" rx="5" />
      <path fill="none" stroke="white" strokeWidth="2.5" d="M8 6v12m4-11h5m-5 5h3m-3 5h5" />
      <circle cx="8" cy="12" r="2.3" fill="white" />
    </>,
  ],
  agent: [
    'violet',
    <>
      <path d="M11 3h2v5h-2zM0 11h4v6H0zm20 0h4v6h-4z" />
      <circle cx="12" cy="3" r="2.5" />
      <rect x="2" y="6" width="20" height="16" rx="7" />
      <path fill="none" stroke="white" strokeWidth="2.5" d="M8 12v3m8-3v3" />
    </>,
  ],
  primary: [
    'violet',
    <>
      <path d="M1 6l6 4 5-8 5 8 6-4-3 12H4ZM5 20h14v3H5Z" />
      <path fill="white" d="m12 9 3 4-3 3-3-3Z" />
    </>,
  ],
  workers: [
    'blue',
    <>
      <circle cx="16.5" cy="7" r="4.5" opacity=".6" />
      <path d="M10 20q0-8 7-8t7 8Z" opacity=".6" />
      <circle cx="8" cy="8" r="5" />
      <path d="M0 22q0-8 8-8t8 8Z" />
    </>,
  ],
  delegate: [
    'mint',
    <>
      <path d="M1 9h8l5-5V1l9 5-9 5V8l-4 4H1Z" />
      <path opacity=".68" d="M1 13h9l4 4v-3l9 5-9 5v-3l-5-5H1Z" />
    </>,
  ],
  flow: [
    'violet',
    <>
      <path d="M6 5h11v14H6" fill="none" stroke="currentColor" strokeWidth="3" />
      <rect x="1" y="1" width="9" height="8" rx="2.5" />
      <rect x="1" y="15" width="9" height="8" rx="2.5" opacity=".68" />
      <path d="m17 6 6 6-6 6-6-6Z" />
    </>,
  ],
  skill: [
    'blue',
    <>
      <path d="M1 4q6-1 10 3v15q-5-4-10-3Z" opacity=".65" />
      <path d="M13 7q5-4 10-3v15q-6-1-10 3Z" />
      <path d="m18 6 1.4 4 3 1-3 1-1.4 4-1.4-4-3-1 3-1Z" fill="white" />
    </>,
  ],
  tools: [
    'amber',
    <>
      <path d="M6 6V2h12v4h-3V5H9v1ZM1 7h22v6H1Z" />
      <path d="M1 14h22v5q0 3-3 3H4q-3 0-3-3Z" opacity=".75" />
      <rect x="10" y="11" width="4" height="5" rx="1" fill="white" />
    </>,
  ],
  catalog: [
    'mint',
    <>
      <rect x="1" y="2" width="10" height="10" rx="3" />
      <rect x="1" y="14" width="10" height="9" rx="3" opacity=".65" />
      <rect x="13" y="14" width="10" height="9" rx="3" />
      <path d="m18 0 6 6-6 6-6-6Z" fill="var(--mark-accent)" />
    </>,
  ],
  chat: [
    'mint',
    <>
      <path d="M1 10q0-8 9-8h4q9 0 9 8v2q0 8-9 8h-4l-6 4v-6q-3-2-3-6Z" />
      <path fill="white" d="m12 4 2 5 5 2-5 2-2 5-2-5-5-2 5-2Z" />
    </>,
  ],
  mcp: [
    'violet',
    <>
      <path d="M6 2h3v7H6zm9 0h3v7h-3zM3 8h18v3h-2v2q0 6-5 7v3h-4v-3q-5-1-5-7v-2H3Z" />
      <path fill="white" d="m13 9-5 5h3l-1 4 6-6h-4Z" />
    </>,
  ],
  api: [
    'blue',
    <>
      <path d="M6 12h5l6-7m-6 7 6 7" fill="none" stroke="currentColor" strokeWidth="3" />
      <circle cx="5" cy="12" r="4.5" />
      <circle cx="18" cy="5" r="4" />
      <circle cx="18" cy="19" r="4" fill="var(--mark-accent)" />
    </>,
  ],
  local: [
    'amber',
    <>
      <rect x="1" y="3" width="22" height="18" rx="4" />
      <path fill="none" stroke="white" strokeWidth="2.5" d="m6 8 4 4-4 4m7 0h5" />
    </>,
  ],
  folder: ['amber', <Folder />],
  folderAdd: [
    'amber',
    <>
      <Folder />
      <path fill="none" stroke="white" strokeWidth="2.5" d="M13 11v7m-3.5-3.5h7" />
    </>,
  ],
  memory: [
    'violet',
    <>
      <rect x="3" y="2" width="18" height="21" rx="4" />
      <path fill="none" stroke="white" strokeWidth="2.5" d="M8 7h8M8 11h5m-5 4h3" />
      <path fill="var(--mark-accent)" d="M15 1h5v9l-2.5-2L15 10Z" />
    </>,
  ],
  knowledge: [
    'mint',
    <>
      <rect x="1" y="4" width="6" height="18" rx="1.5" opacity=".65" />
      <rect x="8" y="2" width="6" height="20" rx="1.5" />
      <path d="m14 5 5-1 5 16-5 2Z" />
      <path fill="none" stroke="white" strokeWidth="2.5" d="M3 9h2m5-2h2" />
    </>,
  ],
  build: [
    'amber',
    <>
      <path d="m3 18 9-10 4 4-10 10q-4 2-5-1Z" />
      <path d="M4 6q7-9 14-2l5 5-5 5-6-7-3 2Z" fill="var(--mark-accent)" />
    </>,
  ],
  goal: [
    'mint',
    <>
      <circle cx="11" cy="13" r="10" />
      <circle cx="11" cy="13" r="6" fill="white" />
      <circle cx="11" cy="13" r="3" />
      <path d="M10 12 17 5V2l4-2v4h3l-2 4h-4l-6 6Z" />
    </>,
  ],
  refresh: [
    'blue',
    <>
      <path d="M22 2v9H13l3-3A6 6 0 0 0 6 11H2A10 10 0 0 1 19 5Z" />
      <path d="M2 22v-9h9l-3 3a6 6 0 0 0 10-3h4a10 10 0 0 1-17 6Z" opacity=".75" />
    </>,
  ],
  upload: [
    'mint',
    <>
      <path d="M1 14h5v3h12v-3h5v5q0 3-3 3H4q-3 0-3-3Z" opacity=".65" />
      <path d="m12 1 8 8h-6v6h-4V9H4Z" />
    </>,
  ],
  building: [
    'blue',
    <>
      <path opacity=".6" d="M1 22V9l5-2v15Zm17 0V7l5 2v13Z" />
      <path d="M7 22V3l10-2v21h-3v-5h-4v5Z" />
      <path fill="none" stroke="white" strokeWidth="2.5" d="M11 7h2m-2 5h2" />
    </>,
  ],
  server: [
    'blue',
    <>
      <rect x="1" y="2" width="22" height="9" rx="3" />
      <rect x="1" y="13" width="22" height="9" rx="3" opacity=".75" />
      <path fill="none" stroke="white" strokeWidth="2.5" d="M6 6.5h1m5 0h6m-12 11h1m5 0h6" />
    </>,
  ],
  check: [
    'mint',
    <>
      <circle cx="12" cy="12" r="11" />
      <path fill="none" stroke="white" strokeWidth="2.5" d="m6.5 12 4 4 7-8" />
    </>,
  ],
  fail: [
    'rose',
    <>
      <path d="m8 1h8l7 7v8l-7 7H8l-7-7V8Z" />
      <path fill="none" stroke="white" strokeWidth="2.5" d="M12 6v7m0 4v.2" />
    </>,
  ],
  paused: [
    'amber',
    <>
      <circle cx="12" cy="12" r="11" />
      <path fill="none" stroke="white" strokeWidth="2.5" d="M9 8v8m6-8v8" />
    </>,
  ],
  duration: [
    'blue',
    <>
      <circle cx="12" cy="12" r="10.5" />
      <path fill="none" stroke="white" strokeWidth="2.5" d="M12 6v7l4 2" />
    </>,
  ],
  running: [
    'blue',
    <>
      <path opacity=".55" d="M0 4h7l6 8-6 8H0l6-8Z" />
      <path d="M10 4h7l6 8-6 8h-7l6-8Z" />
    </>,
  ],
  layers: [
    'blue',
    <>
      <path d="M0 7 12 1l12 6-12 6Z" />
      <path opacity=".7" d="m0 12 3-1.5 9 4.5 9-4.5 3 1.5-12 6Z" />
      <path d="m0 17 3-1.5 9 4.5 9-4.5 3 1.5-12 6Z" />
    </>,
  ],
  custom: [
    'violet',
    <>
      <path d="m2 18 12-12 4 4L6 22l-5 1ZM8 1l1.5 4L13 6 9.5 7 8 11 6.5 7 3 6l3.5-1Z" />
      <path d="m19 11 1.5 4 3.5 1-3.5 1.5L19 22l-1.5-4.5L14 16l3.5-1ZM16 4l3-3 4 4-3 3Z" opacity=".7" />
    </>,
  ],
  list: [
    'violet',
    <>
      <rect x="3" y="3" width="18" height="20" rx="4" />
      <rect x="8" y="1" width="8" height="5" rx="2" fill="var(--mark-accent)" />
      <path fill="none" stroke="white" strokeWidth="2.5" d="M8 10h8m-8 4h8m-8 4h4" />
    </>,
  ],
  send: [
    'mint',
    <>
      <path d="M1 10 23 1 15 23l-5-9 8-8-10 7Z" />
      <path d="m10 14-1 7 4-3Z" opacity=".65" />
    </>,
  ],
  add: [
    'mint',
    <>
      <rect x="1" y="1" width="22" height="22" rx="7" />
      <path fill="none" stroke="white" strokeWidth="2.5" d="M12 6v12M6 12h12" />
    </>,
  ],
  attach: [
    'violet',
    <>
      <rect x="2" y="2" width="20" height="20" rx="6" />
      <path
        d="m9 12 5-5a2 2 0 0 1 3 3l-6 6a3.3 3.3 0 0 1-5-4.4l6-6"
        stroke="white"
        strokeWidth="2"
        fill="none"
      />
    </>,
  ],
  search: [
    'blue',
    <>
      <path d="M14 17l3-3 6 6a2.2 2.2 0 0 1-3 3Z" />
      <circle cx="10" cy="10" r="9" />
      <circle cx="10" cy="10" r="5.7" fill="white" />
      <path d="M6 10q0-4 4-4" fill="none" stroke="currentColor" opacity=".55" strokeWidth="2" />
    </>,
  ],
  filter: [
    'blue',
    <>
      <path d="M1 3h22l-8.5 10H9.5Z" />
      <path d="M9.5 13h5v6l-5 3Z" opacity=".75" />
    </>,
  ],
  file: [
    'blue',
    <>
      <path d="M4 4q0-3 3-3h8l6 6v13q0 3-3 3H7q-3 0-3-3Z" />
      <path d="M15 1v7h6Z" fill="white" opacity=".6" />
      <path d="M9 12h7m-7 5h5" stroke="white" strokeWidth="2.4" />
    </>,
  ],
  dataset: [
    'mint',
    <>
      <ellipse cx="12" cy="5.5" rx="9.5" ry="4.5" />
      <path d="M2.5 8.5q9.5 6 19 0v5q-9.5 6-19 0Z" opacity=".7" />
      <path d="M2.5 15.5q9.5 6 19 0V19c0 5.5-19 5.5-19 0Z" />
    </>,
  ],
  download: [
    'blue',
    <>
      <path d="M10 1h4v8h5l-7 7-7-7h5Z" />
      <path opacity=".72" d="M1 14h4v4h14v-4h4v5q0 3-3 3H4q-3 0-3-3Z" />
    </>,
  ],
  tune: [
    'violet',
    <>
      <path d="M2 6h20M2 12h20M2 18h20" stroke="currentColor" strokeWidth="2.6" opacity=".65" />
      <circle cx="8" cy="6" r="3.7" />
      <circle cx="16" cy="12" r="3.7" />
      <circle cx="8" cy="18" r="3.7" />
    </>,
  ],
  radio: [
    'blue',
    <>
      <path
        d="M4 3q-6 7 0 14M8 6q-4 4 0 8m12-11q6 7 0 14m-4-11q4 4 0 8"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
      />
      <circle cx="12" cy="10" r="3" />
      <path d="m12 10 3 12H9Z" />
    </>,
  ],
  enabled: [
    'mint',
    <>
      <rect x="1" y="5" width="22" height="14" rx="7" />
      <circle cx="16" cy="12" r="4.6" fill="white" />
    </>,
  ],
  signal: [
    'mint',
    <>
      <rect x="2" y="13" width="5" height="9" rx="2" opacity=".6" />
      <rect x="9.5" y="8" width="5" height="14" rx="2" opacity=".8" />
      <rect x="17" y="2" width="5" height="20" rx="2" />
    </>,
  ],
  device: [
    'violet',
    <>
      <path d="M4 9h16v4a8 8 0 0 1-6 7v3h-4v-3a8 8 0 0 1-6-7Z" />
      <path d="M6 2h3v7H6zm9 0h3v7h-3z" opacity=".7" />
      <path d="M9 13h6" stroke="white" strokeWidth="2.4" />
    </>,
  ],
  reset: [
    'violet',
    <>
      <path d="M2 2v9h9L7 7a7 7 0 1 1-1.5 8H1.4A11 11 0 1 0 4 4Z" />
      <path d="M12 8v5l3 2" stroke="currentColor" strokeWidth="2.5" fill="none" />
    </>,
  ],
  personAdd: [
    'mint',
    <>
      <circle cx="9" cy="7" r="5" />
      <path d="M1 22q0-9 8-9t8 9Z" />
      <path d="M19 6v8m-4-4h8" stroke="currentColor" strokeWidth="2.5" />
    </>,
  ],
  permission: [
    'violet',
    <>
      <path d="M12 1 22 5v6q0 8-10 12Q2 19 2 11V5Z" />
      <path d="m7 11 3 3 6-6" stroke="white" strokeWidth="2.7" fill="none" />
    </>,
  ],
  key: [
    'amber',
    <>
      <path d="M2 17 12 7l5 5-4 4h-3v3H7v3H2Z" />
      <circle cx="16" cy="8" r="7" />
      <circle cx="17" cy="7" r="2.6" fill="white" />
    </>,
  ],
  close: [
    'rose',
    <>
      <circle cx="12" cy="12" r="11" />
      <path d="m8 8 8 8m0-8-8 8" fill="none" stroke="white" strokeWidth="2.8" />
    </>,
  ],
  copy: [
    'blue',
    <>
      <rect x="1" y="1" width="16" height="17" rx="4" opacity=".55" />
      <rect x="7" y="6" width="16" height="17" rx="4" />
      <path d="M11 12h8m-8 5h5" stroke="white" strokeWidth="2.3" />
    </>,
  ],
} satisfies Record<string, [string, ReactNode]>;

function BadgeSvg({ drawing }: { drawing: ReactNode }) {
  const id = useId();
  return (
    <svg
      viewBox="0 0 24 24"
      focusable="false"
      fill={`url(#${id})`}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2=".65" y2="1">
          <stop stopColor="var(--mark-start)" />
          <stop offset="1" stopColor="var(--mark-end)" />
        </linearGradient>
      </defs>
      {drawing}
    </svg>
  );
}

const art = {
  ...badges,
  people: badges.workers,
  models: [
    'violet',
    <>
      <rect className="glyph-fill" x="6" y="6" width="12" height="12" rx="2.5" />
      <path d="M9 3v3m6-3v3m-6 12v3m6-3v3M3 9h3m-3 6h3m12-6h3m-3 6h3m-11-4h4v4h-4Z" />
    </>,
  ],
  tokens: [
    'blue',
    <>
      <path className="glyph-fill" d="m12 3 8 5v8l-8 5-8-5V8Z" />
      <path d="m8 10-2 2 2 2m8-4 2 2-2 2m-3-5-2 6" />
    </>,
  ],
  coins: [
    'amber',
    <>
      <ellipse className="glyph-fill" cx="11" cy="7" rx="7" ry="3.5" />
      <path d="M4 7v5c0 2 3 3.5 7 3.5s7-1.5 7-3.5V7m-14 5v5c0 2 3 3.5 7 3.5s7-1.5 7-3.5v-5" />
    </>,
  ],
  folderMove: [
    'blue',
    <>
      <path
        className="glyph-fill"
        d="M3.5 7a2 2 0 0 1 2-2H10l2 2h6.5a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2Z"
      />
      <path d="M7 13h9m-3-3 3 3-3 3" />
    </>,
  ],
  edit: [
    'blue',
    <>
      <path className="glyph-fill" d="m6 14 9.7-9.7a2 2 0 0 1 2.8 0l1.2 1.2a2 2 0 0 1 0 2.8L10 18l-5 1Z" />
      <path d="m13.5 6.5 4 4M13 20h7" />
    </>,
  ],
  delete: [
    'rose',
    <>
      <path className="glyph-fill" d="M6 7h12l-1 12H7Z" />
      <path d="M4 7h16m-11 0V4h6v3m-5 3v6m4-6v6" />
    </>,
  ],
} satisfies Record<string, [string, ReactNode]>;

export type WorkspaceGlyphKind = keyof typeof art;

export default function WorkspaceGlyph({
  kind,
  size = 'sm',
  className = '',
}: {
  kind: WorkspaceGlyphKind;
  size?: 'micro' | 'xs' | 'sm' | 'lg' | 'empty';
  className?: string;
}) {
  const [tone, drawing] = art[kind];
  const branded = kind === 'people' || kind in badges;
  return (
    <span
      data-mark={branded || undefined}
      aria-hidden="true"
      className={`workspace-glyph workspace-glyph--${size} ${className}`}
      data-workspace-glyph={kind}
      data-tone={tone}
    >
      {branded ? (
        <BadgeSvg drawing={drawing} />
      ) : (
        <svg
          viewBox="0 0 24 24"
          focusable="false"
          fill="none"
          stroke="var(--glyph-ink)"
          strokeWidth="1.65"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {drawing}
        </svg>
      )}
    </span>
  );
}
