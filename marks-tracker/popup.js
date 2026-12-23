const $ = id => document.getElementById(id);

const THEME_MODES = ['system', 'light', 'dark'];
const THEME_LABELS = { system: 'Auto', light: 'Light', dark: 'Dark' };
const THEME_NAMES = { system: 'System', light: 'Light', dark: 'Dark' };
const THEME_CACHE_KEY = 'mt-theme';

function validTheme(value) {
  return THEME_MODES.includes(value) ? value : 'system';
}

function applyTheme(mode) {
  const safeMode = validTheme(mode);
  if (safeMode === 'system') delete document.documentElement.dataset.theme;
  else document.documentElement.dataset.theme = safeMode;

  const btn = $('theme-toggle');
  const next = THEME_MODES[(THEME_MODES.indexOf(safeMode) + 1) % THEME_MODES.length];
  if (btn) {
    btn.dataset.mode = safeMode;
    btn.title = `Theme: ${THEME_NAMES[safeMode]} (click for ${THEME_NAMES[next]})`;
    btn.setAttribute('aria-label', `Theme: ${THEME_NAMES[safeMode]}. Click to switch to ${THEME_NAMES[next]} mode.`);
  }
  if ($('theme-label')) $('theme-label').textContent = THEME_LABELS[safeMode];
}

// Apply cached preference immediately so there is no flash on reopen.
try {
  applyTheme(localStorage.getItem(THEME_CACHE_KEY));
} catch {
  applyTheme('system');
}

async function initTheme() {
  const { theme = 'system' } = await chrome.storage.local.get('theme');
  const mode = validTheme(theme);
  try { localStorage.setItem(THEME_CACHE_KEY, mode); } catch {}
  applyTheme(mode);
}

$('theme-toggle').addEventListener('click', async () => {
  const current = validTheme($('theme-toggle').dataset.mode);
  const next = THEME_MODES[(THEME_MODES.indexOf(current) + 1) % THEME_MODES.length];
  applyTheme(next);
  try { localStorage.setItem(THEME_CACHE_KEY, next); } catch {}
  await chrome.storage.local.set({ theme: next });
});

matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
  if (!document.documentElement.dataset.theme) applyTheme('system');
});

function element(tag, content = '', className = '') {
  const el = document.createElement(tag);
  el.textContent = content; // website data is never run as HTML
  el.className = className;
  return el;
}

function deleteButton(q) {
  const button = element('button', '🗑', 'delete');
  button.type = 'button';
  button.title = 'Delete this result';
  button.setAttribute('aria-label', `Delete ${q.name}`);
  button.addEventListener('click', async () => {
    if (!button.classList.contains('confirm')) { // first click asks, second deletes
      button.classList.add('confirm');
      button.textContent = 'Delete?';
      return;
    }
    const { results = {} } = await chrome.storage.local.get('results');
    delete results[q.quizId];
    await chrome.storage.local.set({ results });
    if (!Object.keys(results).length) await chrome.storage.local.remove(['owner', 'issue']);
  });
  return button;
}

const known = v => v !== null && v !== undefined && v !== '';

function tile(value, label) {
  const box = element('div', '', 'tile');
  box.append(element('strong', value), element('span', label));
  return box;
}

// Pass or fail from the marks; falls back to the reported status if marks or pass mark are missing.
function outcome(q) {
  if (known(q.marks) && known(q.passMark)) return q.marks >= q.passMark ? 'PASS' : 'FAIL';
  return q.status;
}

function card(q) {
  const li = element('li');
  const title = element('div', '', 'row');
  title.append(element('h2', q.name));
  if (q.hidden) title.append(element('span', 'HIDDEN', 'badge HIDDEN'));
  title.append(deleteButton(q));
  li.append(title);

  // Anything not sent by the quiz response is left out completely.
  const tiles = element('div', '', 'tiles');
  if (known(q.marks)) tiles.append(tile(known(q.total) ? `${q.marks}/${q.total}` : q.marks, 'Marks'));
  if (known(q.passMark)) tiles.append(tile(q.passMark, 'Pass mark'));
  const pct = known(q.percentage)
    ? Number(q.percentage)
    : known(q.marks) && known(q.total) && q.total > 0
      ? Math.round(q.marks / q.total * 10000) / 100
      : null;
  if (known(pct) && Number.isFinite(pct)) tiles.append(tile(`${Number(pct.toFixed(2))}%`, 'Percentage'));
  if (tiles.children.length) li.append(tiles);

  const result = outcome(q);
  if (result) li.append(element('div', result === 'PASS' ? '✓ Passed' : 'Not passed', `result ${result}`));

  const counts = [];
  if (known(q.attended)) counts.push(`Attended ${q.attended}${known(q.totalQuestions) ? '/' + q.totalQuestions : ''}`);
  if (known(q.correct)) counts.push(`Correct ${q.correct}`);
  if (known(q.incorrect)) counts.push(`Incorrect ${q.incorrect}`);
  if (counts.length) li.append(element('p', counts.join(' · '), 'meta'));

  // Hidden tests show the batch only; other tests keep venue and batch.
  const info = element('dl');
  for (const [label, value] of [['Name', q.studentName], ['Email', q.email],
    ['Registration No.', q.regNumber], ['Venue', q.hidden ? null : q.venue], ['Batch', q.batch]]) {
    if (known(value)) info.append(element('dt', label), element('dd', value));
  }
  if (info.children.length) li.append(info);
  return li;
}

