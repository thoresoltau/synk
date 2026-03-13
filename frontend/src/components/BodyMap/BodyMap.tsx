import React from 'react';
import { useTattooStore } from '../../store/useTattooStore';
import type { Gender } from '../../types/tattoo.types';

/** Definition einer anklickbaren Körperzone */
interface BodyZone {
  id: string;
  label: string;
  /** SVG <path> oder <ellipse>/<rect> als String – wird per dangerouslySetInnerHTML gesetzt */
  path: string;
  view: 'front' | 'back';
}

/**
 * SVG-Pfade für die Vorderansicht (männlich & weiblich, da Silhouette gleich).
 * Koordinatensystem: 200 × 480 viewBox.
 */
const FRONT_ZONES: BodyZone[] = [
  {
    id: 'head',
    label: 'Kopf',
    view: 'front',
    path: '<ellipse cx="100" cy="38" rx="28" ry="34"/>',
  },
  {
    id: 'neck',
    label: 'Hals',
    view: 'front',
    path: '<rect x="88" y="68" width="24" height="20" rx="6"/>',
  },
  {
    id: 'left_shoulder',
    label: 'Schulter Links',
    view: 'front',
    path: '<path d="M52,88 Q36,90 30,108 Q28,120 34,128 L56,118 L62,96 Z"/>',
  },
  {
    id: 'right_shoulder',
    label: 'Schulter Rechts',
    view: 'front',
    path: '<path d="M148,88 Q164,90 170,108 Q172,120 166,128 L144,118 L138,96 Z"/>',
  },
  {
    id: 'chest',
    label: 'Brust / Oberkörper',
    view: 'front',
    path: '<path d="M62,92 L138,92 L142,152 L58,152 Z"/>',
  },
  {
    id: 'abdomen',
    label: 'Bauch',
    view: 'front',
    path: '<path d="M60,154 L140,154 L136,210 L64,210 Z"/>',
  },
  {
    id: 'ribs_left',
    label: 'Rippen Links',
    view: 'front',
    path: '<path d="M38,128 L60,130 L58,195 L36,188 Z"/>',
  },
  {
    id: 'ribs_right',
    label: 'Rippen Rechts',
    view: 'front',
    path: '<path d="M162,128 L140,130 L142,195 L164,188 Z"/>',
  },
  {
    id: 'left_upper_arm',
    label: 'Oberarm Links',
    view: 'front',
    path: '<path d="M30,112 L20,170 L44,176 L54,120 Z"/>',
  },
  {
    id: 'right_upper_arm',
    label: 'Oberarm Rechts',
    view: 'front',
    path: '<path d="M170,112 L180,170 L156,176 L146,120 Z"/>',
  },
  {
    id: 'left_forearm',
    label: 'Unterarm Links',
    view: 'front',
    path: '<path d="M18,174 L10,238 L34,242 L42,178 Z"/>',
  },
  {
    id: 'right_forearm',
    label: 'Unterarm Rechts',
    view: 'front',
    path: '<path d="M182,174 L190,238 L166,242 L158,178 Z"/>',
  },
  {
    id: 'left_hand',
    label: 'Hand Links',
    view: 'front',
    path: '<ellipse cx="22" cy="256" rx="14" ry="18"/>',
  },
  {
    id: 'right_hand',
    label: 'Hand Rechts',
    view: 'front',
    path: '<ellipse cx="178" cy="256" rx="14" ry="18"/>',
  },
  {
    id: 'left_thigh',
    label: 'Oberschenkel Links',
    view: 'front',
    path: '<path d="M66,214 L58,300 L86,302 L90,214 Z"/>',
  },
  {
    id: 'right_thigh',
    label: 'Oberschenkel Rechts',
    view: 'front',
    path: '<path d="M134,214 L142,300 L114,302 L110,214 Z"/>',
  },
  {
    id: 'left_calf',
    label: 'Wade Links',
    view: 'front',
    path: '<path d="M60,304 L54,390 L82,392 L86,304 Z"/>',
  },
  {
    id: 'right_calf',
    label: 'Wade Rechts',
    view: 'front',
    path: '<path d="M140,304 L146,390 L118,392 L114,304 Z"/>',
  },
  {
    id: 'left_foot',
    label: 'Fuß Links',
    view: 'front',
    path: '<path d="M54,392 L46,420 Q44,432 58,434 L82,432 L82,392 Z"/>',
  },
  {
    id: 'right_foot',
    label: 'Fuß Rechts',
    view: 'front',
    path: '<path d="M146,392 L154,420 Q156,432 142,434 L118,432 L118,392 Z"/>',
  },
];

