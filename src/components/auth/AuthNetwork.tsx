import React from 'react';
import { AppWindow, BookOpen, FileText, SquarePlay } from 'lucide-react';

// The homepage's four sources, settling into the Lumora mark. Source colours and icons match the hero cards.
// Decorative: the page says the same thing in words, so assistive technology skips it.
const SOURCES = [
  { label: 'PDF', Icon: FileText, accent: '#f4aa90', x: 44, y: 36, path: 'M44 36 C 150 36 190 176 312 196' },
  { label: 'Web page', Icon: AppWindow, accent: '#79cfff', x: 300, y: 36, path: 'M300 36 C 348 66 372 112 350 196' },
  { label: 'Notes', Icon: BookOpen, accent: '#b8a1ff', x: 84, y: 176, path: 'M84 176 C 150 226 232 232 312 206' },
  { label: 'Video', Icon: SquarePlay, accent: '#79e5c7', x: 190, y: 278, path: 'M190 278 C 262 296 320 268 336 230' },
];

export function AuthNetwork() {
  return (
    <svg className="au-net" viewBox="0 0 440 320" aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id="au-halo">
          <stop offset="0" stopColor="#75cfff" stopOpacity="0.38" />
          <stop offset="0.55" stopColor="#6d7dff" stopOpacity="0.12" />
          <stop offset="1" stopColor="#6d7dff" stopOpacity="0" />
        </radialGradient>
      </defs>
      {/* one wide orbit, cut off by the edge: the field is larger than the frame */}
      <ellipse className="au-net__orbit" cx="352" cy="206" rx="196" ry="112" transform="rotate(-14 352 206)" />
      <circle className="au-net__halo" cx="348" cy="206" r="104" fill="url(#au-halo)" />
      {SOURCES.map(({ label, path, accent }, index) => (
        <path key={label} className="au-net__arc" d={path} pathLength={1} stroke={accent} style={{ animationDelay: `${index * 80}ms` }} />
      ))}
      <image href="/brand/lumora-orbit-mark.svg" x="310" y="168" width="76" height="76" />
      {SOURCES.map(({ label, Icon, accent, x, y }) => (
        <g key={label} style={{ color: accent }}>
          <rect className="au-net__cue" x={x - 19} y={y - 19} width="38" height="38" rx="10" stroke={accent} />
          <Icon x={x - 9} y={y - 9} width={18} height={18} />
          <text className="au-net__label" x={x} y={y + 38} textAnchor="middle">{label}</text>
        </g>
      ))}
    </svg>
  );
}
