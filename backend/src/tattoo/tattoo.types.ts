/**
 * Represents a single generated tattoo design variant.
 */
export interface GeneratedDesign {
  /** Base64-encoded PNG image data */
  imageBase64: string;
  /** The exact prompt used for this variant */
  prompt: string;
  /** The original (pre-optimizer) prompt, if optimizer was used */
  originalPrompt?: string;
  /** Whether the prompt was optimized by the AI optimizer */
  wasOptimized?: boolean;
  /** Variant index (1-based) */
  variantIndex: number;
}

/**
 * Response shape for the tattoo generation endpoint.
 */
export interface GenerationResult {
  /** Array of generated design variants */
  designs: GeneratedDesign[];
  /** Total number of variants requested */
  totalRequested: number;
  /** Total number of variants successfully generated */
  totalGenerated: number;
}

/**
 * Information about an available AI model.
 */
export interface ModelInfo {
  id: string;
  name: string;
  description: string;
}

/**
 * Information about an available tattoo style.
 */
export interface StyleInfo {
  id: string;
  name: string;
  description: string;
  promptKeywords: string;
  artistInspiration?: string;
}

/**
 * Describes the result of an AI-powered prompt optimization step.
 */
export interface PromptOptimizerResult {
  /** The enhanced prompt ready for image generation */
  optimizedPrompt: string;
  /** The raw original prompt before optimization */
  originalPrompt: string;
  /** Whether optimization succeeded or the original prompt was used as fallback */
  success: boolean;
}

/**
 * Information about an available body part.
 */
export interface BodyPartInfo {
  id: string;
  label: string;
  side?: 'left' | 'right' | 'center';
  view: 'front' | 'back' | 'both';
  /** Short description of the shape / surface of this body area */
  anatomyNote: string;
  /** Recommended composition form for this placement */
  compositionHint: string;
  /** Recommended layout orientation */
  layoutOrientation: 'vertical' | 'horizontal' | 'radial' | 'wrap-around' | 'free';
  /** Complexity level this area can support */
  complexityLevel: 'minimal' | 'moderate' | 'high';
  /** Styles that work especially well here */
  preferredStyles?: string[];
  /** Styles to use with caution here */
  cautionStyles?: string[];
}

