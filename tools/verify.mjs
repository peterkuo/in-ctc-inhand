import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { runInNewContext } from 'node:vm';
import { fixedHTML } from './history.mjs';
import { offlineHTML } from './offline.mjs';
import { isAllowedPreviewFile } from './preview.mjs';
import { validateDirectoryNames } from './directory-names.mjs';

const { messages, detectLanguage } = createRequire(import.meta.url)('../locales.js');
const calc = createRequire(import.meta.url)('../calc.js');
const read = file => readFileSync(file, 'utf8').replaceAll('\r\n', '\n');

test('manual update instructions require a visible update control', () => {
  const page = read('index.html');
  assert.match(page, /id="update"[^>]*hidden[^>]*>[^<]*<\/button>\s*<p data-text="browserUpdates"/);
  assert.match(read('style.css'), /#update\[hidden\]\s*\{\s*display:\s*none/);
  assert.match(page, /id="offline"[\s\S]*?<\/a>\s*<p data-text="downloadHelp"/);
  assert.doesNotMatch(read('offline.html'), /data-text="(?:updates|browserUpdates|downloadHelp)"/);
});

test('(A)-class IN-only hi + en languages, complete labels and primary language fallback', () => {
  assert.deepEqual(Object.keys(messages).sort(), ['en', 'hi']);
  for (const [lang, t] of Object.entries(messages)) {
    assert.equal(detectLanguage([lang]), lang);
    for (const field of Object.keys(messages.en)) assert.ok(t[field]?.trim(), lang + ' ' + field);
    for (const [, field] of read('index.html').matchAll(/data-text="([^"]+)"/g)) assert.ok(t[field], lang + ' ' + field);
  }
  assert.equal(detectLanguage(['hi-IN', 'en-IN']), 'hi');
  assert.equal(detectLanguage(['en-IN', 'hi']), 'en');
  assert.equal(detectLanguage(['fr-FR', 'hi']), 'en');
  assert.equal(detectLanguage(['zh-TW', 'hi']), 'en');
  assert.equal(detectLanguage([], 'hi'), 'hi');
});

test('Indian CTC breakdown & FY 2025-26 tax engine accuracy', () => {
  // 1. Default 12 LPA (₹12,00,000), 40% Basic, Metro, Cap EPF, Gratuity, PT standard, New Regime
  const r12 = calc.computeCtcBreakdown({ ctcLakh: 12, regime: 'new', epfMode: 'cap', basicPct: 40, metro: true });
  assert.equal(r12.annual.ctc, 1200000);
  assert.equal(r12.annual.basic, 480000);
  assert.equal(r12.annual.hra, 240000);
  assert.equal(r12.annual.employerEpf, 21600);
  assert.equal(r12.annual.employeeEpf, 21600);
  assert.equal(r12.annual.gratuity, Math.round(480000 * (15 / (26 * 12))));
  assert.equal(
    r12.annual.basic + r12.annual.hra + r12.annual.special + r12.annual.employerEpf + r12.annual.gratuity,
    r12.annual.ctc,
    'CTC component identity must hold exactly'
  );
  assert.equal(r12.annual.pt, 2400);
  assert.equal(r12.annual.tds, 0, '12 LPA under FY25-26 New Regime has 0 TDS u/s 87A');

  // 2. Boundary: ₹13.2L CTC, no EPF, no Gratuity => Gross ₹13.2L, Taxable ₹12.45L => marginal relief applies!
  const rMarginal = calc.computeCtcBreakdown({
    ctcLakh: 13.2, regime: 'new', epfMode: 'none', gratuityInCtc: false, ptMode: 'none'
  });
  // Gross 13,20,000 - 75,000 = 12,45,000 taxable.
  // Slab tax = 20,000 (4-8L) + 40,000 (8-12L) + 6,750 (45k*15%) = 66,750.
  // Excess over 12L = 45,000 < 66,750 => Marginal relief caps baseTax at 45,000; +4% cess = 46,800.
  assert.equal(rMarginal.tax.taxableIncome, 1245000);
  assert.equal(rMarginal.tax.baseTax, 45000);
  assert.equal(rMarginal.annual.tds, 46800);

  // 3. Full 12% EPF vs ₹1,800/mo cap at 24 LPA
  const r24Cap = calc.computeCtcBreakdown({ ctcLakh: 24, epfMode: 'cap', basicPct: 50 });
  const r24Full = calc.computeCtcBreakdown({ ctcLakh: 24, epfMode: 'full', basicPct: 50 });
  assert.equal(r24Cap.annual.employerEpf, 21600);
  assert.equal(r24Full.annual.employerEpf, 144000);
  assert.equal(
    r24Full.annual.basic + r24Full.annual.hra + r24Full.annual.special + r24Full.annual.employerEpf + r24Full.annual.gratuity,
    r24Full.annual.ctc
  );

  // 4. Old Regime with HRA exemption + 80C reduces tax vs no deductions
  const oldNoDed = calc.computeCtcBreakdown({ ctcLakh: 15, regime: 'old', epfMode: 'none', monthlyRent: 0, extra80c: 0 });
  const oldWithDed = calc.computeCtcBreakdown({ ctcLakh: 15, regime: 'old', epfMode: 'full', monthlyRent: 35000, extra80c: 100000 });
  assert.ok(oldWithDed.tax.hraExemption > 0);
  assert.equal(oldWithDed.tax.sec80c, 150000);
  assert.ok(oldWithDed.annual.tds < oldNoDed.annual.tds);

  // 5. Indian comma formatter
  assert.equal(calc.formatINR(1200000), '₹12,00,000');
  assert.equal(calc.formatINR(12345678), '₹1,23,45,678');
  assert.equal(calc.formatINR(950), '₹950');

  // 6. High-income surcharge marginal relief exactness (fixes legacy approximation bug)
  const r51 = calc.computeCtcBreakdown({ ctcLakh: 51, regime: 'new', epfMode: 'none', gratuityInCtc: false, ptMode: 'none' });
  assert.equal(r51.tax.taxableIncome, 5025000);
  assert.equal(r51.tax.baseTax, 1087500);
  assert.equal(r51.tax.surcharge, 17500);
  assert.equal(r51.tax.cess, 44200);
  assert.equal(r51.annual.tds, 1149200);
  const direct51 = calc.computeIncomeTaxForRegime({
    grossAnnual: 5100000, basicAnnual: 2040000, hraAnnual: 1020000,
    employeeEpfAnnual: 0, ptAnnual: 0, regime: 'new', metro: true, monthlyRent: 0, extra80c: 0
  });
  assert.equal(direct51.annualTax, r51.annual.tds);
  assert.equal(direct51.surcharge, r51.tax.surcharge);

  // 7. Old Regime exact tie at 26L & Old Regime beating New at 30L
  const r26Old = calc.computeCtcBreakdown({
    ctcLakh: 26, regime: 'old', epfMode: 'none', basicPct: 50, metro: true,
    gratuityInCtc: false, ptMode: 'none', monthlyRent: 65000, extra80c: 150000
  });
  assert.equal(r26Old.annual.tds, 351000);
  assert.equal(r26Old.monthlyDiffVsAlt, 0);
  const r30Old = calc.computeCtcBreakdown({
    ctcLakh: 30, regime: 'old', epfMode: 'none', basicPct: 50, metro: true,
    gratuityInCtc: false, ptMode: 'none', monthlyRent: 75000, extra80c: 150000
  });
  assert.equal(r30Old.annual.tds, 444600);
  assert.ok(r30Old.monthlyDiffVsAlt > 0);
});

test('LAW_META parity with compiled descriptor, reviewDue banner trigger, and oracle lock', () => {
  const desc = JSON.parse(read('tools/calculator-kit/descriptor.json'));
  const oracles = JSON.parse(read('tools/oracles/index.json'));
  for (const k of ['region', 'taxYear', 'effectiveFrom', 'effectiveTo', 'reviewDue', 'authority', 'officialUrl', 'timeZone']) {
    assert.equal(calc.LAW_META[k], desc.LAW_META[k], `LAW_META.${k} mismatch`);
  }
  assert.equal(calc.getLawReviewNotice(new Date('2027-03-31T12:00:00Z')).due, false);
  assert.equal(calc.getLawReviewNotice(new Date('2027-04-01T12:00:00Z')).due, false);
  assert.equal(calc.getLawReviewNotice(new Date('2027-04-02T12:00:00Z')).due, true);
  assert.ok(oracles.cases.length >= 14);
  for (const oc of oracles.cases) {
    const res = calc.computeCtcBreakdown({
      ctcLakh: Number(oc.input.ctcLakh),
      regime: oc.input.regime,
      epfMode: oc.input.epfMode,
      basicPct: Number(oc.input.basicPct),
      metro: oc.input.metro,
      gratuityInCtc: oc.input.gratuityInCtc,
      ptMode: oc.input.ptMode,
      monthlyRent: Number(oc.input.monthlyRent),
      extra80c: Number(oc.input.extra80c)
    });
    const map = {
      annualCtc: res.annual.ctc,
      basicAnnual: res.annual.basic,
      hraAnnual: res.annual.hra,
      specialAnnual: res.annual.special,
      grossAnnual: res.annual.gross,
      employerEpfAnnual: res.annual.employerEpf,
      gratuityAnnual: res.annual.gratuity,
      employeeEpfAnnual: res.annual.employeeEpf,
      ptAnnual: res.annual.pt,
      annualTax: res.annual.tds,
      annualInHand: res.annual.inHand,
      monthlyInHand: res.monthly.inHand,
      monthlyDiffVsAlt: res.monthlyDiffVsAlt,
      standardDeduction: res.tax.standardDeduction,
      hraExemption: res.tax.hraExemption,
      sec80c: res.tax.sec80c,
      taxableIncome: res.tax.taxableIncome,
      baseTax: res.tax.baseTax,
      rebate87A: res.tax.rebate87A,
      marginalRelief: res.tax.marginalRelief,
      surcharge: res.tax.surcharge,
      cess: res.tax.cess
    };
    for (const [k, v] of Object.entries(oc.expected)) {
      if (Object.hasOwn(map, k)) {
        assert.equal(String(map[k]), String(v), `${oc.id}.${k}`);
      }
    }
  }
});

test('syncAmountRange keeps exact step anchor at high CTC (IN-CTC-INHAND-P1-001)', () => {
  const code = read('app.js').match(/function syncAmountRange[\s\S]*?\n\}/)[0];
  const syncAmountRange = runInNewContext(code + '; syncAmountRange;');
  const range = { min: '3', max: '60', step: '0.5', value: '12' };
  syncAmountRange(range, 100, 3, 60, 0.5);
  assert.equal(range.value, '100');
  assert.equal(Number(range.max), 100);
  syncAmountRange(range, 99.5, 3, 60, 0.5);
  assert.equal(range.value, '99.5');
  syncAmountRange(range, 100, 3, 60, 0.5);
  assert.equal(range.value, '100');
  syncAmountRange(range, 1, 3, 60, 0.5);
  assert.equal(range.value, '1');
});

