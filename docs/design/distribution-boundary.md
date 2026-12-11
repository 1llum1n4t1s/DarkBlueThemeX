# 検証と配布の境界

ローカル検証とパッケージコマンドは[AGENTS.md](../../AGENTS.md)を参照する。CIは版タグ`v<x.y.z>`のpushでversion整合、共有リテラル、問い合わせ権限、テーマ復元契約を検証し、packageジョブで両ブラウザのアーカイブを作成する。ChromeジョブはZIP artifactを使用し、FirefoxジョブはXPI artifactを`firefox-build/`へ展開してネイティブarchive builderで最終XPIにし、既存verifierのreceipt SHA-256を `scripts/Publish-Amo.ps1`へ渡す。アイコン生成と梱包対象の選択はpackageジョブに集約し、保存した配布物と提出用ソースの内容を一致させる。両公開ジョブはpackage成功を条件とする独立ジョブである。公開処理はrepository単位で最大100件をキューに保持して直列化し、進行中の提出をキャンセルしない。同期生成物の一致確認はローカル必須検証とCIのパッケージ作成前に実行する。ランディングページの配備はこのストア公開ワークフローに含まれない。

## 製品ページの配信先

製品ページの配信HTMLは `../vps-web/lp/darkblue/`（編集元は `../vps-web/tools/lp/templates/`）、公開実体はVPSの `/srv/www/lp/darkblue/`。
直接配信の設定は `../vps-web/deploy/caddy-sites/lp-darkblue.caddy` に置く。
静的ファイルの配備は別リポジトリの `../vps-web/deploy/deploy-lp.ps1` が担う。
