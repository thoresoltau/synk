import {
  IsArray,
  IsBoolean,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  MaxLength,
  Min,
  Max,
  ArrayMinSize,
} from 'class-validator';

/**
 * Data Transfer Object for tattoo generation requests.
 * All fields are validated using class-validator decorators.
 */
export class GenerateTattooDto {
  /**
   * List of selected body part identifiers.
   * Example: ['left_upper_arm', 'right_shoulder']
   */
  @IsArray()
  @IsString({ each: true })
  @ArrayMinSize(0)
  bodyParts: string[];

  /**
   * List of selected tattoo style identifiers.
   * Example: ['watercolor', 'fine_line']
   */
  @IsArray()
  @IsString({ each: true })
  @ArrayMinSize(0)
  styles: string[];

  /**
   * Free-text description of the desired tattoo motif.
   * Maximum 500 characters.
   */
  @IsString()
  @MaxLength(500)
  description: string;

  /**
   * Gender of the person for body context and body map rendering.
   */
  @IsEnum(['male', 'female'])
  gender: 'male' | 'female';

  /**
   * Number of design variants to generate (1–4).
   * Defaults to the GENERATION_COUNT environment variable.
   */
  @IsInt()
  @Min(1)
  @Max(4)
  @IsOptional()
  count?: number;

  /**
   * Optional override for the Gemini model to use.
   * If not provided, falls back to the GEMINI_MODEL environment variable.
   */
  @IsString()
  @IsOptional()
  model?: string;

  /**
   * Whether to use the AI-powered prompt optimizer before image generation.
   * Uses a fast text model (gemini-2.0-flash-lite) to enhance the prompt
   * with anatomical, compositional, and style-specific improvements.
   * Defaults to true.
   */
  @IsBoolean()
  @IsOptional()
  usePromptOptimizer?: boolean;
}

