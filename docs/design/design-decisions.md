# 採用済みの設計判断

### CSSとJavaScriptのハイブリッド

CSSはスクリプト実行前の黒フラッシュを抑え、JavaScriptはXが後から変更するテーマ属性とSPA状態を維持する。CSSだけでは動的な再設定と復元を扱えず、JavaScriptだけでは初期描画に間に合わないため、責務を分けている。

### MAIN worldでの同期intercept

MutationObserverは非同期であり、isolated worldのprototype変更はX本体へ届かない。このためテーマ属性操作、History API、通話ホストの`attachShadow`通知をMAIN worldで包む。テーマ属性のフックは`HTMLHtmlElement.prototype`に限定し、通常要素の`setAttribute`／`removeAttribute`は変更しない。これにより、X側のinlineイベント属性がCSPで拒否されても、拡張の中継処理が発生元になるのを防ぐ。prototypeへの設定なので、document_startでルート要素が未生成でも後から生成されたhtmlへ適用される。代償としてプラットフォームAPIへの介入点が増えるため、二重インストール防止印とテーマ変換用DOM属性による明示的なON／OFF境界を置く。通話の生成通知自体は設定に依存せず、isolated側が確定済みの有効状態とページ範囲で適用を判定する。

### 二つのガードクラス

`darkbluethemex-active`は適用後のCSSを有効化し、`darkbluethemex-off`はCSSが先行適用する条件を明示的に遮断する。単一クラスでは、OFF後も`data-theme="dark"`向けFOUCルールが残るため役割を分離している。

### 監視対象を限定したMutationObserver

XのDOMは頻繁に変化するため、要素全体の周期走査ではなくテーマに関係する属性を監視する。style変更は`color-scheme`の実値が変化した場合だけ再評価し、自己変更や無関係な更新を除外する。ShadowRootを持つホストの検出は拡張が有効な通話・チャットページに限定し、初回以外は追加された部分木だけを調べる。

### 実行コンテキストごとの重複定数

content script、MAIN world、extension pageは共有モジュール化せず、必要なリテラルを各コンテキストに置く。単純な配布構成と早期実行を維持できる一方で更新漏れが起きるため、CIで値の一致を機械検証する。

### 問い合わせ共通部品を配布用コードへ同期

`@kagayoi/support-extension`を開発時の正本として、同期コマンドで問い合わせ用JS／CSSを`src/shared/`へコピーする。拡張機能は同期済みファイルをローカル同梱するため、実行時のnpmモジュール解決やリモートコードに依存せず、Manifest V3の配布境界を維持できる。共通仕様は上流パッケージ、DarkBlueThemeX固有の調整は`popup.css`（フッター）と`contact.css`（問い合わせフォーム）へ分離する。

### 9言語対応と言語切替

manifestの名称・説明は`_locales/<code>/messages.json`をブラウザ標準の`__MSG_*__`で解決する。popupはこれに加えて`ui-localizer.js`で、ブラウザ言語への自動追従と拡張内での言語切替を提供する。選択言語の辞書は同梱の`messages.json`から読み出して`storage.local`へ保存し、content scriptも同じ言語で表示できるようにする。`<html lang>`は非同期のstorage読込を待たず、ページ側の控えから同期で決める。標準の`i18n`だけではブラウザ言語以外へ切り替えられないため独自の辞書保持を採るが、辞書の複製と版管理という保守コストを負う。

### ブラウザ別manifestと共通ソース

Firefox固有設定だけを別manifestに分離し、JavaScriptとCSSは共通化する。ビルド時変換やブラウザ別ソース分岐を増やさず、パッケージ工程でmanifestだけを選択する。

