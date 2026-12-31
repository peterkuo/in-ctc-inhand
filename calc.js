'use strict';

// Indian CTC to In-Hand Salary Engine — FY 2025-26 / 2026-27 (AY 2026-27 / 2027-28)
// Powered by self-contained calculator-kit deterministic BigInt DAG runtime (`calc-kit.js` + `calc-descriptor.js`).

const _calcNodeReq = (typeof module !== 'undefined' && typeof require === 'function') ? require : null;
const _kit = (typeof globalThis !== 'undefined' && globalThis.CalculatorKit)
  ? globalThis.CalculatorKit
  : _calcNodeReq('./calc-kit.js');
const _descriptor = (typeof globalThis !== 'undefined' && globalThis.CalculatorDescriptor)
  ? globalThis.CalculatorDescriptor
  : _calcNodeReq('./calc-descriptor.js');

const LAW_META = Object.freeze({
  region: 'IN',
  jurisdiction: 'IN-National',
  taxYear: 'FY 2025-26 / 2026-27 (AY 2026-27 / 2027-28)',
  effectiveFrom: '2025-04-01',
  effectiveTo: '2027-03-31',
  reviewDue: '2027-04-01',
  authority: 'Income Tax Department of India (CBDT) / Ministry of Finance',
  officialUrl: 'https://www.incometaxindia.gov.in/',
  checkedAt: '2026-12-31',
  timeZone: 'Asia/Kolkata'
});

const _engine = _kit.createCalculatorEngine(_descriptor);
const _params = _descriptor.params['in2025'];

const DEFAULT_CONFIG = Object.freeze({
  schemaVersion: 1,
  ctcLakh: 12,
  regime: 'new',        // 'new' | 'old'
  epfMode: 'cap',       // 'cap' | 'full' | 'none'
  basicPct: 40,         // 40 | 50 (% of CTC)
  metro: true,          // true = 50% of Basic HRA, false = 40%
  gratuityInCtc: true,  // true = 4.81% of Basic included in CTC
  ptMode: 'standard',   // 'standard' (₹2,400/yr) | 'mh' (₹2,500/yr) | 'none' (₹0)
  monthlyRent: 0,       // Old Regime HRA exemption input (INR/mo)
  extra80c: 0           // Old Regime additional 80C/deductions (INR/yr)
});

function clamp(n, min, max) {
  return Math.min(max, Math.max(min, n));
}

function normalizeConfig(raw = {}) {
  const ctcNum = Number(raw.ctcLakh);
  const ctcLakh = Number.isFinite(ctcNum) ? Math.round(clamp(ctcNum, 1, 500) * 100) / 100 : DEFAULT_CONFIG.ctcLakh;
  const regime = raw.regime === 'old' ? 'old' : 'new';
  const epfMode = ['cap', 'full', 'none'].includes(raw.epfMode) ? raw.epfMode : DEFAULT_CONFIG.epfMode;
  const basicPct = Number(raw.basicPct) === 50 ? 50 : 40;
  const metro = typeof raw.metro === 'boolean' ? raw.metro : DEFAULT_CONFIG.metro;
  const gratuityInCtc = typeof raw.gratuityInCtc === 'boolean' ? raw.gratuityInCtc : DEFAULT_CONFIG.gratuityInCtc;
  const ptMode = ['standard', 'mh', 'none'].includes(raw.ptMode) ? raw.ptMode : DEFAULT_CONFIG.ptMode;
  const rentNum = Number(raw.monthlyRent);
  const monthlyRent = Number.isFinite(rentNum) ? Math.round(clamp(rentNum, 0, 500000)) : 0;
  const extraNum = Number(raw.extra80c);
  const extra80c = Number.isFinite(extraNum) ? Math.round(clamp(extraNum, 0, 500000)) : 0;
  return {
    schemaVersion: 1,
    ctcLakh,
    regime,
    epfMode,
    basicPct,
    metro,
    gratuityInCtc,
    ptMode,
    monthlyRent,
    extra80c
  };
}

