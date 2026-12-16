# 変更履歴

Git のバージョン記録・コミット差分と既存の変更履歴をもとに、確認できた版ごとの変更点をまとめています。「Git 記録日」は公開日ではありません。番号の欠番だけから未確認のリリースは補っていません。

## 未リリース

## [1.0.60] — Git 記録日: 2026-12-16

- 画面の下側の背景が黒くなることがある問題と、検索欄の内側に四角い枠が出ることがある問題への対策
- 検索欄が右側のカードより内側にずれる問題を修正
- カラムやカードの枠線、区切り線、Premium 登録画面が黒テーマの色のまま残る問題を修正
- メニュー・ホバーカード・投稿画面・検索候補を背景より一段明るい面と明るい影にし、周りとの境目を見分けられるように変更
- 入力欄の案内文や日時などの副文字、ラジオボタンの枠、無効なボタンのアイコンを明るくし、読みやすさを改善
- マウスを重ねたときの色を、投稿や通知などの行と、メニューやナビの項目の2種類に統一し、開いている投稿の本文が光る問題を修正
- スクロールバーが黒テーマの色のまま残る問題と、投稿画面を開くと本文が横へわずかにずれる問題を修正
- アイコン画像の縁とマウスを重ねたときの反応が消える問題、プロフィールのヘッダー画像の読み込み中が灰色になる問題を修正
- 検索欄のフォーカス枠が、X で選んだアクセント色に従うように変更
- ポップアップの状態表示を見直し、X のページの再読み込みや表示設定の変更が必要なときは、その場のボタンで操作できるように変更
- ポップアップの有効/無効の行全体を押して切り替えられるように変更し、ハイコントラスト表示でもオン/オフを見分けられるように修正
- ポップアップのカラーパレットを「ブラック → DarkBlue」の見本に変更し、言語選択を下部へ移動
- お問い合わせフォームを通常のタブで開くように変更（確認コードのメールを見に行っても入力が消えません）
- プライバシーポリシーの、お問い合わせの認証情報の保存先と保持期間の記載を実際の動作に合わせて訂正
- お問い合わせの送信時に、ブラウザ・OS の種類と版、CPU アーキテクチャを添付するように変更（添付する内容は送信ボタンの下に表示します。Firefox では許可した場合だけ添付します）

## [1.0.59] — Git 記録日: 2026-12-11

- ポップアップ下部の「評価をお願いします」ボタンから星（★★★★★）の装飾を外し、お問い合わせ部品の配色と余白を調整
- テーマの切り替えが異常に繰り返されて自動処理が止まった後でも、ポップアップで OFF にすればテーマが外れるように修正
- お問い合わせフォームの製品名が「__MSG_appName__」と表示される問題を修正

## [1.0.58] — Git 記録日: 2026-11-16

- 表示言語を日本語のほか、英語・簡体字中国語・繁体字中国語・韓国語・スペイン語・フランス語・ドイツ語・ポルトガル語（ブラジル）の9言語に対応（ブラウザの表示言語に合わせて切り替わり、拡張機能内でも切り替え可能）
- アイコンをガラス調の新しいデザインに変更
- ストア掲載の説明文と画像を9言語分用意

## [1.0.57] — Git 記録日: 2026-11-11

- X のチャット画面の背景やメニュー、新規チャットのダイアログにも DarkBlue 配色を適用。

## [1.0.56] — Git 記録日: 2026-10-31

- 利用者が直接操作する機能に変更はありません。

## [1.0.55] — Git 記録日: 2026-10-27

- X の通常要素の属性操作をテーマ変換の対象から外し、ページ側の CSP 違反が拡張機能の処理を発生元として記録される状態を改善。
- お問い合わせ共通部品を 1.0.8 へ更新し、開発・配布用の依存関係と CI を更新。
- Chrome／Firefox の提出前に、最終パッケージのバージョンと同梱内容を照合する処理を追加。
- ストア掲載画像の生成を出力先の明示指定に変更し、生成記法と未使用変数を整理。

## [1.0.54] — Git 記録日: 2026-10-22

