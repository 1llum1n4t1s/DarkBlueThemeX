# テーマ判定と復元の詳細

`getCurrentTheme()`は非空の`data-theme`を優先する。ただし`dim`かつガード付与中は、正規化したinline `color-scheme`が明示的に`light`または`normal`のときだけ解除対象とする。解除時は拡張が作った`dim`を由来に応じて復元する。dark由来では、OFFクラスと`light`／`normal`が共存する間はライト遷移中として扱い、復元で生じた`data-theme`変更を再適用へつなげない。inline値の欠落や複数値では解除せず、`dark`へ戻るstyle変更で再適用する。

属性値がない場合だけ、inline `color-scheme`が`dark`単独ならdarkと判定する。`getInlineColorScheme()`はCSSOMの`style.colorScheme`を小文字化・空白分割し、`only`を除く。`light dark`はdarkと断定しない。外部スタイルの値を含む`getComputedStyle()`は、このinline検出の契約と異なる。

MAIN worldの3つのテーマイベントは、楽観的ONより先に登録されたリスナーへ同期通知される。dark書き込みは通常の復元情報、`removeAttribute('data-theme')`は合成dimの復元情報を残し、明示的なdim選択は両方を消す。`restoreDataTheme()`は現在値がdim以外でも過去の由来情報を破棄し、後続テーマへ持ち越さない。

### 属性監視とライフサイクル

- htmlの`data-theme`変更は、有効時にガード付きdim以外を再評価する。`class`変更は有効かつdimでガードが失われた場合を対象にする。
- htmlの`style`変更は、inline color-schemeの分類（dark／その他）が前回と変わったときだけ再評価する。
- bodyの`data-theme`変更は、有効かつガード付きならdarkマーカーを貼り直す。既にdarkなら書き込まない。
- storage未解決時は属性監視と表示復帰イベントによる評価を抑止する。`pagehide`で監視を切り、BFCache復帰時にURLと監視を再同期し、storageを再取得して評価する。取得できない場合はメモリ上の状態で継続する。
- `evaluateAndApply()`は最初のフリップから1秒の窓で50回を超える適用／解除を検知すると、そのドキュメントで以後の評価を停止する。これは発振による資源消費を止める最後の防御である。停止後も、利用者がOFFにしたときの解除だけは行う（OFF方向は再適用へ戻らず発振しないため）。

### 配色の補助処理

`<html data-theme="dim">`でX内蔵パレットを利用し、`<body data-theme="dark">`でTailwindの`dark:`バリアントを維持する。後者がないと黒文字や白ダイアログが残るため、body側に降りる変数もCSSセクション9・10で上書きする。元からdarkのbodyは復元対象にせず、拡張が付けたマーカーだけ元値へ戻す。

通知ページは`data-dbtx-page="notifications"`でアバター周辺の透明背景を切り替える。HistoryイベントはinterceptのON/OFFによらず通知し、content側でガードとURLを判定する。

通話ページ（`/i/calls`とその配下）は`[data-testid="xcallsRemoteHost"]`のopen ShadowRoot内で独自のテーマ変数を再宣言する。通常のCSSが届かないため、有効状態の確定後かつガード付与中だけ拡張所有のstyleを追加し、`:host`・`[data-xcalls-root]`・`[data-xcalls-portal]`の背景／副文字・三次文字／セカンダリボタン／オーバーレイ変数を親から継承させる。色の正本はCSSセクション10を維持し、白黒のプリミティブ、主ボタン、危険操作色、映像自体は変更しない。

チャットページ（`/i/chat`とその配下）では、`xchatEmbedRoute`と`xchatEmbedOverlays`のShadowRootが画面本体とオーバーレイを描画する。`:host`と`[data-xchat-root][data-theme="dark"]`で同じ配色を継承し、Xのチャット内テーマ属性は保持する。

通話・チャットページで追加ノードを監視し、ホストの遅延生成・置換に追従する。接続済みホストへの後付けShadowRootはMAIN側の`attachShadow`からdetailなしの`dbtx:shadowready`を中継して捕捉する。Shadow内容の再構築時は所有styleだけを再追加し、切断されたホストは保持から除く。OFF・lightへの遷移、対象ページからの離脱、`pagehide`で監視と所有styleを解除し、BFCache復帰はstorage再確定後に開始し直す。

`updateThemeColor()`は適用・解除時に現存する全theme-color metaを走査し、切り離された要素をキャッシュから外して新要素を登録する。meta自体の変更は常時監視しない。元値が未指定または既にDarkBlue色なら復元値を持たず、それ以外を個別に復元する。

カラーパレットの値の正本は`src/popup/popup.css`のCSS変数であり、`src/styles/darkblue.css`とcontentの`BG_PRIMARY`を対応させる。CSSはr-*クラス、inline style属性、Xのデザイントークンを上書きするため、色の周期的なJS走査は不要である。

