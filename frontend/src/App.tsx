import { Toaster } from 'react-hot-toast';
import { useTattooStore } from './store/useTattooStore';
import { BodyMap } from './components/BodyMap/BodyMap';
import { StyleSelector } from './components/StyleSelector/StyleSelector';
import { TattooForm } from './components/TattooForm/TattooForm';
import { ResultGallery } from './components/ResultGallery/ResultGallery';
import { SettingsPanel } from './components/SettingsPanel/SettingsPanel';

/**
 * Root component of the Synk AI app.
 *
 * Layout (2xl / UWQHD): 3 columns
 *   Column 1 → Body map
 *   Column 2 → Style selector + form + settings
 *   Column 3 → Generated designs (sticky)
 *
 * Layout (md–xl): 2 columns
 *   Left  → Body map + style selector
 *   Right → Form + settings
 *   Below → Generated designs (full width)
 *
 * Layout (mobile): Single column, stacked
 */
function App() {
  const { gender } = useTattooStore();

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100">

      {/* ── Header ──────────────────────────────────────────── */}
      <header className="border-b border-gray-800 bg-gray-950/80 backdrop-blur-sm sticky top-0 z-30">
        <div className="max-w-[1920px] mx-auto px-6 xl:px-10 h-14 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-xl" aria-hidden="true">🖋️</span>
            <h1 className="text-base font-bold text-gray-50 leading-none">
              Synk <span className="text-ink-400"></span>
            </h1>
          </div>
          <div className="flex items-center gap-2 text-xs text-gray-500">
            <span className="hidden sm:inline">Powered by</span>
            <span className="px-2 py-1 rounded-md bg-gray-800 border border-gray-700 text-gray-300 font-medium">
              Gemini AI
            </span>
          </div>
        </div>
      </header>

      {/* ── Main area ───────────────────────────────────────── */}
      <main className="max-w-[1920px] mx-auto px-6 xl:px-10 py-6">

        {/* ── 3 columns on 2xl, 2 columns on md, 1 column on mobile ── */}
        <div className="grid grid-cols-1 md:grid-cols-2 2xl:grid-cols-[380px_420px_1fr] gap-5 items-start">

          {/* Column 1: Body map */}
          <div className="flex flex-col gap-4">
            <BodyMap gender={gender} />
          </div>

          {/* Column 2: Style selector + form + settings */}
          <div className="flex flex-col gap-4">
            <StyleSelector />
            <TattooForm />
            <SettingsPanel />
          </div>

          {/* Column 3: Results – sticky on 2xl, full width below on md/sm */}
          <div className="md:col-span-2 2xl:col-span-1 2xl:sticky 2xl:top-20">
            <ResultGallery />
          </div>

        </div>
      </main>

      {/* ── Footer ──────────────────────────────────────────── */}
      <footer className="mt-12 border-t border-gray-800/60 bg-gray-950">
        <div className="max-w-[1920px] mx-auto px-6 xl:px-10 py-5 flex items-center justify-between text-xs text-gray-600">
          <span>Synk · For personal use</span>
          <span>No account · No data stored</span>
        </div>
      </footer>

      {/* ── Toast notifications ── */}
      <Toaster
        position="bottom-right"
        toastOptions={{
          style: {
            background: '#1f2937',
            color: '#f3f4f6',
            border: '1px solid #374151',
            borderRadius: '12px',
            fontSize: '13px',
          },
          success: { iconTheme: { primary: '#7c3aed', secondary: '#fff' } },
          error:   { iconTheme: { primary: '#ef4444', secondary: '#fff' } },
          loading: { iconTheme: { primary: '#7c3aed', secondary: '#1f2937' } },
        }}
      />
    </div>
  );
}

export default App;
