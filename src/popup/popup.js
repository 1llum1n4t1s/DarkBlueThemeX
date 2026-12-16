'use strict';

// <html lang> を同期で合わせる（Kagayoi フッターは module で遅延実行され、実行前にこの lang を読む）
Localizer.applyDocumentLang();

/** 表示文言を選択中の言語で取得する（fallback は英語。キー欠落時にだけ見える） */
const t = (key, fallback) => Localizer.t(key, undefined, fallback);

// 注意: 以下の2リテラル (STORAGE_KEY / MSG_GET_STATE) は src/content.js の同名定数と完全同期。
// Chrome 拡張のコンテキスト分離で共有モジュール不可。変更時は両ファイル同時更新必須。
// CI: scripts/check-shared-literals.js が値の一致を機械検証する (行番号併記は行ズレで腐るため廃止)。
const STORAGE_KEY = 'darkblue_enabled'; // content.js の同名定数と一致
const MSG_GET_STATE = 'darkblue:getState'; // content.js の同名定数と一致
const SUPPORT_PAGE = 'src/support/contact.html';
const X_DISPLAY_SETTINGS_URL = 'https://x.com/settings/display';

// タブの状態が落ち着くまで問い合わせ直す間隔と回数
const POLL_INTERVAL_MS = 250;
const POLL_LIMIT_NO_RESPONSE = 4; // 約1秒。拡張の導入・更新前から開いているタブは応答しない
const POLL_LIMIT_APPLYING = 12;   // 約3秒
const POLL_LIMIT_RELOADING = 60;  // 約15秒。再読み込みの完了待ち

// DOM要素キャッシュ
let _toggleSwitch = null;
let _toggleLabel = null;
let _statusDot = null;
let _statusMsg = null;
let _statusHelp = null;
let _statusAction = null;
let _debugDetails = null;
let _debugLine = null;
let _debugCopy = null;
let _supportButton = null;
let _supportStatus = null;

let _statusActionHandler = null;
let _queryToken = 0; // 後から始めた照会・保存だけが表示を更新できるようにする

function cacheElements() {
  _toggleSwitch = document.getElementById('toggleSwitch');
  _toggleLabel = document.getElementById('toggleLabel');
  _statusDot = document.getElementById('statusDot');
  _statusMsg = document.getElementById('statusMessage');
  _statusHelp = document.getElementById('statusHelp');
  _statusAction = document.getElementById('statusAction');
  _debugDetails = document.getElementById('debugDetails');
  _debugLine = document.getElementById('debugLine');
  _debugCopy = document.getElementById('debugCopy');
  _supportButton = document.getElementById('supportButton');
  _supportStatus = document.getElementById('supportStatus');

  // manifest.json からバージョンを動的に取得（ハードコード防止）
  const ver = document.getElementById('versionLabel');
  if (ver) ver.textContent = 'v' + chrome.runtime.getManifest().version;
}

/* --------------------------------------------------
   初期化
   -------------------------------------------------- */
document.addEventListener('DOMContentLoaded', async () => {
  // 保存済みの言語を読み込んでから静的文言を置換し、言語セレクトを組み立てる
  await Localizer.ready;
  await Localizer.ensureFresh(); // 拡張更新後に保存済み辞書を作り直す
  Localizer.localizeDocument();
  Localizer.mountLanguageSelect(document.getElementById('uiLanguage'));

  cacheElements();
  loadSupportFooter();
  _statusAction.addEventListener('click', () => _statusActionHandler?.());
  _debugCopy.addEventListener('click', onDebugCopy);
  _supportButton.addEventListener('click', onSupportClick);
  _supportButton.disabled = false;

  let result;
  try {
    result = await chrome.storage.sync.get({ [STORAGE_KEY]: true });
  } catch {
    _toggleLabel.textContent = t('toggleUnknown', 'Unknown');
    setStatus('error', t('statusSettingsLoadFailed', 'Could not load settings'), {
      action: { label: t('actionRetry', 'Retry'), run: () => location.reload() },
    });
    return;
  }
  applyToggleUI(result[STORAGE_KEY]);

  _toggleSwitch.addEventListener('change', onToggleChange);
  _toggleSwitch.disabled = false;
  await queryTabState();
});

