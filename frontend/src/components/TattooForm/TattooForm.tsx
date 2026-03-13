import React from 'react';
import { Sparkles, Loader2 } from 'lucide-react';
import { useTattooStore } from '../../store/useTattooStore';
import { useTattooGenerator } from '../../hooks/useTattooGenerator';

const MAX_DESCRIPTION = 500;

/**
 * Main form component.
 * Contains: gender toggle, free-text description, variant count slider, generate button.
 */
export const TattooForm: React.FC = () => {
  const {
    gender, setGender,
    description, setDescription,
    count, setCount,
  } = useTattooStore();

  const { generate, isLoading, canGenerate } = useTattooGenerator();

  const charsLeft = MAX_DESCRIPTION - description.length;
  const charsPct = (description.length / MAX_DESCRIPTION) * 100;

  return (
    <div className="card flex flex-col gap-5">

      {/* Gender toggle */}
      <div>
        <p className="section-title">Body type</p>
        <div className="flex rounded-xl overflow-hidden border border-gray-700">
          <button
            onClick={() => setGender('male')}
            className={`flex-1 py-2.5 text-sm font-medium transition-colors ${
              gender === 'male'
                ? 'bg-ink-600 text-white'
                : 'bg-gray-800 text-gray-400 hover:text-gray-200'
            }`}
          >
            ♂ Male
          </button>
          <button
            onClick={() => setGender('female')}
            className={`flex-1 py-2.5 text-sm font-medium transition-colors ${
              gender === 'female'
                ? 'bg-ink-600 text-white'
                : 'bg-gray-800 text-gray-400 hover:text-gray-200'
            }`}
          >
            ♀ Female
          </button>
        </div>
      </div>

      <div className="divider my-0" />

      {/* Free-text description */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <p className="section-title mb-0">Description</p>
          <span
            className={`text-xs tabular-nums ${
              charsLeft < 50 ? 'text-amber-400' : 'text-gray-500'
            }`}
          >
            {charsLeft} characters left
          </span>
        </div>
        <textarea
          className="textarea-dark h-28"
          maxLength={MAX_DESCRIPTION}
          placeholder={
            'e.g. "A realistic wolf in moonlight, surrounded by geometric shapes, ' +
            'in black fine-line style, for the upper arm."'
          }
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
        {/* Character progress bar */}
        <div className="mt-1.5 h-0.5 rounded-full bg-gray-800 overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-200 ${
              charsPct > 90 ? 'bg-amber-500' : 'bg-ink-600'
            }`}
            style={{ width: `${charsPct}%` }}
          />
        </div>
      </div>

      <div className="divider my-0" />

      {/* Variant count */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <p className="section-title mb-0">Designs to generate</p>
          <span className="text-2xl font-bold text-ink-300 tabular-nums">{count}</span>
        </div>
        <input
          type="range"
          min={1}
          max={4}
          step={1}
          value={count}
          onChange={(e) => setCount(Number(e.target.value))}
          className="w-full h-1.5 appearance-none rounded-full bg-gray-700 accent-ink-500 cursor-pointer"
        />
        <div className="flex justify-between text-xs text-gray-600 mt-1">
          {[1, 2, 3, 4].map((n) => (
            <span key={n} className={count === n ? 'text-ink-400' : ''}>{n}</span>
          ))}
        </div>
      </div>

      {/* Generate button */}
      <button
        onClick={generate}
        disabled={!canGenerate}
        className="btn-primary w-full mt-1 text-base py-4"
      >
        {isLoading ? (
          <>
            <Loader2 size={18} className="animate-spin" />
            Generating designs …
          </>
        ) : (
          <>
            <Sparkles size={18} />
            Generate tattoo designs
          </>
        )}
      </button>

      {!canGenerate && !isLoading && (
        <p className="text-xs text-gray-600 text-center -mt-2">
          Enter a description or select a style to continue.
        </p>
      )}
    </div>
  );
};
