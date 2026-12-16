# 補助ファイルと正本

リリース zip には含まれない補助ファイル:

| Path | 用途 |
|------|------|
| `scripts/generate-icons.js` | アイコン (16/48/128px) 生成 (Bun + sharp) |
| `scripts/check-version.js` | `package.json` / `manifest.json` / `manifest.firefox.json` の version 一致を検証 (CI) |
| `scripts/check-shared-literals.js` | 実行コンテキストを跨ぐ共有リテラルの一致を検証 (CI)。content↔popup: `STORAGE_KEY` / `MSG_GET_STATE`、content↔intercept: `LOCATION_CHANGE_EVENT` / `THEME_*_EVENT` |
| `scripts/check-support-permissions.js` | 任意ホスト権限・Firefox 任意データ収集権限の要求（問い合わせページ）と popup の分岐・操作制御を検証 (`bun --bun run check`) |
| `scripts/check-theme-state.js` | VM で storage 未解決・競合、BFCache、light／normal 遷移と dark 復帰、Dim の復元契約を検証 (`bun --bun run check`) |
| `.github/workflows/publish.yml` | 版タグ push で CWS へアップロード + AMO へ提出（CWS 申請は `cws-submit.yml`） |
| `zip.ps1` / `zip.sh` | Chrome/Firefox パッケージ生成 |
| `.github/dependabot.yml` | Actions と npm 依存の週次更新 |
| `webstore/store-assets.json` / `store-assets.steps.mjs` | 掲載画像の設定と撮影前の操作 |
| `webstore/fixtures/timeline.html` | 撮影用の固定ページ（X のロゴ・文字・画面は描かない） |
| `webstore/prepare-extension.mjs` / `run-vitrina.mjs` | 撮影用作業コピーの作成と vitrina 呼び出し |
| `webstore/vitrina/` | 画像キットの逐語コピー（**改変禁止**） |
| `webstore/images/` | CWS 掲載用の生成画像（Git 追跡） |
| `webstore/store-listing.txt` | CWS 日本語掲載文の正本（Dashboard で手動更新） |
| `webstore/store-listing.description.<locale>.txt` | CWS の日本語以外8言語の説明文の正本 |
| `webstore/store-listing.firefox.{ja,en}.txt` | AMO の日英 Summary / Description の正本 |
| `docs/privacy-policy*.md` | プライバシーポリシー (日英) |
| `debug/` | ローカルデバッグ用の置き場 (`.gitignore` 対象) |

掲載画像の生成・検査・撮影の仕組みは [store-assets.md](store-assets.md) を参照。
