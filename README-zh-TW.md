# dsh-import-customs-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（已適配 `0.4.1-alpha.1` PTC 預設模式） · Node `^24.22.3 || >=26.13.1` · 已棄用相容套件（純本地離線）
<!-- /automd:compat -->

> **DEPRECATED / 已棄用（2026-12-06）**：本套件保留僅為向後相容；新使用者請改用 `dsh-customs-doc-check`（遷移指引見 [MIGRATION.md](MIGRATION.md)）。本套件已從外掛預設清單隱藏（`listedByDefault: false`）。

## 簡介

`dsh-import-customs-check` 是一款面向單票進口業務的 DeepSeek Harness（DSH）純本地單證核對外掛（相容維護態）。外掛讀取已整理為 JSON 的四份進口單證（商業發票、裝箱單、提單、報關單），交叉核對 9 個表頭欄位的一致性，獨立核查報關單 12 項表頭要素完整性，並支援將逐欄位結果匯出為附帶 SHA-256 摘要的 CSV 檔案。

![dsh-import-customs-check 工具卡片截圖](docs/assets/dsh-import-customs-check-tool-card-2026-12-13.png)

## 快速上手

1. 安裝外掛（新專案建議改用 `dsh-customs-doc-check`）：

```sh
dsh plugin --profile <name> add github:PerryLink/dsh-import-customs-check
```

2. 在 profile patch 中啟用外掛（無需額外 Config 鍵）：

```yaml
- insert:
    - id: dsh-import-customs-check
      name: dsh-import-customs-check
```

3. 驗證外掛已載入，並用倉庫內建合成範例複跑：

```sh
dsh --profile <name> --dump-config | grep 'dsh-import-customs-check'
# Windows PowerShell
dsh --profile <name> --dump-config | Select-String 'dsh-import-customs-check'
node samples/quickstart/run.mjs --check
```

> **裝完後第一句試試**：「我有一套進口單證（發票、裝箱單、提單、報關單），幫我核對 9 個欄位是否一致，再看報關單 12 項要素缺什麼。」

解除安裝請執行 `dsh plugin --profile <name> remove dsh-import-customs-check`。

## 核心能力

- **四單證 9 欄位交叉核對（`import_check`）**：按 `consistent`、`mismatch`、`single_source`、`not_provided` 四態輸出逐欄位對照表，`pass = mismatch === 0`；傳入 `strict: true` 時遇任意 `mismatch` 拋出 `E_IMPORT_FIELD_MISMATCH`。
- **報關單 12 項要素核查（`import_elements`）**：獨立檢查報關單表頭 12 項約定要素，回傳 `{ complete, total, present, missing }`，不與 9 欄位一致性結果混淆。
- **確定性規範化與 CSV 留檔匯出（`import_export`）**：支援中英文字段別名、重量 `0.001 kg` 與金額 `0.01` half-up 精度比對、HS 編碼去符號比對，並可將逐欄位核對表匯出至 `$DSH_HOME/dsh-import-customs-check/exports/` 附帶 `sha256`。

## 工作原理

輸入單證集 JSON（≤ 5 MB，四份單證齊全）經統一匯流排分流至兩條獨立通道：通道 A 規範化並比對 9 個表頭欄位（可選匯出 CSV），通道 B 檢查報關單 12 項表頭要素，全程本地執行、不修改原件。

![dsh-import-customs-check 雙通道核對流程](docs/assets/dsh-import-customs-check-flow-v5-light.svg)

## 命令、工具與介面

- **工具**：`import_check`（9 欄位一致性核對）、`import_elements`（12 項要素完整性）與 `import_export`（匯出 CSV，寫入本地匯出目錄）。完整工具參數、規範化口徑與 12 項要素清單見 [配置與規則參考](docs/configuration.md)。
- **介面**：不註冊額外客戶端 slot 或命令，工具結果直接透過 DSH 宿主工具卡片展示。

## 配置

本外掛無外掛級 Config 鍵，全部參數透過工具入參（`path`、`strict`、`filename`）控制，測試可透過環境變數 `DSH_IMPORT_CUSTOMS_CHECK_HOME` 覆蓋本地匯出根目錄。完整參數表見 [docs/configuration.md](docs/configuration.md)。

```yaml
- insert:
    - id: dsh-import-customs-check
      name: dsh-import-customs-check
```

## 安全邊界、權限與已知限制

- **執行權限**：純本地離線外掛，`network: false`；唯讀使用者指定的單證 JSON（≤ 5 MB），僅 `import_export` 寫入 `$DSH_HOME/dsh-import-customs-check/exports/`。
- **功能邊界**：不做 PDF/掃描件/Excel OCR，不做商品行級 SKU/單價核對，不做 `CN` ↔ `China` 語義對應，也不構成海關歸類裁定、原產地規則或申報合規結論。
- **棄用狀態**：本套件已於 2026-12-06 棄用並從預設清單隱藏，僅作相容保留。

## 相容性

- **宿主與執行環境**：DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（已適配 `0.4.1-alpha.1` PTC 預設模式）、Node.js `^24.22.3 || >=26.13.1`、套件管理工具 `pnpm@11.28.5`。
- **變更記錄**：版本演進與相容調整見 [CHANGELOG.md](CHANGELOG.md)。

## 擴展與進階

- **遷移至新一代外掛**：新業務與持續維護需求請遷移至 `dsh-customs-doc-check`（詳見 [MIGRATION.md](MIGRATION.md)）。
- **CI 門禁模式**：在自動化核單指令碼中為 `import_check` 傳入 `strict: true`，遇到欄位不一致時立即以 `E_IMPORT_FIELD_MISMATCH` 中斷流水線。

## FAQ

**四份單證裡缺了一份會怎樣？**
`import_check` 與 `import_elements` 都會拋出 `E_IMPORT_DOC_MISSING` 並寫明缺失哪份單證，不會用其餘三份單證猜測第四份。

**報關單缺 `port_of_loading` 為何不導致 `import_check` 的 `pass` 變 `false`？**
12 項要素由 `import_elements` 獨立檢查（回傳 `complete: false` 與 `missing`），與 9 個欄位交叉一致性相互解耦。

**HS 編碼寫成 `8471.30.00` 與 `84713000` 會誤報不一致嗎？**
不會。比對前會自動移除點號、空格與連字號；但 6 位、8 位、10 位屬於不同粒度，會如實回報 `mismatch`。

## 生態與互操作

本外掛屬於 PerryLink 維護的 DeepSeek Harness 外掛家族（已由 `dsh-customs-doc-check` 接替）。完整外掛清單與狀態見 [PerryLink 外掛家族目錄](docs/family.md)。

## 開發與授權

```sh
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` 依序執行程式碼規範檢查（`lint`）、型別檢查、單元測試、README 同步檢查與發布門禁（`gate`）。本專案採用 [Apache-2.0](LICENSE) 授權條款。
