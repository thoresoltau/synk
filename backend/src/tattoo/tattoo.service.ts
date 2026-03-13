import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { GeminiService } from './gemini.service';
import { GenerateTattooDto } from './dto/generate-tattoo.dto';
import {
  GenerationResult,
  GeneratedDesign,
  StyleInfo,
  BodyPartInfo,
} from './tattoo.types';

/** Mapping from style ID to human-readable prompt description */
const STYLE_PROMPT_MAP: Record<string, StyleInfo> = {
  watercolor: {
    id: 'watercolor',
    name: 'Watercolor',
    description: 'Flowing watercolor aesthetic with transparent color gradients',
    promptKeywords:
      'watercolor tattoo style, flowing paint strokes, transparent color washes, soft blended edges, vibrant pigments bleeding into each other, loose brushwork, no harsh black outlines, painterly aesthetic',
    artistInspiration: 'Amanda Wachob',
  },
  trash_polka: {
    id: 'trash_polka',
    name: 'Trash Polka',
    description: 'Chaotic, red-black, collage-like',
    promptKeywords:
      'trash polka tattoo style, chaotic collage composition, red and black ink only, bold realistic elements combined with abstract geometric chaos, dramatic ink splatter effects, torn paper texture, high contrast, brutal energy',
    artistInspiration: 'Volko Merschky & Simone Pfaff',
  },
  blackout: {
    id: 'blackout',
    name: 'Blackout',
    description: 'Solid black fill, strong and bold',
    promptKeywords:
      'blackout tattoo style, solid dense black ink, bold geometric negative space cutouts, razor-sharp edges, extreme high contrast, minimalist and powerful, white negative space shapes',
  },
  vintage: {
    id: 'vintage',
    name: 'Vintage / Traditional',
    description: 'Classic American tattoo art',
    promptKeywords:
      'traditional American tattoo style, bold clean black outlines, flat limited color palette (red green yellow black), classic sailor jerry aesthetic, vintage flash art look, thick contour lines, no gradients',
    artistInspiration: 'Sailor Jerry, Don Ed Hardy',
  },
  fine_line: {
    id: 'fine_line',
    name: 'Fine Line',
    description: 'Precise, thin lines with high level of detail',
    promptKeywords:
      'fine line tattoo style, ultra-thin single-needle lines, delicate precise linework, minimal grey wash shading, high detail micro elements, elegant refined aesthetic, hairline strokes',
    artistInspiration: 'Dr. Woo, Bang Bang',
  },
  dotwork: {
    id: 'dotwork',
    name: 'Dotwork',
    description: 'Dotted patterns and shading',
    promptKeywords:
      'dotwork tattoo style, stippling technique, thousands of precisely placed tiny dots creating form and tonal gradients, mandala-inspired geometry, pointillism in black ink, no solid lines only dots',
  },
  geometric: {
    id: 'geometric',
    name: 'Geometric',
    description: 'Geometric shapes, lines and patterns',
    promptKeywords:
      'geometric tattoo style, sacred geometry, razor-precise linework, triangles circles polygons hexagons, perfectly symmetrical patterns, golden ratio proportions, clean mathematical beauty, no organic shapes',
  },
  japanese: {
    id: 'japanese',
    name: 'Japanese / Irezumi',
    description: 'Traditional Japanese style',
    promptKeywords:
      'traditional Japanese irezumi tattoo style, bold black outlines, dynamic flowing water waves, koi fish cherry blossoms peonies clouds, vibrant colors with bold shading, wind bars and water elements, ukiyo-e woodblock print influence, Tebori aesthetic',
    artistInspiration: 'Horiyoshi III',
  },
  realism: {
    id: 'realism',
    name: 'Realism',
    description: 'Photorealistic, highly detailed',
    promptKeywords:
      'realistic tattoo style, photorealistic rendering, detailed micro-shading and highlights, three-dimensional depth and volume, portrait-quality detail, smooth tonal gradients, black and grey realism',
    artistInspiration: 'Kat Von D, Paul Booth',
  },
  neo_traditional: {
    id: 'neo_traditional',
    name: 'Neo-Traditional',
    description: 'Modern traditional with more colour and detail',
    promptKeywords:
      'neo-traditional tattoo style, bold black outlines with rich detailed shading, jewel-toned saturated colors, Art Nouveau decorative flourishes, dimensional depth, modern reinterpretation of classic motifs, lush ornamental framing',
  },
  tribal: {
    id: 'tribal',
    name: 'Tribal',
    description: 'Tribe-inspired patterns',
    promptKeywords:
      'tribal tattoo style, bold solid black patterns, Polynesian or Maori inspired, organic flowing interlocking shapes, strong graphic silhouette, no color, cultural symbol aesthetics, bold fills',
  },
  sketch: {
    id: 'sketch',
    name: 'Sketch / Blackwork',
    description: 'Sketch-like, drawn appearance',
    promptKeywords:
      'sketch tattoo style, rough expressive pencil lines, hand-drawn sketchbook aesthetic, visible crosshatching and construction lines, intentionally unfinished look, raw energy, blackwork with sketch marks and loose strokes',
  },
};

