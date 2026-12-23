import { useState } from 'react';
import type { SampleQuiz } from '../extensionFiles';

interface ExtensionPopupPreviewProps {
  quizzes: SampleQuiz[];
  onDeleteQuiz: (quizId: string) => void;
  onClearAll: () => void;
  issue: string;
  animKey: number;
}

export function ExtensionPopupPreview({
  quizzes,
  onDeleteQuiz,
  onClearAll,
  issue,
  animKey,
}: ExtensionPopupPreviewProps) {
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);
  const [note, setNote] = useState('');

  const handleDeleteClick = (quizId: string) => {
    if (confirmDeleteId !== quizId) {
      setConfirmDeleteId(quizId);
      return;
    }
    setConfirmDeleteId(null);
    onDeleteQuiz(quizId);
  };

  const handleClearClick = () => {
    if (!confirmClear) {
      setConfirmClear(true);
      return;
    }
    setConfirmClear(false);
    setConfirmDeleteId(null);
    onClearAll();
  };

  const handleRescan = () => {
    setNote('Reloading the quiz page. If nothing changes, open the result again.');
  };

  const outcome = (q: SampleQuiz): 'PASS' | 'FAIL' =>
    q.marks >= q.passMark ? 'PASS' : 'FAIL';

  return (
    <div
      className="mt-preview w-full max-w-[380px] rounded-[14px] p-4 border shadow-lg"
      style={{ borderColor: 'var(--mt-line)' }}
      role="region"
      aria-label="Dark mode demo of Marks Tracker popup"
    >
      {/* Popup header (dark only, no theme toggle) */}
      <div className="flex items-baseline justify-between gap-2.5 mb-3">
        <h3
          className="m-0 text-[17px] font-semibold tracking-tight"
          style={{ color: 'var(--mt-text)', fontFamily: '"Segoe UI", system-ui, sans-serif' }}
        >
          Marks Tracker
        </h3>
        <span className="text-[13px]" style={{ color: 'var(--mt-muted)' }}>
          Demo
        </span>
      </div>

      {/* Summary bar */}
      <div
        className="flex items-center rounded-[10px] border"
        style={{
          background: 'var(--mt-card)',
          borderColor: 'var(--mt-line)',
        }}
      >
        <div className="px-3.5 py-2.5 shrink-0">
          <strong
            className="block text-[24px] leading-[1.2] font-bold tabular-nums"
            style={{ color: 'var(--mt-accent)' }}
          >
            {quizzes.length}
          </strong>
          <span className="text-[13px]" style={{ color: 'var(--mt-muted)' }}>
            Quizzes
          </span>
        </div>
      </div>

      {/* Issue banner */}
      {issue && (
        <p
          className="my-2.5 rounded-[8px] border px-2.5 py-2 text-[13px]"
          style={{
            color: 'var(--mt-fail)',
            background: 'var(--mt-fail-bg)',
            borderColor: 'var(--mt-fail)',
          }}
        >
          {issue}
        </p>
      )}

      {/* Empty state */}
      {quizzes.length === 0 ? (
        <p className="my-3 text-[13px]" style={{ color: 'var(--mt-muted)' }}>
          No results yet. Open a completed quiz on the quiz site to add it.
        </p>
      ) : (
        <ul className="list-none my-2.5 p-0 max-h-[380px] overflow-y-auto space-y-2 pr-0.5">
          {quizzes.map((q) => {
            const result = outcome(q);
            const isConfirming = confirmDeleteId === q.quizId;
            return (
              <li
                key={q.quizId}
                className="p-3.5 rounded-[10px] border"
                style={{
                  background: 'var(--mt-card)',
                  borderColor: 'var(--mt-line)',
                }}
              >
                <div className="flex items-start justify-between gap-2.5">
                  <h4
                    className="m-0 mr-auto text-[14px] font-semibold break-words"
                    style={{ color: 'var(--mt-text)', fontFamily: '"Segoe UI", system-ui, sans-serif' }}
                  >
                    {q.name}
                  </h4>
                  {q.hidden && (
                    <span
                      className="rounded-full border px-2 py-0.5 text-[11px] font-bold whitespace-nowrap shrink-0"
                      style={{ color: 'var(--mt-muted)', borderColor: 'var(--mt-muted)' }}
                    >
                      HIDDEN
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => handleDeleteClick(q.quizId)}
                    title="Delete this result"
                    aria-label={isConfirming ? `Confirm delete ${q.name}` : `Delete ${q.name}`}
                    className="rounded-[6px] border px-1.5 py-0.5 text-[12px] cursor-pointer shrink-0 transition-colors whitespace-nowrap"
                    style={{
                      color: isConfirming ? 'var(--mt-fail)' : 'var(--mt-muted)',
                      borderColor: isConfirming ? 'var(--mt-fail)' : 'var(--mt-line)',
                      background: isConfirming ? 'var(--mt-fail-bg)' : 'transparent',
                    }}
                  >
                    {isConfirming ? 'Delete?' : '🗑'}
                  </button>
                </div>

                {/* Score tiles */}
                <div className="grid grid-cols-3 gap-2 mt-2.5">
                  <div
                    className="px-2.5 py-2 rounded-[8px] border"
                    style={{ background: 'var(--mt-tile-bg)', borderColor: 'var(--mt-line)' }}
                  >
                    <strong
                      className="block text-[17px] leading-[1.25] font-bold tabular-nums whitespace-nowrap"
                      style={{ color: 'var(--mt-accent)' }}
                    >
                      {q.marks}/{q.total}
                    </strong>
                    <span className="text-[12px]" style={{ color: 'var(--mt-muted)' }}>
                      Marks
                    </span>
                  </div>
                  <div
                    className="px-2.5 py-2 rounded-[8px] border"
                    style={{ background: 'var(--mt-tile-bg)', borderColor: 'var(--mt-line)' }}
                  >
                    <strong
                      className="block text-[17px] leading-[1.25] font-bold tabular-nums whitespace-nowrap"
                      style={{ color: 'var(--mt-accent)' }}
                    >
                      {q.passMark}
                    </strong>
                    <span className="text-[12px]" style={{ color: 'var(--mt-muted)' }}>
                      Pass mark
                    </span>
                  </div>
                  <div
                    className="px-2.5 py-2 rounded-[8px] border"
                    style={{ background: 'var(--mt-tile-bg)', borderColor: 'var(--mt-line)' }}
                  >
                    <strong
                      className="block text-[17px] leading-[1.25] font-bold tabular-nums whitespace-nowrap"
                      style={{ color: 'var(--mt-accent)' }}
                    >
                      {q.total > 0 ? `${Number(((q.marks / q.total) * 100).toFixed(2))}%` : '—'}
                    </strong>
                    <span className="text-[12px]" style={{ color: 'var(--mt-muted)' }}>
                      Percentage
                    </span>
                  </div>
                </div>

                {/* Outcome banner */}
                <div
                  key={`${q.quizId}-${animKey}`}
                  className={`my-2 rounded-[8px] border py-1.5 px-2 text-center font-bold ${
                    result === 'PASS' ? 'mt-result-pass' : 'mt-result-fail'
                  }`}
                  style={{ borderColor: result === 'PASS' ? 'var(--mt-pass)' : 'var(--mt-fail)' }}
                >
                  {result === 'PASS' ? '✓ Passed' : 'Not passed'}
                </div>

                <p className="m-0 text-[12px] tabular-nums" style={{ color: 'var(--mt-muted)' }}>
                  Attended {q.attended}/{q.totalQuestions} · Correct {q.correct} · Incorrect {q.incorrect}
                </p>

                <dl
                  className="grid grid-cols-[max-content_1fr] gap-x-3.5 gap-y-0.5 mt-2.5 pt-2.5 border-t text-[12.5px]"
                  style={{ borderColor: 'var(--mt-line)' }}
                >
                  <dt style={{ color: 'var(--mt-muted)' }}>Name</dt>
                  <dd className="m-0 text-right break-words" style={{ color: 'var(--mt-text)' }}>
                    {q.studentName}
                  </dd>
                  <dt style={{ color: 'var(--mt-muted)' }}>Email</dt>
                  <dd className="m-0 text-right break-words" style={{ color: 'var(--mt-text)' }}>
                    {q.email}
                  </dd>
                  {q.regNumber && (
                    <>
                      <dt style={{ color: 'var(--mt-muted)' }}>Registration No.</dt>
                      <dd className="m-0 text-right tabular-nums" style={{ color: 'var(--mt-text)' }}>
                        {q.regNumber}
                      </dd>
                    </>
                  )}
                  {!q.hidden && q.venue && (
                    <>
                      <dt style={{ color: 'var(--mt-muted)' }}>Venue</dt>
                      <dd className="m-0 text-right break-words" style={{ color: 'var(--mt-text)' }}>
                        {q.venue}
                      </dd>
                    </>
                  )}
                  {q.batch && (
                    <>
                      <dt style={{ color: 'var(--mt-muted)' }}>Batch</dt>
                      <dd className="m-0 text-right break-words" style={{ color: 'var(--mt-text)' }}>
                        {q.batch}
                      </dd>
                    </>
                  )}
                </dl>
              </li>
            );
          })}
        </ul>
      )}

      {note && (
        <p role="status" className="my-2 text-[12.5px]" style={{ color: 'var(--mt-muted)' }}>
          {note}
        </p>
      )}

      <div className="space-y-2 mt-2.5">
        <button
          type="button"
          onClick={handleRescan}
          className="w-full py-2 px-3 rounded-[8px] border text-[13px] font-medium cursor-pointer transition-colors hover:border-[#7aa2ff] hover:text-[#7aa2ff]"
          style={{
            background: 'var(--mt-card)',
            borderColor: 'var(--mt-line)',
            color: 'var(--mt-text)',
          }}
        >
          Rescan
        </button>
        <button
          type="button"
          onClick={handleClearClick}
          className="w-full py-2 px-3 rounded-[8px] border text-[13px] font-medium cursor-pointer transition-colors hover:border-[#ff8e8e] hover:text-[#ff8e8e]"
          style={{
            background: confirmClear ? 'var(--mt-fail-bg)' : 'var(--mt-card)',
            borderColor: confirmClear ? 'var(--mt-fail)' : 'var(--mt-line)',
            color: confirmClear ? 'var(--mt-fail)' : 'var(--mt-text)',
          }}
        >
          {confirmClear ? 'Click again to delete everything' : 'Clear all data'}
        </button>
      </div>
    </div>
  );
}
