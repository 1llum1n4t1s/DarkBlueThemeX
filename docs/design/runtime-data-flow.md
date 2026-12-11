# 実行時データフローと状態の所有権

## テーマ適用

1. ブラウザは`document_start`でCSSを注入し、Xが`data-theme="dark"`を設定している間もDarkBlueのルート色を先行適用する。
2. `intercept.js`がMAIN worldで`HTMLHtmlElement.prototype.setAttribute`／`removeAttribute`を包み、有効時の`data-theme="dark"`書き込みを同期的に`dim`へ変換する。
3. `content.js`は`localStorage`の前回状態をFOUC防止の楽観値として使い、その後`chrome.storage.sync`の正式な有効状態を取得する。正式状態の解決前はMutationObserverによるテーマ再評価を行わない。初期取得・BFCache再取得・`storage.onChanged`で世代を進め、最新世代の取得結果だけを採用する。通知は暫定値と同値でも正式状態を確定し、先行する取得の後着結果を破棄する。
4. 有効かつ黒テーマなら、`<html>`へ`darkbluethemex-active`を付与し、`data-theme`、`<body>`のdarkマーカー、`meta[name="theme-color"]`を整合させる。
5. テーマ判定用MutationObserverは`<html>`／`<body>`の関連属性だけを監視し、Xによる再描画やテーマ変更を再評価する。通話・チャットページでは対象ホストの追加・置換も監視する。定期的なDOM全走査は行わない。
6. `intercept.js`が`history.pushState`／`replaceState`を捕捉して`dbtx:locationchange`を送出し、`content.js`が通知ページ用の`data-dbtx-page`を更新する。戻る／進むは`popstate`で補完する。

MAIN worldとisolated worldの連携には、共有DOM上の`data-dbtx-intercept`属性とdetailを持たない`CustomEvent`を使う。`intercept.js`はdark変換、属性削除由来の変換、X公式Dim選択を3つのテーマイベントで通知し、`content.js`が`_dimAppliedByUs`／`_syntheticDim`を更新する。実行worldをまたぐ共有JavaScriptモジュールは前提にしない。

## 有効状態の変更

1. popupはHTMLの初期状態からトグルを無効にし、設定読込成功後に表示を反映して変更イベントを購読し、操作を許可する。読込失敗時は「未確認」「設定を読み込めませんでした」を表示して操作禁止を維持し、タブ状態の照会へ進まない。問い合わせの初期化は独立して進める。
2. 利用者がトグルを操作すると、popupが`darkblue_enabled`を`chrome.storage.sync`へ書き込む。保存失敗時はトグル表示を操作前へ戻して失敗を表示する。
3. 各タブの`content.js`が`storage.onChanged`で変更を受け取り、適用または復元を行う。
4. popupの状態照会は`darkblue:getState`メッセージで現在タブのcontent scriptへ問い合わせる。受信側は`sender.id === chrome.runtime.id`を検証する。

トグル伝播をメッセージとstorageの二重経路にせず、`storage.onChanged`を唯一の変更通知経路とする。

## 問い合わせ

利用者が問い合わせボタンを押したときだけ、popupが`permissions.request()`で`support.kagayoi.com`の任意ホスト権限を要求する。Firefoxでは任意のデータ収集権限も同時に要求し、許可された場合だけ`popup.js`が`kagayoi-contact-popup.open()`を呼ぶ。共通フッターは`hide-contact`で内蔵の問い合わせ導線を隠し、製品側のボタンを入口とする。フォームはメール確認コードの要求・検証後に問い合わせを送信する。製品ID、manifest由来の製品名・バージョンを受け取り、送信ペイロードにはバージョンや言語も含む。この製品では`storage`属性を指定しないため、認証セッションは既定の`sessionStorage`へ保存する。問い合わせ状態はテーマの有効状態と分離する。

# 状態の所有権

| 状態 | 所有者 | 用途 |
| --- | --- | --- |
| `chrome.storage.sync.darkblue_enabled` | popupが書き込み、content scriptが読み取り | デバイス間同期される正式なトグル状態 |
| `localStorage.darkbluethemex_was_active` | content script | storage解決前のFOUC抑制用キャッシュ |
| `darkbluethemex-active`／`darkbluethemex-off` | content script | CSSの適用範囲と明示OFF状態 |
| `data-dbtx-intercept` | content script | MAIN world interceptのON／OFF制御 |
| `_dimAppliedByUs`／`_syntheticDim` | content script内メモリ | 拡張が作った`dim`だけを安全に復元するための由来情報 |
| `data-dbtx-page` | content script | SPA上のページ種別をCSSへ通知 |
| `chrome.storage.local`の`uiLanguage`／`uiMessages`／`uiMessagesVersion` | `ui-localizer.js`（popupが選択時に書き込み） | 選択した表示言語・その辞書・辞書を作った拡張の版。未設定ならブラウザ言語に追従し、版が変わると辞書を作り直す |
| Supportセッション | 共通問い合わせコンポーネント | 認証済み問い合わせ送信の継続 |