const BACK_ZONES: BodyZone[] = [
  {
    id: 'head',
    label: 'Kopf',
    view: 'back',
    path: '<ellipse cx="100" cy="38" rx="28" ry="34"/>',
  },
  {
    id: 'neck',
    label: 'Hals',
    view: 'back',
    path: '<rect x="88" y="68" width="24" height="20" rx="6"/>',
  },
  {
    id: 'left_shoulder',
    label: 'Schulter Links',
    view: 'back',
    path: '<path d="M52,88 Q36,90 30,108 Q28,120 34,128 L56,118 L62,96 Z"/>',
  },
  {
    id: 'right_shoulder',
    label: 'Schulter Rechts',
    view: 'back',
    path: '<path d="M148,88 Q164,90 170,108 Q172,120 166,128 L144,118 L138,96 Z"/>',
  },
  {
    id: 'upper_back',
    label: 'Oberer Rücken',
    view: 'back',
    path: '<path d="M62,92 L138,92 L140,168 L60,168 Z"/>',
  },
  {
    id: 'lower_back',
    label: 'Unterer Rücken',
    view: 'back',
    path: '<path d="M62,170 L138,170 L136,215 L64,215 Z"/>',
  },
  {
    id: 'left_upper_arm',
    label: 'Oberarm Links',
    view: 'back',
    path: '<path d="M30,112 L20,170 L44,176 L54,120 Z"/>',
  },
  {
    id: 'right_upper_arm',
    label: 'Oberarm Rechts',
    view: 'back',
    path: '<path d="M170,112 L180,170 L156,176 L146,120 Z"/>',
  },
  {
    id: 'left_forearm',
    label: 'Unterarm Links',
    view: 'back',
    path: '<path d="M18,174 L10,238 L34,242 L42,178 Z"/>',
  },
  {
    id: 'right_forearm',
    label: 'Unterarm Rechts',
    view: 'back',
    path: '<path d="M182,174 L190,238 L166,242 L158,178 Z"/>',
  },
  {
    id: 'left_hand',
    label: 'Hand Links',
    view: 'back',
    path: '<ellipse cx="22" cy="256" rx="14" ry="18"/>',
  },
  {
    id: 'right_hand',
    label: 'Hand Rechts',
    view: 'back',
    path: '<ellipse cx="178" cy="256" rx="14" ry="18"/>',
  },
  {
    id: 'left_thigh',
    label: 'Oberschenkel Links',
    view: 'back',
    path: '<path d="M66,218 L58,304 L86,306 L90,218 Z"/>',
  },
  {
    id: 'right_thigh',
    label: 'Oberschenkel Rechts',
    view: 'back',
    path: '<path d="M134,218 L142,304 L114,306 L110,218 Z"/>',
  },
  {
    id: 'left_calf',
    label: 'Wade Links',
    view: 'back',
    path: '<path d="M60,308 L54,390 L82,392 L86,308 Z"/>',
  },
  {
    id: 'right_calf',
    label: 'Wade Rechts',
    view: 'back',
    path: '<path d="M140,308 L146,390 L118,392 L114,308 Z"/>',
  },
  {
    id: 'left_foot',
    label: 'Fuß Links',
    view: 'back',
    path: '<path d="M54,392 L46,420 Q44,432 58,434 L82,432 L82,392 Z"/>',
  },
  {
    id: 'right_foot',
    label: 'Fuß Rechts',
    view: 'back',
    path: '<path d="M146,392 L154,420 Q156,432 142,434 L118,432 L118,392 Z"/>',
  },
];

/** Silhouetten-Outline (nur Stroke, nicht klickbar) */
const SILHOUETTE_FRONT = `
  <path fill="none" stroke="#c8b8a2" stroke-width="1.5" stroke-linejoin="round"
    d="
      M72,72 Q68,68 72,52 Q76,20 100,8 Q124,20 128,52 Q132,68 128,72
      L138,88 L148,90 Q168,92 174,112 L184,172 L160,178 L192,240 L178,244 L164,274
      L140,214 L136,340 L130,440 L118,440 L114,400 L110,340 L90,340 L86,400 L82,440 L70,440 L64,340
      L60,214 L36,274 L22,244 L8,240 L40,178 L16,172 L26,112 Q32,92 52,90 L62,88 Z
    "
  />
`;

const SILHOUETTE_BACK = `
  <path fill="none" stroke="#c8b8a2" stroke-width="1.5" stroke-linejoin="round"
    d="
      M72,72 Q68,68 72,52 Q76,20 100,8 Q124,20 128,52 Q132,68 128,72
      L138,88 L148,90 Q168,92 174,112 L184,172 L160,178 L192,240 L178,244 L164,274
      L140,218 L136,344 L130,440 L118,440 L114,402 L110,344 L90,344 L86,402 L82,440 L70,440 L64,344
      L60,218 L36,274 L22,244 L8,240 L40,178 L16,172 L26,112 Q32,92 52,90 L62,88 Z
    "
  />
`;

