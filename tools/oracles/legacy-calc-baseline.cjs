'use strict';

// Indian CTC to In-Hand Salary Engine — FY 2025–26 (AY 2026–27)
// Pure client-side statutory model: Basic, HRA, Special Allowance,
// Employee/Employer EPF (12% / ₹1,800 cap), Gratuity (4.81%),
// Professional Tax, and Income Tax + 4% Cess (New & Old Regimes).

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

const GRATUITY_RATE = 15 / (26 * 12); // ~4.8077% of Basic per Payment of Gratuity Act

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

function computeSlabTax(income, slabs) {
  let tax = 0;
  let prev = 0;
  for (const [limit, rate] of slabs) {
    if (income <= prev) break;
    const band = Math.min(income, limit) - prev;
    tax += band * rate;
    prev = limit;
  }
  return tax;
}

function applySurcharge(tax, taxableIncome, brackets) {
  let rate = 0;
  let threshold = 0;
  let prevRate = 0;
  for (const [limit, r] of brackets) {
    if (taxableIncome > limit) {
      threshold = limit;
      prevRate = rate;
      rate = r;
    }
  }
  if (rate === 0) return 0;
  const rawSurcharge = tax * rate;
  // Marginal relief at surcharge threshold: total tax+surcharge cannot exceed
  // tax+surcharge at threshold + excess income over threshold.
  const taxAtThreshold = tax; // Approximation for continuous slab rate above 50L
  const excessIncome = taxableIncome - threshold;
  const prevTotal = taxAtThreshold * (1 + prevRate);
  const rawTotal = tax + rawSurcharge;
  if (rawTotal > prevTotal + excessIncome) {
    return Math.max(0, (prevTotal + excessIncome) - tax);
  }
  return rawSurcharge;
}

function computeIncomeTaxForRegime(params) {
  const { grossAnnual, basicAnnual, hraAnnual, employeeEpfAnnual, ptAnnual, regime, metro, monthlyRent, extra80c } = params;

  if (regime === 'new') {
    const standardDeduction = Math.min(grossAnnual, 75000);
    const taxableIncome = Math.max(0, grossAnnual - standardDeduction);
    const slabs = [
      [400000, 0],
      [800000, 0.05],
      [1200000, 0.10],
      [1600000, 0.15],
      [2000000, 0.20],
      [2400000, 0.25],
      [Infinity, 0.30]
    ];
    let baseTax = computeSlabTax(taxableIncome, slabs);
    let rebate87A = 0;
    let marginalRelief = 0;
    if (taxableIncome <= 1200000) {
      rebate87A = baseTax;
      baseTax = 0;
    } else {
      const excess = taxableIncome - 1200000;
      if (baseTax > excess) {
        marginalRelief = baseTax - excess;
        baseTax = excess;
      }
    }
    const surcharge = applySurcharge(baseTax, taxableIncome, [
      [5000000, 0.10],
      [10000000, 0.15],
      [20000000, 0.25]
    ]);
    const cess = (baseTax + surcharge) * 0.04;
    const annualTax = Math.round(baseTax + surcharge + cess);
    return {
      regime: 'new',
      standardDeduction,
      hraExemption: 0,
      sec80c: 0,
      ptDeduction: 0,
      taxableIncome,
      baseTax: Math.round(baseTax),
      rebate87A: Math.round(rebate87A),
      marginalRelief: Math.round(marginalRelief),
      surcharge: Math.round(surcharge),
      cess: Math.round(cess),
      annualTax
    };
  }

  // Old Tax Regime
  const standardDeduction = Math.min(grossAnnual, 50000);
  const annualRent = Math.max(0, monthlyRent * 12);
  const hraExemption = annualRent > 0
    ? Math.round(Math.max(0, Math.min(
      hraAnnual,
      basicAnnual * (metro ? 0.50 : 0.40),
      annualRent - 0.10 * basicAnnual
    )))
    : 0;
  const sec80c = Math.min(150000, employeeEpfAnnual + Math.max(0, extra80c));
  const ptDeduction = ptAnnual;
  const taxableIncome = Math.max(0, grossAnnual - standardDeduction - ptDeduction - hraExemption - sec80c);
  const slabs = [
    [250000, 0],
    [500000, 0.05],
    [1000000, 0.20],
    [Infinity, 0.30]
  ];
  let baseTax = computeSlabTax(taxableIncome, slabs);
  let rebate87A = 0;
  if (taxableIncome <= 500000) {
    rebate87A = Math.min(12500, baseTax);
    baseTax = Math.max(0, baseTax - rebate87A);
  }
  const surcharge = applySurcharge(baseTax, taxableIncome, [
    [5000000, 0.10],
    [10000000, 0.15],
    [20000000, 0.25],
    [50000000, 0.37]
  ]);
  const cess = (baseTax + surcharge) * 0.04;
  const annualTax = Math.round(baseTax + surcharge + cess);
  return {
    regime: 'old',
    standardDeduction,
    hraExemption,
    sec80c,
    ptDeduction,
    taxableIncome,
    baseTax: Math.round(baseTax),
    rebate87A: Math.round(rebate87A),
    marginalRelief: 0,
    surcharge: Math.round(surcharge),
    cess: Math.round(cess),
    annualTax
  };
}

