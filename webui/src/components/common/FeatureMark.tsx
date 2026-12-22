import { useId } from 'react';
import './FeatureMark.css';

// A compact silhouette per feature. White cuts stay legible on every skin.
const marks = {
  archive: [
    '#ffcb68',
    '#d37720',
    <>
      <rect x="2" y="4" width="28" height="7" rx="2.5" />
      <path d="M4 13h24v11q0 4-4 4H8q-4 0-4-4Z" />
      <path d="M11 17h10" stroke="white" strokeWidth="3" strokeLinecap="round" />
    </>,
  ],
  system: [
    '#60b6ee',
    '#3773cf',
    <>
      <rect x="2" y="4" width="28" height="20" rx="4" />
      <path d="M13 22h6v4h5v3H8v-3h5Z" />
      <path fill="white" d="m16 7 2 5 5 2-5 2-2 5-2-5-5-2 5-2Z" />
    </>,
  ],
  sun: [
    '#ffc548',
    '#ed861e',
    <>
      <circle cx="16" cy="16" r="8.5" />
      {[0, 45, 90, 135, 180, 225, 270, 315].map((angle) => (
        <rect
          key={angle}
          x="14.5"
          y="0"
          width="3"
          height="5.5"
          rx="1.5"
          transform={`rotate(${angle} 16 16)`}
        />
      ))}
    </>,
  ],
  moon: [
    '#a991ee',
    '#5444c7',
    <>
      <path d="M15 2A14 14 0 1 0 30 19 12 12 0 0 1 15 2Z" />
      <path d="m24 2 1.7 5.3L31 9l-5.3 1.7L24 16l-1.7-5.3L17 9l5.3-1.7Z" fill="#b292f6" />
    </>,
  ],
  update: [
    '#28d8c1',
    '#0076bf',
    <>
      <circle cx="16" cy="16" r="14" />
      <path
        d="M16 24V9m-6 6 6-6 6 6"
        stroke="white"
        strokeWidth="3.6"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </>,
  ],
  bell: [
    '#ffcc31',
    '#f36a0b',
    <>
      <path d="M14 5a2 2 0 0 1 4 0q8 2 8 12l3 5q1 3-2 3H5q-3 0-2-3l3-5q0-10 8-12Z" />
      <path d="M12 27h8q-4 7-8 0Z" />
      <path d="M10 15q0-4 3-5" stroke="white" strokeWidth="2.6" strokeLinecap="round" fill="none" />
    </>,
  ],
  fallback: [
    '#ad65ff',
    '#5835da',
    <>
      <path d="M2 19 16 27 30 19v5l-14 8L2 24Z" opacity=".6" />
      <path d="M2 12 16 20 30 12v5l-14 8L2 17Z" />
      <path d="M2 10 16 2l14 8-14 8Z" />
      <path fill="white" d="m11 10 5-3 5 3-5 3Z" />
    </>,
  ],
  connected: [
    '#03d6ac',
    '#007f87',
    <>
      <path d="M13 8a9 9 0 0 0-13 8 9 9 0 0 0 15 7l4-4-4-4-4 4a4 4 0 1 1 0-6l1 1 4-4Z" />
      <path
        transform="rotate(180 16 16)"
        d="M13 8a9 9 0 0 0-13 8 9 9 0 0 0 15 7l4-4-4-4-4 4a4 4 0 1 1 0-6l1 1 4-4Z"
      />
      <path d="m16 1 1.5 4L21 6l-3.5 1.5L16 11l-1.5-3.5L11 6l3.5-1Z" />
    </>,
  ],
  available: [
    '#5d9cff',
    '#2737ee',
    <>
      {[0, 120, 240].map((a) => (
        <path key={a} transform={`rotate(${a} 16 16)`} d="m16 1 8 4.5v6L16 16l-8-4.5v-6Z" />
      ))}
      <path fill="white" d="m16 9 2 5 5 2-5 2-2 5-2-5-5-2 5-2Z" />
    </>,
  ],
  tokens: [
    '#14cce8',
    '#1760e7',
    <>
      <path d="m16 1 13 7.5v15L16 31 3 23.5v-15Z" />
      <path
        d="m11 12-4 4 4 4m10-8 4 4-4 4m-3-11-4 14"
        fill="none"
        stroke="white"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </>,
  ],
  cost: [
    '#ffc527',
    '#ee6100',
    <>
      <circle cx="16" cy="16" r="14" />
      <circle cx="16" cy="16" r="11" stroke="white" strokeOpacity=".45" fill="none" />
      <path
        d="M16 9v14m-5-9 5-5 5 5m-10 4 5 5 5-5"
        stroke="white"
        strokeWidth="2.3"
        strokeLinecap="round"
        fill="none"
      />
    </>,
  ],
  identity: [
    '#658cff',
    '#4f30d2',
    <>
      <path d="M3 26 12 5q1-2 4-2h2l-9 23Zm10 0 7-17 9 17h-6l-3-6-2 6Z" />
      <circle cx="25" cy="6" r="3" fill="#22cbb3" />
    </>,
  ],
  favicon: [
    '#1ed9dd',
    '#2360ed',
    <>
      <rect x="3" y="4" width="26" height="24" rx="7" />
      <circle cx="11" cy="11" r="3" fill="white" />
      <path fill="white" d="m6 23 6-7 3 3 6-8 5 8v2q0 4-4 4H10q-3 0-4-2Z" />
    </>,
  ],
  language: [
    '#ac67ff',
    '#6733d4',
    <>
      <path d="M1 8q0-5 5-5h13q5 0 5 5v8q0 5-5 5h-8l-7 5v-5q-3-1-3-5Z" />
      <path d="M6 17 10 7h2l4 10h-3l-.6-2H9.6L9 17Zm4-4h2l-1-3Z" fill="white" fillRule="evenodd" />
      <circle fill="var(--feature-secondary, #278bfa)" cx="22" cy="20" r="9" />
      <path
        d="M16.5 17h11M22 14v3m3 0q-1 6-7 8m1-6q2 4 7 6"
        stroke="white"
        strokeWidth="1.7"
        fill="none"
        strokeLinecap="round"
      />
    </>,
  ],
  theme: [
    '#ffce27',
    '#ff680c',
    <>
      <path d="M16 0l3.8 5 6.4-1-.2 6 5 3.3-3.6 5.2 1.5 6-6.2 1L20 31l-5-3-5.5 2-2-6-6-2 2.3-5.7L1 11l6-2 1-6 5 2Z" />
      <path fill="white" d="M20 9a8 8 0 1 0 4 10A7 7 0 0 1 20 9Z" />
    </>,
  ],
  palette: [
    '#fa509b',
    '#9c33e3',
    <>
      <path d="M16 30C-2 30-3 3 16 2c15-1 19 18 7 18-9 0 3 10-7 10Z" />
      <circle cx="9" cy="19" r="2.6" fill="#ffc74b" />
      <circle cx="10" cy="11" r="2.6" fill="white" />
      <circle cx="17" cy="8" r="2.6" fill="#6bf1df" />
      <circle cx="24" cy="13" r="2.6" fill="#ffadcd" />
    </>,
  ],
  protection: [
    '#18d6a4',
    '#007f70',
    <>
      <path d="M16 1q6 4 13 5v8q0 11-13 17Q3 25 3 14V6q7-1 13-5Z" />
      <path
        d="m10 15 4 4 8-8"
        fill="none"
        stroke="white"
        strokeWidth="3.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </>,
  ],
  expiry: [
    '#ff8053',
    '#e22a51',
    <>
      <path d="M5 3h22v4h-2q0 5-5 9 5 4 5 9h2v4H5v-4h2q0-5 5-9-5-4-5-9H5Z" />
      <path fill="white" d="M11 8h10q0 2-5 6-5-4-5-6Zm0 17 5-6 5 6Z" />
    </>,
  ],
  logs: [
    '#ffb83c',
    '#ec5420',
    <>
      <path d="M5 6q0-4 4-4h10l8 8v16q0 4-4 4H9q-4 0-4-4Z" />
      <path fill="white" opacity=".6" d="M19 2v8h8Z" />
      <path d="M10 14h12m-12 5h12m-12 5h7" stroke="white" strokeWidth="2.4" strokeLinecap="round" />
    </>,
  ],
  messages: [
    '#39b9ff',
    '#2253e7',
    <>
      <path d="M2 11q0-8 9-8h10q9 0 9 8v6q0 8-9 8h-8l-8 5v-7q-3-2-3-6Z" />
      <path fill="white" d="M7 14 25 8l-5 13-5-4 5-5-7 4Z" />
    </>,
  ],
  sessions: [
    '#c376ff',
    '#6530da',
    <>
      <path d="M12 21h5q7 0 7-7v-4q7 0 7 7v2q0 5-4 7v5l-7-4h-3q-5 0-5-6Z" opacity=".7" />
      <path d="M1 9q0-7 7-7h7q7 0 7 7v3q0 7-7 7h-5l-6 4v-5q-3-2-3-6Z" />
      {[7, 11.5, 16].map((x) => (
        <circle key={x} cx={x} cy="10.5" r="1.5" fill="white" />
      ))}
    </>,
  ],
} as const;

export type FeatureKind = keyof typeof marks;

export default function FeatureMark({
  kind,
  size,
}: {
  kind: FeatureKind;
  size?: 'inline' | 'heading' | 'empty';
}) {
  const id = useId();
  const [start, end, shape] = marks[kind];
  return (
    <i
      className="feature-mark"
      data-feature={kind}
      data-size={size}
      aria-hidden="true"
      style={{ color: start }}
    >
      <svg viewBox="0 0 32 32" fill={`url(#${id})`} focusable="false">
        <defs>
          <linearGradient id={id} x1="0" y1="0" x2=".65" y2="1">
            <stop stopColor={`var(--feature-start, ${start})`} />
            <stop offset="1" stopColor={`var(--feature-end, ${end})`} />
          </linearGradient>
        </defs>
        {shape}
      </svg>
    </i>
  );
}
