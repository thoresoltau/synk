import {
  Injectable,
  Logger,
  InternalServerErrorException,
  BadRequestException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { GoogleGenAI, Modality } from '@google/genai';
import { PromptOptimizerResult } from './tattoo.types';

/** Fast, cost-efficient text model used exclusively for prompt optimization */
const OPTIMIZER_MODEL = 'gemini-2.5-flash-lite';

/** System instruction for the prompt optimizer */
const OPTIMIZER_SYSTEM_INSTRUCTION = `You are an expert tattoo artist and AI image-generation prompt engineer.
Your task is to take a structured tattoo design brief and rewrite it into a single, highly optimized prompt for an AI image generation model.

Rules:
1. Output ONLY the final prompt string – no explanations, no markdown, no labels.
2. Keep the user's original motif intent fully intact – never change the subject or theme.
3. Integrate anatomical placement context: think about the shape, surface curvature, and dimensions of the body part, and choose the best composition (wrap-around band, vertical panel, cap shape, radial mandala, etc.).
4. Add style-specific technical keywords that maximise quality for the given tattoo style.
5. Add negative-prompt style exclusions at the end, prefixed with "Avoid:".
6. The prompt should be dense, specific, and max 350 words.
7. Always end with: "Professional tattoo flash artwork. White background. No skin. No body parts in image. No text. No watermarks."`;

/** Models that use the Imagen predict endpoint instead of generateContent */
const IMAGEN_MODEL_PREFIX = 'imagen-';

/**
 * Service responsible for communicating with the Google Gemini API.
 * Handles image generation requests and error handling.
 */
@Injectable()
export class GeminiService {
  private readonly logger = new Logger(GeminiService.name);
  private readonly client: GoogleGenAI;
  private readonly defaultModel: string;
  private readonly apiKey: string;

  constructor(private readonly configService: ConfigService) {
    const apiKey = this.configService.get<string>('GEMINI_API_KEY');
    if (!apiKey) {
      throw new Error('GEMINI_API_KEY is not configured');
    }
    this.apiKey = apiKey;
    this.client = new GoogleGenAI({ apiKey });
    this.defaultModel = this.configService.get<string>(
      'GEMINI_MODEL',
      'gemini-2.5-flash-image',
    );
  }

  /**
   * Generates tattoo design images based on the provided prompt.
   * Automatically routes to the correct API (Gemini or Imagen) based on the model name.
   *
   * @param prompt - The detailed prompt describing the tattoo design
   * @param model - Optional model override; falls back to GEMINI_MODEL env var
   * @returns Array of base64-encoded PNG image strings
   * @throws InternalServerErrorException on API failure
   * @throws BadRequestException when content is blocked by safety filters
   */
  async generateImages(prompt: string, model?: string): Promise<string[]> {
    const targetModel = model ?? this.defaultModel;

    // Route to Imagen API for imagen-* models
    if (targetModel.startsWith(IMAGEN_MODEL_PREFIX)) {
      return this.generateWithImagen(prompt, targetModel);
    }

    return this.generateWithGemini(prompt, targetModel);
  }

  /**
   * Generates images using the Gemini generateContent API.
   */
  private async generateWithGemini(prompt: string, model: string): Promise<string[]> {
    this.logger.log(`Generating tattoo image with Gemini model: ${model}`);

    try {
      const response = await this.client.models.generateContent({
        model,
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        config: {
          responseModalities: [Modality.IMAGE, Modality.TEXT],
          temperature: 1.0,
          imageConfig: {
            aspectRatio: '1:1',
          },
        },
      });

      const images: string[] = [];

      if (!response.candidates || response.candidates.length === 0) {
        this.logger.warn('No candidates returned from Gemini API');
        return images;
      }

      for (const candidate of response.candidates) {
        if (!candidate.content?.parts) continue;
        for (const part of candidate.content.parts) {
          if (part.inlineData?.data) {
            images.push(part.inlineData.data);
          }
        }
      }

      this.logger.log(`Successfully generated ${images.length} image(s)`);
      return images;
    } catch (error: unknown) {
      this.handleApiError(error);
    }
  }

  /**
   * Generates images using the Imagen predict API.
   * Uses the REST endpoint directly as the @google/genai SDK does not yet
   * expose the Imagen predict method.
   *
   * @param prompt - The image generation prompt
   * @param model - The Imagen model ID (e.g. imagen-4.0-generate-001)
   * @returns Array of base64-encoded image strings
   */
  private async generateWithImagen(prompt: string, model: string): Promise<string[]> {
    this.logger.log(`Generating tattoo image with Imagen model: ${model}`);

    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:predict?key=${this.apiKey}`;

    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          instances: [{ prompt }],
          parameters: {
            sampleCount: 1,
            aspectRatio: '1:1',
            safetyFilterLevel: 'block_few',
            personGeneration: 'dont_allow',
          },
        }),
      });

      if (!res.ok) {
        const errBody = await res.text();
        this.logger.error(`Imagen API error ${res.status}: ${errBody}`);

        if (res.status === 400 || res.status === 403) {
          throw new BadRequestException(
            'The request was blocked by Imagen safety filters. Please adjust your description.',
          );
        }
        if (res.status === 429) {
          throw new InternalServerErrorException(
            'API rate limit reached. Please wait a moment and try again.',
          );
        }
        throw new InternalServerErrorException(
          `Imagen API error ${res.status}: ${errBody.slice(0, 200)}`,
        );
      }

      const data = (await res.json()) as {
        predictions?: Array<{ bytesBase64Encoded?: string; mimeType?: string }>;
      };

      const images = (data.predictions ?? [])
        .map((p) => p.bytesBase64Encoded)
        .filter((b): b is string => !!b);

      this.logger.log(`Imagen: successfully generated ${images.length} image(s)`);
      return images;
    } catch (error: unknown) {
      if (
        error instanceof BadRequestException ||
        error instanceof InternalServerErrorException
      ) {
        throw error;
      }
      this.handleApiError(error);
    }
  }

  /**
   * Centralised error handler for API errors.
   */
  private handleApiError(error: unknown): never {
    const err = error as { message?: string; status?: number };
    this.logger.error(`API error: ${err.message ?? String(error)}`);

    if (err.message?.includes('SAFETY') || err.message?.includes('blocked')) {
      throw new BadRequestException(
        'The request was blocked by content safety filters. Please adjust your description.',
      );
    }
    if (err.status === 429) {
      throw new InternalServerErrorException(
        'API rate limit reached. Please wait a moment and try again.',
      );
    }
    throw new InternalServerErrorException(
      `Failed to generate tattoo designs: ${err.message ?? 'Unknown error'}`,
    );
  }

  /**
   * Uses a fast Gemini text model to optimize a structured tattoo prompt
   * for best possible image generation results.
   *
   * @param rawPrompt - The structured prompt built by TattooService.buildPrompt()
   * @returns PromptOptimizerResult with the optimized prompt and metadata
   */
  async optimizePrompt(rawPrompt: string): Promise<PromptOptimizerResult> {
    const startTime = Date.now();
    this.logger.log(`[PromptOptimizer] Starting optimization with model: ${OPTIMIZER_MODEL}`);

    try {
      const response = await this.client.models.generateContent({
        model: OPTIMIZER_MODEL,
        contents: [
          {
            role: 'user',
            parts: [
              {
                text: `Optimize this tattoo design brief into the best possible image generation prompt:\n\n${rawPrompt}`,
              },
            ],
          },
        ],
        config: {
          systemInstruction: OPTIMIZER_SYSTEM_INSTRUCTION,
          temperature: 0.7,
          maxOutputTokens: 512,
        },
      });

      const optimizedText =
        response.candidates?.[0]?.content?.parts?.[0]?.text?.trim() ?? '';

      const elapsed = Date.now() - startTime;
      this.logger.log(`[PromptOptimizer] Completed in ${elapsed}ms`);

      if (elapsed > 800) {
        this.logger.warn(
          `[PromptOptimizer] Optimization took ${elapsed}ms – exceeds 800ms threshold`,
        );
      }

      if (!optimizedText) {
        this.logger.warn('[PromptOptimizer] Empty response – falling back to original prompt');
        return { optimizedPrompt: rawPrompt, originalPrompt: rawPrompt, success: false };
      }

      this.logger.debug(
        `[PromptOptimizer] Original (first 80 chars): ${rawPrompt.slice(0, 80)}...`,
      );
      this.logger.debug(
        `[PromptOptimizer] Optimized (first 80 chars): ${optimizedText.slice(0, 80)}...`,
      );

      return {
        optimizedPrompt: optimizedText,
        originalPrompt: rawPrompt,
        success: true,
      };
    } catch (error: unknown) {
      const err = error as { message?: string };
      this.logger.error(
        `[PromptOptimizer] Failed: ${err.message ?? String(error)} – falling back to original prompt`,
      );
      return { optimizedPrompt: rawPrompt, originalPrompt: rawPrompt, success: false };
    }
  }

  /**
   * Returns the list of available models for image generation.
   */
  getAvailableModels(): Array<{ id: string; name: string; description: string }> {
    return [
      {
        id: 'gemini-2.5-flash-image',
        name: 'Gemini 2.5 Flash Image',
        description: 'Fast & stable. Recommended for all styles.',
      },
      {
        id: 'imagen-4.0-generate-001',
        name: 'Imagen 4',
        description: "Google's dedicated image generation model – very high image quality, sharp details.",
      },
      {
        id: 'imagen-4.0-ultra-generate-001',
        name: 'Imagen 4 Ultra',
        description: 'Highest image quality – ideal for Realism & Fine Line. Slightly slower.',
      },
      {
        id: 'gemini-3.1-flash-image-preview',
        name: 'Gemini 3.1 Flash Image Preview',
        description: 'Latest preview model – fast with enhanced quality.',
      },
      {
        id: 'gemini-3-pro-image-preview',
        name: 'Gemini 3 Pro Image Preview',
        description: 'Highest Gemini quality – supports up to 4K.',
      },
    ];
  }
}

