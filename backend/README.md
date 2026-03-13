
# Synk – Backend

NestJS REST API for the Synk tattoo design generator. Handles prompt engineering, AI Prompt Optimizer, and image generation via the Google Gemini and Imagen APIs.

---

## Tech Stack

| | |
|---|---|
| **Runtime** | Node.js 20, TypeScript |
| **Framework** | NestJS |
| **AI SDK** | `@google/genai` |
| **Validation** | `class-validator` / `class-transformer` |
| **Config** | `@nestjs/config` + Joi schema validation |

---

## Getting Started

```bash
# Install dependencies
npm install

# Development (watch mode)
npm run start:dev

# Production build
npm run build && npm run start:prod
```

Requires a `backend/.env` file – see `.env.example`.

---

## API Endpoints

All routes are prefixed with `/api`.

| Method | Path | Description |
|---|---|---|
| `POST` | `/tattoo/generate` | Generate tattoo design variants |
| `GET` | `/tattoo/styles` | List available tattoo styles |
| `GET` | `/tattoo/models` | List available AI models |
| `GET` | `/tattoo/body-parts` | List available body part placements |

### POST `/tattoo/generate`

**Request body:**

```json
{
  "bodyParts": ["left_forearm"],
  "styles": ["fine_line", "geometric"],
  "description": "A wolf surrounded by geometric shapes",
  "gender": "male",
  "count": 2,
  "model": "imagen-4.0-generate-001",
  "usePromptOptimizer": true
}
```

| Field | Type | Required | Description |
|---|---|---|---|
| `bodyParts` | `string[]` | ✓ | Body part IDs (see `/tattoo/body-parts`) |
| `styles` | `string[]` | ✓ | Style IDs (see `/tattoo/styles`) |
| `description` | `string` | ✓ | Free-text motif description (max. 500 chars) |
| `gender` | `"male" \| "female"` | ✓ | Body type for anatomical context |
| `count` | `number` | – | Number of variants to generate (1–4, default: `GENERATION_COUNT`) |
| `model` | `string` | – | Model override (default: `GEMINI_MODEL`) |
| `usePromptOptimizer` | `boolean` | – | Enable AI prompt optimizer (default: `true`) |

---

## Architecture

```
src/
├── app.module.ts               Root module – ConfigModule + Joi validation
├── main.ts                     Bootstrap – CORS, global ValidationPipe, port
└── tattoo/
    ├── tattoo.module.ts        Feature module
    ├── tattoo.controller.ts    REST layer – request/response mapping
    ├── tattoo.service.ts       Core logic – prompt engineering, optimizer orchestration
    ├── gemini.service.ts       AI layer – Gemini & Imagen API integration
    ├── tattoo.types.ts         Shared TypeScript interfaces
    └── dto/
        └── generate-tattoo.dto.ts   Validated request DTO
```

### Request Flow

```
POST /tattoo/generate
    ↓
TattooController          Validates DTO, delegates to service
    ↓
TattooService.generate()  Builds structured prompt with anatomical hints,
                          style keywords and composition guidance
    ↓  (if usePromptOptimizer = true)
GeminiService.optimizePrompt()   gemini-2.5-flash-lite refines the prompt
    ↓                            for best image generation results (~200–500ms)
GeminiService.generateImages()   Routes to Gemini or Imagen endpoint
    ↓                            based on model prefix (imagen-* → :predict)
GenerationResult          Returns base64 images + prompt metadata
```

---

## AI Models

| Model ID | Endpoint | Notes |
|---|---|---|
| `gemini-2.5-flash-image` | `generateContent` | Default – fast & stable |
| `imagen-4.0-generate-001` | `:predict` | Imagen 4 – dedicated image model |
| `imagen-4.0-ultra-generate-001` | `:predict` | Imagen 4 Ultra – highest quality |
| `gemini-3.1-flash-image-preview` | `generateContent` | Latest Gemini preview |
| `gemini-3-pro-image-preview` | `generateContent` | Highest Gemini quality |

> `imagen-*` models are automatically routed to the REST `:predict` endpoint. All others use the `@google/genai` SDK.

---

## Environment Variables

See `.env.example` for the full reference.

```env
GEMINI_API_KEY=          # Required – get at aistudio.google.com
GEMINI_MODEL=            # Default image generation model
GENERATION_COUNT=2       # Default variant count (1–4)
PORT=3000
FRONTEND_URL=            # Allowed CORS origin
NODE_ENV=development
```

---

## Scripts

```bash
npm run start:dev   # Watch mode (development)
npm run start:prod  # Production
npm run build       # Compile TypeScript
npm run lint        # ESLint
npm run test        # Unit tests
npm run test:e2e    # End-to-end tests
npm run test:cov    # Coverage report
```
