# テーマ・権限変更時の作業規約

構造・データフロー・復元の不変条件は [DESIGN.md](../../DESIGN.md) を参照し、変更前に該当契約を確認する。

- テーマ判定は `getCurrentTheme()`、inline color-scheme 取得は `getInlineColorScheme()`、復元は `restoreDataTheme()` に集約する。外部スタイルの computed 値と区別し、CSSOM の inline 値を使用する。
- MAIN world のテーマイベントリスナーは楽観的 intercept ON より先に登録する。解除は intercept OFF → ガード解除・OFF クラス付与 → 属性復元の順を維持する。
- テーマ変更時は storage 未解決、初期取得・BFCache 再取得と変更通知の競合、複数取得の完了順逆転、再訪 dark、公式 Dim、属性削除、light／normal への遷移後の重複 mutation と dark 復帰、ON/OFF 復元を検証する。通知への SPA 遷移と戻る／進む、body の Tailwind 配色、複数 theme-color meta は実ブラウザでも確認する。
- X の新しい色を扱うときは DevTools で `r-*` クラスと computed RGB を確認し、`src/popup/popup.css` のパレット（`src/support/contact.css` に同じ値の写しがある）へ対応付ける。`src/styles/darkblue.css` の該当節にクラス上書きとセクション 1 の inline style セレクタを追加する。クラス名の永続的な安定性を仮定せず実 DOM と照合する。
- 面は、ページの背景 `#15202B`、手前に浮く面（メニュー・ホバーカード・モーダル・検索候補）`#192734` と明るい影、その中の項目のホバー `#22303C` の順に明るくする。投稿・通知・トレンドの行のホバーは X の白 3% の重ねに任せ、`:hover` で上書きしない。副文字は載せる面の上で 4.5:1 以上を確かめる。
- スクロールバーは `scrollbar-color` だけで指定する。`::-webkit-scrollbar` の幅指定は、モーダルを開いたときに本文を横へずらすため使わない。
- FOUC セレクタへの追加は JS 実行前に見えるルート・body 周辺の色を対象とし、コンポーネント内部色は `html.darkbluethemex-active` にスコープする。セクション 9・10 の body 側変数上書きを維持する。
- 共有リテラル変更時は `scripts/check-shared-literals.js` の対応グループを同時更新し、参照コメントには行番号の代わりに定数名を記す。
- popup の設定読込を変更するときは、読込中の操作禁止、成功後の操作可能化、失敗時の「未確認」表示と操作禁止を `bun --bun run check-support-permissions` で検証する。状態の設計は [DESIGN.md](../design/runtime-data-flow.md#有効状態の変更) を参照する。
- Firefox の Gecko ID `{6a3c2b7e-9d4f-4a1c-b8e5-2f7d8c9e1a3b}` を維持する。任意データ収集権限は `manifest.firefox.json` と問い合わせページ（`src/support/contact.js`）の要求経路を合わせ、許可／拒否を検証する。

