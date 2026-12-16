'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.resolve(__dirname, '..');
const supportOrigin = 'https://support.kagayoi.com/*';
const supportPage = 'chrome-extension://test/src/support/contact.html';
const optionalData = [
  'personallyIdentifyingInfo',
  'authenticationInfo',
  'personalCommunications',
  'technicalAndInteraction',
];
const popupSource = fs.readFileSync(path.join(root, 'src/popup/popup.js'), 'utf8');
// vm では動的 import を使えないため、共通フォームの読込だけを置き換える
const contactSource = fs.readFileSync(path.join(root, 'src/support/contact.js'), 'utf8')
  .replace("import('../shared/kagayoi-support-popup.js')", 'Promise.resolve()');
const popupHtml = fs.readFileSync(path.join(root, 'src/popup/popup.html'), 'utf8');
const toggleStartsDisabled = /<input(?=[^>]*\bid="toggleSwitch")(?=[^>]*\bdisabled\b)[^>]*>/.test(popupHtml);
const enMessages = readJson('_locales/en/messages.json');
const chromeManifest = readJson('manifest.json');
const firefoxManifest = readJson('manifest.firefox.json');

function readJson(relativePath) {
  return JSON.parse(fs.readFileSync(path.join(root, relativePath), 'utf8'));
}

function verifyManifestContracts() {
  assert(!chromeManifest.host_permissions.includes(supportOrigin), 'Chrome の必須ホスト権限に Support API を含めないこと');
  assert(chromeManifest.optional_host_permissions.includes(supportOrigin), 'Chrome の任意ホスト権限に Support API を含めること');
  assert(!firefoxManifest.host_permissions.includes(supportOrigin), 'Firefox の必須ホスト権限に Support API を含めないこと');
  assert(firefoxManifest.optional_host_permissions.includes(supportOrigin), 'Firefox の任意ホスト権限に Support API を含めること');
  assert.deepEqual(
    firefoxManifest.browser_specific_settings.gecko.data_collection_permissions,
    { required: ['none'], optional: optionalData },
    'Firefox の問い合わせデータは任意同意として宣言すること',
  );
}

/**
 * popup.js が使う Localizer の最小スタブ。実物 (src/shared/ui-localizer.js) の動作は
 * Kagayoi.Support 側の正本テストで検証済みのため、ここでは en 辞書の引き当てだけを再現する。
 */
function fakeLocalizer(messages) {
  return {
    ready: Promise.resolve(),
    applyDocumentLang() {},
    ensureFresh: async () => undefined,
    localizeDocument() {},
    mountLanguageSelect() {},
    t: (key, _subs, fallback = '') => messages[key]?.message || fallback,
  };
}

function fakeElement() {
  const listeners = new Map();
  const attributes = new Map();
  const classes = new Set();
  return {
    listeners,
    attributes,
    classes,
    checked: false,
    disabled: false,
    hidden: false,
    textContent: '',
    classList: {
      add(...names) { for (const name of names) classes.add(name); },
      remove(...names) { for (const name of names) classes.delete(name); },
    },
    addEventListener(type, listener) { listeners.set(type, listener); },
    setAttribute(name, value) { attributes.set(name, String(value)); },
  };
}

