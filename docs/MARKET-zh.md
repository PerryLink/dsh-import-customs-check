# 进口单证核对（dsh-import-customs-check）

> **兼容维护提示（2026-12-06 已弃用）**：本包保留仅为历史用户兼容，`listedByDefault: false`；新项目请优先选用新一代插件 `dsh-customs-doc-check`（迁移步骤见仓库 `MIGRATION.md`）。

## 一句话定位

纯本地离线核对单票进口四单证（商业发票、装箱单、提单、报关单）的 9 个表头字段一致性与报关单 12 项要素完整性，并导出带 SHA-256 摘要的 CSV 核对表。

## 解决什么问题

- **四单证口径对齐**：在单票进口申报前，用确定性规则一次性比对商业发票、装箱单、提单、报关单的 9 个核心表头字段，按 `consistent` / `mismatch` / `single_source` / `not_provided` 清晰标出差异。
- **12 项报关单要素独立体检**：单独核查报关单表头 12 项要素是否齐全，输出 `{ complete, total, present, missing }`，避免要素缺失与字段冲突混为一谈。
- **可追溯留档与 CI 阻断**：支持将逐字段比对结果导出为带 `sha256` 校验的 CSV，并在自动化流水线中通过 `strict: true` 触发 `E_IMPORT_FIELD_MISMATCH` 及时拦截。

## 核心亮点

- **零外联、不改原件**：`network: false`，只读用户提供的单证 JSON（≤ 5 MB），仅导出工具写入本地 `$DSH_HOME/dsh-import-customs-check/exports/`。
- **确定性规范化**：内置中英文字段别名、重量 `0.001 kg` 与金额 `0.01` half-up 精度比对、HS 编码去点/空格/连字符比对（同时严格区分 6/8/10 位粒度差异）。
- **轻量即用**：无插件级 Config 键，三个工具（`import_check`、`import_elements`、`import_export`）开箱即用，自带 `samples/quickstart/run.mjs --check` 合成样例复跑。

## 适用边界

- 适用于已有历史流程依赖 `dsh-import-customs-check` 的单票进口表头核对；新接入用户请直接安装 `dsh-customs-doc-check`。
- 不做 PDF/图片/Excel OCR、不做商品行级 SKU/单价核对、不做 `CN` ↔ `China` 语义映射，也不替代海关归类裁定或申报合规法律意见。
