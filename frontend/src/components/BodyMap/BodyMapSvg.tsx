import React from 'react';
import type { Gender } from '../../types/tattoo.types';

interface BodyMapSvgProps {
  gender: Gender;
  view: 'front' | 'back';
  selectedParts: string[];
  onTogglePart: (partId: string) => void;
}

/**
 * Interactive SVG body map with clickable anatomical regions.
 * Each path/region is identified by a data-part-id attribute matching the
 * body part IDs used in the store and backend DTO.
 */
const BodyMapSvg: React.FC<BodyMapSvgProps> = ({
  selectedParts,
  onTogglePart,
  view,
}) => {
  const isSelected = (id: string) => selectedParts.includes(id);

  const partClass = (id: string) =>
    [
      'cursor-pointer transition-all duration-150',
      'stroke-gray-500 stroke-[0.8]',
      isSelected(id)
        ? 'fill-ink-500 stroke-ink-300 opacity-90'
        : 'fill-gray-700 hover:fill-ink-700 hover:stroke-ink-400 opacity-70 hover:opacity-90',
    ].join(' ');

  if (view === 'back') {
    return (
      <svg
        viewBox="0 0 120 320"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full"
        aria-label="Körper Rückansicht"
      >
        {/* Head */}
        <ellipse cx="60" cy="22" rx="16" ry="20" className={partClass('head')} onClick={() => onTogglePart('head')} />
        {/* Neck */}
        <rect x="52" y="40" width="16" height="12" rx="4" className={partClass('neck')} onClick={() => onTogglePart('neck')} />
        {/* Left shoulder (back) */}
        <path d="M28,55 Q18,58 16,72 L28,72 Z" className={partClass('left_shoulder')} onClick={() => onTogglePart('left_shoulder')} />
        {/* Right shoulder (back) */}
        <path d="M92,55 Q102,58 104,72 L92,72 Z" className={partClass('right_shoulder')} onClick={() => onTogglePart('right_shoulder')} />
        {/* Upper back */}
        <path d="M28,53 Q44,48 60,48 Q76,48 92,53 L92,100 Q76,104 60,104 Q44,104 28,100 Z" className={partClass('upper_back')} onClick={() => onTogglePart('upper_back')} />
        {/* Lower back */}
        <path d="M32,100 Q46,104 60,104 Q74,104 88,100 L86,130 Q72,134 60,134 Q48,134 34,130 Z" className={partClass('lower_back')} onClick={() => onTogglePart('lower_back')} />
        {/* Left upper arm (back) */}
        <path d="M14,72 L26,72 L28,110 L14,108 Z" className={partClass('left_upper_arm')} onClick={() => onTogglePart('left_upper_arm')} />
        {/* Right upper arm (back) */}
        <path d="M94,72 L106,72 L106,108 L92,110 Z" className={partClass('right_upper_arm')} onClick={() => onTogglePart('right_upper_arm')} />
        {/* Left forearm (back) */}
        <path d="M13,110 L26,110 L26,148 L14,146 Z" className={partClass('left_forearm')} onClick={() => onTogglePart('left_forearm')} />
        {/* Right forearm (back) */}
        <path d="M94,110 L106,110 L106,146 L94,148 Z" className={partClass('right_forearm')} onClick={() => onTogglePart('right_forearm')} />
        {/* Left hand (back) */}
        <path d="M13,148 L26,148 L27,164 L12,162 Z" className={partClass('left_hand')} onClick={() => onTogglePart('left_hand')} />
        {/* Right hand (back) */}
        <path d="M94,148 L108,148 L108,162 L93,164 Z" className={partClass('right_hand')} onClick={() => onTogglePart('right_hand')} />
        {/* Left ribcage/side */}
        <path d="M28,72 L34,72 L34,130 L28,130 Z" className={partClass('ribs_left')} onClick={() => onTogglePart('ribs_left')} />
        {/* Right ribcage/side */}
        <path d="M86,72 L92,72 L92,130 L86,130 Z" className={partClass('ribs_right')} onClick={() => onTogglePart('ribs_right')} />
        {/* Left thigh (back) */}
        <path d="M34,134 L58,134 L56,200 L32,198 Z" className={partClass('left_thigh')} onClick={() => onTogglePart('left_thigh')} />
        {/* Right thigh (back) */}
        <path d="M62,134 L86,134 L88,198 L64,200 Z" className={partClass('right_thigh')} onClick={() => onTogglePart('right_thigh')} />
        {/* Left calf */}
        <path d="M32,200 L56,200 L54,262 L30,260 Z" className={partClass('left_calf')} onClick={() => onTogglePart('left_calf')} />
        {/* Right calf */}
        <path d="M64,200 L88,200 L90,260 L66,262 Z" className={partClass('right_calf')} onClick={() => onTogglePart('right_calf')} />
        {/* Left foot (back) */}
        <ellipse cx="42" cy="272" rx="12" ry="8" className={partClass('left_foot')} onClick={() => onTogglePart('left_foot')} />
        {/* Right foot (back) */}
        <ellipse cx="78" cy="272" rx="12" ry="8" className={partClass('right_foot')} onClick={() => onTogglePart('right_foot')} />
      </svg>
    );
  }

  // Front view
  return (
    <svg
      viewBox="0 0 120 320"
      xmlns="http://www.w3.org/2000/svg"
      className="w-full h-full"
      aria-label="Körper Vorderansicht"
    >
      {/* Head */}
      <ellipse cx="60" cy="22" rx="16" ry="20" className={partClass('head')} onClick={() => onTogglePart('head')} />
      {/* Neck */}
      <rect x="52" y="40" width="16" height="12" rx="4" className={partClass('neck')} onClick={() => onTogglePart('neck')} />
      {/* Left shoulder */}
      <path d="M28,55 Q18,58 16,72 L28,72 Z" className={partClass('left_shoulder')} onClick={() => onTogglePart('left_shoulder')} />
      {/* Right shoulder */}
      <path d="M92,55 Q102,58 104,72 L92,72 Z" className={partClass('right_shoulder')} onClick={() => onTogglePart('right_shoulder')} />
      {/* Chest / upper torso */}
      <path d="M28,53 Q44,48 60,48 Q76,48 92,53 L92,100 Q76,104 60,104 Q44,104 28,100 Z" className={partClass('chest')} onClick={() => onTogglePart('chest')} />
      {/* Abdomen */}
      <path d="M32,100 Q46,104 60,104 Q74,104 88,100 L86,130 Q72,134 60,134 Q48,134 34,130 Z" className={partClass('abdomen')} onClick={() => onTogglePart('abdomen')} />
      {/* Left upper arm */}
      <path d="M14,72 L26,72 L28,110 L14,108 Z" className={partClass('left_upper_arm')} onClick={() => onTogglePart('left_upper_arm')} />
      {/* Right upper arm */}
      <path d="M94,72 L106,72 L106,108 L92,110 Z" className={partClass('right_upper_arm')} onClick={() => onTogglePart('right_upper_arm')} />
      {/* Left forearm */}
      <path d="M13,110 L26,110 L26,148 L14,146 Z" className={partClass('left_forearm')} onClick={() => onTogglePart('left_forearm')} />
      {/* Right forearm */}
      <path d="M94,110 L106,110 L106,146 L94,148 Z" className={partClass('right_forearm')} onClick={() => onTogglePart('right_forearm')} />
      {/* Left hand */}
      <path d="M13,148 L26,148 L27,164 L12,162 Z" className={partClass('left_hand')} onClick={() => onTogglePart('left_hand')} />
      {/* Right hand */}
      <path d="M94,148 L108,148 L108,162 L93,164 Z" className={partClass('right_hand')} onClick={() => onTogglePart('right_hand')} />
      {/* Left ribcage/side */}
      <path d="M28,72 L34,72 L34,130 L28,130 Z" className={partClass('ribs_left')} onClick={() => onTogglePart('ribs_left')} />
      {/* Right ribcage/side */}
      <path d="M86,72 L92,72 L92,130 L86,130 Z" className={partClass('ribs_right')} onClick={() => onTogglePart('ribs_right')} />
      {/* Left thigh */}
      <path d="M34,134 L58,134 L56,200 L32,198 Z" className={partClass('left_thigh')} onClick={() => onTogglePart('left_thigh')} />
      {/* Right thigh */}
      <path d="M62,134 L86,134 L88,198 L64,200 Z" className={partClass('right_thigh')} onClick={() => onTogglePart('right_thigh')} />
      {/* Left calf */}
      <path d="M32,200 L56,200 L54,262 L30,260 Z" className={partClass('left_calf')} onClick={() => onTogglePart('left_calf')} />
      {/* Right calf */}
      <path d="M64,200 L88,200 L90,260 L66,262 Z" className={partClass('right_calf')} onClick={() => onTogglePart('right_calf')} />
      {/* Left foot */}
      <ellipse cx="42" cy="272" rx="12" ry="8" className={partClass('left_foot')} onClick={() => onTogglePart('left_foot')} />
      {/* Right foot */}
      <ellipse cx="78" cy="272" rx="12" ry="8" className={partClass('right_foot')} onClick={() => onTogglePart('right_foot')} />
    </svg>
  );
};

export default BodyMapSvg;