test('state.v1 storage migration and corrupt JSON fallback preserve all 9 fields', () => {
  const sample = {
    schemaVersion: 1,
    ctcLakh: 28.5,
    regime: 'old',
    epfMode: 'full',
    basicPct: 50,
    metro: false,
    gratuityInCtc: false,
    ptMode: 'mh',
    monthlyRent: 45000,
    extra80c: 120000
  };
  assert.deepEqual(calc.normalizeConfig(sample), sample);
  const res = calc.computeCtcBreakdown(sample);
  assert.equal(res.annual.ctc, 2850000);
  assert.equal(res.annual.pt, 2500);
  assert.equal(res.config.metro, false);
  assert.equal(calc.normalizeConfig({ ctcLakh: 'bad', ptMode: 'invalid' }).ctcLakh, 12);
  assert.equal(calc.normalizeConfig({ ctcLakh: 'bad', ptMode: 'invalid' }).ptMode, 'standard');
});

test('one portable file with same version, dual links whitelist and full license', () => {
  const html = read('offline.html');
  assert.equal(html, offlineHTML(), 'Rebuild with node tools/offline.mjs');
  assert.ok(html.includes(read('LICENSE').trimEnd()));
  assert.match(read('version.js').trim(), /^const RELEASE = 'v(?:\d{3}|[1-9]\d{3,})';$/);
  assert.ok(html.includes(read('version.js').trim()));
  const stripped = html
    .replace(/<a id="moreApps" href="https:\/\/peterkuo\.github\.io\/webApps\/" target="_blank" rel="noopener noreferrer" data-text="moreApps">[^<]*<\/a>/g, '')
    .replace(/<a id="feedback" href="https:\/\/peterkuo\.github\.io\/webApps\/feedback\/\?[^"]*" target="_blank" rel="noopener noreferrer" data-text="feedback">[^<]*<\/a>/g, '');
  assert.doesNotMatch(stripped, /(?:href|src)\s*=|goatcounter|google-site-verification/i);
  assert.match(html, /id="moreApps" href="https:\/\/peterkuo\.github\.io\/webApps\/" target="_blank" rel="noopener noreferrer"/);
  assert.match(html, /id="feedback" href="https:\/\/peterkuo\.github\.io\/webApps\/feedback\/\?app=in-ctc-inhand&amp;lang=en"/);
  assert.match(read('index.html'), /<dialog\b[^>]*aria-labelledby="guide"[\s\S]*?id="moreApps"[\s\S]*?<\/dialog>/);
  assert.doesNotMatch(read('index.html').replace(/<dialog\b[\s\S]*?<\/dialog>/, ''), /id="moreApps"|https:\/\/peterkuo\.github\.io\/webApps\//);
  assert.doesNotMatch(read('style.css'), /@import\b|url\(/i);
  assert.match(read('index.html'), /href="\.\/offline\.html" download=/);
});

test('keyboard shortcuts trigger the download link', () => {
  let keydown, calls = 0;
  runInNewContext(read('download.js'), { document: {
    addEventListener(type, fn) { if (type === 'keydown') keydown = fn; },
    getElementById(id) { assert.equal(id, 'offline'); return { click() { calls++; } }; }
  } });
  for (const [ctrlKey, metaKey] of [[false, true], [true, false], [false, false]]) {
    keydown({ ctrlKey, metaKey, key: 's', cancelable: true, preventDefault() {} });
  }
  assert.equal(calls, 2);
});

test('cache and home screen assets are local', () => {
  const files = new Set();
  const self = { registration: { scope: 'https://example.org/project/' }, addEventListener() {} };
  runInNewContext(read('sw.js') + '\nfor (const f of files) seen.add(f);',
    { self, seen: files, importScripts() {}, RELEASE: 'test' });
  for (const f of files) assert.ok(f.startsWith('./') && existsSync(f), f);
  for (const [, url] of read('index.html').matchAll(/(?:href|src)="(\.\/[^"]+)"/g)) assert.ok(files.has(url), url);
  const manifest = JSON.parse(read('manifest.webmanifest'));
  assert.equal(manifest.scope, './');
  assert.equal(manifest.start_url, './');
  for (const icon of manifest.icons) assert.ok(files.has(icon.src), icon.src);
});

test('Help distinguishes browser and installed updates from fixed offline files', () => {
  const page = read('index.html');
  const file = read('offline.html');
  assert.match(page, /id="update".*data-text="checkUpdate"/);
  assert.match(page, /id="update"[\s\S]*?data-text="browserUpdates"[\s\S]*?id="offline"[\s\S]*?data-text="downloadHelp"/);
  assert.match(file, /data-text="fixedVersion"/);
  assert.doesNotMatch(file, /data-text="updates"|serviceWorker|location\.reload|id="offline"|id="update"|\bfetch\(/);
  for (const t of Object.values(messages)) {
    for (const key of ['checking', 'latest', 'updated', 'updateFailed', 'checkUpdate']) assert.ok(t[key]?.trim());
    assert.ok(t.updates.includes(t.checkUpdate) && t.downloadHelp.includes('HTML'));
    assert.ok(t.updates && t.browserUpdates && t.updates !== t.browserUpdates && t.fixedVersion.includes('HTML'));
  }
  assert.match(page, /<dialog\b(?:(?!<\/dialog>)[\s\S])*id="update"/);
});

test('a download keeps the blank HTML for the displayed release', async () => {
  const file = read('offline.html');
  for (const match of [true, false]) {
    const link = { href: './offline.html' };
    const urls = [];
    runInNewContext(read('version.js') + '\n' + read('download.js'), {
      document: { getElementById: () => link, addEventListener() {} },
      installedMode: true, window: { caches: {} }, navigator: { serviceWorker: { ready: Promise.resolve({ scope: 'https://example.org/app/' }) } },
      caches: { match: async (url, options) => {
        assert.equal(options.cacheName, 'webapp:https://example.org/app/:manual');
        return new Response(match ? file : file.replace(read('version.js').trim(), "const RELEASE = 'other';"));
      } },
      URL: { createObjectURL(blob) { urls.push(blob); return 'blob:snapshot'; } }
    });
    await new Promise(resolve => setImmediate(resolve));
    assert.equal(link.href, match ? 'blob:snapshot' : './offline.html');
    if (match) assert.equal(await urls[0].text(), file);
  }
});

test('opening and worker replacement keep the installed release until a manual request', async () => {
  const events = {}, calls = [], replies = [];
  let online = 2, installed = 2;
  const version = n => new Response("const RELEASE = 'v00" + n + "';");
  const cache = {
    match: async () => version(installed),
    addAll: async requests => {
      calls.push('install');
      assert.ok(requests.length > 5);
      if (online === 4) throw Error('incomplete download');
      installed = online;
    }
  };
  const self = { registration: { scope: 'https://example.org/app/' },
    addEventListener(type, fn) { events[type] = fn; }, skipWaiting() {}, clients: { claim() {} } };
  runInNewContext(read('sw.js'), { self, Request: class {},
    caches: { open: async () => cache, keys: async () => ['webapp:https://example.org/other/:manual'] },
    fetch: async url => { calls.push(url); return version(online); } });
  let ready;
  const event = { waitUntil(p) { ready = p; }, ports: [{ postMessage: n => replies.push(n) }] };
  for (const stage of ['install', 'activate']) {
    events[stage](event);
    await ready;
  }
  assert.deepEqual(calls, []);
  for (online of [2, 3, 4]) {
    events.message({ ...event, data: 'check-and-update' });
    await ready;
  }
  assert.deepEqual(calls, ['./version.js', './version.js', 'install', './version.js', 'install']);
  assert.deepEqual(replies, [2, 3, null]);
  assert.equal(installed, 3);
});

test('only a click checks for updates and reloads only when dialog is open', async () => {
  for (const dialogOpen of [true, false]) {
    let checks = 0, reloads = 0;
    const hint = { dataset: { text: 'browserUpdates' } };
    const elements = { update: {}, updateStatus: { dataset: {} }, language: { addEventListener() {} } };
    const document = { documentElement: { lang: 'en' }, visibilityState: 'visible',
      getElementById: id => elements[id],
      querySelector: q => q === '[data-text="browserUpdates"]' ? hint : q === 'dialog' ? { open: dialogOpen } : null };
    const active = { postMessage(message, [port]) {
      assert.equal(message, 'check-and-update');
      checks++;
      port.postMessage(10);
    } };
    const navigator = { standalone: true, serviceWorker: { controller: active, register: async () => ({}), ready: Promise.resolve({ active }) } };
    runInNewContext(read('site.js'), { document, navigator, messages, RELEASE: 'v009',
      matchLanguage: () => null, URLSearchParams, MessageChannel, setTimeout, clearTimeout,
      location: { protocol: 'https:', search: '', reload: () => reloads++ } });
    assert.equal(hint.dataset.text, 'updates');
    assert.equal(hint.textContent, messages.en.updates);
    assert.equal(checks, 0);
    await elements.update.onclick();
    assert.equal(checks, 1);
    assert.equal(reloads, dialogOpen ? 1 : 0);
    assert.equal(elements.updateStatus.textContent, messages.en.updated);
  }
});

test('reserve extra space below the top inset', () => {
  assert.match(read('index.html'), /viewport-fit=cover/);
  const css = read('style.css');
  assert.match(css, /calc\(env\(safe-area-inset-top,\s*0px\) \+ var\(--top-gap\)\)/);
  assert.match(css, /--top-gap:\s*[1-9]\d*px/);
});

test('localized public directory names cover all 18 languages', () => {
  const names = JSON.parse(read('tools/directory-names.json'));
  assert.deepEqual(Object.keys(names).sort(),
    'en zh-TW zh-CN ja ko es pt fr de it ru tr ar hi bn id vi th'.split(' ').sort());
  validateDirectoryNames(names, 'in-ctc-inhand');
});

test('browser launches advance independently from installed windows, including offline retries', async () => {
  const scope = 'https://example.org/app/';
  const events = {}, state = { manual: 1, browser: 1 };
  let online = 2, checks = 0, broken = false;
  const version = n => new Response("const RELEASE = 'v00" + n + "';");
  const mode = key => key.split(':').at(-1);
  const caches = {
    open: async key => ({
      match: async () => version(state[mode(key)]),
      addAll: async () => { if (broken) throw Error('offline'); state[mode(key)] = online; }
    }),
    match: async (file, { cacheName }) => new Response('<head></head><script src="./app.js"></script>' + state[mode(cacheName)])
  };
  const self = { registration: { scope }, addEventListener(k, fn) { events[k] = fn; } };
  runInNewContext(read('sw.js'), { self, caches, Request: class {}, Response, URL, setTimeout, clearTimeout,
    fetch: async () => { checks++; return version(online); } });
  async function open(search) {
    let result;
    events.fetch({ request: { url: scope + search, mode: 'navigate', method: 'GET' }, respondWith(p) { result = p; } });
    return (await result).text();
  }
  assert.match(await open('?lang=hi'), /navigator.standalone/);
  assert.match(await open('?__launch=installed'), /__assets=installed.*1$/);
  assert.equal(checks, 0);
  assert.match(await open('?__launch=browser'), /__assets=browser.*2$/);
  assert.equal(checks, 1);
  online = 3; broken = true;
  assert.match(await open('?__launch=browser'), /__assets=browser.*2$/);
  assert.equal(checks, 2);
  broken = false;
  assert.match(await open('?__launch=installed'), /__assets=installed.*1$/);
  assert.equal(checks, 2);
  assert.match(await open('?__launch=browser'), /__assets=browser.*3$/);
  assert.deepEqual(state, { manual: 1, browser: 3 });
});

test('one public GoatCounter visit, isolated from private URLs and offline use', () => {
  const entry = 'https://peterkuo.github.io/in-ctc-inhand/';
  const code = read('site.js').split('// Count public page visits only.')[1].split('// End page count.')[0];
  function simulate(url, online = true, frame = false) {
    const hits = [], handlers = new Set();
    const document = {
      visibilityState: 'hidden', title: 'private',
      addEventListener: (_, fn) => handlers.add(fn),
      removeEventListener: (_, fn) => handlers.delete(fn)
    };
    const self = {};
    runInNewContext(code.slice(code.indexOf('\n')), {
      location: new URL(url), navigator: { onLine: online }, window: { self, top: frame ? {} : self },
      document, fetch: (u, options) => { hits.push([new URL(u), options]); return Promise.reject(Error('blocked')); }
    });
    assert.equal(hits.length, 0);
    document.visibilityState = 'visible';
    for (let i = 0; i < 2; i++) for (const fn of handlers) fn();
    return hits;
  }
  for (const suffix of ['?lang=hi&room=private#private', 'index.html']) {
    const hits = simulate(entry + suffix);
    assert.equal(hits.length, 1);
    const [[u, options]] = hits;
    assert.equal(u.origin + u.pathname, 'https://taione.goatcounter.com/count');
    assert.deepEqual([...u.searchParams.keys()], ['p', 't', 'rnd']);
    assert.equal(u.searchParams.get('p'), '/in-ctc-inhand/');
    assert.equal(u.searchParams.get('t'), 'in-ctc-inhand');
    assert.equal(options.credentials, 'omit');
    assert.equal(options.referrerPolicy, 'origin');
  }
  for (const addr of ['file:///in-ctc-inhand/index.html', 'http://localhost/in-ctc-inhand/',
    'https://example.org/in-ctc-inhand/', entry + 'other.html', entry + 'offline.html', entry + 'nested/']) {
    assert.equal(simulate(addr).length, 0);
  }
  assert.equal(simulate(entry, false).length, 0);
  assert.equal(simulate(entry, true, true).length, 0);
});

test('history stays on demand, separate from offline files and automatic upgrades', () => {
  const page = read('index.html'), worker = read('sw.js');
  assert.match(page, /<dialog\b[^>]*aria-labelledby="guide"[\s\S]*?id="versions"[\s\S]*?<\/dialog>/);
  assert.match(page, /src="\.\/versions\.js"/);
  assert.ok(worker.includes("'./versions.js'"));
  assert.doesNotMatch(worker, /\.\/history\//);
  assert.doesNotMatch(read('offline.html'), /id="versions"|\.\/history\/|src="\.\/versions\.js"/);
  for (const t of Object.values(messages)) {
    for (const key of ['pastTitle', 'pastCurrent', 'pastHint', 'openPast', 'savePast', 'pastAll',
        'pastLoading', 'pastEmpty', 'pastUnavailable']) assert.ok(t[key]?.trim(), key);
  }
});

test('archive index is complete, newest first, with isolated, fixed, licensed copies', () => {
  const rows = JSON.parse(read('history/index.json'));
  const blocked = JSON.parse(read('tools/blocked-versions.json'));
  assert.ok(Array.isArray(rows) && Array.isArray(blocked));
  const files = ['index.json'];
  let previous = Infinity;
  for (const version of blocked) assert.match(version, /^v\d{3,}$/);
  for (const { version, date, commit } of rows) {
    assert.match(version, /^v\d{3,}$/);
    assert.ok(!blocked.includes(version), version + ' is blocked');
    assert.match(date, /^\d{4}-\d{2}-\d{2}$/);
    assert.match(commit, /^[0-9a-f]{40}$/);
    const number = Number(version.slice(1));
    assert.ok(number > 0 && number < previous);
    previous = number;
    const file = version + '.html';
    files.push(file);
    const html = read('history/' + file);
    assert.ok(html.includes("const RELEASE = '" + version + "';"));
    assert.match(html, /Content-Security-Policy.*default-src 'none'/);
    assert.match(html, /MIT License/);
    assert.doesNotMatch(html, /serviceWorker|goatcounter|indexedDB|sessionStorage|\bfetch\s*\(/i);
    for (const call of html.matchAll(/localStorage\.\w+\((.*)/g)) {
      assert.ok(call[1].startsWith("'archive:in-ctc-inhand:" + version + ":' + "), file);
    }
  }
  assert.deepEqual(readdirSync('history').sort(), files.sort());
});

test('archive builder refuses networked, unlicensed or unsupported storage copies', () => {
  const html = read('offline.html'), license = read('LICENSE');
  const version = html.match(/const RELEASE = '(v\d+)';/)[1];
  assert.match(fixedHTML(html, version, license), /Content-Security-Policy/);
  assert.throws(() => fixedHTML(html + 'fetch(url)', version, license));
  assert.throws(() => fixedHTML(html, version, ''));
  assert.throws(() => fixedHTML(html + 'localStorage.clear()', version, license));
});

test('preview server allows every local asset referenced by index.html and sw.js', () => {
  const files = new Set();
  const self = { registration: { scope: 'https://example.org/project/' }, addEventListener() {} };
  runInNewContext(read('sw.js') + '\nfor (const f of files) seen.add(f);',
    { self, seen: files, importScripts() {}, RELEASE: 'test' });
  for (const [, url] of read('index.html').matchAll(/(?:href|src)="(\.\/[^"]+)"/g)) files.add(url);
  for (const f of files) {
    if (f === './') continue;
    const rel = f.replace(/^\.\//, '');
    assert.ok(isAllowedPreviewFile(rel), 'preview.mjs must allow ' + rel);
  }
});

test('interactive controls with ids in index.html are wired in scripts', () => {
  const html = read('index.html');
  const scripts = readdirSync('.').filter(f => f.endsWith('.js') && f !== 'sw.js').map(read).join('\n');
  const dialogFormCloseIds = new Set(
    [...html.matchAll(/<form[^>]*method="dialog"[^>]*>[\s\S]*?<\/form>/gi)]
      .flatMap(m => [...m[0].matchAll(/<button\b[^>]*\bid="([^"]+)"/gi)].map(b => b[1]))
  );
  for (const [, tag, id] of html.matchAll(/<(button|select|input)\b[^>]*\bid="([^"]+)"/gi)) {
    if (dialogFormCloseIds.has(id)) continue;
    const escaped = id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const wired = new RegExp(`(['"\`#])${escaped}\\b`).test(scripts);
    assert.ok(wired, `Orphan <${tag} id="${id}"> in index.html is never referenced by any script`);
  }
});
