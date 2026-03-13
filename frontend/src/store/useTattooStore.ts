import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { TattooStore, Gender, GeneratedDesign } from '../types/tattoo.types';

/**
 * Global Zustand store for Synk.
 * User preferences (gender, count, model) are persisted to localStorage.
 * Results and loading state are session-only (not persisted).
 */
export const useTattooStore = create<TattooStore>()(
  persist(
    (set, get) => ({
      // ── Initial state ────────────────────────────────────────────────────
      bodyParts: [] as string[],
      styles: [] as string[],
      description: '',
      gender: 'male' as Gender,
      count: 2,
      selectedModel: 'gemini-2.5-flash-image',
      usePromptOptimizer: true as boolean,
      isLoading: false as boolean,
      error: null as string | null,
      results: [] as GeneratedDesign[],
      sessionHistory: [] as GeneratedDesign[][],

      // ── Body parts actions ───────────────────────────────────────────────
      setBodyParts: (parts) => set({ bodyParts: parts }),

      toggleBodyPart: (partId) => {
        const current = get().bodyParts;
        const next = current.includes(partId)
          ? current.filter((p) => p !== partId)
          : [...current, partId];
        set({ bodyParts: next });
      },

      // ── Style actions ────────────────────────────────────────────────────
      setStyles: (styles) => set({ styles }),

      toggleStyle: (styleId) => {
        const current = get().styles;
        const next = current.includes(styleId)
          ? current.filter((s) => s !== styleId)
          : [...current, styleId];
        set({ styles: next });
      },

      // ── Field setters ────────────────────────────────────────────────────
      setDescription: (description) => set({ description }),
      setGender: (gender: Gender) => set({ gender }),
      setCount: (count) => set({ count }),
      setSelectedModel: (model) => set({ selectedModel: model }),
      setUsePromptOptimizer: (value) => set({ usePromptOptimizer: value }),

      // ── UI state ─────────────────────────────────────────────────────────
      setLoading: (loading) => set({ isLoading: loading }),
      setError: (error) => set({ error }),

      // ── Result actions ───────────────────────────────────────────────────
      setResults: (designs: GeneratedDesign[]) => {
        const currentHistory = get().sessionHistory;
        const newHistory =
          designs.length > 0
            ? [designs, ...currentHistory].slice(0, 3) // keep last 3 sessions
            : currentHistory;
        set({ results: designs, sessionHistory: newHistory });
      },

      clearResults: () => set({ results: [] }),
    }),
    {
      name: 'synk-settings',
      // Only persist user preferences, not results or loading state
      partialize: (state) => ({
        gender: state.gender,
        count: state.count,
        selectedModel: state.selectedModel,
        styles: state.styles,
        usePromptOptimizer: state.usePromptOptimizer,
      }),
    },
  ),
);

