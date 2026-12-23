import siteIndexRaw from '../website/index.html?raw';
import siteStyleRaw from '../website/style.css?raw';
import siteReadmeRaw from '../website/README.md?raw';
import siteGitignoreRaw from '../website/.gitignore?raw';

import extManifestRaw from '../marks-tracker/manifest.json?raw';
import extPageHookRaw from '../marks-tracker/page-hook.js?raw';
import extContentRaw from '../marks-tracker/content.js?raw';
import extPopupHtmlRaw from '../marks-tracker/popup.html?raw';
import extPopupCssRaw from '../marks-tracker/popup.css?raw';
import extPopupJsRaw from '../marks-tracker/popup.js?raw';
import extReadmeRaw from '../marks-tracker/README.md?raw';

function triggerDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function downloadExtensionZip(): Promise<void> {
  const { default: JSZip } = await import('jszip');
  const zip = new JSZip();
  const folder = zip.folder('marks-tracker');
  if (!folder) return;
  folder.file('manifest.json', extManifestRaw);
  folder.file('page-hook.js', extPageHookRaw);
  folder.file('content.js', extContentRaw);
  folder.file('popup.html', extPopupHtmlRaw);
  folder.file('popup.css', extPopupCssRaw);
  folder.file('popup.js', extPopupJsRaw);
  folder.file('README.md', extReadmeRaw);

  const blob = await zip.generateAsync({ type: 'blob' });
  triggerDownload(blob, 'Marks-Tracker.zip');
}

export async function downloadStaticSiteZip(): Promise<void> {
  const { default: JSZip } = await import('jszip');
  const zip = new JSZip();
  zip.file('index.html', siteIndexRaw);
  zip.file('style.css', siteStyleRaw);
  zip.file('README.md', siteReadmeRaw);
  zip.file('.gitignore', siteGitignoreRaw);

  const blob = await zip.generateAsync({ type: 'blob' });
  triggerDownload(blob, 'marks-tracker-site.zip');
}

export interface SampleQuiz {
  quizId: string;
  name: string;
  marks: number;
  total: number;
  passMark: number;
  hidden: boolean;
  status: 'PASS' | 'FAIL';
  attended: number;
  totalQuestions: number;
  correct: number;
  incorrect: number;
  studentName: string;
  email: string;
  regNumber?: string;
  venue?: string;
  batch?: string;
  capturedAt: number;
}

// Placeholder demo data only — no real student details, names, emails, or scores.
export const INITIAL_SAMPLE_QUIZZES: SampleQuiz[] = [
  {
    quizId: 'demo-101',
    name: 'Sample Quiz 1 (Practice)',
    marks: 38,
    total: 50,
    passMark: 25,
    hidden: false,
    status: 'PASS',
    attended: 25,
    totalQuestions: 25,
    correct: 19,
    incorrect: 6,
    studentName: 'Sample Student',
    email: 'demo@example.invalid',
    regNumber: 'DEMO-0001',
    venue: 'Sample Room A',
    batch: 'Sample Batch 1',
    capturedAt: Date.now() - 1000 * 60 * 10,
  },
  {
    quizId: 'demo-102',
    name: 'Sample Quiz 2 (Hidden)',
    marks: 29,
    total: 40,
    passMark: 20,
    hidden: true,
    status: 'PASS',
    attended: 20,
    totalQuestions: 20,
    correct: 15,
    incorrect: 5,
    studentName: 'Sample Student',
    email: 'demo@example.invalid',
    regNumber: 'DEMO-0001',
    venue: 'Should not display when hidden',
    batch: 'Sample Batch 1',
    capturedAt: Date.now() - 1000 * 60 * 35,
  },
  {
    quizId: 'demo-103',
    name: 'Sample Quiz 3 (Below Pass)',
    marks: 14,
    total: 30,
    passMark: 18,
    hidden: false,
    status: 'FAIL',
    attended: 15,
    totalQuestions: 15,
    correct: 7,
    incorrect: 8,
    studentName: 'Sample Student',
    email: 'demo@example.invalid',
    venue: 'Sample Room B',
    batch: 'Sample Batch 1',
    capturedAt: Date.now() - 1000 * 60 * 90,
  },
];