async function runPopupScenario({
  manifest,
  tabResponse = null,
  tabResponses = tabResponse ? [tabResponse] : null, // 照会ごとの応答。最後の値を繰り返す。null は応答なし
  clickSupport = true,
  storageGet = async (defaults) => defaults,
  storageSet = async () => undefined,
  onInitializationStarted = null,
}) {
  const ids = new Map([
    ['toggleSwitch', fakeElement()],
    ['toggleLabel', fakeElement()],
    ['statusDot', fakeElement()],
    ['statusMessage', fakeElement()],
    ['statusHelp', fakeElement()],
    ['statusAction', fakeElement()],
    ['debugDetails', fakeElement()],
    ['debugLine', fakeElement()],
    ['debugCopy', fakeElement()],
    ['versionLabel', fakeElement()],
    ['supportButton', fakeElement()],
    ['supportStatus', fakeElement()],
  ]);
  ids.get('toggleSwitch').disabled = toggleStartsDisabled;
  const pageListeners = new Map();
  const openedTabs = [];
  const reloadedTabs = [];
  let stateRequests = 0;

  const api = {
    runtime: { getManifest: () => manifest, getURL: (file) => `chrome-extension://test/${file}` },
    storage: {
      sync: {
        get: storageGet,
        set: storageSet,
      },
    },
    tabs: {
      query: async () => tabResponses ? [{ id: 1, url: 'https://x.com/home' }] : [],
      sendMessage: async () => {
        const response = tabResponses[Math.min(stateRequests, tabResponses.length - 1)];
        stateRequests += 1;
        if (!response) throw new Error('Receiving end does not exist');
        return response;
      },
      create: async ({ url }) => { openedTabs.push(url); },
      reload: async (id) => { reloadedTabs.push(id); },
    },
  };

  const document = {
    addEventListener(type, listener) { pageListeners.set(type, listener); },
    getElementById(id) { return ids.get(id) ?? null; },
  };

  const context = {
    chrome: api,
    Localizer: fakeLocalizer(enMessages),
    console,
    document,
    setTimeout: (callback) => setImmediate(callback), // 照会の間隔を待たない
    URL,
  };

  vm.runInNewContext(popupSource, context, { filename: 'src/popup/popup.js' });
  const initialization = pageListeners.get('DOMContentLoaded')();
  onInitializationStarted?.(ids);
  await initialization;
  await new Promise((resolve) => setImmediate(resolve));

  const supportButton = ids.get('supportButton');
  assert.equal(typeof supportButton.listeners.get('click'), 'function', '問い合わせボタンを初期化すること');
  if (clickSupport) await supportButton.listeners.get('click')();

  return {
    openedTabs,
    reloadedTabs,
    statusAction: ids.get('statusAction'),
    statusHelp: ids.get('statusHelp'),
    toggleSwitch: ids.get('toggleSwitch'),
    toggleLabel: ids.get('toggleLabel').textContent,
    statusMessage: ids.get('statusMessage').textContent,
    currentStatus: () => ids.get('statusMessage').textContent,
    statusClasses: ids.get('statusDot').classes,
  };
}

/** タブの状態ごとに、表示と次の操作を検証する */
async function verifyTabStates() {
  const run = (tabResponses) => runPopupScenario({
    manifest: chromeManifest, clickSupport: false, tabResponses,
  });
  const black = {
    enabled: true, isBlackTheme: true, isDarkBlueApplied: false, isOfficialDim: false, theme: 'dark', hasGuard: false,
  };
  const applied = { ...black, isDarkBlueApplied: true, theme: 'dim', hasGuard: true };

  const switching = await run([black, black, applied]);
  assert.equal(switching.statusMessage, enMessages.statusActive.message, '適用中なら照会し直して適用後の状態を表示すること');
  assert(switching.statusClasses.has('active'));
  assert.equal(switching.statusAction.hidden, true);

  const stuck = await run([black]);
  assert.equal(stuck.statusMessage, enMessages.statusReloadNeeded.message, '適用中のまま期限を過ぎたら再読み込みを案内すること');

  // 初回の照会（4回）には応答せず、再読み込み後に適用済みになる
  const stale = await run([null, null, null, null, null, applied]);
  assert.equal(stale.statusMessage, enMessages.statusReloadNeeded.message, 'X のタブが応答しなければ再読み込みを案内すること');
  assert(stale.statusClasses.has('attention'));
  assert.equal(stale.statusAction.hidden, false);
  await stale.statusAction.listeners.get('click')();
  assert.deepEqual(stale.reloadedTabs, [1], '再読み込みボタンで現在のタブを再読み込みすること');
  assert.equal(stale.currentStatus(), enMessages.statusActive.message, '再読み込み後の状態を表示すること');

  const disabled = await run([{ ...black, enabled: false }]);
  assert.equal(disabled.statusMessage, enMessages.statusDisabled.message);
  assert(disabled.statusClasses.has('inactive'));

  const light = await run([{ ...black, isBlackTheme: false, theme: 'light' }]);
  assert.equal(light.statusMessage, enMessages.statusNotDark.message);
  assert.equal(light.statusHelp.textContent, enMessages.statusNotDarkHelp.message);
  assert(light.statusClasses.has('attention'));
  await light.statusAction.listeners.get('click')();
  assert.deepEqual(light.openedTabs, ['https://x.com/settings/display'], 'X の表示設定を開けること');
}