/** Mapping from body part ID to detailed anatomical and compositional info */
const BODY_PART_LABELS: Record<string, BodyPartInfo> = {
  head: {
    id: 'head',
    label: 'head / scalp',
    view: 'front',
    anatomyNote: 'Rounded convex surface, highly visible, limited flat area',
    compositionHint: 'Compact radial or symmetrical design fitting a circular crown shape',
    layoutOrientation: 'radial',
    complexityLevel: 'moderate',
    preferredStyles: ['geometric', 'dotwork', 'tribal'],
    cautionStyles: ['realism', 'fine_line'],
  },
  neck: {
    id: 'neck',
    label: 'neck',
    view: 'front',
    anatomyNote: 'Cylindrical column, wraps around, highly visible and narrow',
    compositionHint: 'Thin horizontal band or vertical central panel; wrap-around designs work well',
    layoutOrientation: 'wrap-around',
    complexityLevel: 'minimal',
    preferredStyles: ['fine_line', 'geometric', 'dotwork'],
    cautionStyles: ['trash_polka', 'blackout'],
  },
  left_shoulder: {
    id: 'left_shoulder',
    label: 'left shoulder',
    side: 'left',
    view: 'front',
    anatomyNote: 'Rounded cap surface curving from collarbone over the deltoid',
    compositionHint: 'Cap-shaped design that flows over the rounded shoulder curve; semi-circular or shield shape',
    layoutOrientation: 'radial',
    complexityLevel: 'high',
    preferredStyles: ['japanese', 'neo_traditional', 'tribal', 'geometric'],
  },
  right_shoulder: {
    id: 'right_shoulder',
    label: 'right shoulder',
    side: 'right',
    view: 'front',
    anatomyNote: 'Rounded cap surface curving from collarbone over the deltoid',
    compositionHint: 'Cap-shaped design that flows over the rounded shoulder curve; semi-circular or shield shape',
    layoutOrientation: 'radial',
    complexityLevel: 'high',
    preferredStyles: ['japanese', 'neo_traditional', 'tribal', 'geometric'],
  },
  left_upper_arm: {
    id: 'left_upper_arm',
    label: 'left upper arm',
    side: 'left',
    view: 'front',
    anatomyNote: 'Cylindrical muscle mass, good flat canvas on outer bicep, wraps well',
    compositionHint: 'Vertical panel on outer arm or wrap-around band; sleeve-start designs work excellently',
    layoutOrientation: 'vertical',
    complexityLevel: 'high',
    preferredStyles: ['japanese', 'realism', 'neo_traditional', 'fine_line', 'tribal'],
  },
  right_upper_arm: {
    id: 'right_upper_arm',
    label: 'right upper arm',
    side: 'right',
    view: 'front',
    anatomyNote: 'Cylindrical muscle mass, good flat canvas on outer bicep, wraps well',
    compositionHint: 'Vertical panel on outer arm or wrap-around band; sleeve-start designs work excellently',
    layoutOrientation: 'vertical',
    complexityLevel: 'high',
    preferredStyles: ['japanese', 'realism', 'neo_traditional', 'fine_line', 'tribal'],
  },
  left_forearm: {
    id: 'left_forearm',
    label: 'left forearm',
    side: 'left',
    view: 'front',
    anatomyNote: 'Long cylindrical surface tapering toward the wrist; excellent flat inner arm canvas',
    compositionHint: 'Elongated vertical design following the forearm length; or inner-arm panel design; wrap-around band at wrist or elbow',
    layoutOrientation: 'vertical',
    complexityLevel: 'high',
    preferredStyles: ['fine_line', 'realism', 'japanese', 'geometric', 'dotwork'],
  },
  right_forearm: {
    id: 'right_forearm',
    label: 'right forearm',
    side: 'right',
    view: 'front',
    anatomyNote: 'Long cylindrical surface tapering toward the wrist; excellent flat inner arm canvas',
    compositionHint: 'Elongated vertical design following the forearm length; or inner-arm panel design; wrap-around band at wrist or elbow',
    layoutOrientation: 'vertical',
    complexityLevel: 'high',
    preferredStyles: ['fine_line', 'realism', 'japanese', 'geometric', 'dotwork'],
  },
  left_hand: {
    id: 'left_hand',
    label: 'left hand',
    side: 'left',
    view: 'front',
    anatomyNote: 'Small irregular surface with knuckles, tendons, and joints; high movement area',
    compositionHint: 'Very compact, bold, simplified design; mandala or geometric fits dorsum; minimal fine detail',
    layoutOrientation: 'free',
    complexityLevel: 'minimal',
    preferredStyles: ['geometric', 'tribal', 'blackout', 'dotwork'],
    cautionStyles: ['realism', 'watercolor', 'fine_line'],
  },
  right_hand: {
    id: 'right_hand',
    label: 'right hand',
    side: 'right',
    view: 'front',
    anatomyNote: 'Small irregular surface with knuckles, tendons, and joints; high movement area',
    compositionHint: 'Very compact, bold, simplified design; mandala or geometric fits dorsum; minimal fine detail',
    layoutOrientation: 'free',
    complexityLevel: 'minimal',
    preferredStyles: ['geometric', 'tribal', 'blackout', 'dotwork'],
    cautionStyles: ['realism', 'watercolor', 'fine_line'],
  },
  chest: {
    id: 'chest',
    label: 'chest / upper torso front',
    view: 'front',
    anatomyNote: 'Large flat-to-slightly-curved surface across pectoral muscles; symmetry axis at sternum',
    compositionHint: 'Wide horizontal composition or symmetrical panel split at sternum; large-format centerpiece or paired designs on each pectoral',
    layoutOrientation: 'horizontal',
    complexityLevel: 'high',
    preferredStyles: ['realism', 'japanese', 'neo_traditional', 'geometric', 'trash_polka'],
  },
  abdomen: {
    id: 'abdomen',
    label: 'abdomen / stomach',
    view: 'front',
    anatomyNote: 'Curved surface that stretches and compresses; central vertical axis',
    compositionHint: 'Vertical elongated panel following the torso; symmetrical designs centered on navel',
    layoutOrientation: 'vertical',
    complexityLevel: 'high',
    preferredStyles: ['geometric', 'japanese', 'dotwork', 'tribal'],
    cautionStyles: ['fine_line', 'watercolor'],
  },
  upper_back: {
    id: 'upper_back',
    label: 'upper back / shoulder blades',
    view: 'back',
    anatomyNote: 'Large flat canvas spanning shoulder blades; the largest single tattoo area on the body',
    compositionHint: 'Grand centered back-piece design; symmetrical composition anchored at spine; can span full shoulder width',
    layoutOrientation: 'free',
    complexityLevel: 'high',
    preferredStyles: ['japanese', 'realism', 'neo_traditional', 'geometric', 'trash_polka'],
  },
  lower_back: {
    id: 'lower_back',
    label: 'lower back',
    view: 'back',
    anatomyNote: 'Horizontal band above the hips; naturally symmetrical area',
    compositionHint: 'Wide horizontal symmetrical band design; centered on spine and spreading outward',
    layoutOrientation: 'horizontal',
    complexityLevel: 'moderate',
    preferredStyles: ['tribal', 'geometric', 'dotwork', 'neo_traditional'],
  },
  left_thigh: {
    id: 'left_thigh',
    label: 'left thigh',
    side: 'left',
    view: 'front',
    anatomyNote: 'Large cylindrical muscle area; one of the biggest and flattest canvases on the body',
    compositionHint: 'Large format vertical or wrap-around panel; great for detailed scenes or full compositions',
    layoutOrientation: 'vertical',
    complexityLevel: 'high',
    preferredStyles: ['realism', 'japanese', 'neo_traditional', 'geometric', 'watercolor'],
  },
  right_thigh: {
    id: 'right_thigh',
    label: 'right thigh',
    side: 'right',
    view: 'front',
    anatomyNote: 'Large cylindrical muscle area; one of the biggest and flattest canvases on the body',
    compositionHint: 'Large format vertical or wrap-around panel; great for detailed scenes or full compositions',
    layoutOrientation: 'vertical',
    complexityLevel: 'high',
    preferredStyles: ['realism', 'japanese', 'neo_traditional', 'geometric', 'watercolor'],
  },
  left_calf: {
    id: 'left_calf',
    label: 'left calf',
    side: 'left',
    view: 'back',
    anatomyNote: 'Diamond-shaped muscle, narrowing at ankle and knee; excellent vertical canvas',
    compositionHint: 'Tall vertical panel following the calf muscle contour; design should taper at top and bottom',
    layoutOrientation: 'vertical',
    complexityLevel: 'high',
    preferredStyles: ['japanese', 'realism', 'geometric', 'neo_traditional'],
  },
  right_calf: {
    id: 'right_calf',
    label: 'right calf',
    side: 'right',
    view: 'back',
    anatomyNote: 'Diamond-shaped muscle, narrowing at ankle and knee; excellent vertical canvas',
    compositionHint: 'Tall vertical panel following the calf muscle contour; design should taper at top and bottom',
    layoutOrientation: 'vertical',
    complexityLevel: 'high',
    preferredStyles: ['japanese', 'realism', 'geometric', 'neo_traditional'],
  },
  left_foot: {
    id: 'left_foot',
    label: 'left foot',
    side: 'left',
    view: 'front',
    anatomyNote: 'Long narrow surface with tendons; dorsum is the main canvas area; curves at arch',
    compositionHint: 'Elongated horizontal design following foot length; compact and bold works best',
    layoutOrientation: 'horizontal',
    complexityLevel: 'minimal',
    preferredStyles: ['geometric', 'fine_line', 'dotwork', 'tribal'],
    cautionStyles: ['realism', 'watercolor', 'trash_polka'],
  },
  right_foot: {
    id: 'right_foot',
    label: 'right foot',
    side: 'right',
    view: 'front',
    anatomyNote: 'Long narrow surface with tendons; dorsum is the main canvas area; curves at arch',
    compositionHint: 'Elongated horizontal design following foot length; compact and bold works best',
    layoutOrientation: 'horizontal',
    complexityLevel: 'minimal',
    preferredStyles: ['geometric', 'fine_line', 'dotwork', 'tribal'],
    cautionStyles: ['realism', 'watercolor', 'trash_polka'],
  },
  ribs_left: {
    id: 'ribs_left',
    label: 'left ribcage / side',
    side: 'left',
    view: 'both',
    anatomyNote: 'Long vertical surface between armpit and hip; highly curved and flexible; ribs create natural horizontal lines',
    compositionHint: 'Tall narrow vertical panel following the ribcage; design should flow top-to-bottom; elongated silhouettes work best',
    layoutOrientation: 'vertical',
    complexityLevel: 'moderate',
    preferredStyles: ['fine_line', 'geometric', 'japanese', 'dotwork'],
    cautionStyles: ['blackout', 'trash_polka'],
  },
  ribs_right: {
    id: 'ribs_right',
    label: 'right ribcage / side',
    side: 'right',
    view: 'both',
    anatomyNote: 'Long vertical surface between armpit and hip; highly curved and flexible; ribs create natural horizontal lines',
    compositionHint: 'Tall narrow vertical panel following the ribcage; design should flow top-to-bottom; elongated silhouettes work best',
    layoutOrientation: 'vertical',
    complexityLevel: 'moderate',
    preferredStyles: ['fine_line', 'geometric', 'japanese', 'dotwork'],
    cautionStyles: ['blackout', 'trash_polka'],
  },
};

