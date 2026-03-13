import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import * as Joi from 'joi';
import { TattooModule } from './tattoo/tattoo.module';

/**
 * Root application module.
 * Configures global ConfigModule with Joi validation schema.
 */
@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env'],
      cache: true,
      validationSchema: Joi.object({
        GEMINI_API_KEY: Joi.string().required(),
        GEMINI_MODEL: Joi.string().default(
          'gemini-2.0-flash-preview-image-generation',
        ),
        GENERATION_COUNT: Joi.number().min(1).max(4).default(2),
        PORT: Joi.number().port().default(3000),
        FRONTEND_URL: Joi.string().default('http://localhost:5173'),
        NODE_ENV: Joi.string()
          .valid('development', 'production', 'test')
          .default('development'),
      }),
      validationOptions: {
        // Shell- und NVM-Variablen aus process.env müssen toleriert werden
        allowUnknown: true,
        abortEarly: true,
      },
    }),
    TattooModule,
  ],
})
export class AppModule {}