/** 問い合わせページを開いた状態を再現する。granted は権限の現在値、answer は許可画面への回答 */
async function openContactPage({ manifest, exposeBrowser = false, granted, answer = true }) {
  const ids = new Map(['permissionGate', 'permissionButton', 'permissionStatus', 'formHost', 'loadError']
    .map((id) => [id, fakeElement()]));
  const forms = [];
  ids.get('formHost').append = (form) => forms.push(form);
  const state = { granted };
  const checks = [];
  const requests = [];
  let onRemoved = null;
  let onReady = null;
  const api = {
    runtime: { getManifest: () => manifest },
    permissions: {
      contains: async (query) => { checks.push(JSON.parse(JSON.stringify(query))); return state.granted; },
      request: async (query) => { requests.push(JSON.parse(JSON.stringify(query))); state.granted = answer; return answer; },
      onRemoved: { addListener(listener) { onRemoved = listener; } },
    },
  };
  const context = {
    chrome: api,
    Localizer: fakeLocalizer(enMessages),
    document: {
      addEventListener(type, listener) { onReady = listener; },
      getElementById: (id) => ids.get(id) ?? null,
      createElement: () => fakeElement(),
    },
  };
  if (exposeBrowser) context.browser = api;
  vm.runInNewContext(contactSource, context, { filename: 'src/support/contact.js' });
  await onReady();

  return {
    checks,
    requests,
    forms,
    status: ids.get('permissionStatus'),
    showsForm: () => !ids.get('formHost').hidden && ids.get('permissionGate').hidden,
    showsGate: () => ids.get('formHost').hidden && !ids.get('permissionGate').hidden,
    allow: () => ids.get('permissionButton').listeners.get('click')(),
    revoke: async () => { state.granted = false; await onRemoved(); },
  };
}

/** 問い合わせページが、必要な権限のそろったときだけフォームを表示することを検証する */
async function verifyContactPage() {
  const environments = [
    { manifest: chromeManifest, expected: { origins: [supportOrigin] } },
    { manifest: firefoxManifest, exposeBrowser: true, expected: { data_collection: optionalData, origins: [supportOrigin] } },
  ];
  for (const { expected, ...environment } of environments) {
    const page = await openContactPage({ ...environment, granted: false });
    assert.deepEqual(page.checks, [expected], '必要な権限をすべて確かめること');
    assert.deepEqual(page.requests, [], '許可ボタンを押すまで権限を要求しないこと');
    assert(page.showsGate(), '未許可なら許可ボタンを表示すること');
    assert.equal(page.forms.length, 0, '未許可ならフォームを作らないこと');

    await page.allow();
    assert.deepEqual(page.requests, [expected], '許可ボタンで必要な権限をすべて要求すること');
    assert(page.showsForm(), '許可後にフォームを表示すること');

    await page.revoke();
    assert(page.showsGate(), '許可を取り消されたらフォームを隠すこと');
    await page.allow();
    assert(page.showsForm());
    assert.equal(page.forms.length, 1, '入力を残すため、フォームを作り直さないこと');
  }

  const denied = await openContactPage({ manifest: chromeManifest, granted: false, answer: false });
  await denied.allow();
  assert(denied.showsGate(), '拒否されたらフォームを表示しないこと');
  assert.equal(denied.status.textContent, enMessages.supportPermissionDenied.message);

  const granted = await openContactPage({ manifest: chromeManifest, granted: true });
  assert(granted.showsForm(), '許可済みならすぐフォームを表示すること');
  assert.deepEqual(granted.requests, []);
}

