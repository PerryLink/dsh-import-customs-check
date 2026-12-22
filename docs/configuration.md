# dsh-import-customs-check 配置与规则参考

> **DEPRECATED / 已弃用（2026-12-06）**：本包保留仅为兼容；新用户请改用 [`dsh-customs-doc-check`](https://github.com/PerryLink/dsh-customs-doc-check)。

本文档列出 `dsh-import-customs-check` 的工具参数、9 项一致性格规范化口径、报关单 12 项要素与环境变量。

## 工具参数（无插件级 Config 键）

| 工具 | 参数 | 必填 | 说明 |
|---|---|---|---|
| `import_check` | `path` | 是 | 单票进口单证集 JSON 的绝对路径（≤ 5 MB） |
| `import_check` | `strict` | 否 | `true` 时任意 `mismatch` 抛 `E_IMPORT_FIELD_MISMATCH`；默认 `false` |
| `import_elements` | `path` | 是 | 单票进口单证集 JSON 的绝对路径 |
| `import_export` | `path` | 是 | 单票进口单证集 JSON 的绝对路径 |
| `import_export` | `filename` | 否 | 导出文件名，仅允许 `[A-Za-z0-9._-]`；默认 `import-check-<input_sha256 前 12 位>.csv` |

- **环境变量**：测试可用 `DSH_IMPORT_CUSTOMS_CHECK_HOME` 覆盖本地写根目录；默认写入 `$DSH_HOME/dsh-import-customs-check/exports/`。

## 9 个交叉核对字段与规范化口径

| 字段 | Key | 规范化口径 |
|---|---|---|
| 发票号 | `invoice_no` | 去首尾空格、合并空格、转大写 |
| 合同号 | `contract_no` | 同上 |
| 件数 | `packages` | 去逗号/空格，正整数 |
| 毛重 | `gross_weight_kg` | 去逗号/空格，按 `0.001 kg` half-up |
| 净重 | `net_weight_kg` | 同上 |
| 金额 | `amount` | 去逗号/空格，按 `0.01` half-up |
| 币种 | `currency` | 3 位字母，转大写 |
| HS 编码 | `hs_code` | 去点/空格/连字符，6/8/10 位数字 |
| 原产国 | `origin_country` | 去首尾空格、合并空格、转大写（不做 `CN` ↔ `China` 语义映射） |

## 报关单 12 项表头要素

`declaration_no`（报关单号）、`declaration_date`（申报日期）、`domestic_consignee`（境内收发货人）、`overseas_consignor`（境外收发货人）、`transport_mode`（运输方式）、`transport_name`（运输工具名称）、`bill_of_lading_no`（提运单号）、`supervision_mode`（监管方式）、`duty_nature`（征免性质）、`origin_country`（原产国/地区）、`port_of_loading`（装货港）、`domestic_destination`（境内目的地）。
