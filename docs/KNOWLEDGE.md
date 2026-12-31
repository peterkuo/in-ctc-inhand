# in-ctc-inhand 專案知識庫

> 最後壓縮日期：2027-01-01
> 本檔為 `in-ctc-inhand` 專案專屬知識（純標準 Markdown、隨專案 Git 保存，換任何 AI 皆可無痛接手；壓縮後建議 ≤ 150 行）。完整規則見 `../webapp-kit/docs/KNOWLEDGE.md`。

## ⚠️ 待裁決衝突／待確認是否過時

（目前無）

## 🎯 第一層：願景、憲法與真人原話（神聖不可動區）

### 專案願景與「為什麼要做」
- 讓印度受薪族看 Offer Letter 時，1 秒看懂 **CTC（Cost to Company）** 與實際 **Monthly In-Hand（每月實領）** 的落差：清楚拆出 Basic、HRA、Special Allowance、雇主/員工 EPF（12%）、Gratuity（4.81%）、Professional Tax 與 FY 2025–26 每月 TDS，並對比新舊稅制差額。

### 🏛️ 不可動憲法原則
- **(A) 類硬地區限定 (`IN`)**：僅針對印度（IN）薪資結構與所得稅／EPF／Gratuity／PT 制度設計，公開清單標記 `data-region="IN"`。
- **語系規則**：產品內文 UI 支援 `[hi, en]`，不支援的首選語系回退 `en`；公開清單 `tools/directory-names.json` 維持全 18 語系。
- **雙導流與極簡底線**：`#moreApps` 固定於「？」底部；`#shareBtn` 置於主頁結果動作列；零外部 CDN、零上傳、所有數字 `tabular-nums`，結果區與「？」均附免責聲明與 2025–2026 官方常數來源。

### 🗣️ 真人關鍵原話摘錄
- `2026-12-27`：「Indian CTC breakdown: Basic, HRA, Special Allowance, Employee/Employer EPF (12%), Gratuity, Professional Tax, and monthly TDS」

## 💡 第二層：給人看的技術真相與決策依據（消滅 AI 黑盒）

- `2026-12-27`｜為何 Offer 寫 12 LPA 實領卻少於 Gross｜印度公司把 **Employer EPF (12%)** 與 **Gratuity (4.81% of Basic)** 也計入 CTC，這兩筆不會進到 Gross Salary；進入 Gross 後再扣 **Employee EPF (12%)**、**Professional Tax** 與 **TDS** 才是每月實領。因此表單把 Gross Components 與 Employer Retirals 分組對照，讓 `Basic + HRA + Special + ER EPF + Gratuity === CTC` 恆成立。
- `2026-12-27`｜FY 2025–26 Sec 87A 邊際減免｜2025 印度聯邦預算將新制免稅上限提高至課稅所得 ₹12,00,000（含 ₹75,000 標準扣除即薪資總額 ₹12.75L 零所得稅），但一旦略微超過 ₹12L 若無邊際減免（Marginal Relief）稅額會暴跳至 ₹60,000+；`calc.js` 已實作 `Math.min(slabTax, taxableIncome - 1200000)` 確保懸崖平滑過渡。
- `2026-12-27`｜離線歸檔相容性｜`tools/history.mjs` 檢查離線檔只允許 `#moreApps` 與 `#feedback` 兩條白名單外連，且 `localStorage` 只允許 `getItem/setItem/removeItem`。
- `2027-01-01`｜印度 marginal relief 與 4% cess 產生法定 104% 邊際率區間｜在 Sec 87A（`₹12.75L` 以上）或 surcharge 門檻（`₹50L / ₹1Cr / ₹2Cr / ₹5Cr`）邊際減免帶內，印度所得稅法限制「加 cess 前」之邊際稅率不超過 100%（因此 `gross - baseTax - surcharge` 單調不遞減），但 4% Health & Education Cess 加計於減免後稅額之上，故每多賺 ₹1 在短區間內會多繳 ₹1.04；單調性測試須檢查「稅前淨額（扣 baseTax+surcharge）」與總稅額，而非誤判為程式 bug。

## ⭐ 第三層：核心決策與踩坑解法

### 關鍵決策
- `2026-12-27`｜印度數字千分位採決定性格式器｜實作不依賴系統 ICU 的 `formatINR()`（末三位逗號、其餘每兩位逗號：`12,00,000`），確保離線單檔與所有瀏覽器環境顯示一致。
- `2026-12-27`｜PT 州別與 Gratuity 納入與否收進「？」設定區｜依 TASTE.md 80/20 原則，主畫面只放 CTC、稅制、EPF 模式、Basic% 與城市類別；州別 PT（標準 ₹200/月 / 馬哈拉施特拉 ₹2,500/年 / 無 PT ₹0）與 Gratuity 含入切換收進「？」。
- `2027-01-01`｜A 軌 `calculator-kit` 換代與高薪 Surcharge 邊際減免修正｜`calc.js` 改由 `calc-kit.js` + `calc-descriptor.js` BigInt DAG 驅動（保留舊版 `calc.js` 備份於 `tools/oracles/legacy-calc-baseline.cjs`）。換代對拍抓出舊版 `applySurcharge()` 以 `taxAtThreshold = tax` 近似之隱藏缺陷（在 `₹51L / ₹101L / ₹205L` 等高薪邊界多算稅額，最高逾 ₹15 萬），已改用各門檻精確法定稅額＋surcharge 常數修正並通過 1,606 組三方對拍。
- `2027-01-01`｜DAG 深度控制技巧｜`calculator-kit` 強制 `maxDagDepth <= 32`；遇到多級 surcharge 門檻選擇時改用平衡二元樹（4 門檻只需 2 層）、將 `prevTotal` 預乘為 `10000` 倍常數並以平行減法拆解扣除額，總深度由 33 壓回 ≤ 29。

### 🚫 故意不做／已否決方案
- 不內建各邦全部 PT 細部月別階梯（印度各邦規則繁瑣且金額上限僅 ₹2,500/年，對實領影響極小，提供三大代表模式已覆蓋絕大多數受薪族）。

## 📥 第四層：近期討論收件區（待壓縮）

（目前無）
