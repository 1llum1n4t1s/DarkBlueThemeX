# CI 中間成果物

job 間の検証済み成果物は private R2 へ SigV4 で保存し、repository・commit・run・producer attempt の identity と各ファイルの SHA-256/サイズを検証して復元する。

- 設定: `vars.CLOUDFLARE_ACCOUNT_ID` / `vars.R2_ARTIFACT_BUCKET`、`secrets.R2_ARTIFACT_ACCESS_KEY_ID` / `secrets.R2_ARTIFACT_SECRET_ACCESS_KEY`。キーは当該 bucket 限定。
- `ci-artifacts/` は30日保持後に lifecycle で削除され、恒久配布とは区別する。
