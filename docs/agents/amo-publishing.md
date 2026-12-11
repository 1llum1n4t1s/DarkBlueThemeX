# Firefox AMO の公開

publish.yml は最終 XPI を既存の配布物検証へ通し、SHA-256・GUID・version を `scripts/Publish-Amo.ps1`（PowerShell 7.2 以上）へ渡す。JWT 認証・全ページの非公開 listed 版検査・upload 検証・GUID への PUT 提出の受付応答まで確認し、承認待ちはしない。CI 成功は審査完了・公開を意味しない。

- `.amo-metadata.json` の `version.license` を毎回送る。
- XPI の同一 snapshot を hash 検証と送信に使い、保存 UUID の再利用・重複・timeout・不明な受付結果は停止する。ストア状態を確認してから再開する。
- 同一 version の再提出は既存版の検査か AMO の競合応答で停止するので、修正版には新しい version を付ける。
- 認証情報が欠ければ通信前に停止する。

## 掲載情報の更新

公開依頼時のみ、リポジトリルートで先に同じコマンドへ `--dry-run` を付けて入力を確認してから実行する。

```powershell
bun "$HOME/.agents/skills/vava/scripts/update-amo-listing.mjs" --slug 'darkblue-theme-x' --listing 'ja=webstore/store-listing.firefox.ja.txt' --listing 'en-US=webstore/store-listing.firefox.en.txt' --privacy 'ja=docs/privacy-policy.md' --privacy 'en-US=docs/privacy-policy-en.md'
```
