# Screenshot Storyboard — `dsh-import-customs-check`

> Status: Deprecated compatibility package (`listedByDefault: false`, superseded by `dsh-customs-doc-check`). Existing assets in `docs/assets/` and `docs/social-preview.png` are preserved intact; no new marketing capture is required unless a regression check is requested.

## Existing Visual Assets (Preserved)

| Asset Path | Role | Verification Status |
| --- | --- | --- |
| `docs/assets/dsh-import-customs-check-tool-card-2026-12-13.png` | Primary README tool-card showcase (four-document 9-field check output) | Preserved |
| `docs/assets/dsh-import-customs-check-flow-v5-light.svg` | Dual-channel architecture diagram (Channel A 9-field check + CSV export, Channel B 12-element check) | Preserved |
| `docs/assets/quickstart.png` | Quickstart capture verified by `scripts/lint.mjs` & `screenshots.json` | Preserved |
| `docs/social-preview.png` | Repository social preview banner | Preserved |

## Reproducible Capture Reference (If Re-captured)

1. **Sample Input**: `samples/quickstart/input/import-set.json` (synthetic four-document import bundle, zero real PII/enterprise data).
2. **Demo Prompt**: `我有一套进口单证（发票、装箱单、提单、报关单），帮我核对 9 个字段是否一致，再看报关单 12 项要素缺什么。`
3. **Expected Visual Proof**:
   - `import_check` showing 9-field four-state breakdown (`consistent` / `mismatch` / `single_source` / `not_provided`) and `pass` flag.
   - `import_elements` showing `{ complete, total: 12, present, missing }`.
   - Deprecation banner pointing new users to `dsh-customs-doc-check`.
4. **Sanitization Rules**: Keep synthetic sample data only; no real consignor/consignee names, B/L numbers, HS rulings, or local absolute paths outside `$DSH_HOME`.