async function render() {
  const { results = {}, issue = '' } = await chrome.storage.local.get(['results', 'issue']);
  const quizzes = Object.values(results).sort((a, b) => b.capturedAt - a.capturedAt);
  $('count').textContent = quizzes.length;
  $('empty').hidden = quizzes.length > 0;
  $('issue').hidden = !issue;
  $('issue').textContent = issue;
  $('list').replaceChildren(...quizzes.map(card));
  renderHiddenAverage(quizzes.filter(q => q.hidden));
}

// Average of hidden tests only. Normal (non-hidden) results are ignored here.
const average = values => values.length ? values.reduce((sum, v) => sum + v, 0) / values.length : null;
const round2 = n => Math.round(n * 100) / 100;

function percentageOf(q) {
  if (known(q.percentage) && Number.isFinite(Number(q.percentage))) return Number(q.percentage);
  if (known(q.marks) && known(q.total) && q.total > 0) return q.marks / q.total * 100;
  return null;
}

function renderHiddenAverage(hidden) {
  const avgMarks = average(hidden.filter(q => known(q.marks)).map(q => Number(q.marks)));
  const avgPct = average(hidden.map(percentageOf).filter(v => v !== null && Number.isFinite(v)));
  $('hidden-avg').hidden = hidden.length === 0;
  $('hidden-note').hidden = hidden.length === 0;
  $('hidden-marks').textContent = avgMarks === null ? '–' : round2(avgMarks);
  $('hidden-pct').textContent = avgPct === null ? '–' : `${round2(avgPct)}%`;
  $('hidden-note').textContent = `Average of ${hidden.length} hidden test${hidden.length === 1 ? '' : 's'}`;

  // Same averages, but only the hidden tests that were passed.
  const passed = hidden.filter(q => outcome(q) === 'PASS');
  const passMarks = average(passed.filter(q => known(q.marks)).map(q => Number(q.marks)));
  const passPct = average(passed.map(percentageOf).filter(v => v !== null && Number.isFinite(v)));
  $('pass-hidden-avg').hidden = passed.length === 0;
  $('pass-hidden-marks').textContent = passMarks === null ? '–' : round2(passMarks);
  $('pass-hidden-pct').textContent = passPct === null ? '–' : `${round2(passPct)}%`;
}

$('rescan').addEventListener('click', async () => {
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    await chrome.tabs.sendMessage(tab.id, { type: 'mt-rescan' });
    $('note').textContent = 'Reloading the quiz page. If nothing changes, open the result again.';
  } catch {
    $('note').textContent = 'Open a quiz result in this tab, then rescan. Refresh the tab once if you just updated the extension.';
  }
  $('note').hidden = false;
});

let confirming = false;
$('clear').addEventListener('click', async () => {
  confirming = !confirming;
  $('clear').textContent = confirming ? 'Click again to delete everything' : 'Clear all data';
  if (!confirming) {
    const { theme } = await chrome.storage.local.get('theme');
    await chrome.storage.local.clear();
    if (theme) await chrome.storage.local.set({ theme });
  }
});

// Remove data kept by older versions that is no longer used.
chrome.storage.local.remove(['profile', 'batches', 'batchOwner', 'assessments', 'picks', 'debug']);
chrome.storage.onChanged.addListener(changes => {
  if (changes.theme) {
    const mode = validTheme(changes.theme.newValue);
    try { localStorage.setItem(THEME_CACHE_KEY, mode); } catch {}
    applyTheme(mode);
  }
  if (changes.results || changes.issue) render();
});
initTheme();
render();
