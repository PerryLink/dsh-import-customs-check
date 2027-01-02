# dsh-import-customs-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（`0.4.1-alpha.1` PTC デフォルトモード対応済み） · Node `^24.22.3 || >=26.13.1` · 非推奨互換パッケージ（完全ローカル・オフライン）
<!-- /automd:compat -->

> **DEPRECATED / 非推奨（2026-12-06）**：本パッケージは後方互換性維持のためにのみ残されています。新規導入は `dsh-customs-doc-check` をご利用ください（移行ガイドは [MIGRATION.md](MIGRATION.md) を参照）。デフォルトのプラグイン一覧からは非表示（`listedByDefault: false`）になっています。

## 概要

`dsh-import-customs-check` は、単票輸入業務向けの完全ローカル DeepSeek Harness（DSH）通関書類照合プラグイン（互換メンテナンス状態）です。JSON 形式に整理された 4 種類の輸入書類（商業インボイス、パッキングリスト、船荷証券、輸入申告書）を読み込み、9 つのヘッダー項目の整合性をクロスチェックし、輸入申告書 12 要素の網羅性を独立検証したうえで、項目別の比較表を SHA-256 ハッシュ付き CSV として出力できます。

![dsh-import-customs-check ツールカード](docs/assets/dsh-import-customs-check-tool-card-2026-12-13.png)

## クイックスタート

1. プラグインをインストールします（新規プロジェクトでは `dsh-customs-doc-check` の利用を推奨します）：

```sh
dsh plugin --profile <name> add github:PerryLink/dsh-import-customs-check
```

2. profile patch でプラグインを有効化します（追加の Config キーは不要です）：

```yaml
- insert:
    - id: dsh-import-customs-check
      name: dsh-import-customs-check
```

3. ロード状態を確認し、同梱の合成サンプルで動作確認します：

```sh
dsh --profile <name> --dump-config | grep 'dsh-import-customs-check'
# Windows PowerShell
dsh --profile <name> --dump-config | Select-String 'dsh-import-customs-check'
node samples/quickstart/run.mjs --check
```

> **最初のプロンプト例**：「商業インボイス、パッキングリスト、船荷証券、輸入申告書の 4 書類について、9 項目の整合性と輸入申告書 12 要素の欠落を確認してください。」

アンインストールは `dsh plugin --profile <name> remove dsh-import-customs-check` を実行します。

## 主な機能

- **4 書類 9 項目クロスチェック（`import_check`）**：各項目を `consistent`、`mismatch`、`single_source`、`not_provided` の 4 状態で判定し、`pass = mismatch === 0` を返します。`strict: true` 指定時は不一致検出時に `E_IMPORT_FIELD_MISMATCH` を送出します。
- **輸入申告書 12 要素チェック（`import_elements`）**：申告書ヘッダーの 12 要素を独立検証し、`{ complete, total, present, missing }` を返します。9 項目の整合性判定とは分離されています。
- **決定論的正規化と CSV エクスポート（`import_export`）**：中国語・英語の項目エイリアス、重量 `0.001 kg` および金額 `0.01` の half-up 丸め比較、HS コードの記号除去比較に対応し、結果を `$DSH_HOME/dsh-import-customs-check/exports/` へ `sha256` 付き CSV として保存します。

## 動作の仕組み

入力された書類セット JSON（5 MB 以下・4 書類必須）は 2 本の独立したチャネルで処理されます。チャネル A が 9 つのヘッダー項目を正規化・照合（任意で CSV 出力）し、チャネル B が輸入申告書の 12 要素を検査します。すべてローカルで完結し、元ファイルは変更しません。

![dsh-import-customs-check デュアルチャネル照合フロー](docs/assets/dsh-import-customs-check-flow-v5-light.svg)

## コマンド・ツール・UI

- **ツール**：`import_check`（9 項目整合性チェック）、`import_elements`（12 要素網羅性チェック）、`import_export`（CSV エクスポート）。全パラメータ・正規化仕様・12 要素一覧は [docs/configuration.md](docs/configuration.md) を参照してください。
- **UI**：追加のクライアント slot やスラッシュコマンドは登録せず、DSH ホストのツールカード上で結果を表示します。

## 設定

プラグインレベルの Config キーはありません。全オプションはツール引数（`path`、`strict`、`filename`）で制御し、テスト時は環境変数 `DSH_IMPORT_CUSTOMS_CHECK_HOME` で出力ルートを上書きできます。詳細は [docs/configuration.md](docs/configuration.md) を参照してください。

```yaml
- insert:
    - id: dsh-import-customs-check
      name: dsh-import-customs-check
```

## セキュリティ境界・権限・既知の制限

- **実行権限**：完全ローカル・オフライン動作（`network: false`）。指定された書類 JSON（5 MB 以下）の読み取りのみを行い、書き込みは `import_export` による `$DSH_HOME/dsh-import-customs-check/exports/` 出力に限られます。
- **機能境界**：PDF・画像・Excel の OCR、明細行レベルの SKU・単価照合、`CN` ↔ `China` のような意味的マッピングには対応しません。税関分類判断や原産地規則・申告適法性の法的結論を提供するものではありません。
- **非推奨ステータス**：2026-12-06 に非推奨化されデフォルト一覧から非表示になっており、後方互換目的のみで維持されています。

## 互換性

- **ホスト・ランタイム**：DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（`0.4.1-alpha.1` PTC デフォルトモード対応済み）、Node.js `^24.22.3 || >=26.13.1`、`pnpm@11.28.5`。
- **変更履歴**：バージョンごとの変更点は [CHANGELOG.md](CHANGELOG.md) を参照してください。

## 拡張と応用

- **後継プラグインへの移行**：新規案件および継続メンテナンスは `dsh-customs-doc-check` へ移行してください（[MIGRATION.md](MIGRATION.md)）。
- **CI ゲート運用**：自動照合スクリプトで `import_check` に `strict: true` を指定すると、不一致検出時に `E_IMPORT_FIELD_MISMATCH` でパイプラインを即座に停止できます。

## FAQ

**4 書類のうち 1 つが欠けている場合はどうなりますか？**
`import_check`・`import_elements` ともに `E_IMPORT_DOC_MISSING` を送出し、欠落している書類を明示します。残り 3 書類からの推測は行いません。

**申告書に `port_of_loading` が欠けていても `import_check` の `pass` が `false` にならないのはなぜですか？**
12 要素チェックは `import_elements` が独立して担当し（`complete: false` と `missing` を返却）、9 項目のクロスチェック結果とは分離されているためです。

**HS コードの `8471.30.00` と `84713000` は不一致になりますか？**
なりません。比較前にドット・空白・ハイフンが除去されます。ただし 6 桁・8 桁・10 桁のように粒度が異なる場合は `mismatch` として報告されます。

## エコシステムと相互運用

本プラグインは PerryLink が保守する DeepSeek Harness プラグインファミリーの一員です（後継は `dsh-customs-doc-check`）。全プラグイン一覧は [docs/family.md](docs/family.md) を参照してください。

## 開発とライセンス

```sh
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` は `lint`・型チェック・ユニットテスト・README 同期チェック・リリースゲート（`gate`）を順に実行します。ライセンスは [Apache-2.0](LICENSE) です。
