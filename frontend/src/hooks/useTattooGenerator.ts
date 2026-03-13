import { useCallback } from 'react';
import toast from 'react-hot-toast';
import { generateTattoo } from '../api/tattooApi';
import { useTattooStore } from '../store/useTattooStore';
import type { GenerateTattooRequest } from '../types/tattoo.types';

/**
 * Custom hook that orchestrates tattoo generation.
 * Reads current config from the global store, calls the API,
 * and writes results (or errors) back to the store.
 *
 * @returns `generate` function and derived state flags
 */
export function useTattooGenerator() {
  const {
    bodyParts,
    styles,
    description,
    gender,
    count,
    selectedModel,
    usePromptOptimizer,
    isLoading,
    results,
    setLoading,
    setError,
    setResults,
    clearResults,
  } = useTattooStore();

  const generate = useCallback(async () => {
    // Require at least a description or a style
    if (!description.trim() && styles.length === 0) {
      toast.error('Please enter a description or select at least one style.');
      return;
    }

    setLoading(true);
    setError(null);
    clearResults();

    const toastId = toast.loading(`Generating ${count} tattoo design${count !== 1 ? 's' : ''} …`);

    try {
      const request: GenerateTattooRequest = {
        bodyParts,
        styles,
        description,
        gender,
        count,
        model: selectedModel,
        usePromptOptimizer,
      };

      const result = await generateTattoo(request);

      if (result.designs.length === 0) {
        toast.error('The AI returned no images. Please try again.', {
          id: toastId,
        });
        setError('No designs generated.');
        return;
      }

      setResults(result.designs);
      toast.success(
        `${result.totalGenerated} of ${result.totalRequested} design${result.totalRequested !== 1 ? 's' : ''} successfully generated!`,
        { id: toastId, duration: 4000 },
      );
    } catch (err: unknown) {
      const message =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message ??
        (err as Error)?.message ??
        'Unknown error';

      setError(message);
      toast.error(`Error: ${message}`, { id: toastId, duration: 6000 });
    } finally {
      setLoading(false);
    }
  }, [
    bodyParts,
    styles,
    description,
    gender,
    count,
    selectedModel,
    usePromptOptimizer,
    setLoading,
    setError,
    setResults,
    clearResults,
  ]);

  const canGenerate =
    !isLoading && (description.trim().length > 0 || styles.length > 0);

  return { generate, isLoading, canGenerate, results };
}

