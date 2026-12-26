# IN CTC to In-Hand Salary (`in-ctc-inhand`)

**Live App**: https://peterkuo.github.io/in-ctc-inhand/ · **Public Directory**: https://peterkuo.github.io/webApps/

A 100% client-side, offline-capable Indian CTC-to-In-Hand salary breakdown calculator (`IN` region only). Breaks down any annual Cost to Company (CTC) package into Basic Salary, HRA, Special Allowance, Employee/Employer EPF (12%), Gratuity (4.81%), Professional Tax, and monthly TDS under FY 2025–26 (AY 2026–27) Indian Income Tax rules.

> **Disclaimer**: For local estimation reference only — not official tax, payroll, financial, or legal advice. Models Union Budget 2025 New Regime slabs (₹75,000 standard deduction, Sec 87A zero-tax rebate up to ₹12L taxable / ₹12.75L gross with marginal relief), Old Regime comparison (₹50,000 standard deduction, Sec 10(13A) HRA exemption, Sec 80C), 4% Health & Education Cess, EPF (12% capped at ₹15,000/mo or full Basic), Gratuity (15/26 days ≈ 4.81% of Basic), and state Professional Tax.

## Features

- **Instant Monthly In-Hand & Regime Comparison**: Enter annual CTC in Lakhs (`₹6L`–`₹500L` or quick presets), see monthly & annual in-hand take-home, proportional CTC split bar, and side-by-side comparison vs. the alternate tax regime.
- **Complete CTC → Payslip Table**: Separates Gross components (Basic, HRA, Special Allowance), Employer Retirals (Employer EPF, Gratuity) included in CTC, and monthly deductions (Employee EPF, Professional Tax, TDS).
- **Flexible Indian Payroll Options**: Toggle New vs. Old Regime (with monthly rent & extra 80C inputs in Old Regime), EPF mode (`₹1,800/mo` statutory cap, `12% of Basic`, or `0%`), Basic % (`40% / 50%`), Metro vs. Non-Metro HRA (`50% / 40%`), plus state PT & Gratuity settings inside Help (`?`).
- **100% Local & Offline**: All inputs and preferences stay in browser `localStorage` on your device. Zero tracking of salary inputs, zero runtime CDN dependencies.
- **Languages**: Supports Hindi (`hi`) and English (`en`) UI per `(A)`-class region-specific Beta rules (`IN`).

## Page views

On the official site, [GoatCounter](https://www.goatcounter.com/help/privacy) counts online page visits under the fixed path `/in-ctc-inhand/`. The request uses a fixed title and a random cache buster. It excludes URL parameters, fragments, user input, and actions. Local previews, offline launches, and downloaded files skip counting.

## Updates and offline use

Browser tabs check for a new release each time you open or reload the page. An installed app keeps a separate copy. Use **? → Check for updates and install** in the installed app to upgrade it.

With the page focused, use `Ctrl+S`, `⌘S`, or **? → Download offline HTML** to save a standalone single-file copy (`offline.html`) that works offline without a server.

For iPhone and iPad, use Safari's Share menu and **Add to Home Screen**. For Android phones and tablets, open Chrome's menu and choose **Install** or **Add to Home screen**.

## Development

Use Node.js 22.15+ or 24+ and Git. Run from the project root:

```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```

## Author and license

I write under the pen name TaiOne, which sounds like Taiwan. If these little tools make your day a bit easier, I hope they'll bring Taiwan a little closer to your heart.

[MIT License](LICENSE) · [Handoff](docs/HANDOFF.md)
