# DarkBlueThemeX 設計

実装済みのシステム構造と設計上の不変条件を記録する。導入・使い方は [README.md](README.md)、開発コマンドとリリース手順は [AGENTS.md](AGENTS.md) を正本とする。

## 目的と範囲

X（旧Twitter）の黒（Lights Out）テーマを旧DarkBlue（Dim）配色へ変換するManifest V3拡張機能。Chromium系ブラウザとFirefoxを対象とし、ライトテーマには適用しない。製品ランディングページは別リポジトリ（`../vps-web/`）で管理し、テーマ処理は担わない。

## 構成と詳細

- [docs/design/components.md](docs/design/components.md): manifest、MAIN worldの`intercept.js`、isolated worldの`content.js`、CSS、popup、言語、Support部品、検証スクリプト、公開workflowの責務と境界。
- [docs/design/runtime-data-flow.md](docs/design/runtime-data-flow.md): テーマ適用、有効状態の変更、問い合わせの流れと、各状態の所有者。
- [docs/design/theme-detection.md](docs/design/theme-detection.md): テーマ判定、由来別の復元、属性監視とライフサイクル、通話・チャットのShadowRoot、theme-color。
- [docs/design/design-decisions.md](docs/design/design-decisions.md): CSS／JSのハイブリッド、MAIN world intercept、ガードクラス、重複定数、Support部品の同期、9言語対応などの判断と代償。
- [docs/design/distribution-boundary.md](docs/design/distribution-boundary.md): CIの検証・パッケージ・ストア提出の境界と製品ページの配信先。

## 重要な不変条件

- `manifest.json`、`manifest.firefox.json`、`package.json`のversionは一致させる。popupはmanifestから動的に表示する。
- 実行world間の共有リテラルは同値を保ち、`scripts/check-shared-literals.js`で検証する。
- トグルの変更通知経路は`storage.onChanged`だけとする。
- 問い合わせ用ホスト権限は任意権限とし、利用者の明示操作と許可が完了するまでSupportポップアップを開かない。
- 拡張が作った`dim`だけを由来どおりに復元し、X公式Dimや他主体の`dim`は復元しない。
- 無効化時はinterceptをOFFにしてからテーマ属性を復元し、CSSの先行適用は`darkbluethemex-off`で抑止する。
- 拡張パッケージには選択したmanifest、`_locales/`、`src/`、`icons/`だけを含め、npm依存とbackground／service workerを持たない。
