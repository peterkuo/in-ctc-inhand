'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "in-ctc-inhand",
  "revision": "1.0.0",
  "mode": "production",
  "templates": [
    "A",
    "D",
    "E"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "IN",
    "jurisdiction": "IN-National",
    "taxYear": "FY 2025-26 / 2026-27 (AY 2026-27 / 2027-28)",
    "effectiveFrom": "2025-04-01",
    "effectiveTo": "2027-03-31",
    "reviewDue": "2027-04-01",
    "authority": "Income Tax Department of India (CBDT) / Ministry of Finance",
    "officialUrl": "https://www.incometaxindia.gov.in/",
    "checkedAt": "2026-12-31",
    "timeZone": "Asia/Kolkata",
    "sources": [
      "Income Tax Department of India (incometaxindia.gov.in) — New Tax Regime Slabs FY 2025-26 / 2026-27 (0/5/10/15/20/25/30% at 4L/8L/12L/16L/20L/24L, INR 75,000 Standard Deduction, Sec 87A Rebate Up to INR 12L & marginal relief, 4% Cess)",
      "Ministry of Finance India (indiabudget.gov.in) — Finance Act 2025 Section 115BAC Revised Slabs & INR 60,000 Section 87A Rebate",
      "EPF & MP Act 1952 (12% contribution, INR 15,000/mo statutory ceiling), Payment of Gratuity Act 1972 (15/26), State Professional Tax (Art. 276 INR 2,500/yr cap)"
    ],
    "exclusions": [
      "Annualized even-monthly estimate; single-month adjustments such as Maharashtra February PT INR 300 or variable bonuses are averaged over 12 months"
    ],
    "assumptions": [
      "Resident salaried individual under 60 years old; CTC includes employer EPF and optional Gratuity outside Gross Salary; surcharge marginal relief uses exact threshold tax plus surcharge"
    ]
  },
  "ruleSets": [
    {
      "id": "in-fy2025-27",
      "from": "2025-04-01",
      "toExclusive": "2027-04-01",
      "paramsRef": "in2025"
    }
  ],
  "format": {
    "currency": "INR",
    "moneyDigits": 0,
    "decimal": ".",
    "group": ",",
    "date": "YYYY-MM-DD",
    "rounding": "HALF_UP"
  },
  "inputs": [
    {
      "id": "ctcLakh",
      "type": "decimal",
      "scale": 2,
      "min": "100",
      "max": "50000",
      "default": "12",
      "decimal": ".",
      "group": ",",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "regime",
      "type": "enum",
      "options": [
        "new",
        "old"
      ],
      "default": "new",
      "privacy": "public",
      "required": true
    },
    {
      "id": "epfMode",
      "type": "enum",
      "options": [
        "cap",
        "full",
        "none"
      ],
      "default": "cap",
      "privacy": "public",
      "required": true
    },
    {
      "id": "basicPct",
      "type": "enum",
      "options": [
        "40",
        "50"
      ],
      "default": "40",
      "privacy": "public",
      "required": true
    },
    {
      "id": "metro",
      "type": "boolean",
      "default": true,
      "privacy": "public",
      "required": true
    },
    {
      "id": "gratuityInCtc",
      "type": "boolean",
      "default": true,
      "privacy": "public",
      "required": true
    },
    {
      "id": "ptMode",
      "type": "enum",
      "options": [
        "standard",
        "mh",
        "none"
      ],
      "default": "standard",
      "privacy": "public",
      "required": true
    },
    {
      "id": "monthlyRent",
      "type": "money",
      "min": "0",
      "max": "500000",
      "default": "0",
      "allowGrouping": true,
      "privacy": "private",
      "required": true
    },
    {
      "id": "extra80c",
      "type": "money",
      "min": "0",
      "max": "500000",
      "default": "0",
      "allowGrouping": true,
      "privacy": "private",
      "required": true
    }
  ],
  "presets": [
    {
      "id": "default-12l-new",
      "kind": "synthetic",
      "values": {
        "ctcLakh": "12",
        "regime": "new",
        "epfMode": "cap",
        "basicPct": "40",
        "metro": true,
        "gratuityInCtc": true,
        "ptMode": "standard",
        "monthlyRent": "0",
        "extra80c": "0"
      }
    },
    {
      "id": "sec87a-exact-1275k",
      "kind": "synthetic",
      "values": {
        "ctcLakh": "12.75",
        "regime": "new",
        "epfMode": "none",
        "basicPct": "40",
        "metro": true,
        "gratuityInCtc": false,
        "ptMode": "none",
        "monthlyRent": "0",
        "extra80c": "0"
      }
    },
    {
      "id": "high-earner-51l-marginal-relief",
      "kind": "synthetic",
      "values": {
        "ctcLakh": "51",
        "regime": "new",
        "epfMode": "none",
        "basicPct": "40",
        "metro": true,
        "gratuityInCtc": false,
        "ptMode": "none",
        "monthlyRent": "0",
        "extra80c": "0"
      }
    }
  ],
  "params": {
    "in2025": {
      "epfWageCapAnnual": "180000",
      "epfRatePct": "12",
      "gratuityNum": "15",
      "gratuityDen": "312",
      "ptStandardMinAnnualGross": "180000",
      "ptStandardAnnual": "2400",
      "ptMhMinAnnualGross": "120000",
      "ptMhAnnual": "2500",
      "newStdDeduction": "75000",
      "newRebateLimit": "1200000",
      "newSlabs": [
        {
          "upTo": "400000",
          "rateNum": "0"
        },
        {
          "upTo": "800000",
          "rateNum": "5"
        },
        {
          "upTo": "1200000",
          "rateNum": "10"
        },
        {
          "upTo": "1600000",
          "rateNum": "15"
        },
        {
          "upTo": "2000000",
          "rateNum": "20"
        },
        {
          "upTo": "2400000",
          "rateNum": "25"
        },
        {
          "upTo": null,
          "rateNum": "30"
        }
      ],
      "newTaxPlusSurAt50L10000": "10800000000",
      "newTaxPlusSurAt1Cr10000": "28380000000",
      "newTaxPlusSurAt2Cr10000": "64170000000",
      "oldStdDeduction": "50000",
      "old80cCap": "150000",
      "oldRebateLimit": "500000",
      "oldRebateMax100": "1250000",
      "oldSlabs": [
        {
          "upTo": "250000",
          "rateNum": "0"
        },
        {
          "upTo": "500000",
          "rateNum": "5"
        },
        {
          "upTo": "1000000",
          "rateNum": "20"
        },
        {
          "upTo": null,
          "rateNum": "30"
        }
      ],
      "oldTaxPlusSurAt50L10000": "13125000000",
      "oldTaxPlusSurAt1Cr10000": "30937500000",
      "oldTaxPlusSurAt2Cr10000": "66843750000",
      "oldTaxPlusSurAt5Cr10000": "185156250000"
    }
  },
  "nodes": [
    {
      "id": "annualCtc",
      "op": "math.mul",
      "args": [
        "$in.ctcLakh",
        {
          "int": "1000"
        }
      ],
      "errorField": "ctcLakh"
    },
    {
      "id": "isBasic50",
      "op": "logic.eq",
      "args": [
        "$in.basicPct",
        {
          "literal": "50"
        }
      ]
    },
    {
      "id": "basicRatePct",
      "op": "logic.if",
      "args": [
        "$n.isBasic50",
        {
          "int": "50"
        },
        {
          "int": "40"
        }
      ]
    },
    {
      "id": "basicAnnual",
      "op": "math.mulDivRound",
      "args": [
        "$n.annualCtc",
        "$n.basicRatePct",
        {
          "int": "100"
        }
      ]
    },
    {
      "id": "hraRatePct",
      "op": "logic.if",
      "args": [
        "$in.metro",
        {
          "int": "50"
        },
        {
          "int": "40"
        }
      ]
    },
    {
      "id": "hraAnnual",
      "op": "math.mulDivRound",
      "args": [
        "$n.basicAnnual",
        "$n.hraRatePct",
        {
          "int": "100"
        }
      ]
    },
    {
      "id": "isEpfNone",
      "op": "logic.eq",
      "args": [
        "$in.epfMode",
        {
          "literal": "none"
        }
      ]
    },
    {
      "id": "isEpfCap",
      "op": "logic.eq",
      "args": [
        "$in.epfMode",
        {
          "literal": "cap"
        }
      ]
    },
    {
      "id": "epfCappedBase",
      "op": "math.min",
      "args": [
        "$n.basicAnnual",
        "$p.epfWageCapAnnual"
      ]
    },
    {
      "id": "epfActiveBase",
      "op": "logic.if",
      "args": [
        "$n.isEpfCap",
        "$n.epfCappedBase",
        "$n.basicAnnual"
      ]
    },
    {
      "id": "epfBaseAnnual",
      "op": "logic.if",
      "args": [
        "$n.isEpfNone",
        {
          "int": "0"
        },
        "$n.epfActiveBase"
      ]
    },
    {
      "id": "employerEpfAnnual",
      "op": "math.mulDivRound",
      "args": [
        "$n.epfBaseAnnual",
        "$p.epfRatePct",
        {
          "int": "100"
        }
      ]
    },
    {
      "id": "employeeEpfAnnual",
      "op": "math.add",
      "args": [
        "$n.employerEpfAnnual",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "gratuityRaw",
      "op": "math.mulDivRound",
      "args": [
        "$n.basicAnnual",
        "$p.gratuityNum",
        "$p.gratuityDen"
      ]
    },
    {
      "id": "gratuityAnnual",
      "op": "logic.if",
      "args": [
        "$in.gratuityInCtc",
        "$n.gratuityRaw",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "employerRetirals",
      "op": "math.add",
      "args": [
        "$n.employerEpfAnnual",
        "$n.gratuityAnnual"
      ]
    },
    {
      "id": "grossDiff",
      "op": "math.sub",
      "args": [
        "$n.annualCtc",
        "$n.employerRetirals"
      ]
    },
    {
      "id": "grossAnnual",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.grossDiff"
      ]
    },
    {
      "id": "basicPlusHra",
      "op": "math.add",
      "args": [
        "$n.basicAnnual",
        "$n.hraAnnual"
      ]
    },
    {
      "id": "specialDiff",
      "op": "math.sub",
      "args": [
        "$n.grossAnnual",
        "$n.basicPlusHra"
      ]
    },
    {
      "id": "specialAnnual",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.specialDiff"
      ]
    },
    {
      "id": "isPtStandard",
      "op": "logic.eq",
      "args": [
        "$in.ptMode",
        {
          "literal": "standard"
        }
      ]
    },
    {
      "id": "isPtMh",
      "op": "logic.eq",
      "args": [
        "$in.ptMode",
        {
          "literal": "mh"
        }
      ]
    },
    {
      "id": "ptMinNonStd",
      "op": "logic.if",
      "args": [
        "$n.isPtMh",
        {
          "int": "120001"
        },
        {
          "int": "999999999999"
        }
      ]
    },
    {
      "id": "ptMinAnnualGross",
      "op": "logic.if",
      "args": [
        "$n.isPtStandard",
        "$p.ptStandardMinAnnualGross",
        "$n.ptMinNonStd"
      ]
    },
    {
      "id": "ptRateNonStd",
      "op": "logic.if",
      "args": [
        "$n.isPtMh",
        "$p.ptMhAnnual",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "ptRateAnnual",
      "op": "logic.if",
      "args": [
        "$n.isPtStandard",
        "$p.ptStandardAnnual",
        "$n.ptRateNonStd"
      ]
    },
    {
      "id": "ptEligible",
      "op": "logic.gte",
      "args": [
        "$n.grossAnnual",
        "$n.ptMinAnnualGross"
      ]
    },
    {
      "id": "ptAnnual",
      "op": "logic.if",
      "args": [
        "$n.ptEligible",
        "$n.ptRateAnnual",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "newStdDed",
      "op": "math.min",
      "args": [
        "$n.grossAnnual",
        "$p.newStdDeduction"
      ]
    },
    {
      "id": "newTaxable",
      "op": "math.sub",
      "args": [
        "$n.grossAnnual",
        "$n.newStdDed"
      ]
    },
    {
      "id": "newSlab",
      "op": "tier.progressive",
      "args": [
        "$n.newTaxable",
        "$p.newSlabs"
      ],
      "rateDenominator": 1,
      "roundAt": "total"
    },
    {
      "id": "newEligible87A",
      "op": "logic.lte",
      "args": [
        "$n.newTaxable",
        "$p.newRebateLimit"
      ]
    },
    {
      "id": "newExcessOver12L",
      "op": "math.sub",
      "args": [
        "$n.newTaxable",
        "$p.newRebateLimit"
      ]
    },
    {
      "id": "newExcessOver12L100",
      "op": "math.mul",
      "args": [
        "$n.newExcessOver12L",
        {
          "int": "100"
        }
      ]
    },
    {
      "id": "newCapped87A100",
      "op": "math.min",
      "args": [
        "$n.newSlab",
        "$n.newExcessOver12L100"
      ]
    },
    {
      "id": "newMarginalDiff100",
      "op": "math.sub",
      "args": [
        "$n.newSlab",
        "$n.newCapped87A100"
      ]
    },
    {
      "id": "newMarginalRelief100",
      "op": "logic.if",
      "args": [
        "$n.newEligible87A",
        {
          "int": "0"
        },
        "$n.newMarginalDiff100"
      ]
    },
    {
      "id": "newRebate87A100",
      "op": "logic.if",
      "args": [
        "$n.newEligible87A",
        "$n.newSlab",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "newBaseTax100",
      "op": "logic.if",
      "args": [
        "$n.newEligible87A",
        {
          "int": "0"
        },
        "$n.newCapped87A100"
      ]
    },
    {
      "id": "newGt50L",
      "op": "logic.gt",
      "args": [
        "$n.newTaxable",
        {
          "int": "5000000"
        }
      ]
    },
    {
      "id": "newGt1Cr",
      "op": "logic.gt",
      "args": [
        "$n.newTaxable",
        {
          "int": "10000000"
        }
      ]
    },
    {
      "id": "newGt2Cr",
      "op": "logic.gt",
      "args": [
        "$n.newTaxable",
        {
          "int": "20000000"
        }
      ]
    },
    {
      "id": "newSurMultB",
      "op": "logic.if",
      "args": [
        "$n.newGt1Cr",
        {
          "int": "115"
        },
        {
          "int": "110"
        }
      ]
    },
    {
      "id": "newSurMultA",
      "op": "logic.if",
      "args": [
        "$n.newGt2Cr",
        {
          "int": "125"
        },
        "$n.newSurMultB"
      ]
    },
    {
      "id": "newSurMult",
      "op": "logic.if",
      "args": [
        "$n.newGt50L",
        "$n.newSurMultA",
        {
          "int": "100"
        }
      ]
    },
    {
      "id": "newSurThreshB",
      "op": "logic.if",
      "args": [
        "$n.newGt1Cr",
        {
          "int": "10000000"
        },
        {
          "int": "5000000"
        }
      ]
    },
    {
      "id": "newSurThresh",
      "op": "logic.if",
      "args": [
        "$n.newGt2Cr",
        {
          "int": "20000000"
        },
        "$n.newSurThreshB"
      ]
    },
    {
      "id": "newPrevTotalB10000",
      "op": "logic.if",
      "args": [
        "$n.newGt1Cr",
        "$p.newTaxPlusSurAt1Cr10000",
        "$p.newTaxPlusSurAt50L10000"
      ]
    },
    {
      "id": "newPrevTotal10000",
      "op": "logic.if",
      "args": [
        "$n.newGt2Cr",
        "$p.newTaxPlusSurAt2Cr10000",
        "$n.newPrevTotalB10000"
      ]
    },
    {
      "id": "newBaseTax10000",
      "op": "math.mul",
      "args": [
        "$n.newBaseTax100",
        {
          "int": "100"
        }
      ]
    },
    {
      "id": "newRawTotal10000",
      "op": "math.mul",
      "args": [
        "$n.newBaseTax100",
        "$n.newSurMult"
      ]
    },
    {
      "id": "newExcessThresh",
      "op": "math.sub",
      "args": [
        "$n.newTaxable",
        "$n.newSurThresh"
      ]
    },
    {
      "id": "newExcessThresh10000",
      "op": "math.mul",
      "args": [
        "$n.newExcessThresh",
        {
          "int": "10000"
        }
      ]
    },
    {
      "id": "newCap10000",
      "op": "math.add",
      "args": [
        "$n.newPrevTotal10000",
        "$n.newExcessThresh10000"
      ]
    },
    {
      "id": "newCappedTotal10000",
      "op": "math.min",
      "args": [
        "$n.newRawTotal10000",
        "$n.newCap10000"
      ]
    },
    {
      "id": "newPreCess10000",
      "op": "logic.if",
      "args": [
        "$n.newGt50L",
        "$n.newCappedTotal10000",
        "$n.newBaseTax10000"
      ]
    },
    {
      "id": "newSurcharge10000",
      "op": "math.sub",
      "args": [
        "$n.newPreCess10000",
        "$n.newBaseTax10000"
      ]
    },
    {
      "id": "newCess1M",
      "op": "math.mul",
      "args": [
        "$n.newPreCess10000",
        {
          "int": "4"
        }
      ]
    },
    {
      "id": "newTotalTax1M",
      "op": "math.mul",
      "args": [
        "$n.newPreCess10000",
        {
          "int": "104"
        }
      ]
    },
    {
      "id": "newBaseTax",
      "op": "math.divRound",
      "args": [
        "$n.newBaseTax100",
        {
          "int": "100"
        }
      ]
    },
    {
      "id": "newRebate87A",
      "op": "math.divRound",
      "args": [
        "$n.newRebate87A100",
        {
          "int": "100"
        }
      ]
    },
    {
      "id": "newMarginalRelief",
      "op": "math.divRound",
      "args": [
        "$n.newMarginalRelief100",
        {
          "int": "100"
        }
      ]
    },
    {
      "id": "newSurcharge",
      "op": "math.divRound",
      "args": [
        "$n.newSurcharge10000",
        {
          "int": "10000"
        }
      ]
    },
    {
      "id": "newCess",
      "op": "math.divRound",
      "args": [
        "$n.newCess1M",
        {
          "int": "1000000"
        }
      ]
    },
    {
      "id": "newAnnualTax",
      "op": "math.divRound",
      "args": [
        "$n.newTotalTax1M",
        {
          "int": "1000000"
        }
      ]
    },
    {
      "id": "oldStdDed",
      "op": "math.min",
      "args": [
        "$n.grossAnnual",
        "$p.oldStdDeduction"
      ]
    },
    {
      "id": "annualRent",
      "op": "math.mul",
      "args": [
        "$in.monthlyRent",
        {
          "int": "12"
        }
      ],
      "errorField": "monthlyRent"
    },
    {
      "id": "hasRent",
      "op": "logic.gt",
      "args": [
        "$n.annualRent",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "tenPctBasic",
      "op": "math.mulDivRound",
      "args": [
        "$n.basicAnnual",
        {
          "int": "10"
        },
        {
          "int": "100"
        }
      ]
    },
    {
      "id": "rentMinusTenPct",
      "op": "math.sub",
      "args": [
        "$n.annualRent",
        "$n.tenPctBasic"
      ]
    },
    {
      "id": "hraLimitCity",
      "op": "math.mulDivRound",
      "args": [
        "$n.basicAnnual",
        "$n.hraRatePct",
        {
          "int": "100"
        }
      ]
    },
    {
      "id": "hraMinAB",
      "op": "math.min",
      "args": [
        "$n.hraAnnual",
        "$n.hraLimitCity"
      ]
    },
    {
      "id": "hraMinAll",
      "op": "math.min",
      "args": [
        "$n.hraMinAB",
        "$n.rentMinusTenPct"
      ]
    },
    {
      "id": "hraNonNeg",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.hraMinAll"
      ]
    },
    {
      "id": "hraExemption",
      "op": "logic.if",
      "args": [
        "$n.hasRent",
        "$n.hraNonNeg",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "raw80c",
      "op": "math.add",
      "args": [
        "$n.employeeEpfAnnual",
        "$in.extra80c"
      ],
      "errorField": "extra80c"
    },
    {
      "id": "sec80c",
      "op": "math.min",
      "args": [
        "$p.old80cCap",
        "$n.raw80c"
      ]
    },
    {
      "id": "oldAfterStd",
      "op": "math.sub",
      "args": [
        "$n.grossAnnual",
        "$n.oldStdDed"
      ]
    },
    {
      "id": "oldAfterHra",
      "op": "math.sub",
      "args": [
        "$n.oldAfterStd",
        "$n.hraExemption"
      ]
    },
    {
      "id": "oldAfter80c",
      "op": "math.sub",
      "args": [
        "$n.oldAfterHra",
        "$n.sec80c"
      ]
    },
    {
      "id": "oldTaxableRaw",
      "op": "math.sub",
      "args": [
        "$n.oldAfter80c",
        "$n.ptAnnual"
      ]
    },
    {
      "id": "oldTaxable",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.oldTaxableRaw"
      ]
    },
    {
      "id": "oldSlab",
      "op": "tier.progressive",
      "args": [
        "$n.oldTaxable",
        "$p.oldSlabs"
      ],
      "rateDenominator": 1,
      "roundAt": "total"
    },
    {
      "id": "oldEligible87A",
      "op": "logic.lte",
      "args": [
        "$n.oldTaxable",
        "$p.oldRebateLimit"
      ]
    },
    {
      "id": "oldRebateCap",
      "op": "math.min",
      "args": [
        "$n.oldSlab",
        "$p.oldRebateMax100"
      ]
    },
    {
      "id": "oldRebate87A100",
      "op": "logic.if",
      "args": [
        "$n.oldEligible87A",
        "$n.oldRebateCap",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "oldBaseTax100",
      "op": "math.sub",
      "args": [
        "$n.oldSlab",
        "$n.oldRebate87A100"
      ]
    },
    {
      "id": "oldGt50L",
      "op": "logic.gt",
      "args": [
        "$n.oldTaxable",
        {
          "int": "5000000"
        }
      ]
    },
    {
      "id": "oldGt1Cr",
      "op": "logic.gt",
      "args": [
        "$n.oldTaxable",
        {
          "int": "10000000"
        }
      ]
    },
    {
      "id": "oldGt2Cr",
      "op": "logic.gt",
      "args": [
        "$n.oldTaxable",
        {
          "int": "20000000"
        }
      ]
    },
    {
      "id": "oldGt5Cr",
      "op": "logic.gt",
      "args": [
        "$n.oldTaxable",
        {
          "int": "50000000"
        }
      ]
    },
    {
      "id": "oldSurMultLow",
      "op": "logic.if",
      "args": [
        "$n.oldGt1Cr",
        {
          "int": "115"
        },
        {
          "int": "110"
        }
      ]
    },
    {
      "id": "oldSurMultHigh",
      "op": "logic.if",
      "args": [
        "$n.oldGt5Cr",
        {
          "int": "137"
        },
        {
          "int": "125"
        }
      ]
    },
    {
      "id": "oldSurMultActive",
      "op": "logic.if",
      "args": [
        "$n.oldGt2Cr",
        "$n.oldSurMultHigh",
        "$n.oldSurMultLow"
      ]
    },
    {
      "id": "oldSurMult",
      "op": "logic.if",
      "args": [
        "$n.oldGt50L",
        "$n.oldSurMultActive",
        {
          "int": "100"
        }
      ]
    },
    {
      "id": "oldSurThreshLow",
      "op": "logic.if",
      "args": [
        "$n.oldGt1Cr",
        {
          "int": "10000000"
        },
        {
          "int": "5000000"
        }
      ]
    },
    {
      "id": "oldSurThreshHigh",
      "op": "logic.if",
      "args": [
        "$n.oldGt5Cr",
        {
          "int": "50000000"
        },
        {
          "int": "20000000"
        }
      ]
    },
    {
      "id": "oldSurThresh",
      "op": "logic.if",
      "args": [
        "$n.oldGt2Cr",
        "$n.oldSurThreshHigh",
        "$n.oldSurThreshLow"
      ]
    },
    {
      "id": "oldPrevLow10000",
      "op": "logic.if",
      "args": [
        "$n.oldGt1Cr",
        "$p.oldTaxPlusSurAt1Cr10000",
        "$p.oldTaxPlusSurAt50L10000"
      ]
    },
    {
      "id": "oldPrevHigh10000",
      "op": "logic.if",
      "args": [
        "$n.oldGt5Cr",
        "$p.oldTaxPlusSurAt5Cr10000",
        "$p.oldTaxPlusSurAt2Cr10000"
      ]
    },
    {
      "id": "oldPrevTotal10000",
      "op": "logic.if",
      "args": [
        "$n.oldGt2Cr",
        "$n.oldPrevHigh10000",
        "$n.oldPrevLow10000"
      ]
    },
    {
      "id": "oldBaseTax10000",
      "op": "math.mul",
      "args": [
        "$n.oldBaseTax100",
        {
          "int": "100"
        }
      ]
    },
    {
      "id": "oldRawTotal10000",
      "op": "math.mul",
      "args": [
        "$n.oldBaseTax100",
        "$n.oldSurMult"
      ]
    },
    {
      "id": "oldExcessThresh",
      "op": "math.sub",
      "args": [
        "$n.oldTaxable",
        "$n.oldSurThresh"
      ]
    },
    {
      "id": "oldExcessThresh10000",
      "op": "math.mul",
      "args": [
        "$n.oldExcessThresh",
        {
          "int": "10000"
        }
      ]
    },
    {
      "id": "oldCap10000",
      "op": "math.add",
      "args": [
        "$n.oldPrevTotal10000",
        "$n.oldExcessThresh10000"
      ]
    },
    {
      "id": "oldCappedTotal10000",
      "op": "math.min",
      "args": [
        "$n.oldRawTotal10000",
        "$n.oldCap10000"
      ]
    },
    {
      "id": "oldPreCess10000",
      "op": "logic.if",
      "args": [
        "$n.oldGt50L",
        "$n.oldCappedTotal10000",
        "$n.oldBaseTax10000"
      ]
    },
    {
      "id": "oldSurcharge10000",
      "op": "math.sub",
      "args": [
        "$n.oldPreCess10000",
        "$n.oldBaseTax10000"
      ]
    },
    {
      "id": "oldCess1M",
      "op": "math.mul",
      "args": [
        "$n.oldPreCess10000",
        {
          "int": "4"
        }
      ]
    },
    {
      "id": "oldTotalTax1M",
      "op": "math.mul",
      "args": [
        "$n.oldPreCess10000",
        {
          "int": "104"
        }
      ]
    },
    {
      "id": "oldBaseTax",
      "op": "math.divRound",
      "args": [
        "$n.oldBaseTax100",
        {
          "int": "100"
        }
      ]
    },
    {
      "id": "oldRebate87A",
      "op": "math.divRound",
      "args": [
        "$n.oldRebate87A100",
        {
          "int": "100"
        }
      ]
    },
    {
      "id": "oldSurcharge",
      "op": "math.divRound",
      "args": [
        "$n.oldSurcharge10000",
        {
          "int": "10000"
        }
      ]
    },
    {
      "id": "oldCess",
      "op": "math.divRound",
      "args": [
        "$n.oldCess1M",
        {
          "int": "1000000"
        }
      ]
    },
    {
      "id": "oldAnnualTax",
      "op": "math.divRound",
      "args": [
        "$n.oldTotalTax1M",
        {
          "int": "1000000"
        }
      ]
    },
    {
      "id": "isNew",
      "op": "logic.eq",
      "args": [
        "$in.regime",
        {
          "literal": "new"
        }
      ]
    },
    {
      "id": "activeAnnualTax",
      "op": "logic.if",
      "args": [
        "$n.isNew",
        "$n.newAnnualTax",
        "$n.oldAnnualTax"
      ]
    },
    {
      "id": "altAnnualTax",
      "op": "logic.if",
      "args": [
        "$n.isNew",
        "$n.oldAnnualTax",
        "$n.newAnnualTax"
      ]
    },
    {
      "id": "activeBaseTax",
      "op": "logic.if",
      "args": [
        "$n.isNew",
        "$n.newBaseTax",
        "$n.oldBaseTax"
      ]
    },
    {
      "id": "activeRebate87A",
      "op": "logic.if",
      "args": [
        "$n.isNew",
        "$n.newRebate87A",
        "$n.oldRebate87A"
      ]
    },
    {
      "id": "activeMarginalRelief",
      "op": "logic.if",
      "args": [
        "$n.isNew",
        "$n.newMarginalRelief",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "activeSurcharge",
      "op": "logic.if",
      "args": [
        "$n.isNew",
        "$n.newSurcharge",
        "$n.oldSurcharge"
      ]
    },
    {
      "id": "activeCess",
      "op": "logic.if",
      "args": [
        "$n.isNew",
        "$n.newCess",
        "$n.oldCess"
      ]
    },
    {
      "id": "activeStdDed",
      "op": "logic.if",
      "args": [
        "$n.isNew",
        "$n.newStdDed",
        "$n.oldStdDed"
      ]
    },
    {
      "id": "activeTaxable",
      "op": "logic.if",
      "args": [
        "$n.isNew",
        "$n.newTaxable",
        "$n.oldTaxable"
      ]
    },
    {
      "id": "activeHraExemption",
      "op": "logic.if",
      "args": [
        "$n.isNew",
        {
          "int": "0"
        },
        "$n.hraExemption"
      ]
    },
    {
      "id": "activeSec80c",
      "op": "logic.if",
      "args": [
        "$n.isNew",
        {
          "int": "0"
        },
        "$n.sec80c"
      ]
    },
    {
      "id": "activePtDeduction",
      "op": "logic.if",
      "args": [
        "$n.isNew",
        {
          "int": "0"
        },
        "$n.ptAnnual"
      ]
    },
    {
      "id": "eeEpfPlusPt",
      "op": "math.add",
      "args": [
        "$n.employeeEpfAnnual",
        "$n.ptAnnual"
      ]
    },
    {
      "id": "grossMinusActiveTax",
      "op": "math.sub",
      "args": [
        "$n.grossAnnual",
        "$n.activeAnnualTax"
      ]
    },
    {
      "id": "grossMinusAltTax",
      "op": "math.sub",
      "args": [
        "$n.grossAnnual",
        "$n.altAnnualTax"
      ]
    },
    {
      "id": "inHandRaw",
      "op": "math.sub",
      "args": [
        "$n.grossMinusActiveTax",
        "$n.eeEpfPlusPt"
      ]
    },
    {
      "id": "annualInHand",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.inHandRaw"
      ]
    },
    {
      "id": "altInHandRaw",
      "op": "math.sub",
      "args": [
        "$n.grossMinusAltTax",
        "$n.eeEpfPlusPt"
      ]
    },
    {
      "id": "altAnnualInHand",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.altInHandRaw"
      ]
    },
    {
      "id": "monthlyCtc",
      "op": "math.divRound",
      "args": [
        "$n.annualCtc",
        {
          "int": "12"
        }
      ]
    },
    {
      "id": "monthlyBasic",
      "op": "math.divRound",
      "args": [
        "$n.basicAnnual",
        {
          "int": "12"
        }
      ]
    },
    {
      "id": "monthlyHra",
      "op": "math.divRound",
      "args": [
        "$n.hraAnnual",
        {
          "int": "12"
        }
      ]
    },
    {
      "id": "monthlySpecial",
      "op": "math.divRound",
      "args": [
        "$n.specialAnnual",
        {
          "int": "12"
        }
      ]
    },
    {
      "id": "monthlyGross",
      "op": "math.divRound",
      "args": [
        "$n.grossAnnual",
        {
          "int": "12"
        }
      ]
    },
    {
      "id": "monthlyEmployerEpf",
      "op": "math.divRound",
      "args": [
        "$n.employerEpfAnnual",
        {
          "int": "12"
        }
      ]
    },
    {
      "id": "monthlyGratuity",
      "op": "math.divRound",
      "args": [
        "$n.gratuityAnnual",
        {
          "int": "12"
        }
      ]
    },
    {
      "id": "monthlyEmployeeEpf",
      "op": "math.divRound",
      "args": [
        "$n.employeeEpfAnnual",
        {
          "int": "12"
        }
      ]
    },
    {
      "id": "monthlyPt",
      "op": "math.divRound",
      "args": [
        "$n.ptAnnual",
        {
          "int": "12"
        }
      ]
    },
    {
      "id": "monthlyTds",
      "op": "math.divRound",
      "args": [
        "$n.activeAnnualTax",
        {
          "int": "12"
        }
      ]
    },
    {
      "id": "monthlyInHand",
      "op": "math.divRound",
      "args": [
        "$n.annualInHand",
        {
          "int": "12"
        }
      ]
    },
    {
      "id": "altMonthlyInHand",
      "op": "math.divRound",
      "args": [
        "$n.altAnnualInHand",
        {
          "int": "12"
        }
      ]
    },
    {
      "id": "monthlyDiffVsAlt",
      "op": "math.sub",
      "args": [
        "$n.monthlyInHand",
        "$n.altMonthlyInHand"
      ]
    },
    {
      "id": "retiralsTotal",
      "op": "math.add",
      "args": [
        "$n.employerRetirals",
        "$n.employeeEpfAnnual"
      ]
    },
    {
      "id": "taxAndPtTotal",
      "op": "math.add",
      "args": [
        "$n.activeAnnualTax",
        "$n.ptAnnual"
      ]
    },
    {
      "id": "inHandPctTenths",
      "op": "math.mulDivRound",
      "args": [
        "$n.annualInHand",
        {
          "int": "1000"
        },
        "$n.annualCtc"
      ]
    },
    {
      "id": "retiralsPctTenths",
      "op": "math.mulDivRound",
      "args": [
        "$n.retiralsTotal",
        {
          "int": "1000"
        },
        "$n.annualCtc"
      ]
    },
    {
      "id": "taxPtPctTenths",
      "op": "math.mulDivRound",
      "args": [
        "$n.taxAndPtTotal",
        {
          "int": "1000"
        },
        "$n.annualCtc"
      ]
    },
    {
      "id": "compareRegimes",
      "op": "compare.cost",
      "args": [
        "$n.newAnnualTax",
        "$n.oldAnnualTax"
      ],
      "planIds": [
        "new",
        "old"
      ]
    }
  ],
  "outputs": [
    {
      "id": "annualCtc",
      "ref": "$n.annualCtc",
      "type": "money"
    },
    {
      "id": "basicAnnual",
      "ref": "$n.basicAnnual",
      "type": "money"
    },
    {
      "id": "hraAnnual",
      "ref": "$n.hraAnnual",
      "type": "money"
    },
    {
      "id": "specialAnnual",
      "ref": "$n.specialAnnual",
      "type": "money"
    },
    {
      "id": "grossAnnual",
      "ref": "$n.grossAnnual",
      "type": "money"
    },
    {
      "id": "employerEpfAnnual",
      "ref": "$n.employerEpfAnnual",
      "type": "money"
    },
    {
      "id": "gratuityAnnual",
      "ref": "$n.gratuityAnnual",
      "type": "money"
    },
    {
      "id": "employeeEpfAnnual",
      "ref": "$n.employeeEpfAnnual",
      "type": "money"
    },
    {
      "id": "ptAnnual",
      "ref": "$n.ptAnnual",
      "type": "money"
    },
    {
      "id": "annualTax",
      "ref": "$n.activeAnnualTax",
      "type": "money"
    },
    {
      "id": "annualInHand",
      "ref": "$n.annualInHand",
      "type": "money"
    },
    {
      "id": "monthlyCtc",
      "ref": "$n.monthlyCtc",
      "type": "money"
    },
    {
      "id": "monthlyBasic",
      "ref": "$n.monthlyBasic",
      "type": "money"
    },
    {
      "id": "monthlyHra",
      "ref": "$n.monthlyHra",
      "type": "money"
    },
    {
      "id": "monthlySpecial",
      "ref": "$n.monthlySpecial",
      "type": "money"
    },
    {
      "id": "monthlyGross",
      "ref": "$n.monthlyGross",
      "type": "money"
    },
    {
      "id": "monthlyEmployerEpf",
      "ref": "$n.monthlyEmployerEpf",
      "type": "money"
    },
    {
      "id": "monthlyGratuity",
      "ref": "$n.monthlyGratuity",
      "type": "money"
    },
    {
      "id": "monthlyEmployeeEpf",
      "ref": "$n.monthlyEmployeeEpf",
      "type": "money"
    },
    {
      "id": "monthlyPt",
      "ref": "$n.monthlyPt",
      "type": "money"
    },
    {
      "id": "monthlyTds",
      "ref": "$n.monthlyTds",
      "type": "money"
    },
    {
      "id": "monthlyInHand",
      "ref": "$n.monthlyInHand",
      "type": "money"
    },
    {
      "id": "altMonthlyInHand",
      "ref": "$n.altMonthlyInHand",
      "type": "money"
    },
    {
      "id": "monthlyDiffVsAlt",
      "ref": "$n.monthlyDiffVsAlt",
      "type": "money"
    },
    {
      "id": "standardDeduction",
      "ref": "$n.activeStdDed",
      "type": "money"
    },
    {
      "id": "hraExemption",
      "ref": "$n.activeHraExemption",
      "type": "money"
    },
    {
      "id": "sec80c",
      "ref": "$n.activeSec80c",
      "type": "money"
    },
    {
      "id": "ptDeduction",
      "ref": "$n.activePtDeduction",
      "type": "money"
    },
    {
      "id": "taxableIncome",
      "ref": "$n.activeTaxable",
      "type": "money"
    },
    {
      "id": "baseTax",
      "ref": "$n.activeBaseTax",
      "type": "money"
    },
    {
      "id": "rebate87A",
      "ref": "$n.activeRebate87A",
      "type": "money"
    },
    {
      "id": "marginalRelief",
      "ref": "$n.activeMarginalRelief",
      "type": "money"
    },
    {
      "id": "surcharge",
      "ref": "$n.activeSurcharge",
      "type": "money"
    },
    {
      "id": "cess",
      "ref": "$n.activeCess",
      "type": "money"
    },
    {
      "id": "inHandPctTenths",
      "ref": "$n.inHandPctTenths",
      "type": "decimal",
      "scale": 1,
      "unit": "%"
    },
    {
      "id": "retiralsPctTenths",
      "ref": "$n.retiralsPctTenths",
      "type": "decimal",
      "scale": 1,
      "unit": "%"
    },
    {
      "id": "taxPtPctTenths",
      "ref": "$n.taxPtPctTenths",
      "type": "decimal",
      "scale": 1,
      "unit": "%"
    },
    {
      "id": "compareRegimes",
      "ref": "$n.compareRegimes",
      "type": "comparison"
    },
    {
      "id": "newAnnualTax",
      "ref": "$n.newAnnualTax",
      "type": "money"
    },
    {
      "id": "oldAnnualTax",
      "ref": "$n.oldAnnualTax",
      "type": "money"
    }
  ],
  "layout": {
    "blocks": [
      {
        "type": "header"
      },
      {
        "type": "quickInputs"
      },
      {
        "type": "kpi",
        "refs": [
          "monthlyInHand",
          "annualInHand",
          "annualTax",
          "monthlyDiffVsAlt"
        ]
      },
      {
        "type": "compare"
      },
      {
        "type": "breakdown"
      },
      {
        "type": "actions"
      },
      {
        "type": "sources"
      }
    ],
    "mobileTabs": [
      "result",
      "input",
      "detail"
    ]
  },
  "privacy": {
    "storage": "optIn",
    "share": "none",
    "shareFields": [],
    "allowSensitiveShare": false
  },
  "oracles": {
    "manifest": "tools/oracles/index.json",
    "required": [
      "IN-CTC-SPOT-1-1275K-ZERO-TAX",
      "IN-CTC-SPOT-2-1295K-MARGINAL-RELIEF",
      "IN-CTC-SPOT-3-1675K-SLAB-124800",
      "IN-CTC-SPOT-4-2475K-SLAB-312000",
      "IN-CTC-SPOT-5-3075K-SLAB-499200",
      "IN-CTC-DEFAULT-12L-NEW",
      "IN-CTC-OLD-26L-EXACT-TIE",
      "IN-CTC-OLD-30L-BEATS-NEW",
      "IN-CTC-SURCHARGE-51L-NEW-MR",
      "IN-CTC-SURCHARGE-52L-NEW-MR",
      "IN-CTC-SURCHARGE-101L-NEW-MR",
      "IN-CTC-SURCHARGE-205L-NEW-MR",
      "IN-CTC-EPF-FULL-24L",
      "IN-CTC-PT-MH-2500"
    ]
  },
  "acceptance": {
    "capabilities": [
      "amount",
      "boundary",
      "comparison",
      "field"
    ],
    "print": false,
    "offline": true
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
