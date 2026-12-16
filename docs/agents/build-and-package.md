# ビルドとパッケージ

初回導入は Bun 1.4.5（`package.json` 固定、CI も同値）でリポジトリルートから実行する。生成アイコンは Git 管理外なので、ソース読込前にも必要。

```bash
bun run deps
bun --bun run sync:support
bun --bun run generate-icons
```

`zip.ps1`／`zip.sh` は同期・アイコン生成・検証を実行しない。準備と必須検証を終えてからパッケージ化する。

```bash
pwsh -File zip.ps1 [-Target chrome|firefox]   # Windows（= bun --bun run zip:win）
bash zip.sh [chrome|firefox|both]             # Unix/macOS（= bun --bun run zip）
```

成果物は `DarkBlueThemeX-chrome.zip`（CWS 用）と `DarkBlueThemeX-firefox.xpi`（AMO 用。`manifest.firefox.json` を `manifest.json` として同梱）。コンパイルはなく、variant 別 manifest・`_locales/`・`src/`・`icons/` をそのまま格納し、docs・開発用・エディタ一時ファイルは除く。

`zip.ps1` は `System.IO.Compression.ZipFile` でエントリ名を forward slash に正規化する（PowerShell 5.1 の `Compress-Archive` は backslash 区切りを作り、AMO の web-ext lint などが弾くため）。

devDependencies は `sharp`（アイコン）、`puppeteer`（掲載画像撮影）、`web-ext`（拡張検証）、`@kagayoi/support-extension`（問い合わせ共通部品の同期元）に限り、**ランタイム依存はゼロ**。

問い合わせ共通部品は `bun --bun run sync:support` で `src/shared/kagayoi-support-*` へ同期する。依存更新時は `bunfig.toml` の `minimumReleaseAgeExcludes` の旧版例外も整理する。共通仕様の変更は上流パッケージ、固有の見た目は `src/popup/popup.css`（フッター）と `src/support/contact.css`（問い合わせフォーム）の上書きへ置く。

必須検証は `bun --bun run sync:support --check`（同期生成物）と `bun --bun run check`（version 一致・共有リテラル・問い合わせ権限・テーマ復元契約）。version だけなら `bun --bun run check-version`。

## ソースからの読み込み

- **Chrome / Edge / Brave**: 拡張機能ページでデベロッパーモードを有効にし、「パッケージ化されていない拡張機能を読み込む」でプロジェクトフォルダを選ぶ。
- **Firefox**: `bash zip.sh firefox` の XPI を `about:debugging#/runtime/this-firefox` で一時的なアドオンとして読み込む（セッションごとに再読み込み）。

Chrome を起動するスクリプトを足すときは、起動前のプロファイルシードが必須。[chrome-profile-seed.md](chrome-profile-seed.md) を参照。
