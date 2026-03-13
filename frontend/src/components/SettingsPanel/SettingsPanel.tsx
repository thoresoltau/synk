import React, { useEffect, useState } from 'react';
import { Settings2, ChevronDown, ChevronUp, Wand2 } from 'lucide-react';
import { useTattooStore } from '../../store/useTattooStore';
import { fetchModels } from '../../api/tattooApi';
import type { ModelInfo } from '../../types/tattoo.types';

/**
 * Settings panel for AI model selection and prompt optimizer toggle.
 * Collapsed by default to keep the main area uncluttered.
 */
export const SettingsPanel: React.FC = () => {
  const { selectedModel, setSelectedModel, usePromptOptimizer, setUsePromptOptimizer } =
    useTattooStore();
  const [open, setOpen] = useState(false);
  const [models, setModels] = useState<ModelInfo[]>([]);

  // Load models on first open
  useEffect(() => {
    if (open && models.length === 0) {
      fetchModels()
        .then(setModels)
        .catch(() =>
          setModels([
            {
              id: 'gemini-2.0-flash-preview-image-generation',
              name: 'Gemini 2.0 Flash (Image Generation)',
              description: 'Default model',
            },
          ]),
        );
    }
  }, [open, models.length]);

  const currentModel = models.find((m) => m.id === selectedModel);

  return (
    <div className="card">
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex items-center justify-between w-full text-left"
      >
        <span className="flex items-center gap-2 section-title mb-0">
          <Settings2 size={13} />
          Settings
        </span>
        <div className="flex items-center gap-2">
          {!open && (
            <>
              {usePromptOptimizer && (
                <span
                  title="AI Prompt Optimizer active"
                  className="flex items-center gap-1 text-[10px] text-violet-400 font-medium bg-violet-900/30 px-1.5 py-0.5 rounded"
                >
                  <Wand2 size={10} />
                  AI Optimizer
                </span>
              )}
              <span className="text-xs text-gray-500 font-normal truncate max-w-[140px]">
                {currentModel?.name ?? selectedModel}
              </span>
            </>
          )}
          {open ? (
            <ChevronUp size={14} className="text-gray-500" />
          ) : (
            <ChevronDown size={14} className="text-gray-500" />
          )}
        </div>
      </button>

      {open && (
        <div className="mt-4 flex flex-col gap-4">
          {/* Prompt Optimizer Toggle */}
          <div>
            <label className="label-muted text-xs mb-1.5 block">
              AI Prompt Optimizer
            </label>
            <button
              type="button"
              onClick={() => setUsePromptOptimizer(!usePromptOptimizer)}
              className={`flex items-center gap-3 w-full rounded-lg px-3 py-2.5 text-sm transition-colors ${
                usePromptOptimizer
                  ? 'bg-violet-900/40 border border-violet-600/50 text-violet-200'
                  : 'bg-gray-800/50 border border-gray-700 text-gray-400'
              }`}
            >
              <Wand2
                size={15}
                className={usePromptOptimizer ? 'text-violet-400' : 'text-gray-600'}
              />
              <div className="flex-1 text-left">
                <div className="font-medium text-xs">
                  {usePromptOptimizer ? 'Active – Gemini optimizes the prompt' : 'Disabled – prompt sent directly'}
                </div>
                <div className="text-[10px] opacity-70 mt-0.5">
                  {usePromptOptimizer
                    ? 'A fast AI model refines motif, composition & body placement before image generation'
                    : 'Prompt is sent without pre-processing'}
                </div>
              </div>
              {/* Toggle pill */}
              <div
                className={`relative w-9 h-5 rounded-full transition-colors flex-shrink-0 ${
                  usePromptOptimizer ? 'bg-violet-600' : 'bg-gray-600'
                }`}
              >
                <div
                  className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform ${
                    usePromptOptimizer ? 'translate-x-4' : 'translate-x-0.5'
                  }`}
                />
              </div>
            </button>
            {usePromptOptimizer && (
              <p className="text-[10px] text-gray-500 mt-1.5 px-1">
                +200–500ms latency per variant. Uses{' '}
                <span className="text-gray-400">gemini-2.5-flash-lite</span>.
              </p>
            )}
          </div>

          {/* Model selection */}
          <div>
            <label className="label-muted text-xs mb-1.5 block">
              Image generation model
            </label>
            <select
              value={selectedModel}
              onChange={(e) => setSelectedModel(e.target.value)}
              className="input-dark text-sm"
            >
              {models.length === 0 && (
                <option value={selectedModel}>{selectedModel}</option>
              )}
              {models.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </select>
          </div>

          {currentModel && (
            <p className="text-xs text-gray-500 bg-gray-800/50 rounded-lg px-3 py-2">
              {currentModel.description}
            </p>
          )}

          <p className="text-[11px] text-gray-600">
            The API key is securely loaded from the backend configuration (.env).
          </p>
        </div>
      )}
    </div>
  );
};

