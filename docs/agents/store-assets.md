# ストア掲載画像（vitrina）

ストア掲載画像は vitrina（9言語・実拡張の実UI）で生成する。Windows は release（実拡張を読み込み、9言語とタイルを生成）、それ以外（CI）は smoke（en のみ・実UI枠は代替板）。

```powershell
bun --bun run generate-screenshots        # = bun webstore/run-vitrina.mjs generate（作業物は %TEMP%\vitrina-DarkBlueThemeX）
bun webstore/vitrina/vitrina.mjs verify   # 枚数・寸法・アルファ無し・命名・言語間の同一画像を検査
bun webstore/run-vitrina.mjs sheet --sheet-dir $env:TEMP\<作業名>\sheet   # スライドごとに9言語を並べた確認用シート
```

- `webstore/vitrina/` は正本 `Kagayoi.Support/clients/chrome-extension/store-assets/` の逐語コピーで**改変禁止**。更新は `bun <正本>/sync-kit.mjs --repo <このリポジトリ>`。
- 本拡張は background を持たないが、vitrina は Service Worker 経由で言語と状態を `storage` へ書く。そのため `webstore/prepare-extension.mjs` が `debug/vitrina-ext/`（Git 管理外）へ作業コピーを作り、その manifest にだけ空の Service Worker を足す。`store-assets.json` の `extensionDir` はこの作業コピーを指す。製品本体の manifest・配布物は変えない。
- popup の撮影は `webstore/store-assets.steps.mjs` が `fixtures/timeline.html` を x.com として別タブに開き、popup の「現在のタブ」をそのタブへ向けて実際の content script の応答で状態表示を出す。ビフォーアフターは左列を拡張が対象にしない色の書式（`rgb(0 0 0)`）、右列を対象の書式（`rgb(0, 0, 0)`）にして1枚で撮る。
- 画像の文言を足すときは `store-assets.json` へ9言語（`en ja zh_CN zh_TW ko es fr de pt_BR`）で書き、`Kagayoi.Support/clients/chrome-extension/l10n/glossary.md` に従う。撮影後は作業フォルダーの `ui-defects.json` が 0 件であることと、生成画像の目視を確認する。
