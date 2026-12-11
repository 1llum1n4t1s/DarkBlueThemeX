# AGENTS.md

エージェント向けの作業規約・必須コマンド・検証手順。設計の正本は [DESIGN.md](DESIGN.md)、利用者向け案内は [README.md](README.md)。

## 概要

X の黒テーマを旧 DarkBlue(Dim) に変換する Manifest V3 拡張機能（Chrome 110+ / Edge / Brave / Firefox 142+）。CWS と AMO に公開済み。version の正本は `manifest.json` で、`manifest.firefox.json`・`package.json` と一致させる。ランタイム依存と background は持たない。

## 必須コマンド

Bun は `package.json` の `packageManager`（`bun@1.4.5`）が正本。依存復元は `bun run deps`（`bun install` 直接は使わない）。

```bash
bun run deps
bun --bun run sync:support
bun --bun run generate-icons
bun --bun run sync:support --check   # 必須検証
bun --bun run check                  # 必須検証
```

## 詳細規約

- ビルド・パッケージ・ソース読込・Chrome 起動時のプロファイルシードの前に [docs/agents/build-and-package.md](docs/agents/build-and-package.md) を読む。
- リリース・CI・ストア公開・ロールフォワードの前に [docs/agents/release-and-ci.md](docs/agents/release-and-ci.md) を読む。
- テーマ処理・色・共有リテラル・権限・popup の設定読込を変える前に [docs/agents/theme-change-rules.md](docs/agents/theme-change-rules.md) を読む。
- 補助スクリプト・ストア掲載画像（vitrina）・掲載文を扱う前に [docs/agents/auxiliary-files.md](docs/agents/auxiliary-files.md) を読む。
- 依存更新・パッチ・監査の前に [docs/agents/dependency-security.md](docs/agents/dependency-security.md) を読む。
- Firefox AMO への公開を変える前に [docs/agents/amo-publishing.md](docs/agents/amo-publishing.md) を読む。
- Chrome を起動するスクリプトを足す前に [docs/agents/chrome-profile-seed.md](docs/agents/chrome-profile-seed.md) を読む。
- CI の job 間成果物（R2）を変える前に [docs/agents/ci-artifacts.md](docs/agents/ci-artifacts.md) を読む。
- Chrome Web Store への公開を変える前に [docs/agents/cws-publishing.md](docs/agents/cws-publishing.md) を読む。
- ストア掲載画像の生成を変える前に [docs/agents/store-assets.md](docs/agents/store-assets.md) を読む。

## コーディング規約

- コードとコメントは日本語。
- content / intercept script は IIFE + `'use strict'` とし、`window.__dbtx_content_installed__` / `window.__dbtx_intercept_installed__` で二重注入を防ぐ。
- CSS は番号付きセクションで記述し、X の inline style 上書きのための `!important` は意図的。
- `chrome.runtime.onMessage` ハンドラ冒頭で `sender.id === chrome.runtime.id` を検証する。
- 共有リテラル（`STORAGE_KEY` / `MSG_GET_STATE` / `LOCATION_CHANGE_EVENT` / `THEME_*_EVENT`）は対のファイルを同時更新する。

## 主な制約

- 権限は `storage` + `activeTab`、テーマ用ホストは `x.com/*`・`twitter.com/*` だけ。Kagayoi Support API は `optional_host_permissions`。
- `content_security_policy.extension_pages` は `script-src 'self'; object-src 'self'` を明示する。
- Firefox の Gecko ID `{6a3c2b7e-9d4f-4a1c-b8e5-2f7d8c9e1a3b}` を維持する。
- X の DOM・クラス名は頻繁に変わるため、セレクタは実 DOM と照合する。