function getLawReviewNotice(now = new Date()) {
  if (_kit && typeof _kit.checkLawReviewDue === 'function') {
    return _kit.checkLawReviewDue(LAW_META, now);
  }
  const today = new Date(now).toISOString().slice(0, 10);
  return { due: today > LAW_META.reviewDue, localDate: today };
}

function formatINR(amount, withSign = false) {
  const rounded = Math.round(Number(amount) || 0);
  const abs = Math.abs(rounded);
  const str = String(abs);
  let grouped;
  if (str.length <= 3) {
    grouped = str;
  } else {
    const last3 = str.slice(-3);
    const rest = str.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ',');
    grouped = rest + ',' + last3;
  }
  const prefix = rounded < 0 ? '−' : (withSign && rounded > 0 ? '+' : '');
  return prefix + '₹' + grouped;
}

function _computeSlabTax100(incomeBig, slabs) {
  let total100 = 0n;
  let prev = 0n;
  for (const s of slabs) {
    if (incomeBig <= prev) break;
    const top = s.upTo === null ? incomeBig : (incomeBig < BigInt(s.upTo) ? incomeBig : BigInt(s.upTo));
    const slice = top - prev;
    total100 += slice * BigInt(s.rateNum);
    prev = s.upTo === null ? incomeBig : BigInt(s.upTo);
  }
  return total100;
}

function _applyExactSurcharge10000(baseTax100, taxableBig, thresholds) {
  let ratePct = 0n;
  let threshold = 0n;
  let prevTotal10000 = 0n;
  for (const [limit, rPct, taxPlusSurAtLimit10000] of thresholds) {
    if (taxableBig > limit) {
      threshold = limit;
      ratePct = rPct;
      prevTotal10000 = taxPlusSurAtLimit10000;
    }
  }
  if (ratePct === 0n) return 0n;
  const baseTax10000 = baseTax100 * 100n;
  const rawTotal10000 = baseTax100 * (100n + ratePct);
  const cap10000 = prevTotal10000 + (taxableBig - threshold) * 10000n;
  const cappedTotal10000 = rawTotal10000 < cap10000 ? rawTotal10000 : cap10000;
  return cappedTotal10000 > baseTax10000 ? cappedTotal10000 - baseTax10000 : 0n;
}

