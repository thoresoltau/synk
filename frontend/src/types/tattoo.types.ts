/**
 * Shared TypeScript types for the Synk frontend.
 */

/** Gender selection for body map and prompt context */
export type Gender = 'male' | 'female';

/** Represents a selectable tattoo style */
export interface StyleInfo {
  id: string;
  name: string;
  description: string;
  promptKeywords: string;
  artistInspiration?: string;
}

/** Represents a selectable body part on the body map */
export interface BodyPartInfo {
  id: string;
  label: string;
  side?: 'left' | 'right' | 'center';
  view: 'front' | 'back' | 'both';
  anatomyNote?: string;
  compositionHint?: string;
  layoutOrientation?: 'vertical' | 'horizontal' | 'radial' | 'wrap-around' | 'free';
  complexityLevel?: 'minimal' | 'moderate' | 'high';
  preferredStyles?: string[];
  cautionStyles?: string[];
}

/** Represents an available AI model */
export interface ModelInfo {
  id: string;
  name: string;
  description: string;
}

/** A single generated tattoo design variant */
export interface GeneratedDesign {
  imageBase64: string;
  prompt: string;
  /** The raw pre-optimizer prompt, if optimizer was used */
  originalPrompt?: string;
  /** Whether the AI prompt optimizer was applied */
  wasOptimized?: boolean;
  variantIndex: number;
}

/** API response for the generation endpoint */
export interface GenerationResult {
  designs: GeneratedDesign[];
  totalRequested: number;
  totalGenerated: number;
}

/** Request payload sent to POST /api/tattoo/generate */
export interface GenerateTattooRequest {
  bodyParts: string[];
  styles: string[];
  description: string;
  gender: Gender;
  count: number;
  model?: string;
  /** Whether to use the AI prompt optimizer (default: true) */
  usePromptOptimizer?: boolean;
}

/** Global application state shape */
export interface TattooStore {
  // User inputs
  bodyParts: string[];
  styles: string[];
  description: string;
  gender: Gender;
  count: number;
  selectedModel: string;
  /** Whether to use the AI prompt optimizer before image generation */
  usePromptOptimizer: boolean;

  // UI state
  isLoading: boolean;
  error: string | null;

  // Results
  results: GeneratedDesign[];
  sessionHistory: GeneratedDesign[][];

  // Actions
  setBodyParts: (parts: string[]) => void;
  toggleBodyPart: (partId: string) => void;
  setStyles: (styles: string[]) => void;
  toggleStyle: (styleId: string) => void;
  setDescription: (description: string) => void;
  setGender: (gender: Gender) => void;
  setCount: (count: number) => void;
  setSelectedModel: (model: string) => void;
  setUsePromptOptimizer: (value: boolean) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  setResults: (designs: GeneratedDesign[]) => void;
  clearResults: () => void;
}

