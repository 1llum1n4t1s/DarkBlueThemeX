# Chrome 起動時のプロファイルシード

Chrome を起動するスクリプト（puppeteer.launch・chrome-launcher・直接起動）を足すときは、起動前に user-data-dir の `Local State` へ `{"password_manager":{"os_password_blank":false,"os_password_last_changed":"9223372036854775000"}}` を書く。

- 理由: Windows の Chromium は新規プロファイルごとに空パスワードで LogonUser を呼び（`CheckBlankPasswordWithPrefs`）、ログオン失敗（Security 4625）として数えられるため、並列・連続起動で Windows アカウントがロックされる（2026-11-15 実害）。
- userDataDir 未指定の起動は作らず、`webstore/vitrina/lib/capture.mjs` の `seedChromeProfile` と同等の処理を先に呼ぶ（一時プロファイルは %TEMP% 配下）。`webstore/vitrina/` は対策済み。