/**
 * Core business logic service for tattoo design generation.
 * Handles prompt engineering and orchestrates the Gemini API calls.
 */
@Injectable()
export class TattooService {
  private readonly logger = new Logger(TattooService.name);

  constructor(
    private readonly geminiService: GeminiService,
    private readonly configService: ConfigService,
  ) {}

  /**
   * Orchestrates the generation of multiple tattoo design variants.
   * Optionally runs a pre-generation AI prompt optimization step.
   *
   * @param dto - Validated input data from the request
   * @returns GenerationResult with all generated designs and metadata
   */
  async generate(dto: GenerateTattooDto): Promise<GenerationResult> {
    const count =
      dto.count ?? this.configService.get<number>('GENERATION_COUNT', 2);
    // Default: optimizer is ON unless explicitly set to false
    const useOptimizer = dto.usePromptOptimizer !== false;
    const designs: GeneratedDesign[] = [];

    this.logger.log(
      `Starting generation of ${count} variant(s) – styles: [${dto.styles.join(', ')}], parts: [${dto.bodyParts.join(', ')}], optimizer: ${useOptimizer}`,
    );

    for (let i = 1; i <= count; i++) {
      const rawPrompt = this.buildPrompt(dto, i, count);

      let finalPrompt = rawPrompt;
      let wasOptimized = false;

      if (useOptimizer) {
        const optimizerResult = await this.geminiService.optimizePrompt(rawPrompt);
        finalPrompt = optimizerResult.optimizedPrompt;
        wasOptimized = optimizerResult.success;
        this.logger.debug(
          `Variant ${i}/${count} – optimizer ${wasOptimized ? 'succeeded' : 'fell back to raw prompt'}`,
        );
      }

      this.logger.debug(
        `Variant ${i}/${count} final prompt (first 120): ${finalPrompt.slice(0, 120)}...`,
      );

      const images = await this.geminiService.generateImages(finalPrompt, dto.model);

      if (images.length > 0) {
        designs.push({
          imageBase64: images[0],
          prompt: finalPrompt,
          originalPrompt: wasOptimized ? rawPrompt : undefined,
          wasOptimized,
          variantIndex: i,
        });
      } else {
        this.logger.warn(`Variant ${i} produced no image output`);
      }
    }

    return {
      designs,
      totalRequested: count,
      totalGenerated: designs.length,
    };
  }

