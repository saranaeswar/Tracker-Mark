import { useState } from 'react';
import { Download, RotateCcw } from 'lucide-react';
import {
  downloadExtensionZip,
  downloadStaticSiteZip,
  INITIAL_SAMPLE_QUIZZES,
  type SampleQuiz,
} from './extensionFiles';
import { ExtensionPopupPreview } from './components/ExtensionPopupPreview';

export default function App() {
  const [quizzes, setQuizzes] = useState<SampleQuiz[]>(INITIAL_SAMPLE_QUIZZES);
  const [issue, setIssue] = useState('');
  const [animKey, setAnimKey] = useState(0);
  const [downloading, setDownloading] = useState(false);

  const handleDeleteQuiz = (quizId: string) => {
    setQuizzes((prev) => prev.filter((q) => q.quizId !== quizId));
  };

  const handleResetSamples = () => {
    setQuizzes(INITIAL_SAMPLE_QUIZZES);
    setIssue('');
    setAnimKey((k) => k + 1);
  };

  const handleDownloadExtension = async () => {
    setDownloading(true);
    try {
      await downloadExtensionZip();
    } finally {
      setDownloading(false);
    }
  };

  const handleDownloadSite = async () => {
    setDownloading(true);
    try {
      await downloadStaticSiteZip();
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#12151f] text-[#eef0f7]">
      {/* Top Bar Contract */}
      <header className="sticky top-0 z-20 border-b border-[#2c3348] bg-[#12151f]/95 backdrop-blur">
        <div className="max-w-[1120px] mx-auto px-6 h-16 flex items-center justify-between gap-8">
          <a
            href="#demo"
            className="font-display text-[17px] font-bold tracking-tight text-[#eef0f7] whitespace-nowrap shrink-0"
          >
            Marks Tracker
          </a>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#a1abc4]">
            <a href="#demo" className="hover:text-[#eef0f7] transition-colors whitespace-nowrap shrink-0">
              Demo
            </a>
            <a href="#features" className="hover:text-[#eef0f7] transition-colors whitespace-nowrap shrink-0">
              Features
            </a>
            <a href="#install" className="hover:text-[#eef0f7] transition-colors whitespace-nowrap shrink-0">
              Install
            </a>
            <a href="#update" className="hover:text-[#eef0f7] transition-colors whitespace-nowrap shrink-0">
              Update
            </a>
          </nav>

          <button
            type="button"
            onClick={handleDownloadExtension}
            disabled={downloading}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#7aa2ff] hover:bg-[#93b4ff] text-[#0f1420] text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-60"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{downloading ? 'Preparing...' : 'Download Extension ZIP'}</span>
          </button>
        </div>
      </header>

      <main className="max-w-[1120px] mx-auto px-6 py-10 space-y-12">
        {/* Hero + Dark Popup Demo */}
        <section id="demo" className="scroll-mt-24 grid grid-cols-1 lg:grid-cols-[1fr_400px] gap-10 items-start">
          <div className="space-y-6">
            <div className="space-y-3">
              <p className="text-xs font-medium text-[#a1abc4]">
                Chrome Extension · Version 3.0.0
              </p>
              <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#eef0f7] text-balance">
                Marks Tracker
              </h1>
              <p className="text-[15px] leading-relaxed text-[#a1abc4] max-w-[56ch]">
                Saves a summary of your quiz results locally in your browser whenever you open them.
              </p>
            </div>

            {/* Features */}
            <div id="features" className="scroll-mt-24 rounded-xl border border-[#2c3348] bg-[#1b2030] p-5 space-y-4">
              <h2 className="text-base font-semibold text-[#eef0f7]">Features</h2>
              <ul className="divide-y divide-[#2c3348] text-sm">
                <li className="pb-3 flex flex-col gap-0.5">
                  <strong className="text-[#eef0f7]">Marks, pass mark, and percentage per test</strong>
                  <span className="text-[#a1abc4]">Shows your score, required pass mark, and percentage for each completed quiz.</span>
                </li>
                <li className="py-3 flex flex-col gap-0.5">
                  <strong className="text-[#eef0f7]">Pass/fail banner</strong>
                  <span className="text-[#a1abc4]">Displays a clear Passed or Not passed banner directly on each card.</span>
                </li>
                <li className="py-3 flex flex-col gap-0.5">
                  <strong className="text-[#eef0f7]">Delete</strong>
                  <span className="text-[#a1abc4]">Remove individual quiz results with a two-click confirmation.</span>
                </li>
                <li className="py-3 flex flex-col gap-0.5">
                  <strong className="text-[#eef0f7]">Rescan</strong>
                  <span className="text-[#a1abc4]">Reloads the active quiz result page to capture the summary again.</span>
                </li>
                <li className="pt-3 flex flex-col gap-0.5">
                  <strong className="text-[#eef0f7]">Clear all</strong>
                  <span className="text-[#a1abc4]">Clears all saved results stored locally in your browser.</span>
                </li>
              </ul>
            </div>

            {/* Demo reset controls */}
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleDownloadExtension}
                disabled={downloading}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#7aa2ff] hover:bg-[#93b4ff] text-[#0f1420] text-sm font-bold transition-colors cursor-pointer whitespace-nowrap disabled:opacity-60"
              >
                <Download className="w-4 h-4" aria-hidden="true" />
                <span>Download Extension ZIP</span>
              </button>
              <button
                type="button"
                onClick={handleDownloadSite}
                disabled={downloading}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-[#2c3348] bg-[#1b2030] text-sm font-medium text-[#eef0f7] hover:border-[#7aa2ff] transition-colors cursor-pointer whitespace-nowrap disabled:opacity-60"
              >
                <Download className="w-4 h-4" aria-hidden="true" />
                <span>Download Site ZIP</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  setIssue((prev) =>
                    prev
                      ? ''
                      : 'A result for a different student was skipped. Clear all data to switch accounts.',
                  )
                }
                className="px-4 py-2.5 rounded-lg border border-[#2c3348] bg-[#1b2030] text-sm font-medium text-[#eef0f7] hover:border-[#7aa2ff] transition-colors cursor-pointer whitespace-nowrap"
              >
                {issue ? 'Hide demo alert' : 'Preview alert'}
              </button>
              <button
                type="button"
                onClick={handleResetSamples}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-[#2c3348] bg-[#1b2030] text-sm font-medium text-[#eef0f7] hover:border-[#7aa2ff] transition-colors cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Reset demo</span>
              </button>
            </div>
            <p className="text-xs text-[#a1abc4]">
              Static Vercel website files (plain HTML and CSS, no framework, no build step) are ready in <code className="font-mono text-[#7aa2ff]">website/</code>. Add <code className="font-mono text-[#7aa2ff]">Marks-Tracker.zip</code> to that root folder before deploying.
            </p>
          </div>

          {/* Dark Mode Fake-Data Demo Popup */}
          <div className="flex flex-col items-center lg:items-end gap-2">
            <ExtensionPopupPreview
              quizzes={quizzes}
              onDeleteQuiz={handleDeleteQuiz}
              onClearAll={() => setQuizzes([])}
              issue={issue}
              animKey={animKey}
            />
            <p className="text-xs text-[#a1abc4] text-center lg:text-right">
              Interactive demo with placeholder data only
            </p>
          </div>
        </section>

        {/* Install Steps */}
        <section id="install" className="scroll-mt-24 rounded-xl border border-[#2c3348] bg-[#1b2030] p-6 space-y-4">
          <h2 className="font-display text-xl font-bold text-[#eef0f7]">Install steps</h2>
          <ol className="list-decimal pl-5 space-y-2.5 text-sm text-[#a1abc4]">
            <li>Download the ZIP using the <strong className="text-[#eef0f7]">Download ZIP</strong> button on the static site.</li>
            <li>Extract it to a permanent folder on your computer.</li>
            <li>
              Open{' '}
              <code className="font-mono text-[13px] px-1.5 py-0.5 rounded border border-[#2c3348] bg-[#12151f] text-[#7aa2ff] select-all">
                chrome://extensions
              </code>{' '}
              in your Chrome address bar (copy and paste as text).
            </li>
            <li>Turn on <strong className="text-[#eef0f7]">Developer mode</strong>.</li>
            <li>Click <strong className="text-[#eef0f7]">"Load unpacked"</strong>.</li>
            <li>
              Choose the <code className="font-mono text-[13px] text-[#7aa2ff]">marks-tracker</code> folder that contains{' '}
              <code className="font-mono text-[13px] text-[#7aa2ff]">manifest.json</code>.
            </li>
            <li>Refresh the quiz site and open a completed quiz.</li>
          </ol>
        </section>

        {/* Update, Requirements, Privacy */}
        <section id="update" className="scroll-mt-24 grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="rounded-xl border border-[#2c3348] bg-[#1b2030] p-5 space-y-2">
            <h2 className="text-base font-semibold text-[#eef0f7]">Update steps</h2>
            <p className="text-sm leading-relaxed text-[#a1abc4]">
              Replace the folder, then click reload on the extension card at{' '}
              <code className="font-mono text-[12.5px] px-1.5 py-0.5 rounded border border-[#2c3348] bg-[#12151f] text-[#7aa2ff] select-all">
                chrome://extensions
              </code>.
            </p>
          </div>

          <div className="rounded-xl border border-[#2c3348] bg-[#1b2030] p-5 space-y-2">
            <h2 className="text-base font-semibold text-[#eef0f7]">Requirements</h2>
            <p className="text-sm leading-relaxed text-[#a1abc4]">
              Desktop Chrome 111 or later.
            </p>
          </div>

          <div className="rounded-xl border border-[#2c3348] bg-[#1b2030] p-5 space-y-2">
            <h2 className="text-base font-semibold text-[#eef0f7]">Privacy</h2>
            <p className="text-sm leading-relaxed text-[#a1abc4]">
              Results, including name, email and registration number, are stored only in the user's browser. The extension does not send them anywhere.
            </p>
          </div>
        </section>
      </main>

      <footer className="border-t border-[#2c3348] mt-10">
        <div className="max-w-[1120px] mx-auto px-6 py-6 flex flex-wrap items-center justify-between gap-4 text-xs text-[#a1abc4]">
          <span>Not affiliated with or endorsed by any quiz platform.</span>
        </div>
      </footer>
    </div>
  );
}
