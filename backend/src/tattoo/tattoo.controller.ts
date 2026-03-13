import {
  Controller,
  Post,
  Get,
  Body,
  HttpCode,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { TattooService } from './tattoo.service';
import { GeminiService } from './gemini.service';
import { GenerateTattooDto } from './dto/generate-tattoo.dto';
import {
  GenerationResult,
  ModelInfo,
  StyleInfo,
  BodyPartInfo,
} from './tattoo.types';

/**
 * REST controller for all tattoo-related API endpoints.
 * Base path: /api/tattoo
 */
@Controller('tattoo')
export class TattooController {
  private readonly logger = new Logger(TattooController.name);

  constructor(
    private readonly tattooService: TattooService,
    private readonly geminiService: GeminiService,
  ) {}

  /**
   * Generate tattoo design variants based on user configuration.
   *
   * POST /api/tattoo/generate
   *
   * @param dto - Validated generation parameters
   * @returns GenerationResult with base64-encoded design images
   */
  @Post('generate')
  @HttpCode(HttpStatus.OK)
  async generate(@Body() dto: GenerateTattooDto): Promise<GenerationResult> {
    this.logger.log(
      `Generation request received – styles: [${dto.styles.join(', ')}], gender: ${dto.gender}`,
    );
    return this.tattooService.generate(dto);
  }

  /**
   * Get the list of available AI models for image generation.
   *
   * GET /api/tattoo/models
   *
   * @returns Array of model information objects
   */
  @Get('models')
  getModels(): { models: ModelInfo[] } {
    return { models: this.geminiService.getAvailableModels() };
  }

  /**
   * Get the list of available tattoo styles.
   *
   * GET /api/tattoo/styles
   *
   * @returns Array of style information objects
   */
  @Get('styles')
  getStyles(): { styles: StyleInfo[] } {
    return { styles: this.tattooService.getAvailableStyles() };
  }

  /**
   * Get the list of available body parts for placement selection.
   *
   * GET /api/tattoo/body-parts
   *
   * @returns Array of body part information objects
   */
  @Get('body-parts')
  getBodyParts(): { bodyParts: BodyPartInfo[] } {
    return { bodyParts: this.tattooService.getAvailableBodyParts() };
  }
}

