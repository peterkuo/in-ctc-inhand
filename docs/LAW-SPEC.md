# LAW-SPEC: India FY 2025–26 / 2026–27 New Tax Regime CTC-to-In-Hand (₹75k Std Ded & ₹12L Sec 87A Rebate) (`in-ctc-inhand`)

## 1. Metadata & Effective Window
- **App Slug**: `in-ctc-inhand`
- **Jurisdiction**: India (IN — Income Tax Department / CBDT)
- **Statute / Scheme**: Income Tax Act Sec 115BAC (New Regime FY 2025–26 / 2026–27 — ₹75,000 Standard Deduction; Slabs 0% <= ₹4L, 5% ₹4–8L, 10% ₹8–12L, 15% ₹12–16L, 20% ₹16–20L, 25% ₹20–24L, 30% > ₹24L; Sec 87A Full Rebate Up to ₹12L Taxable Income -> Zero Tax Up to ₹12.75L Gross Salary + 4% Cess)
- **Active Law Window**: `2025-04-01` to `2027-03-31`
- **Review Due (`reviewDue`)**: `2027-04-01`
- **Currency & Rounding**: INR (₹); rounded half-up to 2 decimal places (`r2`).
- **R0 Status**: `R0-VERIFIED`

## 2. Official Primary Sources
| ID | Authority | Document / Page | Official URL |
|---|---|---|---|
| S1 | Income Tax Department of India (incometaxindia.gov.in) | New Tax Regime Slabs FY 2025–26 / 2026–27 (0/5/10/15/20/25/30% at 4L/8L/12L/16L/20L/24L, ₹75,000 Standard Deduction, Sec 87A Rebate Up to ₹12L) | https://www.incometaxindia.gov.in/ |
| S2 | Ministry of Finance India (Union Budget) | Finance Act 2025 — Section 115BAC Revised Slabs & ₹60,000 Section 87A Rebate (Zero Tax Up to ₹12.75 Lakh Salaried) | https://www.indiabudget.gov.in/ |

## 3. Statutory Parameters, Rules & Exact Formula

### 3.1 Input Fields & Cross-Field Guards
| Field | Type | Range / Enum | Default | Guard / Validation Rule |
|---|---|---|---|---|
| `grossAnnualSalaryInr` | number | `>= 0` | `1500000` | Annual gross salary (excluding employer EPF/gratuity) under default New Tax Regime. |

### 3.2 Core Statutory Constants (FY 2025–26 / 2026–27 New Tax Regime, S1, S2)
1. **Standard Deduction (Salaried)**: **`₹75,000`**.
2. **Progressive Slabs (on `taxable = max(0, gross - 75,000)`)**:
   - `0 – 4,00,000`: **`0%`** | `4L – 8L`: **`5%`** | `8L – 12L`: **`10%`** | `12L – 16L`: **`15%`** | `16L – 20L`: **`20%`** | `20L – 24L`: **`25%`** | `> 24L`: **`30%`**.
3. **Section 87A Rebate**: If `taxable <= ₹12,00,000`, rebate up to **`₹60,000`** -> **`₹0`** tax (with marginal relief just above `₹12L` so tax cannot exceed `taxable - 12,00,000`).
4. **Health & Education Cess**: **`4%`** on income tax after rebate.

### 3.3 Exact Calculation Algorithm
```text
T = max(0, grossAnnualSalaryInr - 75000)
rawTax = 0.05 * max(0, min(T, 800000) - 400000)
       + 0.10 * max(0, min(T, 1200000) - 800000)
       + 0.15 * max(0, min(T, 1600000) - 1200000)
       + 0.20 * max(0, min(T, 2000000) - 1600000)
       + 0.25 * max(0, min(T, 2400000) - 2000000)
       + 0.30 * max(0, T - 2400000)
taxAfterRebate = (T <= 1200000) ? 0 : min(rawTax, T - 1200000)
totalIncomeTaxInr = round2(taxAfterRebate * 1.04)
```

## 4. Independent Ground-Truth Spot Checks (5 Cases)
1. **Case 1 (Gross salary ₹12,75,000 exact -> taxable ₹12,00,000 -> Sec 87A rebate ₹60,000 -> ₹0.00 tax)**: `grossAnnualSalaryInr=1275000, taxableInr=1200000, totalIncomeTaxInr=0` (S1, S2).
2. **Case 2 (Gross salary ₹12,95,000 -> taxable ₹12,20,000 -> raw tax ₹63,000 capped by marginal relief to ₹20,000 + 4% cess = ₹20,800.00)**: `grossAnnualSalaryInr=1295000, taxableInr=1220000, taxAfterRebate=20000, totalIncomeTaxInr=20800` (S1, S2).
3. **Case 3 (Gross salary ₹16,75,000 -> taxable ₹16,00,000 -> slab tax ₹20k + ₹40k + ₹60k = ₹1,20,000 + 4% cess = ₹1,24,800.00)**: `grossAnnualSalaryInr=1675000, taxableInr=1600000, taxAfterRebate=120000, totalIncomeTaxInr=124800` (S1).
4. **Case 4 (Gross salary ₹24,75,000 -> taxable ₹24,00,000 -> slab tax ₹3,00,000 + 4% cess = ₹3,12,000.00)**: `grossAnnualSalaryInr=2475000, taxableInr=2400000, taxAfterRebate=300000, totalIncomeTaxInr=312000` (S1).
5. **Case 5 (Gross salary ₹30,75,000 -> taxable ₹30,00,000 -> slab tax ₹3,00,000 + ₹1,80,000 = ₹4,80,000 + 4% cess = ₹4,99,200.00)**: `grossAnnualSalaryInr=3075000, taxableInr=3000000, taxAfterRebate=480000, totalIncomeTaxInr=499200` (S1).

## 5. Uncertainties & Open Questions
- None.

## 6. Change Verification Gate Log
| Date | Verified By | Status | Summary | Sources Checked |
|---|---|---|---|---|
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | Verified India FY 2025-26/2026-27 New Tax Regime (₹75k std ded, 4L-24L slabs, Sec 87A ₹12L rebate & marginal relief, 4% cess) across 5 independent spot checks before runtime audit. | S1, S2 |
| 2026-12-31 | R0 Auditor P2-T4-B6 IN | `verified-enacted-in-force` | MATCH (LOW): calc.js computeIncomeTaxForRegime matches FY 2025-26/2026-27 Sec 115BAC slabs, ₹75k std ded, ₹12L rebate + marginal relief, and all 5 spot checks exactly. | S1, S2 |