function computeCtcBreakdown(rawConfig) {
  const cfg = normalizeConfig(rawConfig);
  const annualCtc = Math.round(cfg.ctcLakh * 100000);
  const basicAnnual = Math.round(annualCtc * (cfg.basicPct / 100));
  const hraAnnual = Math.round(basicAnnual * (cfg.metro ? 0.50 : 0.40));

  const epfWageCapAnnual = 180000; // ₹15,000/month statutory ceiling
  const epfBaseAnnual = cfg.epfMode === 'none'
    ? 0
    : (cfg.epfMode === 'cap' ? Math.min(basicAnnual, epfWageCapAnnual) : basicAnnual);
  const employerEpfAnnual = Math.round(epfBaseAnnual * 0.12);
  const employeeEpfAnnual = employerEpfAnnual;
  const gratuityAnnual = cfg.gratuityInCtc ? Math.round(basicAnnual * GRATUITY_RATE) : 0;

  const grossAnnual = Math.max(0, annualCtc - employerEpfAnnual - gratuityAnnual);
  const specialAnnual = Math.max(0, grossAnnual - basicAnnual - hraAnnual);

  const monthlyGrossApprox = grossAnnual / 12;
  let ptAnnual = 0;
  if (cfg.ptMode === 'standard') {
    ptAnnual = monthlyGrossApprox >= 15000 ? 2400 : 0;
  } else if (cfg.ptMode === 'mh') {
    ptAnnual = monthlyGrossApprox > 10000 ? 2500 : 0;
  }

  const taxActive = computeIncomeTaxForRegime({
    grossAnnual,
    basicAnnual,
    hraAnnual,
    employeeEpfAnnual,
    ptAnnual,
    regime: cfg.regime,
    metro: cfg.metro,
    monthlyRent: cfg.monthlyRent,
    extra80c: cfg.extra80c
  });

  const altRegime = cfg.regime === 'new' ? 'old' : 'new';
  const taxAlt = computeIncomeTaxForRegime({
    grossAnnual,
    basicAnnual,
    hraAnnual,
    employeeEpfAnnual,
    ptAnnual,
    regime: altRegime,
    metro: cfg.metro,
    monthlyRent: cfg.monthlyRent,
    extra80c: cfg.extra80c
  });

  const annualInHand = Math.max(0, grossAnnual - employeeEpfAnnual - ptAnnual - taxActive.annualTax);
  const altAnnualInHand = Math.max(0, grossAnnual - employeeEpfAnnual - ptAnnual - taxAlt.annualTax);

  const perMonth = v => Math.round(v / 12);

  const annual = {
    ctc: annualCtc,
    basic: basicAnnual,
    hra: hraAnnual,
    special: specialAnnual,
    gross: grossAnnual,
    employerEpf: employerEpfAnnual,
    gratuity: gratuityAnnual,
    employeeEpf: employeeEpfAnnual,
    pt: ptAnnual,
    tds: taxActive.annualTax,
    inHand: annualInHand
  };

  const monthly = {
    ctc: perMonth(annualCtc),
    basic: perMonth(basicAnnual),
    hra: perMonth(hraAnnual),
    special: perMonth(specialAnnual),
    gross: perMonth(grossAnnual),
    employerEpf: perMonth(employerEpfAnnual),
    gratuity: perMonth(gratuityAnnual),
    employeeEpf: perMonth(employeeEpfAnnual),
    pt: perMonth(ptAnnual),
    tds: perMonth(taxActive.annualTax),
    inHand: perMonth(annualInHand)
  };

  const retiralsTotal = employerEpfAnnual + gratuityAnnual + employeeEpfAnnual;
  const taxAndPtTotal = taxActive.annualTax + ptAnnual;
  const shares = annualCtc > 0 ? {
    inHandPct: Math.round((annualInHand / annualCtc) * 1000) / 10,
    retiralsPct: Math.round((retiralsTotal / annualCtc) * 1000) / 10,
    taxPtPct: Math.round((taxAndPtTotal / annualCtc) * 1000) / 10
  } : { inHandPct: 0, retiralsPct: 0, taxPtPct: 0 };

  return {
    config: cfg,
    annual,
    monthly,
    tax: taxActive,
    altRegime,
    altMonthlyInHand: perMonth(altAnnualInHand),
    monthlyDiffVsAlt: perMonth(annualInHand) - perMonth(altAnnualInHand),
    shares
  };
}

if (typeof module !== 'undefined') {
  module.exports = {
    DEFAULT_CONFIG,
    normalizeConfig,
    formatINR,
    computeIncomeTaxForRegime,
    computeCtcBreakdown
  };
}