  /**
   * Builds a detailed, structured prompt enriched with anatomical context,
   * composition hints, style-body-part compatibility notes, and strong
   * negative directives. Each variant gets a unique creative directive.
   *
   * @param dto - The validated user input
   * @param variantIndex - Current variant number (1-based)
   * @param totalVariants - Total number of variants being generated
   * @returns Fully constructed prompt string
   */
  buildPrompt(
    dto: GenerateTattooDto,
    variantIndex: number = 1,
    totalVariants: number = 1,
  ): string {
    const styleDescriptions = this.resolveStyles(dto.styles);
    const placementSection = this.buildPlacementSection(dto.bodyParts, dto.gender);
    const compatibilityNote = this.buildStyleCompatibilityNote(dto.styles, dto.bodyParts);
    const variantDirective = this.getVariantDirective(variantIndex, totalVariants);

    const lines: string[] = [
      `Professional tattoo design artwork, isolated on a pure white background.`,
      ``,
      `STYLE: ${styleDescriptions}`,
      ``,
      placementSection,
      ``,
    ];

    if (compatibilityNote) {
      lines.push(`STYLE–PLACEMENT GUIDANCE: ${compatibilityNote}`);
      lines.push(``);
    }

    if (dto.description.trim()) {
      lines.push(`MOTIF: ${dto.description.trim()}`);
      lines.push(``);
    }

    lines.push(
      `COMPOSITION REQUIREMENTS:`,
      `- Design shape and proportions must suit the placement area described above`,
      `- High detail and crisp linework appropriate for the complexity level stated`,
      `- Clear focal point with balanced negative space`,
      `- Design must work as a standalone tattoo flash piece`,
      ``,
      `TECHNICAL QUALITY:`,
      `- White or transparent background only`,
      `- No skin, no body parts, no human anatomy visible in the image`,
      `- No text, no numbers, no watermarks, no borders, no frames`,
      `- No photo-realistic skin texture – this is a tattoo stencil/flash artwork`,
      `- Ready-to-tattoo stencil quality, print-ready`,
      ``,
      `CREATIVE DIRECTION: ${variantDirective}`,
    );

    return lines.join('\n');
  }

