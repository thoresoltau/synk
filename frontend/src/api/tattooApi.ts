import axios from 'axios';
import type {
  GenerateTattooRequest,
  GenerationResult,
  ModelInfo,
  StyleInfo,
  BodyPartInfo,
} from '../types/tattoo.types';

/**
 * Axios instance pre-configured with the backend base URL.
 * The base URL is read from the Vite environment variable VITE_API_BASE_URL.
 */
const apiClient = axios.create({
  baseURL: `${import.meta.env.VITE_API_BASE_URL || ''}/api`,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 120_000, // 2 minutes – image generation can be slow
});

/**
 * Generate tattoo design variants by sending configuration to the backend.
 *
 * @param request - The full user configuration (styles, body parts, description, etc.)
 * @returns A GenerationResult containing all generated design images
 */
export async function generateTattoo(
  request: GenerateTattooRequest,
): Promise<GenerationResult> {
  const { data } = await apiClient.post<GenerationResult>(
    '/tattoo/generate',
    request,
  );
  return data;
}

/**
 * Fetch the list of available AI models from the backend.
 *
 * @returns Array of ModelInfo objects
 */
export async function fetchModels(): Promise<ModelInfo[]> {
  const { data } = await apiClient.get<{ models: ModelInfo[] }>(
    '/tattoo/models',
  );
  return data.models;
}

/**
 * Fetch the list of available tattoo styles from the backend.
 *
 * @returns Array of StyleInfo objects
 */
export async function fetchStyles(): Promise<StyleInfo[]> {
  const { data } = await apiClient.get<{ styles: StyleInfo[] }>(
    '/tattoo/styles',
  );
  return data.styles;
}

/**
 * Fetch the list of available body parts from the backend.
 *
 * @returns Array of BodyPartInfo objects
 */
export async function fetchBodyParts(): Promise<BodyPartInfo[]> {
  const { data } = await apiClient.get<{ bodyParts: BodyPartInfo[] }>(
    '/tattoo/body-parts',
  );
  return data.bodyParts;
}

export default apiClient;

