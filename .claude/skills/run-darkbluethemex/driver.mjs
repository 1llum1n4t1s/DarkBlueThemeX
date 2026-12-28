// 拡張機能を headless の Chrome for Testing へ実際に読み込み、代表操作を通して撮影する。
// 使い方（リポジトリ直下）: bun --no-env-file .claude/skills/run-darkbluethemex/driver.mjs [出力先フォルダー]
// 外部通信は遮断し、127.0.0.1 の固定ページと fixture だけを使う。
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";

// ---- 設定 ----
const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const NAME = "darkbluethemex";
const EXT_DIR = REPO; // アイコン（Git 管理外）と問い合わせ共通部品の同期が先に必要

// ---- 代表操作: x.com の URL で固定ページを開き、ポップアップのトグルで配色が切り替わる ----
async function operate({ newPage, shot, openPopup }) {
  const html = fs.readFileSync(path.join(REPO, "webstore/fixtures/timeline.html"), "utf8");
  const page = await newPage();
  await page.setViewport({ width: 1120, height: 700 });
  await page.setRequestInterception(true);
  page.on("request", (r) => r.isNavigationRequest()
    ? r.respond({ status: 200, contentType: "text/html; charset=utf-8", body: html })
    : r.respond({ status: 404, body: "" }));
  page.removeAllListeners("console"); // 404 で返す favicon などの読み込みエラーは数えない
  await page.goto("https://x.com/home", { waitUntil: "load" });
  await page.waitForSelector("html.darkbluethemex-active");
  // 固定ページの右の列（拡張が置き換える配色）の背景色
  const color = () => page.$eval('#after [style*="background-color: rgb(0, 0, 0)"]', (e) => getComputedStyle(e).backgroundColor);
  const on = await color();
  console.log(`有効: ${on}`);
  if (on !== "rgb(21, 32, 43)") throw new Error("DarkBlue になっていません");
  await shot(page, "darkbluethemex");

  const popup = await openPopup(page);
  await popup.waitForSelector("#toggleSwitch:not([disabled])");
  await popup.$eval("#toggleSwitch", (e) => e.click());
  await page.waitForSelector("html.darkbluethemex-off");
  const off = await color();
  console.log(`無効: ${off}`);
  if (off !== "rgb(0, 0, 0)") throw new Error("黒へ戻っていません");
  await new Promise((r) => setTimeout(r, 1000)); // popup は 50ms 後に状態を問い合わせ直す
  console.log(`ポップアップの状態表示: ${await popup.$eval("#statusMessage", (e) => e.textContent.trim())}`);
  await shot(popup, "popup-off");
}

// ---- ここから下は共通 ----
const outDir = path.resolve(process.argv[2] ?? path.join(os.tmpdir(), `run-${NAME}`));
fs.mkdirSync(outDir, { recursive: true });
const requireRepo = createRequire(path.join(REPO, "package.json"));
const requirePuppeteer = process.env.PUPPETEER_FROM
  ? createRequire(path.join(path.resolve(process.env.PUPPETEER_FROM), "package.json"))
  : requireRepo;
const mod = await import(pathToFileURL(requirePuppeteer.resolve("puppeteer")).href);
const puppeteer = mod.default ?? mod;

// Windows アカウントのロック防止: 起動前に Local State を書く（省かない）
const profile = fs.mkdtempSync(path.join(outDir, "profile-"));
fs.writeFileSync(path.join(profile, "Local State"), JSON.stringify({
  password_manager: { os_password_blank: false, os_password_last_changed: "9223372036854775000" },
}));
if (typeof prepareProfile === "function") prepareProfile(profile);

const errors = [];
const watch = (source, label) => {
  source.on("console", (m) => {
    if (m.type() !== "error") return;
    const text = m.text();
    if (/ERR_NAME_NOT_RESOLVED/.test(text)) return; // 遮断した外部通信
    errors.push(`[${label}] ${text}`);
  });
  source.on("pageerror", (e) => errors.push(`[${label}] ${e.message}`));
  source.on("error", (e) => errors.push(`[${label}] ${e.message}`));
};

let browser;
try {
  browser = await puppeteer.launch({
    headless: true, pipe: true, enableExtensions: true, userDataDir: profile,
    args: ["--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1", "--lang=en-US"],
  });
  console.log(`起動: ${await browser.version()} PID ${browser.process()?.pid}`);
  const installed = await browser.installExtension(EXT_DIR);
  const id = installed.id ?? installed;
  const manifest = JSON.parse(fs.readFileSync(path.join(EXT_DIR, "manifest.json"), "utf8"));
  console.log(`読み込み: 拡張 ID ${id} v${manifest.version}`);

  let worker;
  if (manifest.background?.service_worker) {
    const target = await browser.waitForTarget(
      (t) => t.type() === "service_worker" && t.url().startsWith(`chrome-extension://${id}/`), { timeout: 10000 });
    worker = await target.worker();
    watch(worker, "service_worker");
    console.log(`service worker: ${target.url()}`);
  }

  const newPage = async (label = "page") => {
    const page = await browser.newPage();
    watch(page, label);
    await page.setViewport({ width: 900, height: 700 });
    return page;
  };
  const shot = async (page, label) => {
    const file = path.join(outDir, `${label}.png`);
    await page.screenshot({ path: file });
    console.log(`撮影: ${file}`);
  };
  // ツールバーのアイコンを押す（activeTab が付き、ポップアップは実物が開く）
  const clickAction = async (page) => {
    await page.bringToFront();
    const session = await browser.target().createCDPSession();
    const pageSession = await page.createCDPSession();
    const { targetInfo } = await pageSession.send("Target.getTargetInfo");
    const { targetInfos } = await session.send("Target.getTargets", { filter: [{ type: "tab" }] });
    const tab = targetInfos.find((t) => t.url === targetInfo.url);
    if (!tab) throw new Error("タブの target が見つかりません");
    await session.send("Extensions.triggerAction", { id, targetId: tab.targetId });
    await session.detach();
    await pageSession.detach();
  };
  const openPopup = async (page) => {
    await clickAction(page);
    const target = await browser.waitForTarget(
      (t) => t.url().startsWith(`chrome-extension://${id}/`) && t.url().endsWith("popup.html"), { timeout: 10000 });
    const popup = await target.asPage();
    watch(popup, "popup");
    await popup.waitForFunction(() => document.readyState === "complete");
    return popup;
  };
  await operate({ browser, id, worker, newPage, shot, clickAction, openPopup });
} finally {
  await browser?.close(); // この driver が起動した Chrome だけが終了する
  fs.rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
}
if (errors.length) {
  console.error(`コンソールエラー ${errors.length} 件:\n${errors.join("\n")}`);
  process.exit(1);
}
console.log("OK（コンソールエラーなし）");
