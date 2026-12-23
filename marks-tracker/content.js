// Saves a summary of each quiz result. Questions and answers are never stored.
const text = v => (typeof v === 'string' || typeof v === 'number') && String(v).trim()
  ? String(v).trim().slice(0, 200) : null;
const number = v => text(v) !== null && Number.isFinite(Number(v)) ? Number(v) : null;

async function save(url, data) {
  const params = new URL(url).searchParams;
  const quizId = params.get('quizId');
  const studentId = params.get('studentId') || '';
  const quiz = data?.response?.[0];
  if (!quizId || !quiz) return report('The last quiz had no result to save.');

  const marks = number(quiz.marks) ?? number(quiz.obtainedMarks);
  const total = number(quiz.totalMarks);
  let percentage = number(quiz.percentage);
  if (percentage === null && marks !== null && total > 0) percentage = Math.round(marks / total * 10000) / 100;
  if (marks === null && percentage === null) return report('The last quiz had no readable marks.');

  const { results = {}, owner = '' } = await chrome.storage.local.get(['results', 'owner']);
  if (owner && studentId !== owner) {
    return report('A result for a different student was skipped. Clear all data to switch accounts.');
  }
  const form = quiz.additionalDetails || {};
  const status = text(quiz.status)?.toUpperCase();
  const fresh = {
    name: text(quiz.quizName), marks, total, percentage,
    hidden: quiz.isShowResult === false,
    passMark: total > 0 && number(quiz.passPercentage) !== null
      ? Math.round(total * number(quiz.passPercentage)) / 100 : null,
    status: ['PASS', 'FAIL'].includes(status) ? status : null,
    attended: number(quiz.attended), totalQuestions: number(quiz.totalQuestions),
    correct: number(quiz.totalCorrectAnswered), incorrect: number(quiz.totalIncorrectAnswered),
    studentName: text(quiz.studentName), email: text(quiz.studentEmail),
    // Forms spell this field differently; "Ragistration" is their typo.
    regNumber: text(form['Registration Number']) ?? text(form.RegistrationNo) ?? text(form.RagistrationNo),
    venue: text(form.Venue), batch: text(form.Batch)
  };
  const record = { ...results[quizId], quizId, capturedAt: Date.now() };
  for (const [key, value] of Object.entries(fresh)) record[key] = value ?? record[key] ?? null;
  record.name ||= `Quiz ${quizId}`;
  results[quizId] = record; // one entry per quiz
  await chrome.storage.local.set({ results, owner: studentId, issue: '' });
}

function report(issue) {
  return chrome.storage.local.set({ issue });
}

// Rescan: reloading makes the page request the open result again.
chrome.runtime.onMessage.addListener((msg, sender, reply) => {
  if (msg?.type !== 'mt-rescan' || window !== window.top) return;
  reply(true);
  location.reload();
});

window.addEventListener('message', event => {
  if (event.source !== window || event.origin !== window.origin) return;
  const msg = event.data;
  if (msg?.source !== 'mt-hook' || typeof msg.url !== 'string') return;
  if (!new URL(msg.url).pathname.endsWith('/subject/v1/student/get-student-quiz-response')) return;
  navigator.locks.request('mt-save', () => save(msg.url, msg.data))
    .catch(err => console.warn('[Marks Tracker] Save failed. Refresh the page.', err));
});
