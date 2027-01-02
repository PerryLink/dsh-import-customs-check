# dsh-import-customs-check

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式） · Node `^24.22.3 || >=26.13.1` · 已弃用兼容包（纯本地离线）
<!-- /automd:compat -->

> **DEPRECATED / 已弃用（2026-12-06）**：本包保留仅为兼容；新用户请改用 [dsh-customs-doc-check](https://github.com/PerryLink/dsh-customs-doc-check)。本包已从插件列表默认隐藏。

<!-- automd:npm-downloads -->
> npm 累计下载量：**2,862**（2026-11-02 至 2026-12-21，[官方 API 核验](https://api.npmjs.org/downloads/point/2026-11-02:2026-12-21/dsh-import-customs-check)；npm 官方口径，含 CI/镜像/爬虫）
<!-- /automd:npm-downloads -->

## 简介

`dsh-import-customs-check` 是一款面向单票进口业务的 DeepSeek Harness（DSH）纯本地单证核对插件（兼容维护态）。插件读取已整理为 JSON 的四份进口单证（商业发票、装箱单、提单、报关单），交叉核对 9 个表头字段的一致性，独立核查报关单 12 项表头要素完整性，并支持将逐字段结果导出为带 SHA-256 摘要的 CSV 文件。

![dsh-import-customs-check 工具卡片截图](docs/assets/dsh-import-customs-check-tool-card-2026-12-13.png)

## 快速上手

1. 安装插件（新项目建议改用 `dsh-customs-doc-check`）：

```sh
dsh plugin --profile <name> add github:PerryLink/dsh-import-customs-check
```

2. 在 profile patch 中启用插件（无需额外 Config 键）：

```yaml
- insert:
    - id: dsh-import-customs-check
      name: dsh-import-customs-check
```

3. 验证插件已加载，并用仓库自带合成样例复跑：

```sh
dsh --profile <name> --dump-config | grep 'dsh-import-customs-check'
# Windows PowerShell
dsh --profile <name> --dump-config | Select-String 'dsh-import-customs-check'
node samples/quickstart/run.mjs --check
```

> **装完后第一句试试**：「我有一套进口单证（发票、装箱单、提单、报关单），帮我核对 9 个字段是否一致，再看报关单 12 项要素缺什么。」

卸载请执行 `dsh plugin --profile <name> remove dsh-import-customs-check`。


### 从 DSH Desktop 市场安装

所有 PerryLink 插件均可在 DSH Desktop 内置市场中浏览：**市场 → 来源 → 添加来源 → 粘贴** `https://perrylink-dsh-catalog.perrylink.workers.dev/catalog-source.json` **→ 选中**。安装仍需通过市场的 npm 身份校验与你的确认。

## 核心能力

- **四单证 9 字段交叉核对（`import_check`）**：按 `consistent`、`mismatch`、`single_source`、`not_provided` 四态输出逐字段对照表，`pass = mismatch === 0`；传入 `strict: true` 时遇任意 `mismatch` 抛出 `E_IMPORT_FIELD_MISMATCH`。
- **报关单 12 项要素核查（`import_elements`）**：独立检查报关单表头 12 项约定要素，返回 `{ complete, total, present, missing }`，不与 9 字段一致性结果混淆。
- **确定性规范化与 CSV 留档导出（`import_export`）**：支持中英文字段别名、重量 `0.001 kg` 与金额 `0.01` half-up 精度比对、HS 编码去符号比对，并可将逐字段核对表导出至 `$DSH_HOME/dsh-import-customs-check/exports/` 附带 `sha256`。

## 工作原理

输入单证集 JSON（≤ 5 MB，四份单证齐全）经统一总线分流至两条独立通道：通道 A 规范化并比对 9 个表头字段（可选导出 CSV），通道 B 检查报关单 12 项表头要素，全程本地执行、不修改原件。

![dsh-import-customs-check 双通道核对流程](docs/assets/dsh-import-customs-check-flow-v5-light.svg)

## 命令、工具与界面

- **工具**：`import_check`（9 字段一致性核对）、`import_elements`（12 项要素完整性）与 `import_export`（导出 CSV，写入本地导出目录）。完整工具参数、规范化口径与 12 项要素清单见 [配置与规则参考](docs/configuration.md)。
- **界面**：不注册额外客户端 slot 或命令，工具结果直接通过 DSH 宿主工具卡片展示。

## 配置

本插件无插件级 Config 键，全部参数通过工具入参（`path`、`strict`、`filename`）控制，测试可通过环境变量 `DSH_IMPORT_CUSTOMS_CHECK_HOME` 覆盖本地导出根目录。完整参数表见 [docs/configuration.md](docs/configuration.md)。

```yaml
- insert:
    - id: dsh-import-customs-check
      name: dsh-import-customs-check
```

## 安全边界、权限与已知限制

- **运行权限**：纯本地离线插件，`network: false`；只读用户指定的单证 JSON（≤ 5 MB），仅 `import_export` 写入 `$DSH_HOME/dsh-import-customs-check/exports/`。
- **功能边界**：不做 PDF/扫描件/Excel OCR，不做商品行级 SKU/单价核对，不做 `CN` ↔ `China` 语义映射，也不构成海关归类裁定、原产地规则或申报合规结论。
- **弃用状态**：本包已于 2026-12-06 弃用并从默认列表隐藏，仅作兼容保留。

## 兼容性

- **宿主与运行时**：DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式）、Node.js `^24.22.3 || >=26.13.1`、包管理器 `pnpm@11.28.5`。
- **变更记录**：版本演进与兼容调整见 [CHANGELOG.md](CHANGELOG.md)。

## 扩展与进阶

- **迁移至新一代插件**：新业务与持续维护需求请迁移至 [dsh-customs-doc-check](https://github.com/PerryLink/dsh-customs-doc-check)。
- **CI 门禁模式**：在自动化核单脚本中为 `import_check` 传入 `strict: true`，遇到字段不一致时立即以 `E_IMPORT_FIELD_MISMATCH` 中断流水线。

## FAQ

**四份单证里缺了一份会怎样？**
`import_check` 与 `import_elements` 都会抛出 `E_IMPORT_DOC_MISSING` 并写明缺失哪份单证，不会用其余三份单证猜测第四份。

**报关单缺 `port_of_loading` 为何不导致 `import_check` 的 `pass` 变 `false`？**
12 项要素由 `import_elements` 独立检查（返回 `complete: false` 与 `missing`），与 9 个字段交叉一致性相互解耦。

**HS 编码写成 `8471.30.00` 与 `84713000` 会误报不一致吗？**
不会。比对前会自动移除点号、空格与连字符；但 6 位、8 位、10 位属于不同粒度，会如实报 `mismatch`。

## 生态与互操作

本插件属于 [PerryLink](https://github.com/PerryLink) 维护的 DeepSeek Harness 插件家族（已由 `dsh-customs-doc-check` 接替）。完整 99 个插件清单与状态见 [PerryLink 插件家族目录](docs/family.md)。

## 开发与许可证

```sh
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` 依次执行代码规范检查（`lint`）、类型检查、单元测试与发布门禁（`gate`）。本项目采用 [Apache-2.0](LICENSE) 许可证。

<!-- automd:footer -->
<!-- /automd:footer -->
