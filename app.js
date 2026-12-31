'use strict';

const el = id => document.getElementById(id);
const storageKey = 'in-ctc-inhand.language';
const stateKey = 'in-ctc-inhand.state.v1';
const language = el('language');
const dialog = document.querySelector('dialog');
const toast = el('toast');
const toastText = el('toastText');
const undoBtn = el('undoBtn');

let state = loadState();
let lastUndoSnapshot = null;
let toastTimer = 0;

function showToast(message, options = {}) {
  if (!toast || !toastText) return;
  const durationMs = options.durationMs ?? 1800;
  clearTimeout(toastTimer);
  toastText.textContent = String(message ?? '');
  if (options.canUndo && undoBtn) {
    undoBtn.hidden = false;
    toast.classList.add('has-action');
  } else if (undoBtn) {
    undoBtn.hidden = true;
    toast.classList.remove('has-action');
  }
  if (typeof toast.showPopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    try { toast.showPopover(); } catch {}
  }
  toast.classList.add('show');
  toastTimer = setTimeout(() => {
    toast.classList.remove('show', 'has-action');
    if (undoBtn) undoBtn.hidden = true;
    if (typeof toast.hidePopover === 'function') {
      try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    }
  }, durationMs);
}

function loadState() {
  try {
    const raw = localStorage.getItem(stateKey);
    if (!raw) return normalizeConfig(DEFAULT_CONFIG);
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return normalizeConfig(DEFAULT_CONFIG);
    return normalizeConfig(parsed);
  } catch {
    return normalizeConfig(DEFAULT_CONFIG);
  }
}

function saveState() {
  try {
    localStorage.setItem(stateKey, JSON.stringify({ ...state, schemaVersion: 1 }));
  } catch {
    // Ignore storage quota or private mode restrictions cleanly.
  }
}

let choice = matchLanguage(new URLSearchParams(location.search).get('lang'));
try { choice ||= matchLanguage(localStorage.getItem(storageKey)); } catch {}
el('version').textContent = RELEASE;
language.add(new Option('', 'auto'));
for (const [code, text] of Object.entries(messages)) language.add(new Option(text.name, code));

function currentLang() {
  return choice || detectLanguage(navigator.languages, navigator.language);
}

function translate() {
  const code = currentLang();
  const t = messages[code];
  document.documentElement.lang = code;
  document.documentElement.dir = 'ltr';
  document.title = t.appTitle;
  el('appTitle').textContent = t.appTitle;
  language.options[0].textContent = t.auto;
  language.value = choice || 'auto';
  for (const id of ['language', 'help', 'close']) {
    const node = el(id);
    if (node) node.setAttribute('aria-label', t[id]);
  }
  for (const node of document.querySelectorAll('[data-text]')) {
    const key = node.dataset.text;
    if (Object.hasOwn(t, key)) node.textContent = t[key];
  }
  const fb = el('feedback');
  if (fb) {
    const ver = typeof RELEASE === 'string' ? RELEASE : '';
    const params = new URLSearchParams({ app: 'in-ctc-inhand', v: ver, lang: code });
    fb.setAttribute('href', 'https://peterkuo.github.io/webApps/feedback/?' + params.toString());
  }
  const banner = el('lawReviewBanner');
  if (banner && typeof getLawReviewNotice === 'function') {
    const notice = getLawReviewNotice(new Date());
    if (notice && notice.due) {
      banner.textContent = t.lawReviewWarning.replace('{date}', LAW_META.reviewDue);
      banner.hidden = false;
    } else {
      banner.textContent = '';
      banner.hidden = true;
    }
  }
  render();
}

language.onchange = () => {
  choice = matchLanguage(language.value);
  try {
    if (choice) localStorage.setItem(storageKey, choice);
    else localStorage.removeItem(storageKey);
  } catch {}
  if (location.protocol !== 'file:') {
    const url = new URL(location.href);
    url.searchParams.delete('lang');
    history.replaceState(null, '', url);
  }
  translate();
};

window.addEventListener('languagechange', () => { if (!choice) translate(); });
el('help').onclick = () => dialog.showModal();