- 通話画面の背景・カード・メニューにも DarkBlue 配色を適用。画面遷移・再読み込み・ON/OFF 切り替えにも追従。
- 設定スイッチの名前とキーボード操作時のフォーカス表示を改善。
- テーマ変更の監視処理と Chrome／Firefox の配布処理を整理し、開発用の依存関係を更新。

## [1.0.53] — Git 記録日: 2026-09-12

- ライトテーマへ切り替えた際の再適用の繰り返しを防ぎ、ダークテーマへ戻したときに正常に適用できるよう修正。
- ページの初期表示や戻る・進むで、古い設定の読込結果が最新の ON/OFF 操作を上書きする問題を修正。
- 設定画面は設定の読込後にスイッチを操作可能にし、読込失敗時にはエラーを表示。
- お問い合わせ送信のタイムアウトと再試行時の重複防止を改善。

## [1.0.52] — Git 記録日: 2026-08-30

- 問い合わせ共通部品をパッケージ同期へ移行する

出典: [版の記録](https://github.com/1llum1n4t1s/DarkBlueThemeX/commit/23e5f42e2f24c4ed1fe867b259e31afe73a72a79) / [変更差分](https://github.com/1llum1n4t1s/DarkBlueThemeX/compare/af9e4a1e4eef2ce49b7d3b512a76cfb1fc7f52a0...23e5f42e2f24c4ed1fe867b259e31afe73a72a79)。

## [1.0.51] — Git 記録日: 2026-08-28

- 問い合わせ権限とテーマ復元を改善する
- 依存関係を更新: sharp 0.35.4
- プライバシーポリシーにお問い合わせフォームの取り扱いを追記
- 設定画面に Kagayoi Support のお問い合わせフォームを追加

出典: [版の記録](https://github.com/1llum1n4t1s/DarkBlueThemeX/commit/af9e4a1e4eef2ce49b7d3b512a76cfb1fc7f52a0) / [変更差分](https://github.com/1llum1n4t1s/DarkBlueThemeX/compare/ce8b0f28b4d3e336692225869d7ef92b6fa16ac0...af9e4a1e4eef2ce49b7d3b512a76cfb1fc7f52a0)。

## [1.0.50] — Git 記録日: 2026-08-09

- SPA遷移検出とアイコン生成失敗握りつぶしを修正、プライバシー文書を実態に合わせる
- ランディングページを追加

出典: [版の記録](https://github.com/1llum1n4t1s/DarkBlueThemeX/commit/ce8b0f28b4d3e336692225869d7ef92b6fa16ac0) / [変更差分](https://github.com/1llum1n4t1s/DarkBlueThemeX/compare/43fec5cc216dc53e1cef324afa61892d103b3126...ce8b0f28b4d3e336692225869d7ef92b6fa16ac0)。

## [1.0.49] — Git 記録日: 2026-07-29

- ページがインラインで設定する配色モードを正しく検出し、拡張機能を無効にしたときに X 本来の Dim 設定を上書きしないよう修正。

出典: [版の記録](https://github.com/1llum1n4t1s/DarkBlueThemeX/commit/43fec5cc216dc53e1cef324afa61892d103b3126) / [変更差分](https://github.com/1llum1n4t1s/DarkBlueThemeX/compare/08e0fca6b9943e5e7ef99881e9227e830af9ba07...43fec5cc216dc53e1cef324afa61892d103b3126)。

## [1.0.48] — Git 記録日: 2026-07-27

- 拡張機能の配布・検証に使う依存関係と CI を更新し、推移的依存の既知の脆弱性へ対応。

出典: [版の記録](https://github.com/1llum1n4t1s/DarkBlueThemeX/commit/08e0fca6b9943e5e7ef99881e9227e830af9ba07) / [変更差分](https://github.com/1llum1n4t1s/DarkBlueThemeX/compare/f0dec73260533dc3e5ae76ed7337ce05a5b15c2d...08e0fca6b9943e5e7ef99881e9227e830af9ba07)。

## [1.0.47] — Git 記録日: 2026-06-27

- Brave で OOM・初期ロード未完を起こす data-theme 無限フリップを修正
- theme-color meta の X 新方式（media別複数meta + JS動的貼替）に追従

出典: [版の記録](https://github.com/1llum1n4t1s/DarkBlueThemeX/commit/f0dec73260533dc3e5ae76ed7337ce05a5b15c2d) / [変更差分](https://github.com/1llum1n4t1s/DarkBlueThemeX/compare/bfba6eb8a2e8c60e62cf634b94c994fff616b4f4...f0dec73260533dc3e5ae76ed7337ce05a5b15c2d)。

## [1.0.46] — Git 記録日: 2026-06-16

- 設定の読み書きに失敗した場合の処理と、ページ復元時のテーマ適用を改善。依存管理を pnpm へ移行。

出典: [版の記録](https://github.com/1llum1n4t1s/DarkBlueThemeX/commit/bfba6eb8a2e8c60e62cf634b94c994fff616b4f4) / [変更差分](https://github.com/1llum1n4t1s/DarkBlueThemeX/compare/5e744e8c8127d1c65eaf92faa3681fc3e365df6c...bfba6eb8a2e8c60e62cf634b94c994fff616b4f4)。

## [1.0.45] — Git 記録日: 2026-05-27

- Firefox AMO 対応

出典: [版の記録](https://github.com/1llum1n4t1s/DarkBlueThemeX/commit/5e744e8c8127d1c65eaf92faa3681fc3e365df6c) / [変更差分](https://github.com/1llum1n4t1s/DarkBlueThemeX/compare/f39935099aa9b13446974322263cea10ed418781...5e744e8c8127d1c65eaf92faa3681fc3e365df6c)。

## [1.0.44] — Git 記録日: 2026-05-08

- 投稿画面の黒背景をDarkBlueに修正

出典: [版の記録](https://github.com/1llum1n4t1s/DarkBlueThemeX/commit/f39935099aa9b13446974322263cea10ed418781) / [変更差分](https://github.com/1llum1n4t1s/DarkBlueThemeX/compare/9adf5c1c8e0c6037b57411d3eb30551f51ccdb26...f39935099aa9b13446974322263cea10ed418781)。

## [1.0.43] — Git 記録日: 2026-05-08

- 無効時でも _lastColorScheme キャッシュを更新するよう修正
- レガシー data-theme フローで無効化時に dark を復元するよう修正
- 拡張機能の data-theme="dim" が color-scheme 変化をマスクする問題を修正
- X の data-theme 属性廃止に対応し color-scheme ベースのテーマ検出を追加
- package-lock.json を chrome-webstore-upload-cli 追加に同期

出典: [版の記録](https://github.com/1llum1n4t1s/DarkBlueThemeX/commit/9adf5c1c8e0c6037b57411d3eb30551f51ccdb26) / [変更差分](https://github.com/1llum1n4t1s/DarkBlueThemeX/compare/2d8ea533701bfbdd60b1d78fa4c4512910fa923a...9adf5c1c8e0c6037b57411d3eb30551f51ccdb26)。

## [1.0.42] — Git 記録日: 2026-04-19

- setAttribute intercept を MAIN world に分離・CI サプライチェーン強化
- アイコン生成を Node.js (sharp) に統一

出典: [版の記録](https://github.com/1llum1n4t1s/DarkBlueThemeX/commit/2d8ea533701bfbdd60b1d78fa4c4512910fa923a) / [変更差分](https://github.com/1llum1n4t1s/DarkBlueThemeX/compare/962d362b5cc9c2c8141b979786dd47f8d7c81ed7...2d8ea533701bfbdd60b1d78fa4c4512910fa923a)。

## [1.0.41] — Git 記録日: 2026-04-18

- docs+chore: CLAUDE.md 更新・ディレクトリ再編・package.json 追加 (#1)
- Chrome Web Store 自動公開ワークフローを追加

出典: [版の記録](https://github.com/1llum1n4t1s/DarkBlueThemeX/commit/962d362b5cc9c2c8141b979786dd47f8d7c81ed7) / [変更差分](https://github.com/1llum1n4t1s/DarkBlueThemeX/compare/c9f99da72b3e0a57436c1cd0f7847dbafdb0dad2...962d362b5cc9c2c8141b979786dd47f8d7c81ed7)。

## [1.0.40] — Git 記録日: 2026-04-01

- インラインスタイル修正をCSS属性セレクタ化・3秒周期スキャン廃止

出典: [版の記録](https://github.com/1llum1n4t1s/DarkBlueThemeX/commit/c9f99da72b3e0a57436c1cd0f7847dbafdb0dad2) / [変更差分](https://github.com/1llum1n4t1s/DarkBlueThemeX/compare/0430de831a1a3ee5e8919634852cc1ccc214cad7...c9f99da72b3e0a57436c1cd0f7847dbafdb0dad2)。

## [1.0.38] — Git 記録日: 2026-03-28

- FOUC対策CSS追加・setAttribute多重ラップ修正・popup async/await化・ホバー色修正・CLAUDE.md更新

出典: [版の記録](https://github.com/1llum1n4t1s/DarkBlueThemeX/commit/0430de831a1a3ee5e8919634852cc1ccc214cad7) / [変更差分](https://github.com/1llum1n4t1s/DarkBlueThemeX/compare/3bce579aa27f9a435553c6d5ef63224d0c0c7ecb...0430de831a1a3ee5e8919634852cc1ccc214cad7)。

## [1.0.36] — Git 記録日: 2026-03-20

- コード品質改善・バグ修正・CLAUDE.md更新

出典: [版の記録](https://github.com/1llum1n4t1s/DarkBlueThemeX/commit/3bce579aa27f9a435553c6d5ef63224d0c0c7ecb) / [変更差分](https://github.com/1llum1n4t1s/DarkBlueThemeX/compare/ddddb75efeb1794fa4570a362d4f5dcfe740563d...3bce579aa27f9a435553c6d5ef63224d0c0c7ecb)。

## [1.0.34] — Git 記録日: 2026-03-11

- コード簡素化・デッドコード削除

出典: [版の記録](https://github.com/1llum1n4t1s/DarkBlueThemeX/commit/ddddb75efeb1794fa4570a362d4f5dcfe740563d) / [変更差分](https://github.com/1llum1n4t1s/DarkBlueThemeX/compare/b9123e5bd9ec1c4ff2c50d76bc7cc844d461ba14...ddddb75efeb1794fa4570a362d4f5dcfe740563d)。

## [1.0.32] — Git 記録日: 2026-03-06

- deactivateTheme抽出・Observer最適化・CLAUDE.md更新

出典: [版の記録](https://github.com/1llum1n4t1s/DarkBlueThemeX/commit/b9123e5bd9ec1c4ff2c50d76bc7cc844d461ba14) / [変更差分](https://github.com/1llum1n4t1s/DarkBlueThemeX/compare/69cb46dc54d079de77efa9ce5101868d73871391...b9123e5bd9ec1c4ff2c50d76bc7cc844d461ba14)。

## [1.0.30] — Git 記録日: 2026-03-05

- 配布用のバージョン情報を更新。機能変更はありません。

出典: [版の記録](https://github.com/1llum1n4t1s/DarkBlueThemeX/commit/69cb46dc54d079de77efa9ce5101868d73871391) / [変更差分](https://github.com/1llum1n4t1s/DarkBlueThemeX/compare/f22ba3dda10a73f35a33c9c97a9abebc216604c3...69cb46dc54d079de77efa9ce5101868d73871391)。

## [1.0.27] — Git 記録日: 2026-03-05

- _suppressObserver廃止・スマートフィルタリング導入

出典: [版の記録](https://github.com/1llum1n4t1s/DarkBlueThemeX/commit/f22ba3dda10a73f35a33c9c97a9abebc216604c3) / [変更差分](https://github.com/1llum1n4t1s/DarkBlueThemeX/compare/0579188aa61491b908049afaf5829992e926c9ba...f22ba3dda10a73f35a33c9c97a9abebc216604c3)。

## [1.0.26] — Git 記録日: 2026-03-05

- .gitignoreにnul追加・バージョン更新

出典: [版の記録](https://github.com/1llum1n4t1s/DarkBlueThemeX/commit/0579188aa61491b908049afaf5829992e926c9ba) / [変更差分](https://github.com/1llum1n4t1s/DarkBlueThemeX/compare/d092658724c8dcc160ead9731de4896cf1f56afe...0579188aa61491b908049afaf5829992e926c9ba)。

## [1.0.22] — Git 記録日: 2026-03-05

- body style observer廃止 - ページロードブロック修正

出典: [版の記録](https://github.com/1llum1n4t1s/DarkBlueThemeX/commit/d092658724c8dcc160ead9731de4896cf1f56afe) / [変更差分](https://github.com/1llum1n4t1s/DarkBlueThemeX/compare/4b0b681fe795c1792e2d4addae5e90a78b6c88c7...d092658724c8dcc160ead9731de4896cf1f56afe)。

## [1.0.21] — Git 記録日: 2026-03-05

- body style observer振動防止・定期スキャン最適化

出典: [版の記録](https://github.com/1llum1n4t1s/DarkBlueThemeX/commit/4b0b681fe795c1792e2d4addae5e90a78b6c88c7) / [変更差分](https://github.com/1llum1n4t1s/DarkBlueThemeX/compare/03c6de3b190e08be1858f008a00719119c5747f9...4b0b681fe795c1792e2d4addae5e90a78b6c88c7)。

## [1.0.20] — Git 記録日: 2026-03-05

- inlineObserver削除によるページロード高速化

出典: [版の記録](https://github.com/1llum1n4t1s/DarkBlueThemeX/commit/03c6de3b190e08be1858f008a00719119c5747f9) / [変更差分](https://github.com/1llum1n4t1s/DarkBlueThemeX/compare/a4e51d1cc1a564846756240f0448b667d3ca178c...03c6de3b190e08be1858f008a00719119c5747f9)。

## [1.0.18] — Git 記録日: 2026-03-05

- v2: data-theme="dim"方式に移行しパフォーマンス大幅改善

出典: [版の記録](https://github.com/1llum1n4t1s/DarkBlueThemeX/commit/a4e51d1cc1a564846756240f0448b667d3ca178c) / [変更差分](https://github.com/1llum1n4t1s/DarkBlueThemeX/compare/8d03bd69d4a78e073579e5d76b6dcbcbfb53cb86...a4e51d1cc1a564846756240f0448b667d3ca178c)。

## [1.0.16] — Git 記録日: 2026-02-20

- 通知・メンション画面でアバターが背景に隠れる問題を修正し、サイドバーの配色適用を改善。
- 変更のないページの再走査を減らして負荷を軽減。

出典: [版の記録](https://github.com/1llum1n4t1s/DarkBlueThemeX/commit/8d03bd69d4a78e073579e5d76b6dcbcbfb53cb86) / [変更差分](https://github.com/1llum1n4t1s/DarkBlueThemeX/compare/28af8a69e41db5c12ccb6f975a589974a713d745...8d03bd69d4a78e073579e5d76b6dcbcbfb53cb86)。

## [1.0.2] — Git 記録日: 2026-02-19

- テーマ変更の監視・色判定・キャッシュを改善し、バックグラウンドタブの処理負荷を削減。
- 初回読み込み時の誤った配色適用と、無効化後の色の復元を改善。

出典: [版の記録](https://github.com/1llum1n4t1s/DarkBlueThemeX/commit/28af8a69e41db5c12ccb6f975a589974a713d745) / [変更差分](https://github.com/1llum1n4t1s/DarkBlueThemeX/compare/fcf64207de46f63cee13c9e725d4cc21cca9cc40...28af8a69e41db5c12ccb6f975a589974a713d745)。

## [1.0.0] — Git 記録日: 2026-02-18

- X の黒いダークテーマを DarkBlue（Dim）の配色へ置き換える拡張機能を追加。ポップアップから切り替え可能。

出典: [版の記録](https://github.com/1llum1n4t1s/DarkBlueThemeX/commit/fcf64207de46f63cee13c9e725d4cc21cca9cc40)。