interface BodyMapProps {
  /** Unused currently but kept for future female-specific silhouette */
  gender: Gender;
}

/**
 * Interaktive SVG-Body-Map zur Auswahl von Tattoo-Positionen.
 *
 * - Heller Hintergrund (`body-map-canvas`) für optimale SVG-Lesbarkeit
 * - Dunkles Umfeld (Panel) für konsistentes Dark-Mode-Theming
 * - Körperbereiche können per Klick an-/abgewählt werden
 * - Vorder- und Rückansicht umschaltbar
 */
export const BodyMap: React.FC<BodyMapProps> = () => {
  const { bodyParts, toggleBodyPart } = useTattooStore();
  const [view, setView] = React.useState<'front' | 'back'>('front');

  const zones = view === 'front' ? FRONT_ZONES : BACK_ZONES;
  const silhouette = view === 'front' ? SILHOUETTE_FRONT : SILHOUETTE_BACK;

  const selectedCount = bodyParts.length;

  return (
    <div className="card flex flex-col gap-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <p className="section-title">Körperposition</p>
          {selectedCount > 0 && (
            <p className="text-xs text-ink-300 mt-0.5">
              {selectedCount} Bereich{selectedCount !== 1 ? 'e' : ''} ausgewählt
            </p>
          )}
        </div>

        {/* Vorder-/Rückansicht Toggle */}
        <div className="flex rounded-lg overflow-hidden border border-gray-700 text-xs font-medium">
          <button
            onClick={() => setView('front')}
            className={`px-3 py-1.5 transition-colors ${
              view === 'front'
                ? 'bg-ink-600 text-white'
                : 'bg-gray-800 text-gray-400 hover:text-gray-200'
            }`}
          >
            Vorne
          </button>
          <button
            onClick={() => setView('back')}
            className={`px-3 py-1.5 transition-colors ${
              view === 'back'
                ? 'bg-ink-600 text-white'
                : 'bg-gray-800 text-gray-400 hover:text-gray-200'
            }`}
          >
            Hinten
          </button>
        </div>
      </div>

      {/* SVG Canvas – heller Hintergrund für Silhouetten-Usability */}
      <div className="body-map-canvas flex justify-center py-4 px-2">
        <svg
          viewBox="0 0 200 460"
          className="w-full max-w-[180px]"
          style={{ height: 'auto' }}
          aria-label="Körper-Karte zur Auswahl der Tattoo-Position"
        >
          {/* Basis-Silhouette */}
          <g dangerouslySetInnerHTML={{ __html: silhouette }} />

          {/* Interaktive Zonen */}
          {zones.map((zone) => {
            const isSelected = bodyParts.includes(zone.id);
            return (
              <g
                key={zone.id}
                onClick={() => toggleBodyPart(zone.id)}
                className="cursor-pointer"
                role="button"
                aria-label={zone.label}
                aria-pressed={isSelected}
              >
                <g
                  style={{
                    fill: isSelected ? '#6d28d9' : 'transparent',
                    stroke: isSelected ? '#7c3aed' : '#b8a898',
                    strokeWidth: isSelected ? 1.5 : 1,
                    fillOpacity: isSelected ? 0.55 : 0,
                    transition: 'fill 0.15s, stroke 0.15s, fill-opacity 0.15s',
                  }}
                  dangerouslySetInnerHTML={{ __html: zone.path }}
                />
                {/* Unsichtbare dickere Klick-Fläche für bessere Usability */}
                <g
                  style={{
                    fill: 'transparent',
                    stroke: 'transparent',
                    strokeWidth: 12,
                    cursor: 'pointer',
                  }}
                  dangerouslySetInnerHTML={{ __html: zone.path }}
                />
              </g>
            );
          })}
        </svg>
      </div>

      {/* Ausgewählte Bereiche als Badges */}
      {bodyParts.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {bodyParts.map((partId) => {
            const zone = [...FRONT_ZONES, ...BACK_ZONES].find(
              (z) => z.id === partId,
            );
            return (
              <button
                key={partId}
                onClick={() => toggleBodyPart(partId)}
                className="badge badge-accent hover:bg-red-900/30 hover:border-red-700 hover:text-red-300 transition-colors"
                title="Klicken zum Entfernen"
              >
                {zone?.label ?? partId} ×
              </button>
            );
          })}
        </div>
      )}

      {bodyParts.length === 0 && (
        <p className="text-xs text-gray-500 text-center italic">
          Klicke auf Körperbereiche, um die Tattoo-Position festzulegen.
        </p>
      )}
    </div>
  );
};

