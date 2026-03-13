import React, { useState, useCallback } from 'react';
import { Download, ZoomIn, X, ChevronLeft, ChevronRight, Image, Wand2, FileText, ChevronDown } from 'lucide-react';
import { useTattooStore } from '../../store/useTattooStore';
import type { GeneratedDesign } from '../../types/tattoo.types';

/** Downloads a base64 image as a PNG file */
function downloadImage(base64: string, filename: string): void {
  const link = document.createElement('a');
  link.href = `data:image/png;base64,${base64}`;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

/** Skeleton placeholder shown during AI generation */
const SkeletonCard: React.FC = () => (
  <div className="skeleton aspect-square rounded-xl" />
);

/** Lightbox modal for full-screen preview */
const Lightbox: React.FC<{
  designs: GeneratedDesign[];
  startIndex: number;
  onClose: () => void;
}> = ({ designs, startIndex, onClose }) => {
  const [index, setIndex] = useState(startIndex);
  const [showPrompt, setShowPrompt] = useState(false);
  const design = designs[index];

  const prev = () => { setIndex((i) => (i > 0 ? i - 1 : designs.length - 1)); setShowPrompt(false); };
  const next = () => { setIndex((i) => (i < designs.length - 1 ? i + 1 : 0)); setShowPrompt(false); };

  // Keyboard navigation
  React.useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') prev();
      if (e.key === 'ArrowRight') next();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  });

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative max-w-3xl w-full mx-4 flex flex-col items-center gap-4"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close */}
        <button
          onClick={onClose}
          className="absolute -top-10 right-0 btn-ghost text-gray-300"
        >
          <X size={20} /> Close
        </button>

        {/* Image */}
        <div className="relative w-full bg-gray-900 rounded-2xl overflow-hidden border border-gray-700">
          <img
            src={`data:image/png;base64,${design.imageBase64}`}
            alt={`Tattoo design ${design.variantIndex}`}
            className="w-full h-auto object-contain max-h-[70vh]"
          />

          {/* Prev / Next */}
          {designs.length > 1 && (
            <>
              <button
                onClick={prev}
                className="absolute left-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-black/60 hover:bg-black/80 text-white transition-colors"
              >
                <ChevronLeft size={20} />
              </button>
              <button
                onClick={next}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-black/60 hover:bg-black/80 text-white transition-colors"
              >
                <ChevronRight size={20} />
              </button>
            </>
          )}

          {/* Optimizer badge */}
          {design.wasOptimized && (
            <span className="absolute top-3 left-3 flex items-center gap-1 text-[10px] font-medium bg-violet-900/80 text-violet-200 border border-violet-600/50 px-2 py-0.5 rounded-full backdrop-blur-sm">
              <Wand2 size={10} />
              AI optimized
            </span>
          )}
        </div>

        {/* Footer */}
        <div className="flex flex-col gap-2 w-full">
          <div className="flex items-center gap-3 w-full">
            <span className="text-sm text-gray-400">
              Design {index + 1} of {designs.length}
            </span>
            <div className="flex gap-1 ml-2">
              {designs.map((_, i) => (
                <button
                  key={i}
                  onClick={() => { setIndex(i); setShowPrompt(false); }}
                  className={`w-2 h-2 rounded-full transition-colors ${
                    i === index ? 'bg-ink-400' : 'bg-gray-600 hover:bg-gray-500'
                  }`}
                />
              ))}
            </div>

            {/* Prompt toggle */}
            <button
              onClick={() => setShowPrompt((v) => !v)}
              className="ml-auto flex items-center gap-1.5 text-xs text-gray-400 hover:text-gray-200 transition-colors"
              title="Show used prompt"
            >
              <FileText size={13} />
              Prompt
              <ChevronDown size={12} className={`transition-transform ${showPrompt ? 'rotate-180' : ''}`} />
            </button>

            <button
              onClick={() =>
                downloadImage(
                  design.imageBase64,
                  `tattoo-design-${design.variantIndex}.png`,
                )
              }
              className="btn-primary text-sm py-2 px-4"
            >
              <Download size={15} />
              Download
            </button>
          </div>

          {/* Prompt info panel */}
          {showPrompt && (
            <div className="w-full rounded-xl bg-gray-900 border border-gray-700 p-3 text-xs text-gray-400 max-h-48 overflow-y-auto">
              {design.wasOptimized && design.originalPrompt && (
                <div className="mb-3">
                  <p className="text-[10px] uppercase tracking-wider text-gray-600 mb-1">
                    Original prompt (before optimization)
                  </p>
                  <p className="whitespace-pre-wrap text-gray-500">{design.originalPrompt}</p>
                </div>
              )}
              <div>
                <p className="text-[10px] uppercase tracking-wider text-gray-600 mb-1 flex items-center gap-1">
                  {design.wasOptimized ? (
                    <><Wand2 size={9} className="text-violet-400" /> AI-optimized prompt</>
                  ) : (
                    'Used prompt'
                  )}
                </p>
                <p className="whitespace-pre-wrap">{design.prompt}</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

/**
 * Results gallery – displays generated tattoo designs in a grid.
 * Includes skeleton loading, lightbox preview, and download functionality.
 */
export const ResultGallery: React.FC = () => {
  const { results, isLoading, error, count } = useTattooStore();
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const handleDownloadAll = useCallback(() => {
    results.forEach((design, i) => {
      setTimeout(
        () => downloadImage(design.imageBase64, `tattoo-design-${i + 1}.png`),
        i * 300,
      );
    });
  }, [results]);

  // Empty state
  if (!isLoading && results.length === 0 && !error) {
    return (
      <div className="card flex flex-col items-center justify-center py-16 gap-4 text-center">
        <div className="p-5 rounded-2xl bg-gray-800 text-gray-600">
          <Image size={36} />
        </div>
        <div>
          <p className="text-gray-400 font-medium">No designs yet</p>
          <p className="text-gray-600 text-sm mt-1">
            Configure your style and click "Generate tattoo designs".
          </p>
        </div>
      </div>
    );
  }

  // Error state
  if (!isLoading && error && results.length === 0) {
    return (
      <div className="card flex flex-col items-center justify-center py-12 gap-3 text-center border-red-900/50">
        <p className="text-red-400 font-semibold text-sm">Generation failed</p>
        <p className="text-gray-500 text-xs max-w-xs">{error}</p>
      </div>
    );
  }

  return (
    <>
      {lightboxIndex !== null && results.length > 0 && (
        <Lightbox
          designs={results}
          startIndex={lightboxIndex}
          onClose={() => setLightboxIndex(null)}
        />
      )}

      <div className="card flex flex-col gap-4">
        {/* Header */}
        <div className="flex items-center justify-between">
          <p className="section-title">
            {isLoading
              ? 'Generating designs …'
              : `${results.length} design${results.length !== 1 ? 's' : ''} generated`}
          </p>
          {results.length > 1 && !isLoading && (
            <button onClick={handleDownloadAll} className="btn-ghost text-xs">
              <Download size={13} />
              Download all
            </button>
          )}
        </div>

        {/* Grid */}
        <div className={`grid gap-3 ${count <= 2 ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-2 2xl:grid-cols-4'}`}>
          {isLoading
            ? Array.from({ length: count }).map((_, i) => <SkeletonCard key={i} />)
            : results.map((design, i) => (
                <div
                  key={design.variantIndex}
                  className="group relative rounded-xl overflow-hidden border border-gray-800 bg-gray-900 cursor-pointer"
                  onClick={() => setLightboxIndex(i)}
                >
                  <img
                    src={`data:image/png;base64,${design.imageBase64}`}
                    alt={`Tattoo design ${design.variantIndex}`}
                    className="w-full h-auto object-cover aspect-square transition-transform duration-300 group-hover:scale-105"
                    loading="lazy"
                  />

                  {/* Hover overlay */}
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/50 transition-colors duration-200 flex items-center justify-center gap-3 opacity-0 group-hover:opacity-100">
                    <span className="p-2 rounded-full bg-white/10 backdrop-blur-sm text-white">
                      <ZoomIn size={18} />
                    </span>
                  </div>

                  {/* Variant badge */}
                  <span className="absolute top-2 left-2 badge bg-black/60 text-gray-200 border-transparent text-[10px]">
                    #{design.variantIndex}
                  </span>

                  {/* Optimizer badge */}
                  {design.wasOptimized && (
                    <span className="absolute bottom-2 left-2 flex items-center gap-1 text-[9px] font-medium bg-violet-900/80 text-violet-200 border border-violet-600/40 px-1.5 py-0.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity">
                      <Wand2 size={8} />
                      optimized
                    </span>
                  )}

                  {/* Download button */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      downloadImage(
                        design.imageBase64,
                        `tattoo-design-${design.variantIndex}.png`,
                      );
                    }}
                    className="absolute top-2 right-2 p-1.5 rounded-lg bg-black/60 text-white hover:bg-ink-600 transition-colors opacity-0 group-hover:opacity-100"
                    title="Download"
                  >
                    <Download size={13} />
                  </button>
                </div>
              ))}
        </div>
      </div>
    </>
  );
};

