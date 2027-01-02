# Import Customs Check (`dsh-import-customs-check`)

> **Compatibility Notice (Deprecated 2026-12-06)**: Retained solely for backwards compatibility with `listedByDefault: false`. New deployments should use `dsh-customs-doc-check` (see `MIGRATION.md`).

## At a Glance

A strictly local, offline DeepSeek Harness plugin that cross-checks 9 header fields across four import documents (commercial invoice, packing list, bill of lading, and customs declaration), independently audits 12 customs declaration header elements, and exports SHA-256-verified CSV reports.

## What It Solves

- **Four-document consistency**: Compares 9 shared header fields deterministically across all four import documents and reports each field as `consistent`, `mismatch`, `single_source`, or `not_provided`.
- **Decoupled 12-element audit**: Checks the 12 required customs declaration header elements separately (`{ complete, total, present, missing }`) so missing declaration fields never muddy cross-document consistency results.
- **Audit-ready exports and CI gating**: Exports field-by-field comparison tables to CSV with `sha256` hashes and supports `strict: true` to fail automated checks immediately with `E_IMPORT_FIELD_MISMATCH`.

## Key Highlights

- **Offline and non-destructive**: Runs with `network: false`, reads user-supplied JSON bundles (≤ 5 MB) read-only, and writes CSV exports only to `$DSH_HOME/dsh-import-customs-check/exports/`.
- **Deterministic normalization**: Supports English/Chinese field aliases, half-up rounding (`0.001 kg` weight, `0.01` amount), and punctuation-stripped HS code comparison while preserving 6/8/10-digit granularity mismatches.
- **Zero plugin config keys**: Controlled directly via tool parameters (`import_check`, `import_elements`, `import_export`), with a bundled synthetic verification runner (`node samples/quickstart/run.mjs --check`).

## Scope & Boundaries

- Intended for existing workflows that depend on `dsh-import-customs-check`; new users should migrate to `dsh-customs-doc-check`.
- Does not perform PDF/image/Excel OCR, line-item SKU/unit-price checks, or semantic mapping such as `CN` ↔ `China`, and does not constitute customs classification, origin, or compliance advice.
