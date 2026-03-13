import { Module } from '@nestjs/common';
import { TattooController } from './tattoo.controller';
import { TattooService } from './tattoo.service';
import { GeminiService } from './gemini.service';

/**
 * Feature module for all tattoo generation functionality.
 * Encapsulates controller, service, and Gemini API integration.
 */
@Module({
  controllers: [TattooController],
  providers: [TattooService, GeminiService],
})
export class TattooModule {}

