# dsh-import-customs-check

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adapted for `0.4.1-alpha.1` PTC default mode) · Node `^24.22.3 || >=26.13.1` · Deprecated compatibility package (offline local)
<!-- /automd:compat -->

> **DEPRECATED (2026-12-06)**: Retained for backwards compatibility only; new users should switch to [dsh-customs-doc-check](https://github.com/PerryLink/dsh-customs-doc-check). Hidden from default plugin listings.

<!-- automd:npm-downloads -->
> npm total downloads: **2,862** (2026-11-02 to 2026-12-21, [official API](https://api.npmjs.org/downloads/point/2026-11-02:2026-12-21/dsh-import-customs-check); raw npm count incl. CI/mirrors/bots)
<!-- /automd:npm-downloads -->

## Overview

`dsh-import-customs-check` is a local, offline DeepSeek Harness (DSH) compatibility plugin for single-shipment import document cross-checking. Given a JSON bundle of four documents (commercial invoice, packing list, bill of lading, and customs declaration), it compares 9 header fields for consistency, checks 12 customs declaration header elements for completeness, and optionally exports the field-by-field table to CSV with a SHA-256 digest.

![dsh-import-customs-check tool card screenshot](docs/assets/dsh-import-customs-check-tool-card-2026-12-13.png)

## Quick Start

1. Install the plugin (new projects should use `dsh-customs-doc-check` instead):

```sh
dsh plugin --profile <name> add github:PerryLink/dsh-import-customs-check
```

2. Enable it in your profile patch (no Config keys required):

```yaml
- insert:
    - id: dsh-import-customs-check
      name: dsh-import-customs-check
```

3. Verify registration and run the bundled synthetic sample:

```sh
dsh --profile <name> --dump-config | grep 'dsh-import-customs-check'
# Windows PowerShell
dsh --profile <name> --dump-config | Select-String 'dsh-import-customs-check'
node samples/quickstart/run.mjs --check
```

Uninstall via `dsh plugin --profile <name> remove dsh-import-customs-check`.

## Core Capabilities

- **Four-document 9-field cross-check (`import_check`)**: Classifies each field as `consistent`, `mismatch`, `single_source`, or `not_provided` (`pass = mismatch === 0`); `strict: true` throws `E_IMPORT_FIELD_MISMATCH` on any mismatch.
- **12 declaration header elements (`import_elements`)**: Independently audits customs declaration completeness and returns `{ complete, total, present, missing }`.
- **Deterministic normalization & CSV export (`import_export`)**: Supports English/Chinese field aliases, `0.001 kg` weight and `0.01` half-up amount rounding, symbol-stripped HS comparison, and CSV export to `$DSH_HOME/dsh-import-customs-check/exports/` with `sha256`.

## How It Works

A single-shipment JSON bundle (≤ 5 MB, all four documents present) flows into two decoupled channels: Channel A normalizes and compares 9 header fields (with optional CSV export), while Channel B audits the 12 declaration elements locally without altering input files.

![dsh-import-customs-check dual-channel flow](docs/assets/dsh-import-customs-check-flow-v5-light.svg)

## Commands, Tools & UI

- **Tools**: `import_check` (9-field consistency), `import_elements` (12 header elements), and `import_export` (local CSV export). Full parameter tables and normalization rules live in [docs/configuration.md](docs/configuration.md).
- **UI**: Renders directly via the DSH host tool card with no extra client slots or slash commands.

## Configuration

This plugin defines no plugin-level Config keys; all options are passed via tool arguments (`path`, `strict`, `filename`). For tests, override the export directory with `DSH_IMPORT_CUSTOMS_CHECK_HOME`. See [docs/configuration.md](docs/configuration.md).

```yaml
- insert:
    - id: dsh-import-customs-check
      name: dsh-import-customs-check
```

## Security Boundaries, Permissions & Known Limitations

- **Permissions**: Purely local offline plugin (`network: false`); reads only the specified JSON file (≤ 5 MB) and writes CSV exports strictly under `$DSH_HOME/dsh-import-customs-check/exports/`.
- **Scope Limits**: Performs no PDF/image/Excel OCR, no line-item SKU/unit-price checks, no semantic country-name mapping (`CN` ↔ `China`), and no legal customs/classification determinations.
- **Deprecation**: Deprecated as of 2026-12-06 and hidden from default listings.

## Compatibility

- **Host & Runtime**: DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adapted for `0.4.1-alpha.1` PTC default mode), Node.js `^24.22.3 || >=26.13.1`, and `pnpm@11.28.5`.
- **History**: See [CHANGELOG.md](CHANGELOG.md).

## Extensions & Advanced Usage

- **Migration**: Switch active workflows to [dsh-customs-doc-check](https://github.com/PerryLink/dsh-customs-doc-check).
- **CI Gate Mode**: Pass `strict: true` to `import_check` to fail automated pipelines immediately with `E_IMPORT_FIELD_MISMATCH`.

## FAQ

**What happens if one of the four documents is missing?**
Both `import_check` and `import_elements` throw `E_IMPORT_DOC_MISSING` naming the absent document rather than guessing from the other three.

**Why doesn't a missing `port_of_loading` make `import_check` return `pass: false`?**
The 12 declaration elements are checked independently by `import_elements` (`complete: false`), separate from the 9-field cross-document consistency result.

**Will `8471.30.00` vs. `84713000` trigger a false HS mismatch?**
No. Dots, spaces, and hyphens are stripped before comparison; different granularities (6 vs. 8 vs. 10 digits) are reported as `mismatch`.

## Ecosystem & Interoperability

Part of the [PerryLink](https://github.com/PerryLink) DeepSeek Harness plugin family (superseded by `dsh-customs-doc-check`). Browse all 99 plugins in [docs/family.md](docs/family.md).

## Development & License

```sh
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` runs linting, type-checking, unit tests, and the release gate (`gate`). Licensed under [Apache-2.0](LICENSE).

<!-- automd:footer -->