/* --------------------------------------------------
   お問い合わせ
   -------------------------------------------------- */

/**
 * 共通フッターを読み込む。フッターは生成時に chrome.i18n.getMessage で文言（評価の案内など）を決めるため、
 * Localizer が getMessage を差し替える前（storage 読み込み前）に生成されると、ブラウザ言語の文言で固定されてしまう。
 * Localizer.ready の後に読み込むことで、選択した表示言語の文言にそろえる。
 */
async function loadSupportFooter() {
  try {
    await import('../shared/kagayoi-support-footer.js');
  } catch {
    // フッターが読み込めなくてもテーマ機能と問い合わせボタンには影響しない
  }
}

/**
 * 問い合わせページを通常のタブで開く。権限の要求もそのページで行う。
 * ポップアップは外側を押すと閉じて入力が消え、Firefox では許可画面の操作でも閉じて続きの処理が失われるため、
 * どちらもポップアップの中に置かない。
 */
async function onSupportClick() {
  try {
    await chrome.tabs.create({ url: chrome.runtime.getURL(SUPPORT_PAGE) });
  } catch {
    _supportStatus.textContent = t('supportLoadFailed', 'Could not load the contact feature.');
    _supportStatus.hidden = false;
  }
}

/* --------------------------------------------------
   トグル処理
   -------------------------------------------------- */
function applyToggleUI(enabled) {
  _toggleSwitch.checked = enabled;
  _toggleLabel.textContent = enabled ? t('toggleOn', 'Enabled') : t('toggleOff', 'Disabled');
}

async function onToggleChange() {
  const enabled = _toggleSwitch.checked;
  const token = ++_queryToken; // 切り替え前に始めた照会の結果で、これ以降の表示を上書きさせない
  // storage.sync.set → content.js の storage.onChanged が全タブで反応する。
  // sendMessage('darkblue:toggle') は二重発火の原因になるため廃止済み。
  try {
    await chrome.storage.sync.set({ [STORAGE_KEY]: enabled });
  } catch {
    // storage 障害 (quota 超過・コンテキスト失効等) → UI を実状態に戻し、失敗を伝える
    applyToggleUI(!enabled);
    setStatus('error', t('statusSettingsSaveFailed', 'Could not save settings. Try switching again'));
    return;
  }
  applyToggleUI(enabled);
  // 状態取得は少し遅延させ、content.js の再評価が完了してから問い合わせる（その間に切り替え直されたら取りやめる）
  setTimeout(() => { if (token === _queryToken) queryTabState().catch(() => {}); }, 50);
}

/* --------------------------------------------------
   ステータス表示
   -------------------------------------------------- */

/** タブが X のドメインかどうか判定 */
function isXTab(tab) {
  try {
    const host = new URL(tab?.url || '').hostname.replace(/^www\./, '');
    return host === 'x.com' || host === 'twitter.com';
  } catch {
    return false;
  }
}

/** content script の状態を取得する。応答が無ければ null */
async function requestTabState(tabId) {
  try {
    return await chrome.tabs.sendMessage(tabId, { type: MSG_GET_STATE }) || null;
  } catch {
    return null;
  }
}

function isApplying(state) {
  return Boolean(state.isBlackTheme && state.enabled && !state.isDarkBlueApplied && !state.isOfficialDim);
}

/**
 * 現在のタブの状態を表示する。応答なし・適用中の間は間隔を空けて問い合わせ直し、
 * 期限を過ぎても落ち着かなければ再読み込みを案内する。
 */
