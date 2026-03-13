import React from 'react';
import { useTattooStore } from '../../store/useTattooStore';

/** All available tattoo styles with UI metadata */
const STYLES = [
  {
    id: 'watercolor',
    name: 'Watercolor',
    emoji: '🎨',
    description: 'Flowing watercolors, soft edges',
    artist: 'Amanda Wachob',
  },
  {
    id: 'fine_line',
    name: 'Fine Line',
    emoji: '✒️',
    description: 'Precise thin lines, minimalist',
    artist: 'Dr. Woo',
  },
  {
    id: 'dotwork',
    name: 'Dotwork',
    emoji: '⚫',
    description: 'Patterns built from thousands of dots',
    artist: 'Pokhy',
  },
  {
    id: 'geometric',
    name: 'Geometric',
    emoji: '🔷',
    description: 'Precise geometric shapes & patterns',
  },
  {
    id: 'blackout',
    name: 'Blackout',
    emoji: '■',
    description: 'Solid black fills, dramatic',
  },
  {
    id: 'trash_polka',
    name: 'Trash Polka',
    emoji: '🩸',
    description: 'Red-black, chaotic collage aesthetic',
    artist: 'Volko & Simone',
  },
  {
    id: 'vintage',
    name: 'Traditional',
    emoji: '⚓',
    description: 'Classic American, bold outlines',
    artist: 'Sailor Jerry',
  },
  {
    id: 'japanese',
    name: 'Japanese',
    emoji: '🌸',
    description: 'Irezumi, waves, koi, oni masks',
    artist: 'Horiyoshi III',
  },
  {
    id: 'realism',
    name: 'Realism',
    emoji: '📷',
    description: 'Photorealistic, highly detailed',
    artist: 'Kat Von D',
  },
  {
    id: 'neo_traditional',
    name: 'Neo-Traditional',
    emoji: '🦅',
    description: 'Modern traditional, richer colors',
  },
  {
    id: 'tribal',
    name: 'Tribal',
    emoji: '🗿',
    description: 'Polynesian / Maori inspired',
  },
  {
    id: 'sketch',
    name: 'Sketch',
    emoji: '✏️',
    description: 'Sketchy, pencil aesthetic',
  },
];

/**
 * Style selection component with toggle chips.
 * Multiple styles can be combined.
 * Shows artist inspiration as a muted badge.
 */
export const StyleSelector: React.FC = () => {
  const { styles, toggleStyle } = useTattooStore();

  return (
    <div className="card flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <p className="section-title">Tattoo style</p>
        {styles.length > 0 && (
          <span className="badge badge-accent">{styles.length} selected</span>
        )}
      </div>

      <div className="grid grid-cols-2 gap-2">
        {STYLES.map((style) => {
          const isActive = styles.includes(style.id);
          return (
            <button
              key={style.id}
              onClick={() => toggleStyle(style.id)}
              title={style.artist ? `Inspired by: ${style.artist}` : undefined}
              className={[
                'flex flex-col items-start gap-0.5 p-3 rounded-xl border text-left',
                'transition-all duration-150 cursor-pointer select-none',
                isActive
                  ? 'bg-ink-900/60 border-ink-500 shadow-sm shadow-ink-900/40'
                  : 'bg-gray-800/60 border-gray-700 hover:border-ink-600 hover:bg-gray-800',
              ].join(' ')}
              aria-pressed={isActive}
            >
              <span className="flex items-center gap-2 w-full">
                <span className="text-base leading-none">{style.emoji}</span>
                <span
                  className={`text-sm font-semibold ${
                    isActive ? 'text-ink-200' : 'text-gray-200'
                  }`}
                >
                  {style.name}
                </span>
                {isActive && (
                  <span className="ml-auto text-ink-400">
                    <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor">
                      <path d="M10 3L5 8.5 2 5.5" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </span>
                )}
              </span>
              <span className="text-xs text-gray-500 leading-tight pl-6">
                {style.description}
              </span>
              {style.artist && (
                <span className="text-[10px] text-ink-400/70 pl-6 mt-0.5">
                  ≈ {style.artist}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {styles.length === 0 && (
        <p className="text-xs text-gray-500 italic text-center">
          Select at least one style – or leave empty for free interpretation.
        </p>
      )}
    </div>
  );
};