// Standalone exact BigInt tax helper matching the compiled calculator-kit DAG rules 100%
function computeIncomeTaxForRegime(params = {}) {
  const toInt = v => BigInt(Math.max(0, Math.round(Number(v) || 0)));
  const grossAnnual = toInt(params.grossAnnual);
  const basicAnnual = toInt(params.basicAnnual);
  const hraAnnual = toInt(params.hraAnnual);
  const employeeEpfAnnual = toInt(params.employeeEpfAnnual);
  const ptAnnual = toInt(params.ptAnnual);
  const metro = Boolean(params.metro);
  const monthlyRent = toInt(params.monthlyRent);
  const extra80c = toInt(params.extra80c);
  const regime = params.regime === 'old' ? 'old' : 'new';
  const roundDiv = _kit.divRoundBigInt;

  if (regime === 'new') {
    const stdDedCap = BigInt(_params.newStdDeduction);
    const standardDeduction = grossAnnual < stdDedCap ? grossAnnual : stdDedCap;
    const taxableIncome = grossAnnual - standardDeduction;
    const slab100 = _computeSlabTax100(taxableIncome, _params.newSlabs);
    const rebateLimit = BigInt(_params.newRebateLimit);
    let baseTax100 = slab100;
    let rebate87A100 = 0n;
    let marginalRelief100 = 0n;
    if (taxableIncome <= rebateLimit) {
      rebate87A100 = slab100;
      baseTax100 = 0n;
    } else {
      const excess100 = (taxableIncome - rebateLimit) * 100n;
      if (slab100 > excess100) {
        marginalRelief100 = slab100 - excess100;
        baseTax100 = excess100;
      }
    }
    const surcharge10000 = _applyExactSurcharge10000(baseTax100, taxableIncome, [
      [5000000n, 10n, BigInt(_params.newTaxPlusSurAt50L10000)],
      [10000000n, 15n, BigInt(_params.newTaxPlusSurAt1Cr10000)],
      [20000000n, 25n, BigInt(_params.newTaxPlusSurAt2Cr10000)]
    ]);
    const preCess10000 = baseTax100 * 100n + surcharge10000;
    const cess1M = preCess10000 * 4n;
    const annualTax = Number(roundDiv(preCess10000 * 104n, 1000000n, 'HALF_UP'));
    return {
      regime: 'new',
      standardDeduction: Number(standardDeduction),
      hraExemption: 0,
      sec80c: 0,
      ptDeduction: 0,
      taxableIncome: Number(taxableIncome),
      baseTax: Number(roundDiv(baseTax100, 100n, 'HALF_UP')),
      rebate87A: Number(roundDiv(rebate87A100, 100n, 'HALF_UP')),
      marginalRelief: Number(roundDiv(marginalRelief100, 100n, 'HALF_UP')),
      surcharge: Number(roundDiv(surcharge10000, 10000n, 'HALF_UP')),
      cess: Number(roundDiv(cess1M, 1000000n, 'HALF_UP')),
      annualTax
    };
  }

  const stdDedCap = BigInt(_params.oldStdDeduction);
  const standardDeduction = grossAnnual < stdDedCap ? grossAnnual : stdDedCap;
  const annualRent = monthlyRent * 12n;
  const cityLimit = roundDiv(basicAnnual * (metro ? 50n : 40n), 100n, 'HALF_UP');
  const tenPctBasic = roundDiv(basicAnnual * 10n, 100n, 'HALF_UP');
  let hraExemption = 0n;
  if (annualRent > 0n) {
    let m = hraAnnual < cityLimit ? hraAnnual : cityLimit;
    const rentLess = annualRent - tenPctBasic;
    if (rentLess < m) m = rentLess;
    hraExemption = m > 0n ? m : 0n;
  }
  const raw80c = employeeEpfAnnual + extra80c;
  const cap80c = BigInt(_params.old80cCap);
  const sec80c = raw80c < cap80c ? raw80c : cap80c;
  const totalDed = standardDeduction + ptAnnual + hraExemption + sec80c;
  const taxableIncome = grossAnnual > totalDed ? grossAnnual - totalDed : 0n;
  const slab100 = _computeSlabTax100(taxableIncome, _params.oldSlabs);
  let rebate87A100 = 0n;
  if (taxableIncome <= BigInt(_params.oldRebateLimit)) {
    const rMax = BigInt(_params.oldRebateMax100);
    rebate87A100 = slab100 < rMax ? slab100 : rMax;
  }
  const baseTax100 = slab100 - rebate87A100;
  const surcharge10000 = _applyExactSurcharge10000(baseTax100, taxableIncome, [
    [5000000n, 10n, BigInt(_params.oldTaxPlusSurAt50L10000)],
    [10000000n, 15n, BigInt(_params.oldTaxPlusSurAt1Cr10000)],
    [20000000n, 25n, BigInt(_params.oldTaxPlusSurAt2Cr10000)],
    [50000000n, 37n, BigInt(_params.oldTaxPlusSurAt5Cr10000)]
  ]);
  const preCess10000 = baseTax100 * 100n + surcharge10000;
  const cess1M = preCess10000 * 4n;
  const annualTax = Number(roundDiv(preCess10000 * 104n, 1000000n, 'HALF_UP'));
  return {
    regime: 'old',
    standardDeduction: Number(standardDeduction),
    hraExemption: Number(hraExemption),
    sec80c: Number(sec80c),
    ptDeduction: Number(ptAnnual),
    taxableIncome: Number(taxableIncome),
    baseTax: Number(roundDiv(baseTax100, 100n, 'HALF_UP')),
    rebate87A: Number(roundDiv(rebate87A100, 100n, 'HALF_UP')),
    marginalRelief: 0,
    surcharge: Number(roundDiv(surcharge10000, 10000n, 'HALF_UP')),
    cess: Number(roundDiv(cess1M, 1000000n, 'HALF_UP')),
    annualTax
  };
}