  /**
   * Builds a comprehensive placement section including anatomy and composition hints.
   */
  private buildPlacementSection(partIds: string[], gender: string): string {
    if (partIds.length === 0) {
      return `PLACEMENT: Unspecified body area. Create a versatile standalone design.`;
    }

    const parts = partIds.map((id) => BODY_PART_LABELS[id]).filter(Boolean);
    if (parts.length === 0) {
      return `PLACEMENT: ${partIds.map((id) => id.replace(/_/g, ' ')).join(', ')}`;
    }

    const labelList = parts.map((p) => p.label).join(', ');

    if (parts.length === 1) {
      const p = parts[0];
      return [
        `PLACEMENT: Designed for the **${p.label}** of a ${gender} person.`,
        `  Anatomy: ${p.anatomyNote}`,
        `  Composition: ${p.compositionHint}`,
        `  Layout orientation: ${p.layoutOrientation}`,
        `  Detail complexity suitable for this area: ${p.complexityLevel}`,
      ].join('\n');
    }

    // Multiple body parts: use first as primary, others as secondary
    const primary = parts[0];
    const secondaryLabels = parts.slice(1).map((p) => p.label).join(', ');
    // Choose highest complexity
    const complexityOrder = { minimal: 0, moderate: 1, high: 2 };
    const maxComplexity = parts.reduce((best, p) =>
      complexityOrder[p.complexityLevel] > complexityOrder[best.complexityLevel] ? p : best,
    );

    return [
      `PLACEMENT: Multi-area design for ${labelList} of a ${gender} person.`,
      `  Primary placement: ${primary.label} – ${primary.anatomyNote}`,
      `  Additional areas: ${secondaryLabels}`,
      `  Primary composition: ${primary.compositionHint}`,
      `  Layout orientation: ${primary.layoutOrientation}`,
      `  Detail complexity suitable for this area: ${maxComplexity.complexityLevel}`,
    ].join('\n');
  }

