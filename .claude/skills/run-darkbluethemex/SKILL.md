---
name: run-darkbluethemex
description: DarkBlueThemeX（X の黒テーマを DarkBlue に変える Chrome 拡張機能）の起動・実行・ビルド・テスト・スクリーンショット・動作確認を行う。拡張機能を読み込んで配色の切り替えやポップアップを確かめたい、画面を撮りたいときに使う。
---

# DarkBlueThemeX の起動と動作確認

拡張機能はリポジトリのルート。`.claude/skills/run-darkbluethemex/driver.mjs` が headless の Chrome for Testing へ読み込み、x.com の URL へは固定ページ（`webstore/fixtures/timeline.html`）を返す。実サイトへは通信しない。コマンドはリポジトリ直下で実行する。

## 準備

`package.json` の `packageManager` は `bun@1.4.5`。手元の Bun の版が違うと `deps` が止まるので、版を指定して呼ぶ。puppeteer 用の Chrome for Testing のキャッシュが必要。

```bash
bun x bun@1.4.5 run deps
bun --bun run sync:support
bun --bun run generate-icons
```

## 実行（エージェント用）

```bash
bun --no-env-file .claude/skills/run-darkbluethemex/driver.mjs
```

- 固定ページの右の列が DarkBlue（`rgb(21, 32, 43)`）になることを確かめ、アイコンを押して開いたポップアップのトグルを切り、黒（`rgb(0, 0, 0)`）へ戻ることを確かめる。
- 成功すると `OK（コンソールエラーなし）`、終了コード 0。
- `%TEMP%\run-darkbluethemex\` の `darkbluethemex.png`（左が変更前、右が適用後）と `popup-off.png` を開いて確かめる。
- 別の操作は driver の `operate()` を書き換える。

## テスト

```bash
bun --bun run check
```

version・共有リテラル・権限・テーマ復元の契約検査。
