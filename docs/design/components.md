# 主要コンポーネント

| コンポーネント | 責務 | 境界 |
| --- | --- | --- |
| `manifest.json` | Chromium版の権限、CSP、content scriptの実行順を定義する | バージョンの唯一の正本 |
| `manifest.firefox.json` | Firefox固有のGecko設定と権限宣言を加える | パッケージ時に`manifest.json`として配置する |
| `src/intercept.js` | MAIN worldでテーマ属性の書き換え、History APIによるSPA遷移、通話・チャットのShadowRoot生成を同期捕捉する | X本体と同じJavaScript worldでのみ有効 |
| `src/content.js` | 有効状態、テーマ判定、DOM状態、復元処理を管理する | isolated worldで動作し、Xのアプリケーション状態を直接所有しない |
| `src/styles/darkblue.css` | FOUC防止、DarkBlueパレット、X固有セレクタとデザイントークンを上書きする | ガードクラスまたは初期dark判定のスコープ内だけで有効 |
| `src/popup/` | トグル操作、現在タブの状態表示、バージョン表示、問い合わせページへの入口を提供する | 永続的な有効状態を書き込む唯一のUI |
| `src/support/` | 問い合わせ用の任意権限を要求し、共通の問い合わせフォームを通常のタブで表示する | popupが開く。権限要求の唯一の起点。配色は`popup.css`の`--db-*`と同じ値を使う |
| `_locales/`、`src/shared/ui-localizer.js` | 9言語（`en ja zh_CN zh_TW ko es fr de pt_BR`）のUI文言と、popup・問い合わせページの表示言語の決定・切替を提供する | 既定ロケールは`en`。言語選択はテーマの有効状態と分離し、`chrome.storage.local`へ端末内だけで保存する |
| `src/shared/`（Support部品） | Kagayoi Supportの問い合わせフォームと共通フッターを提供する | `@kagayoi/support-extension`から同期した配布用コードであり、テーマエンジンとは状態を共有せず、API通信は`support.kagayoi.com`に限定する |
| `scripts/`、`zip.ps1`、`zip.sh` | バージョン／共有リテラル検証、アイコン生成、ブラウザ別パッケージ作成を担う | 製品実行時には同梱しない |
| `.github/workflows/publish.yml` | 版タグ`v<x.y.z>`のpushを契機に検証し、Chrome Web StoreとFirefox AMOへ提出する | ストア認証情報はGitHub Secretsからのみ受け取る |
| `../vps-web/deploy/caddy-sites/lp-darkblue.caddy` | 許可した静的パスをセキュリティヘッダー付きで返す | 未知のパスは404、許可パスでGET／HEAD以外は405 |

