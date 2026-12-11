# Bun依存の脆弱性検出

依存の固定復元は `bun run deps` を使う。lock欠落・破損を拒否し、`[run] bun=true` 経由で依存のpostinstallまでBunで実行する。Node.jsがあるPCでも通常の `bun install` を直接使う経路へ戻さない。

ローカルでは `bun audit` でlock全体を監査できる。Dependabotの更新PRでは、Dependency validationで公開時と同じ照合スクリプトを使い、Chrome ZIPとFirefox XPIの版・構成・内容を検証してからFirefoxのlintを実行する。

依存の安全性は `bun --bun run test:dependencies` で実際の web-ext → addons-linter が使う deepmerge を検証する。CVE-2026-93753（GHSA-gcqx-w48m-w2h4）は公式修正版が未公開のため、`patches/deepmerge@4.3.1.patch` で own データ属性として書き込み、戻り値の prototype 汚染を防ぐ暫定対応を行う。公式修正版が出たらパッチを置換する。版に基づく `bun audit` の deepmerge 警告は残るため、監査成功とは扱わない。minimatch は 11.0.12 以降、関連する multimatch は 8 系へ固定し、ESLint の eslintrc / config-array へ ESM named import 互換パッチを適用する。web-ext は 10.9.0 で FileFilter に windowsPathsNoEscape を渡す修正が公式に入ったため、互換パッチは使わない。cross-spawn 7 系は 7.1.2 以降、css-what は 8.1.0 以降へ override で固定する。node-forge は公式修正版 1.4.4 を使用する。