async function queryTabState({ reloading = false } = {}) {
  const token = ++_queryToken;

  for (let attempt = 1; ; attempt += 1) {
    const tab = await getActiveTab();
    if (token !== _queryToken) return;
    if (!tab || !isXTab(tab)) {
      setStatus('inactive', t('statusOpenXPage', 'Open an X page'));
      setDebug(null);
      return;
    }

    const state = await requestTabState(tab.id);
    if (token !== _queryToken) return;
    if (state) handleStateResponse(state);
    if (state && !isApplying(state)) return;

    const limit = reloading ? POLL_LIMIT_RELOADING : state ? POLL_LIMIT_APPLYING : POLL_LIMIT_NO_RESPONSE;
    if (attempt >= limit) {
      showReloadGuide(tab.id);
      return;
    }
    await new Promise((resolve) => setTimeout(resolve, POLL_INTERVAL_MS));
    if (token !== _queryToken) return;
  }
}

function showReloadGuide(tabId) {
  setStatus('attention', t('statusReloadNeeded', 'Reload this page to apply the theme'), {
    action: { label: t('actionReload', 'Reload'), run: () => reloadTab(tabId) },
  });
}

async function reloadTab(tabId) {
  _queryToken += 1;
  setStatus('busy', t('statusReloading', 'Reloading…'));
  try {
    await chrome.tabs.reload(tabId);
    await queryTabState({ reloading: true });
  } catch {
    showReloadGuide(tabId);
  }
}

function handleStateResponse(response) {
  const { isDarkBlueApplied, isOfficialDim, enabled, theme, hasGuard } = response;

  if (isDarkBlueApplied) {
    setStatus('active', t('statusActive', 'DarkBlue theme applied'));
  } else if (isOfficialDim) {
    setStatus('info', t('statusOfficialDim', "Using X's official Dim theme"));
  } else if (!enabled) {
    setStatus('inactive', t('statusDisabled', 'DarkBlue theme is disabled'));
  } else if (isApplying(response)) {
    setStatus('busy', t('statusBlackApplying', 'Switching to DarkBlue…'));
  } else {
    setStatus('attention', t('statusNotDark', "X's background is not set to \"Lights out\""), {
      help: t('statusNotDarkHelp', 'In X\'s display settings, set the background to "Lights out" and it will turn into DarkBlue.'),
      action: {
        label: t('actionOpenDisplaySettings', "Open X's display settings"),
        run: () => { chrome.tabs.create({ url: X_DISPLAY_SETTINGS_URL }).catch(() => {}); },
      },
    });
  }

  // 診断用: 問い合わせに写してもらえるよう、版・data-theme・GUARD_CLASS の有無を折りたたみに表示する
  setDebug(`v${chrome.runtime.getManifest().version} / data-theme: ${theme ?? '(none)'} / guard: ${hasGuard ? 'on' : 'off'}`);
}

/* --------------------------------------------------
   ヘルパー
   -------------------------------------------------- */

/**
 * 状態表示を更新する。type は active（適用中）/ info（案内）/ inactive（対象外・無効）/
 * busy（処理中）/ attention（利用者の操作が必要）/ error（失敗）。
 */
function setStatus(type, message, { help = '', action = null } = {}) {
  _statusDot.classList.remove('active', 'info', 'inactive', 'busy', 'attention', 'error');
  _statusDot.classList.add(type);
  // 照会を繰り返す間に同じ文言を入れ直すと、読み上げが重なる
  if (_statusMsg.textContent !== message) _statusMsg.textContent = message;
  _statusHelp.textContent = help;
  _statusHelp.hidden = !help;
  _statusActionHandler = action?.run ?? null;
  _statusAction.textContent = action?.label ?? '';
  _statusAction.hidden = !action;
}

function setDebug(text) {
  _debugLine.textContent = text || '';
  _debugDetails.hidden = !text;
}

async function onDebugCopy() {
  try {
    await navigator.clipboard.writeText(_debugLine.textContent);
    _debugCopy.textContent = t('debugCopied', 'Copied');
  } catch {
    _debugCopy.textContent = t('debugCopyFailed', 'Could not copy');
  }
  setTimeout(() => { _debugCopy.textContent = t('debugCopy', 'Copy'); }, 2000);
}

async function getActiveTab() {
  const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
  return tabs?.[0] ?? null;
}
