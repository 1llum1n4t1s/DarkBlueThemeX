'use strict';

// <html lang> を同期で合わせる（問い合わせフォームは生成時にこの lang から表示言語を決める）
Localizer.applyDocumentLang();

const SUPPORT_ORIGIN = 'https://support.kagayoi.com/*';
const SUPPORT_PRODUCT_ID = 'darkblue-theme-x';

/** 表示文言を選択中の言語で取得する（fallback は英語。キー欠落時にだけ見える） */
const t = (key, fallback) => Localizer.t(key, undefined, fallback);

const extensionApi = typeof browser !== 'undefined' ? browser : chrome;

let _formMounted = false;

/** 問い合わせに必要な任意権限。Chrome はホスト権限、Firefox はデータ収集権限も含む */
function supportPermissions() {
  const manifest = chrome.runtime.getManifest();
  const optionalData = manifest.browser_specific_settings?.gecko?.data_collection_permissions?.optional;
  const permissions = {};

  if (Array.isArray(optionalData) && optionalData.length > 0) {
    permissions.data_collection = optionalData;
  }
  if (manifest.optional_host_permissions?.includes(SUPPORT_ORIGIN)) {
    permissions.origins = [SUPPORT_ORIGIN];
  }
  return permissions;
}

/** 確認できないときは未許可として扱い、許可ボタンを表示する */
async function hasSupportPermission() {
  try {
    return await extensionApi.permissions.contains(supportPermissions());
  } catch {
    return false;
  }
}

/** 共通フォームを、manifest の製品情報を付けて表示する */
async function mountContactForm() {
  if (_formMounted) return;
  await import('../shared/kagayoi-support-popup.js');

  const form = document.createElement('kagayoi-contact-form');
  form.setAttribute('channel', 'extension');
  // 認証セッションは localStorage に置き、次に開いたときも再認証なしで送れるようにする（プライバシーポリシーに記載）
  form.setAttribute('storage', 'local');
  form.setAttribute('product-id', SUPPORT_PRODUCT_ID);
  // manifest.name は "__MSG_appName__" のまま返るため、選択中の言語の表示名を使う。
  const productName = t('appName', '');
  if (productName) form.setAttribute('product-name', productName);
  form.setAttribute('app-version', chrome.runtime.getManifest().version);
  // 送信の直前にも Firefox のデータ収集の同意を確かめる（Firefox 以外では何もしない）
  form.setAttribute('firefox-data-consent', '');
  document.getElementById('formHost').append(form);
  _formMounted = true;
}

/**
 * 許可済みならフォーム、未許可なら許可ボタンを表示する。
 * 開いたまま許可を取り消されたときはフォームを隠すだけにし、入力は残す。
 */
async function showCurrentStep(granted) {
  document.getElementById('permissionGate').hidden = granted;
  document.getElementById('formHost').hidden = !granted;
  if (!granted) return;

  try {
    await mountContactForm();
  } catch {
    document.getElementById('loadError').textContent = t('supportLoadFailed', 'Could not load the contact feature.');
  }
}

/** 許可画面はクリック操作の中でしか開けないため、他の非同期処理より先に要求する */
async function onAllowClick() {
  const button = document.getElementById('permissionButton');
  const status = document.getElementById('permissionStatus');
  button.disabled = true;
  status.textContent = '';

  try {
    const granted = await extensionApi.permissions.request(supportPermissions());
    if (granted) await showCurrentStep(true);
    else status.textContent = t('supportPermissionDenied', 'Permission was not granted. Press the button again and allow it.');
  } catch {
    status.textContent = t('supportPermissionFailed', 'Could not check the permission. Please try again.');
  } finally {
    button.disabled = false;
  }
}

document.addEventListener('DOMContentLoaded', async () => {
  await Localizer.ready;
  await Localizer.ensureFresh();
  Localizer.applyDocumentLang();
  Localizer.localizeDocument();

  document.getElementById('permissionButton').addEventListener('click', onAllowClick);
  extensionApi.permissions.onRemoved.addListener(async () => showCurrentStep(await hasSupportPermission()));
  await showCurrentStep(await hasSupportPermission());
});