  /**
   * Builds a style-to-body-part compatibility note to guide the AI
   * toward the best rendering approach for the given combination.
   */
  private buildStyleCompatibilityNote(
    styleIds: string[],
    partIds: string[],
  ): string {
    const notes: string[] = [];

    for (const partId of partIds) {
      const part = BODY_PART_LABELS[partId];
      if (!part) continue;

      for (const styleId of styleIds) {
        if (part.cautionStyles?.includes(styleId)) {
          const styleName = STYLE_PROMPT_MAP[styleId]?.name ?? styleId;
          notes.push(
            `Note: ${styleName} on the ${part.label} requires simplified, bolder elements (fine details fade in high-movement or curved areas)`,
          );
        }
        if (part.preferredStyles?.includes(styleId)) {
          const styleName = STYLE_PROMPT_MAP[styleId]?.name ?? styleId;
          notes.push(
            `${styleName} works excellently on the ${part.label} – maximize the characteristic elements of this style`,
          );
        }
      }
    }

    return notes.join('. ');
  }

  /**
   * Resolves style IDs to their detailed prompt keyword strings.
   * Falls back to the raw ID if unknown.
   */
  private resolveStyles(styleIds: string[]): string {
    if (styleIds.length === 0) {
      return 'Fine line black and grey tattoo style';
    }
    return styleIds
      .map((id) => STYLE_PROMPT_MAP[id]?.promptKeywords ?? id)
      .join('. Combined with: ');
  }

  /**
   * Returns a unique creative and compositional directive for each variant
   * to ensure meaningful visual diversity across generated designs.
   */
  private getVariantDirective(index: number, total: number): string {
    const directives = [
      'Classic and balanced composition – timeless centering, clean focal point, harmonious negative space distribution.',
      'Bold and dramatic interpretation – strong contrast, dominant forms, high visual impact, asymmetric tension.',
      'Intricate and maximalist version – push complexity to its limit for this placement, rich texture and layering.',
      'Minimalist and refined take – strip to the essential, elegant simplicity, bold single focal element.',
    ];
    if (total === 1) {
      return 'Create the single most compelling, well-composed, and placement-appropriate interpretation possible.';
    }
    return (
      directives[(index - 1) % directives.length] +
      ` (Variant ${index} of ${total} – ensure this is visually distinct from all other variants.)`
    );
  }

  /**
   * Returns all available tattoo styles with metadata.
   */
  getAvailableStyles(): StyleInfo[] {
    return Object.values(STYLE_PROMPT_MAP);
  }

  /**
   * Returns all available body parts with metadata.
   */
  getAvailableBodyParts(): BodyPartInfo[] {
    return Object.values(BODY_PART_LABELS);
  }
}