function computeCtcBreakdown(rawConfig, options = {}) {
  const cfg = normalizeConfig(rawConfig);
  const evalDate = options.evaluationDate || LAW_META.effectiveFrom;
  const res = _engine.evaluate({
    ctcLakh: String(cfg.ctcLakh),
    regime: cfg.regime,
    epfMode: cfg.epfMode,
    basicPct: String(cfg.basicPct),
    metro: cfg.metro,
    gratuityInCtc: cfg.gratuityInCtc,
    ptMode: cfg.ptMode,
    monthlyRent: String(cfg.monthlyRent),
    extra80c: String(cfg.extra80c)
  }, { evaluationDate: evalDate });

  if (!res.actionsAllowed || !res.snapshot) {
    throw new Error(`CalculatorKit evaluation failed: ${res.status} ${res.errorField || ''} ${res.reason || ''}`);
  }

  const o = res.snapshot.outputs;
  const n = k => Number(o[k]);

  const annual = {
    ctc: n('annualCtc'),
    basic: n('basicAnnual'),
    hra: n('hraAnnual'),
    special: n('specialAnnual'),
    gross: n('grossAnnual'),
    employerEpf: n('employerEpfAnnual'),
    gratuity: n('gratuityAnnual'),
    employeeEpf: n('employeeEpfAnnual'),
    pt: n('ptAnnual'),
    tds: n('annualTax'),
    inHand: n('annualInHand')
  };

  const monthly = {
    ctc: n('monthlyCtc'),
    basic: n('monthlyBasic'),
    hra: n('monthlyHra'),
    special: n('monthlySpecial'),
    gross: n('monthlyGross'),
    employerEpf: n('monthlyEmployerEpf'),
    gratuity: n('monthlyGratuity'),
    employeeEpf: n('monthlyEmployeeEpf'),
    pt: n('monthlyPt'),
    tds: n('monthlyTds'),
    inHand: n('monthlyInHand')
  };

  const tax = {
    regime: cfg.regime,
    standardDeduction: n('standardDeduction'),
    hraExemption: n('hraExemption'),
    sec80c: n('sec80c'),
    ptDeduction: n('ptDeduction'),
    taxableIncome: n('taxableIncome'),
    baseTax: n('baseTax'),
    rebate87A: n('rebate87A'),
    marginalRelief: n('marginalRelief'),
    surcharge: n('surcharge'),
    cess: n('cess'),
    annualTax: n('annualTax')
  };

  const altRegime = cfg.regime === 'new' ? 'old' : 'new';
  const shares = {
    inHandPct: n('inHandPctTenths') / 10,
    retiralsPct: n('retiralsPctTenths') / 10,
    taxPtPct: n('taxPtPctTenths') / 10
  };

  return {
    config: cfg,
    annual,
    monthly,
    tax,
    altRegime,
    altMonthlyInHand: n('altMonthlyInHand'),
    monthlyDiffVsAlt: n('monthlyDiffVsAlt'),
    shares,
    ruleSetId: res.ruleSetId,
    engineVersion: _kit.ENGINE_VERSION
  };
}

if (typeof module !== 'undefined') {
  module.exports = {
    LAW_META,
    DEFAULT_CONFIG,
    normalizeConfig,
    getLawReviewNotice,
    formatINR,
    computeIncomeTaxForRegime,
    computeCtcBreakdown
  };
}