function buildSummaryText(res) {
  const t = messages[currentLang()];
  return t.summaryTemplate
    .replace('{regime}', res.config.regime === 'new' ? t.regimeNew : t.regimeOld)
    .replace('{ctc}', formatINR(res.annual.ctc))
    .replace('{gross}', formatINR(res.annual.gross))
    .replace('{basic}', formatINR(res.monthly.basic))
    .replace('{hra}', formatINR(res.monthly.hra))
    .replace('{special}', formatINR(res.monthly.special))
    .replace('{eeEpf}', formatINR(res.monthly.employeeEpf))
    .replace('{pt}', formatINR(res.monthly.pt))
    .replace('{tds}', formatINR(res.monthly.tds))
    .replace('{erEpf}', formatINR(res.monthly.employerEpf))
    .replace('{gratuity}', formatINR(res.monthly.gratuity))
    .replace('{inHand}', formatINR(res.monthly.inHand))
    .replace('{inHandYr}', formatINR(res.annual.inHand));
}

function render() {
  const code = currentLang();
  const t = messages[code];
  const res = computeCtcBreakdown(state);
  state = res.config;

  // Hero summary
  const pill = el('regimePill');
  pill.dataset.status = state.regime;
  pill.textContent = state.regime === 'new' ? t.regimePillNew : t.regimePillOld;

  el('inHandMonthly').textContent = formatINR(res.monthly.inHand);
  el('inHandAnnual').textContent = t.annualSub
    .replace('{annual}', formatINR(res.annual.inHand))
    .replace('{pct}', String(res.shares.inHandPct));

  // Distribution bar
  el('barInHand').style.width = res.shares.inHandPct + '%';
  el('barRetirals').style.width = res.shares.retiralsPct + '%';
  el('barTax').style.width = res.shares.taxPtPct + '%';

  el('legInHand').textContent = t.legendInHand.replace('{pct}', String(res.shares.inHandPct));
  el('legRetirals').textContent = t.legendRetirals.replace('{pct}', String(res.shares.retiralsPct));
  el('legTax').textContent = t.legendTaxPt.replace('{pct}', String(res.shares.taxPtPct));

  // TDS status & regime comparison
  const effTdsRate = res.annual.gross > 0 ? Math.round((res.annual.tds / res.annual.gross) * 1000) / 10 : 0;
  el('tdsStatusBadge').textContent = res.annual.tds === 0
    ? t.zeroTdsBadge
    : `TDS: ${formatINR(res.monthly.tds)}${t.perMonth} (${effTdsRate}%)`;

  const altName = res.altRegime === 'new' ? t.altNameNew : t.altNameOld;
  if (res.monthlyDiffVsAlt > 0) {
    el('compareAlt').textContent = t.compareDiffBetter
      .replace('{alt}', altName)
      .replace('{diff}', formatINR(res.monthlyDiffVsAlt, true));
  } else if (res.monthlyDiffVsAlt < 0) {
    el('compareAlt').textContent = t.compareDiffLess
      .replace('{alt}', altName)
      .replace('{diff}', formatINR(res.monthlyDiffVsAlt));
  } else {
    el('compareAlt').textContent = t.compareDiffSame.replace('{alt}', altName);
  }

  // Controls sync
  const ctcInput = el('ctcInput');
  if (document.activeElement !== ctcInput) ctcInput.value = String(state.ctcLakh);
  syncAmountRange(el('ctcRange'), state.ctcLakh, 3, 60, 0.5);
  el('ctcEquiv').textContent = t.ctcAnnualEquiv.replace('{inr}', formatINR(res.annual.ctc));

  const oldBox = el('oldRegimeBox');
  oldBox.hidden = state.regime !== 'old';
  const rentInput = el('rentInput');
  if (document.activeElement !== rentInput) rentInput.value = String(state.monthlyRent);
  const extraInput = el('extra80cInput');
  if (document.activeElement !== extraInput) extraInput.value = String(state.extra80c);

  for (const btn of document.querySelectorAll('[data-ctc]')) {
    btn.setAttribute('aria-pressed', String(Number(btn.dataset.ctc) === state.ctcLakh));
  }
  for (const btn of document.querySelectorAll('[data-regime]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.regime === state.regime));
  }
  for (const btn of document.querySelectorAll('[data-epf]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.epf === state.epfMode));
  }
  for (const btn of document.querySelectorAll('[data-basic]')) {
    btn.setAttribute('aria-pressed', String(Number(btn.dataset.basic) === state.basicPct));
  }
  for (const btn of document.querySelectorAll('[data-metro]')) {
    btn.setAttribute('aria-pressed', String((btn.dataset.metro === 'true') === state.metro));
  }
  for (const btn of document.querySelectorAll('[data-pt]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.pt === state.ptMode));
  }
  for (const btn of document.querySelectorAll('[data-gratuity]')) {
    btn.setAttribute('aria-pressed', String((btn.dataset.gratuity === 'true') === state.gratuityInCtc));
  }

  // Payslip table
  el('taxableNote').textContent = t.rowTaxable.replace('{std}', formatINR(res.tax.standardDeduction)) +
    ': ' + formatINR(res.tax.taxableIncome);

  const m = res.monthly;
  const a = res.annual;
  el('mBasic').textContent = formatINR(m.basic);
  el('aBasic').textContent = formatINR(a.basic);
  el('mHra').textContent = formatINR(m.hra);
  el('aHra').textContent = formatINR(a.hra);
  el('mSpecial').textContent = formatINR(m.special);
  el('aSpecial').textContent = formatINR(a.special);
  el('mGross').textContent = formatINR(m.gross);
  el('aGross').textContent = formatINR(a.gross);

  el('mEmpEpf').textContent = formatINR(m.employerEpf);
  el('aEmpEpf').textContent = formatINR(a.employerEpf);
  el('mGratuity').textContent = formatINR(m.gratuity);
  el('aGratuity').textContent = formatINR(a.gratuity);
  el('mCtc').textContent = formatINR(m.ctc);
  el('aCtc').textContent = formatINR(a.ctc);

  el('mEeEpf').textContent = m.employeeEpf > 0 ? '−' + formatINR(m.employeeEpf) : formatINR(0);
  el('aEeEpf').textContent = a.employeeEpf > 0 ? '−' + formatINR(a.employeeEpf) : formatINR(0);
  el('mPt').textContent = m.pt > 0 ? '−' + formatINR(m.pt) : formatINR(0);
  el('aPt').textContent = a.pt > 0 ? '−' + formatINR(a.pt) : formatINR(0);
  el('mTds').textContent = m.tds > 0 ? '−' + formatINR(m.tds) : formatINR(0);
  el('aTds').textContent = a.tds > 0 ? '−' + formatINR(a.tds) : formatINR(0);

  el('mInHand').textContent = formatINR(m.inHand);
  el('aInHand').textContent = formatINR(a.inHand);
}

function updateState(patch) {
  state = normalizeConfig({ ...state, ...patch });
  saveState();
  render();
}

// Event bindings
for (const btn of document.querySelectorAll('[data-ctc]')) {
  btn.onclick = () => updateState({ ctcLakh: Number(btn.dataset.ctc) });
}
for (const btn of document.querySelectorAll('[data-regime]')) {
  btn.onclick = () => updateState({ regime: btn.dataset.regime });
}
for (const btn of document.querySelectorAll('[data-epf]')) {
  btn.onclick = () => updateState({ epfMode: btn.dataset.epf });
}
for (const btn of document.querySelectorAll('[data-basic]')) {
  btn.onclick = () => updateState({ basicPct: Number(btn.dataset.basic) });
}
for (const btn of document.querySelectorAll('[data-metro]')) {
  btn.onclick = () => updateState({ metro: btn.dataset.metro === 'true' });
}
for (const btn of document.querySelectorAll('[data-pt]')) {
  btn.onclick = () => updateState({ ptMode: btn.dataset.pt });
}
for (const btn of document.querySelectorAll('[data-gratuity]')) {
  btn.onclick = () => updateState({ gratuityInCtc: btn.dataset.gratuity === 'true' });
}

el('ctcDown').onclick = () => updateState({ ctcLakh: Math.max(1, Math.round((state.ctcLakh - 1) * 10) / 10) });
el('ctcUp').onclick = () => updateState({ ctcLakh: Math.min(500, Math.round((state.ctcLakh + 1) * 10) / 10) });
el('ctcInput').oninput = () => {
  const v = Number(el('ctcInput').value);
  if (Number.isFinite(v) && v >= 1) updateState({ ctcLakh: v });
};
el('ctcInput').onblur = () => {
  const raw = el('ctcInput').value.trim();
  const v = Number(raw);
  if (raw === '' || !Number.isFinite(v) || v < 1 || v > 500) {
    showToast(messages[currentLang()].ctcRangeClamped, { durationMs: 2600 });
  }
  el('ctcInput').value = String(state.ctcLakh);
};
el('ctcRange').oninput = () => updateState({ ctcLakh: Number(el('ctcRange').value) });

el('rentInput').oninput = () => {
  const v = Number(el('rentInput').value);
  if (Number.isFinite(v) && v >= 0) updateState({ monthlyRent: v });
};
el('rentInput').onblur = () => { el('rentInput').value = String(state.monthlyRent); };

el('extra80cInput').oninput = () => {
  const v = Number(el('extra80cInput').value);
  if (Number.isFinite(v) && v >= 0) updateState({ extra80c: v });
};
el('extra80cInput').onblur = () => { el('extra80cInput').value = String(state.extra80c); };

async function copyTextWithFeedback(text, toastKey) {
  const t = messages[currentLang()];
  try {
    if ((navigator.clipboard?.writeText || typeof document.execCommand === 'function')) {
      await copyWithSelection(text);
      showToast(t[toastKey]);
    } else {
      showToast(t.copyFallback);
    }
  } catch {
    showToast(t.copyFallback);
  }
}

el('shareBtn').onclick = async () => {
  const t = messages[currentLang()];
  const res = computeCtcBreakdown(state);
  const text = buildSummaryText(res);
  if (typeof navigator.share === 'function') {
    try {
      await navigator.share({ title: t.appTitle, text });
      showToast(t.shared);
      return;
    } catch (err) {
      if (err && err.name === 'AbortError') return;
    }
  }
  await copyTextWithFeedback(text, 'copied');
};

el('copySummary').onclick = async () => {
  const res = computeCtcBreakdown(state);
  await copyTextWithFeedback(buildSummaryText(res), 'copied');
};

el('resetBtn').onclick = () => {
  lastUndoSnapshot = { ...state };
  state = normalizeConfig(DEFAULT_CONFIG);
  saveState();
  render();
  showToast(messages[currentLang()].resetDone, { durationMs: 4200, canUndo: true });
};

undoBtn.onclick = () => {
  if (!lastUndoSnapshot) return;
  state = normalizeConfig(lastUndoSnapshot);
  lastUndoSnapshot = null;
  saveState();
  render();
  clearTimeout(toastTimer);
  toast.classList.remove('show', 'has-action');
  undoBtn.hidden = true;
  if (typeof toast.hidePopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
  }
};

document.addEventListener('keydown', event => {
  if (event.key === '?' && !event.ctrlKey && !event.metaKey && !event.altKey) {
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (!dialog.open) {
      event.preventDefault();
      dialog.showModal();
    }
  }
});

window.addEventListener('error', () => {
  showToast('Unexpected error. Use Reset if display looks wrong.', { durationMs: 3000 });
});
window.addEventListener('unhandledrejection', () => {
  showToast('Unexpected error. Use Reset if display looks wrong.', { durationMs: 3000 });
});

translate();

// Anchor the original step at the accepted amount. Keep the window while
// dragging so the opposite arrow can return to the starting amount.
function syncAmountRange(range, value, low, high, step) {
  const ticks = n => Math.floor(n / step + 1e-8);
  const offset = (value - Number(range.min)) / step;
  if (Number(range.step) !== step || value < Number(range.min) ||
      value > Number(range.max) || Math.abs(offset - Math.round(offset)) > 1e-8) {
    range.step = String(step);
    range.min = String(+(value - Math.max(0, ticks(value - low)) * step).toFixed(8));
    range.max = String(+(value + Math.max(0, ticks(high - value)) * step).toFixed(8));
  }
  range.value = String(value);
}

async function copyWithSelection(text) {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return;
    }
  } catch { /* Try the selected text below. */ }
  const field = document.createElement('textarea');
  const focus = document.activeElement;
  field.value = text;
  field.readOnly = true;
  field.style.cssText = 'position:fixed;top:0;left:0;opacity:0;pointer-events:none';
  try {
    (document.querySelector('dialog:modal') || document.body).append(field);
    field.focus({ preventScroll: true });
    field.select();
    if (!document.execCommand('copy')) throw new Error('Copy unavailable');
  } finally {
    field.remove();
    focus?.focus({ preventScroll: true });
  }
}

;(() => {
  const b = typeof document !== 'undefined' && document.getElementById('helpShareApp');
  if (!b || b.dataset.boundShareApp) return;
  b.dataset.boundShareApp = '1';
  b.addEventListener('click', async () => {
    const u = (location.protocol === 'http:' || location.protocol === 'https:') ? (location.origin + location.pathname) : location.href;
    const title = document.title || '';
    try {
      if (navigator.share) { await navigator.share({ title, url: u }); return; }
    } catch (e) { if (e && e.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(u); } catch { window.prompt('URL', u); }
  });
})();
