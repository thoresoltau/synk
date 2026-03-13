# 🎨 Synk

AI-powered web application for planning and visualising tattoo ideas, driven by the Google Gemini and Imagen APIs.

## Tech Stack

| Area | Technology |
|---|---|
| **Frontend** | React 18, TypeScript, Vite, TailwindCSS (Dark Mode) |
| **Backend** | NestJS, TypeScript |
| **AI – Image Generation** | Google Gemini API / Imagen 4 (`@google/genai`) |
| **AI – Prompt Optimizer** | Gemini 2.5 Flash Lite (text model, pre-generation step) |
| **Container** | Docker & Docker Compose |

---

## Quick Start

### Prerequisites

- Node.js 20+
- Docker & Docker Compose (for containerised operation)
- Google Gemini API Key → [aistudio.google.com](https://aistudio.google.com/)

### 1. Configuration

```bash
# Create backend .env and add your API key
cp backend/.env.example backend/.env
# → Set GEMINI_API_KEY=your_key_here

# Frontend .env (optional, defaults work out of the box)
cp frontend/.env.example frontend/.env
```

### 2a. Start with Docker (recommended)

```bash
docker compose up --build
```

→ App available at **http://localhost**

### 2b. Local development (without Docker)

```bash
# Terminal 1 – Backend
cd backend
npm install
npm run start:dev

# Terminal 2 – Frontend
cd frontend
npm install
npm run dev
```

→ Frontend: **http://localhost:5173**  
→ Backend API: **http://localhost:3000/api**

---

## Features

| Feature | Description |
|---|---|
| 🧍 **Body Map** | Interactive SVG body map – select placement areas by clicking |
| 🎨 **Style Selector** | 12 tattoo styles: Watercolor, Fine Line, Dotwork, Japanese, Realism, … |
| ✍️ **Free-text Description** | Detailed motif description (max. 500 characters) |
| ♂♀ **Body Type** | Male / Female for prompt context and body map rendering |
| 🪄 **AI Prompt Optimizer** | Optional pre-generation step: Gemini 2.5 Flash Lite refines the prompt based on motif, style and anatomical placement before image generation |
| 🤖 **AI Generation** | 1–4 design variants via Gemini or Imagen API |
| 🔍 **Lightbox** | Full-screen preview with keyboard navigation and prompt inspector |
| 📥 **Download** | Save designs as PNG (individually or all at once) |
| ⚙️ **Model Selection** | Switch between image generation models in the settings panel |

---

## Available Image Generation Models

| Model | Description |
|---|---|
| `gemini-2.5-flash-image` | Fast & stable – recommended for all styles (default) |
| `imagen-4.0-generate-001` | **Imagen 4** – Google's dedicated image model, very high quality |
| `imagen-4.0-ultra-generate-001` | **Imagen 4 Ultra** – highest quality, ideal for Realism & Fine Line |
| `gemini-3.1-flash-image-preview` | Latest Gemini preview model – fast with enhanced quality |
| `gemini-3-pro-image-preview` | Highest Gemini quality – supports up to 4K |

> **Note:** Imagen models use a different API endpoint (`:predict`) and are routed automatically by the backend.

---

## API Endpoints

```
POST /api/tattoo/generate    Generate tattoo design variants
GET  /api/tattoo/styles      List available tattoo styles
GET  /api/tattoo/models      List available AI models
GET  /api/tattoo/body-parts  List available body part placements
```

### POST `/api/tattoo/generate` – Request Body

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

---

## Configuration

### Backend (`backend/.env`)

```env
GEMINI_API_KEY=your_api_key          # Required
GEMINI_MODEL=gemini-2.5-flash-image  # Default image generation model
GENERATION_COUNT=2                   # Default number of variants (1–4)
PORT=3000
FRONTEND_URL=http://localhost:5173
NODE_ENV=development
```

### Frontend (`frontend/.env`)

```env
# Leave empty when running via Docker (Nginx proxies /api/ internally)
# Set to http://localhost:3000 for local development without Docker
VITE_API_BASE_URL=
```

---

## Project Structure

```
synk/
├── docker-compose.yml
├── README.md
├── backend/                        NestJS API
│   ├── src/
│   │   ├── app.module.ts           Root module (ConfigModule + Joi validation)
│   │   ├── main.ts                 Bootstrap (CORS, ValidationPipe)
│   │   └── tattoo/
│   │       ├── tattoo.module.ts
│   │       ├── tattoo.controller.ts    REST endpoints
│   │       ├── tattoo.service.ts       Prompt engineering + optimizer orchestration
│   │       ├── gemini.service.ts       Gemini & Imagen API integration
│   │       ├── tattoo.types.ts         Shared TypeScript types
│   │       └── dto/
│   │           └── generate-tattoo.dto.ts
│   └── Dockerfile
└── frontend/                       React App
    ├── src/
    │   ├── App.tsx                 Root component (dark mode layout)
    │   ├── components/
    │   │   ├── BodyMap/            Interactive SVG body map
    │   │   ├── StyleSelector/      Style selection grid
    │   │   ├── TattooForm/         Form + generate button
    │   │   ├── ResultGallery/      Image grid + lightbox + download
    │   │   └── SettingsPanel/      Model selection + optimizer toggle
    │   ├── store/
    │   │   └── useTattooStore.ts   Zustand store (persisted: gender, model, styles, optimizer)
    │   ├── hooks/
    │   │   └── useTattooGenerator.ts   API orchestration hook
    │   ├── api/
    │   │   └── tattooApi.ts        Axios client
    │   └── types/
    │       └── tattoo.types.ts
    ├── nginx.conf                  SPA routing + API proxy
    └── Dockerfile                  Multi-stage (Vite build → Nginx)
```

---

## Security

- API key is **never** exposed to the frontend – exclusively stored in `backend/.env`
- All `.env` files are excluded via `.gitignore`
- Input validation via `class-validator` DTOs in the backend
- CORS restricted to configured origins