/** 切り替え後の状態更新と、直後の保存失敗の表示が古い照会で消えないことを検証する */
async function verifyToggle() {
  const response = {
    enabled: false, isBlackTheme: true, isDarkBlueApplied: false, isOfficialDim: false, theme: 'dark', hasGuard: false,
  };
  const settle = async () => {
    for (let i = 0; i < 10; i += 1) await new Promise((resolve) => setImmediate(resolve));
  };
  let failing = false;
  const popup = await runPopupScenario({
    manifest: chromeManifest,
    clickSupport: false,
    tabResponses: [{ ...response, enabled: true, isDarkBlueApplied: true, theme: 'dim' }, response],
    storageSet: async () => { if (failing) throw new Error('quota'); },
  });
  const toggle = async (checked) => {
    popup.toggleSwitch.checked = checked;
    await popup.toggleSwitch.listeners.get('change')();
  };
  assert.equal(popup.currentStatus(), enMessages.statusActive.message);

  await toggle(false);
  await settle();
  assert.equal(popup.currentStatus(), enMessages.statusDisabled.message, '切り替え後に状態を更新すること');

  await toggle(true); // 保存に成功し、状態の照会が予約される
  failing = true;
  await toggle(false);
  await settle();
  assert.equal(popup.currentStatus(), enMessages.statusSettingsSaveFailed.message, '保存失敗の表示を古い照会で消さないこと');
  assert.equal(popup.toggleSwitch.checked, true, '保存に失敗したら切り替え前に戻すこと');
}

async function main() {
  verifyManifestContracts();
  assert.equal(toggleStartsDisabled, true, '設定の読込前からトグルを無効にすること');

  // popup の代役は permissions を持たない。Firefox では許可画面の操作で popup が閉じるため、popup から要求しないこと
  const chromeGranted = await runPopupScenario({ manifest: chromeManifest });
  assert.deepEqual(chromeGranted.openedTabs, [supportPage], '問い合わせボタンで問い合わせページを開くこと');
  assert.equal(chromeGranted.toggleSwitch.disabled, false, '設定の読込成功後はトグルを有効にすること');
  assert.equal(
    typeof chromeGranted.toggleSwitch.listeners.get('change'),
    'function',
    '設定の読込成功後はトグル変更を購読すること',
  );

  const storageFailure = await runPopupScenario({
    manifest: chromeManifest,
    clickSupport: false,
    storageGet: async () => { throw new Error('storage unavailable'); },
    onInitializationStarted(ids) {
      assert.equal(ids.get('toggleSwitch').disabled, true, '設定の読込中はトグルを無効にすること');
    },
  });
  assert.equal(storageFailure.toggleSwitch.disabled, true, '設定の読込失敗後もトグルを無効に保つこと');
  assert.equal(
    storageFailure.toggleSwitch.listeners.has('change'),
    false,
    '設定の読込失敗時はトグル変更を購読しないこと',
  );
  assert.equal(storageFailure.statusMessage, enMessages.statusSettingsLoadFailed.message);
  assert.equal(storageFailure.toggleLabel, enMessages.toggleUnknown.message, '読込失敗時に有効・無効を断定しないこと');
  assert(storageFailure.statusClasses.has('error'), '設定の読込失敗をエラー状態として表示すること');
  assert.equal(storageFailure.statusAction.hidden, false, '設定の読込失敗時は再試行ボタンを表示すること');
  assert.equal(storageFailure.statusAction.textContent, enMessages.actionRetry.message);

  const officialDim = await runPopupScenario({
    manifest: chromeManifest,
    clickSupport: false,
    tabResponse: {
      enabled: false,
      isBlackTheme: false,
      isDarkBlueApplied: false,
      isOfficialDim: true,
      theme: 'dim',
      hasGuard: false,
    },
  });
  assert.equal(officialDim.statusMessage, enMessages.statusOfficialDim.message);
  assert(officialDim.statusClasses.has('info'), 'X 公式 Dim は情報状態として表示すること');

  await verifyTabStates();
  await verifyContactPage();
  await verifyToggle();

  console.log('✅ popup 契約一致 (初期設定読込 / Chrome optional host / Firefox optional data / タブ状態の表示)');
}

main().catch((error) => {
  console.error(`❌ お問い合わせ権限契約エラー: ${error.message}`);
  process.exitCode = 1;
});
