# リリースとCI

`.github/workflows/publish.yml` は main のコミットに付けた軽量タグ `v<x.y.z>` の push で起動し、CWS へアップロード、AMO へ提出する。release branch と GitHub Release は使わない。入力なしの `workflow_dispatch` は push で run が出なかったときの再実行専用（一部 job の失敗は `gh run rerun <run-id> --failed`）。

- リリースは `/vava` が自動化する（version +1 → main に `--no-follow-tags` で push → 軽量タグを1本だけ push）。
- タグ名と `manifest.json` の version は完全一致必須で、3ファイルの version 一致も `check-version` で検証する。guard は Secrets を使う step より前に、タグの厳密な形・push commit を指すこと・既定ブランチの祖先であることも確認する。
- 版タグは動かさず消さない（ルールセット `release-tags`）。一時的な失敗は同じタグで再実行し、コード修正が要るなら patch を上げて新しいタグを付ける。
- zip は CI 内で `bash zip.sh both` を呼ぶ。Bun は `package.json` の固定値を使う。
- AMO ジョブは `needs: package` のみで Chrome の失敗に影響されない。`if: success() || failure()` は付けない（`check` 失敗時に壊れた拡張を提出するため）。
- 公開 2 ジョブは job レベルで `permissions: contents: read` を明示する。
- concurrency は `group: publish-${{ github.repository }}`、`cancel-in-progress: false`、`queue: max` で、`cws-submit.yml` も含め直列化し、部分公開を避ける。
- Actions は `actions/*` を含め commit SHA で固定し、`# vN` コメントで Dependabot が追従する。
- Secrets: CWS は `CWS_CLIENT_ID` / `CWS_CLIENT_SECRET` / `CWS_REFRESH_TOKEN` / `CWS_PUBLISHER_ID`（Dashboard の Settings で取得）/ `CWS_EXTENSION_ID`、AMO は `AMO_JWT_ISSUER` / `AMO_JWT_SECRET`（AMO Developer Hub で発行）。登録は `gh secret set`。

## 詳細

- CWS のアップロードと申請の分離・境界: [cws-publishing.md](cws-publishing.md)
- AMO の提出境界と掲載情報の更新: [amo-publishing.md](amo-publishing.md)
- CI 中間成果物（R2）: [ci-artifacts.md](ci-artifacts.md)

## ロールフォワード

公開済み版へ直接ロールバックはできないため、修正を入れて version を上げ `/vava` で再リリースする。CWS は段階公開（percentage rollout）で影響を絞ることも検討する。
