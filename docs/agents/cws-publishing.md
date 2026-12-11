# Chrome Web Store の公開

`publish.yml` は検証済み ZIP を `scripts/Publish-Cws.ps1`（PowerShell 7）へ `-Stage Upload` で渡し、既存の OAuth secrets・publisher/item ID で下書きとしてアップロードするだけで審査へは申請しない。新ロケールの掲載画像欄はアップロード後でないと Dashboard に出ないため、申請は手動 workflow `cws-submit.yml`（`-Stage Publish`）で行う。公開専用 npm CLI は使わない。

1. 版タグ `vx.y.z` を push する（publish.yml がアップロード）
2. Dashboard（Edictora）でロケール別の掲載画像などを整えて下書き保存する
3. `gh workflow run cws-submit.yml -f version=x.y.z --ref vx.y.z` で申請する

## アップロードの境界

- 同期 upload 応答の成功・ID・版を確認した場合だけ成功とする。非同期 upload は API v2 で draft 版を要求と結び付けられないため停止し、重複・通信断・不明な応答も成功扱いせず、ストア状態を確認してから再開する。
- 認証情報が欠ければ通信前に停止する。変更時は HTTP fixture で成功・版/ID 不一致・upload 失敗・publish 拒否を確認する。

## 申請の条件

API v2 は未申請の下書き版を返さないため、`cws-submit.yml` は次を全て満たすときだけ `:publish` する。

- 実行 ref が軽量タグ `v<version>` で既定ブランチの祖先にあり、manifest の版が入力と一致する。
- `publish.yml` の直近のアップロード成功 run（固定ステップ名 `Chrome Web Store にアップロード（下書き）`、`actions: read` で参照）が同じ commit である。
- fetchStatus で item identity・直近アップロード状態・公開/審査中の版を確認できる。

同版が申請済み・公開済み（PENDING_REVIEW / STAGED / PUBLISHED / PUBLISHED_TO_TESTERS）なら再送せず成功終了する。別版の審査中、より新しい版、アップロード進行中・失敗、状態不明は停止する。Dashboard で手動アップロードした下書きは申請されないので、Dashboard から手動で申請する。upload と publish に原子的な CAS は無いため、申請中は Dashboard の操作を並行しない。
