# in-ctc-inhand 接手紀錄

## 專案定位與地區標記
- **產品名稱**：印度薪資 CTC→每月實領拆解（IN CTC to In-Hand Salary）
- **Slug / Repo**：`in-ctc-inhand` / `peterkuo/in-ctc-inhand`（**待 GH 發布員統一建倉、推送、啟用 Pages 與投遞 directory-queue**）
- **地區分類**：**(A) 類硬法規／硬格式地區限定 App**，ISO 3166-1 alpha-2 地區代碼：**`IN`**（公開清單 `webApps` 標記 `data-region="IN"`）。
- **語系政策**：產品內文 UI 支援 `hi`（印地文）＋ `en`（英文），首選語系不支援時自動回退 `en`；`tools/directory-names.json` 已填齊全部 18 語系簡短名稱並標明適用印度（India）。
- **目前版本**：`v001 · Beta`（`version.js` 為 `v001`，頁首純文字低調顯示 `v001 · Beta by TaiOne`）。

## 預覽編號與離線單檔
- 已執行 `node tools/icons.mjs` 產生自訂極簡 SVG→PNG 圖示（`180 / 192 / 512`）與 `node tools/prepare-preview.mjs` 產出零 CDN 單檔 `offline.html`（`v001`）。
- `offline.html` 僅保留 `#moreApps`（`https://peterkuo.github.io/webApps/`）與 `#feedback`（`https://peterkuo.github.io/webApps/feedback/`）兩條精確白名單外部連結，含完整 MIT License。

## 本機預覽、測試與驗收指令
```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```
共用庫品質閘門：
```sh
node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs in-ctc-inhand --strict
node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs in-ctc-inhand
```

## GitHub 儲存庫與發布狀態
- **目前狀態**：已完成本機獨立 Git 初始化（`main` 分支）與 `v001 · Beta` 乾淨提交；**尚未建倉或推送**。
- **待辦交接**：**待 GH 發布員統一建倉、推送、啟用 Pages 與投遞 `directory-queue`**（請帶入 `data-region="IN"` 與 `Beta` 標記；公開網址預計 `https://peterkuo.github.io/in-ctc-inhand/`）。
- **Local 測試清單**：已透過 `catalog.mjs --add in-ctc-inhand "IN CTC to In-Hand Salary"` 登記。

## 已測項目與結果
- `node tools/icons.mjs`：PASS（產生 `icons/app-180.png`、`app-192.png`、`app-512.png`）
- `node tools/prepare-preview.mjs`：PASS（`Preview v001`，同步產出零 CDN 單檔 `offline.html`）
- `node --test tools/verify.mjs`：19/19 PASS（含 FY 2025–26 新舊稅制與 87A 邊際減免／EPF／Gratuity／PT／CTC 恆等式單元測試、`hi`+`en` 語系回退、18 語系 `directory-names.json`、`#moreApps` + `#feedback` 離線白名單、SW 一致性與孤兒控件檢查）
- `node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs in-ctc-inhand --strict`：PASS（`0 error(s), 0 warn(s)`）
- `node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs in-ctc-inhand`（於 `concurrency-gate.mjs` 槽位保護下）：PASS（`5/5 gates`）
- 無頭 Edge 深度手機與離線檢查（`390x844` `en`/`hi`、Old Regime 展開、`?` 彈窗 `#moreApps`、Reset Toast、`file:///.../offline.html`）：ALL PASS（0 水平溢位、0 被遮擋控件、主頁按鈕全數 ≥ 44×44px）

## 免責與法規常數依據（FY 2025–2026 / AY 2026–27）
- 主畫面結果區與「？」說明頁均明示「僅供本機試算參考，非正式法律／稅務／財務意見」。
- 法規常數依據：Union Budget 2025（FY 2025–26）New Tax Regime 稅率級距（₹0–4L 0%、4–8L 5%、8–12L 10%、12–16L 15%、16–20L 20%、20–24L 25%、>24L 30%；標準扣除 ₹75,000；Sec 87A 免稅退稅至課稅所得 ₹12L／薪資總額 ₹12.75L 含邊際減免）、Old Tax Regime（標準扣除 ₹50,000、Sec 10(13A) HRA 免稅、Sec 80C ₹1.5L 上限）、4% Health & Education Cess、EPF 12%（₹15,000 月薪上限或全額 Basic）、Payment of Gratuity Act（15/26 ≈ 4.81% of Basic）、州別 Professional Tax（Art. 276 每年最高 ₹2,500）。

## 已知限制與下一步
- 實得薪資為年度均攤試算（例如 2 月馬哈拉施特拉邦 PT ₹300 與年終調薪／變動獎金未拆單月）；Surcharge 邊際減免採標準近似模型。
- 轉正移除 `Beta` 前須補足 5 角色黑盒假人驗貨（Persona QA）與評估是否擴充全 18 語系 UI。

## GitHub 發布紀錄（GH 發布員）
- **發布時間**：2026-12-27T02:09:33.348Z
- **GitHub 儲存庫**：https://github.com/peterkuo/in-ctc-inhand（Public，分支 `main`）
- **Pages 來源**：`main` 根目錄（`/`）
- **正式網址**：https://peterkuo.github.io/in-ctc-inhand/
- **發布版號**：v001
- **公關佇列**：已透過 `publish-app.mjs in-ctc-inhand --sync --queue` 投遞至 `webApps` 待合批收錄。

- 2026-12-27 (v002): 依 R105/R154 補齊 `[hidden] { display: none !important; }` / `#toast:not(:popover-open):not(.show)` 防護，`stability-lint` 0 錯誤與 `stability-smoke` 8/8 通過。
