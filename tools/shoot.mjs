// Local test harness: static server + headless Chrome (throwaway profile) driven by the DevTools protocol.
// Takes true phone-size screenshots, logs console errors and every request to another host.
// Usage: node tools/shoot.mjs <plan.json>
//   plan = { "port": 8765, "shots": [ { "name": "home", "path": "/showroom/", "w": 390, "h": 844, "dpr": 2,
//            "mobile": true, "wait": 1500, "js": "optional code run before the shot", "full": false,
//            "offline": false } ] }
import { createServer } from "node:http";
import { readFile, stat, mkdir, writeFile } from "node:fs/promises";
import { spawn, execFileSync } from "node:child_process";
import { dirname, join, extname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { tmpdir } from "node:os";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const plan = JSON.parse(await readFile(process.argv[2], "utf8"));
const PORT = plan.port || 8765;
const outDir = join(root, ".tmp/shots");
await mkdir(outDir, { recursive: true });

const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".json": "application/json",
  ".webmanifest": "application/manifest+json", ".svg": "image/svg+xml", ".png": "image/png", ".webp": "image/webp",
  ".woff2": "font/woff2", ".mp4": "video/mp4", ".vcf": "text/vcard; charset=utf-8", ".jpg": "image/jpeg" };
let down = false;
const server = createServer(async (req, res) => {
  if (down) { req.socket.destroy(); return; }
  try {
    let p = decodeURIComponent(new URL(req.url, "http://x").pathname);
    if (p.endsWith("/")) p += "index.html";
    const f = join(root, p);
    if (!f.startsWith(root)) { res.writeHead(403); return res.end(); }
    await stat(f);
    res.writeHead(200, { "Content-Type": TYPES[extname(f)] || "application/octet-stream", "Cache-Control": "no-cache" });
    res.end(await readFile(f));
  } catch { res.writeHead(404); res.end("not found"); }
});
await new Promise((r) => server.listen(PORT, "127.0.0.1", r));

// short path: a long profile path breaks Chrome's CacheStorage on Windows (MAX_PATH)
const profile = join(tmpdir(), "sdc-" + Date.now());
const chrome = spawn("C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe", [
  "--headless=new", "--remote-debugging-port=9333", "--remote-debugging-address=127.0.0.1",
  `--user-data-dir=${profile}`, "--no-first-run", "--no-default-browser-check", "--hide-scrollbars", "about:blank"
], { stdio: ["ignore", "pipe", "pipe"] });
chrome.stdout.on("data", () => {}); chrome.stderr.on("data", () => {});
const killChrome = () => { try { execFileSync("taskkill", ["/PID", String(chrome.pid), "/T", "/F"], { stdio: "ignore" }); } catch {} };

let ver;
for (let i = 0; i < 60; i++) {
  try { ver = await (await fetch("http://127.0.0.1:9333/json/version")).json(); break; } catch { await new Promise((r) => setTimeout(r, 250)); }
}
if (!ver) { console.error("Chrome did not start"); killChrome(); process.exit(1); }

const ws = new WebSocket(ver.webSocketDebuggerUrl);
await new Promise((r) => ws.addEventListener("open", r, { once: true }));
let seq = 0; const pending = new Map(); const listeners = [];
ws.addEventListener("message", (ev) => {
  const msg = JSON.parse(ev.data);
  if (msg.id && pending.has(msg.id)) { pending.get(msg.id)(msg); pending.delete(msg.id); }
  else listeners.forEach((fn) => fn(msg));
});
const send = (method, params = {}, sessionId) => new Promise((r) => { const id = ++seq; pending.set(id, r); ws.send(JSON.stringify({ id, method, params, sessionId })); });

const { result: { targetId } } = await send("Target.createTarget", { url: "about:blank" });
const { result: { sessionId } } = await send("Target.attachToTarget", { targetId, flatten: true });
const S = (m, p) => send(m, p, sessionId);
await S("Page.enable"); await S("Runtime.enable"); await S("Network.enable"); await S("Log.enable");

const report = { console: [], foreign: [], shots: [] };
// also listen to the service worker's own console and errors
const swSessions = new Set();
listeners.push((m) => {
  if (m.method === "Target.attachedToTarget" && m.params.targetInfo.type === "service_worker") {
    swSessions.add(m.params.sessionId);
    send("Runtime.enable", {}, m.params.sessionId);
    send("Runtime.runIfWaitingForDebugger", {}, m.params.sessionId);
  }
  if (!swSessions.has(m.sessionId)) return;
  if (m.method === "Runtime.exceptionThrown") report.console.push("SW EXC " + (m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text));
  if (m.method === "Runtime.consoleAPICalled") report.console.push("SW " + m.params.type + " " + m.params.args.map((x) => x.value ?? x.description).join(" "));
});
await send("Target.setAutoAttach", { autoAttach: true, waitForDebuggerOnStart: false, flatten: true });
listeners.push((m) => {
  if (m.sessionId !== sessionId) return;
  if (m.method === "Runtime.exceptionThrown") report.console.push("EXC " + (m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text));
  if (m.method === "Runtime.consoleAPICalled" && ["error", "warning"].includes(m.params.type)) report.console.push(m.params.type + " " + m.params.args.map((a) => a.value ?? a.description).join(" "));
  if (m.method === "Log.entryAdded" && m.params.entry.level === "error") report.console.push("log " + m.params.entry.text + " " + (m.params.entry.url || ""));
  if (m.method === "Network.requestWillBeSent") {
    const u = new URL(m.params.request.url);
    if (!["127.0.0.1", "localhost"].includes(u.hostname) && u.protocol.startsWith("http")) report.foreign.push(m.params.request.method + " " + u.origin + u.pathname);
  }
});

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
for (const s of plan.shots) {
  await S("Emulation.setDeviceMetricsOverride", { width: s.w, height: s.h, deviceScaleFactor: s.dpr || 2, mobile: s.mobile !== false });
  if (s.ua) await S("Emulation.setUserAgentOverride", { userAgent: s.ua });
  await S("Network.emulateNetworkConditions", { offline: !!s.offline, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
  down = !!s.serverDown;
  if (s.path) {
    const loaded = new Promise((r) => { const fn = (m) => { if (m.sessionId === sessionId && m.method === "Page.loadEventFired") { listeners.splice(listeners.indexOf(fn), 1); r(); } }; listeners.push(fn); });
    await S("Page.navigate", { url: `http://127.0.0.1:${PORT}${s.path}` });
    await Promise.race([loaded, sleep(15000)]);
  }
  await sleep(s.wait ?? 1200);
  let jsValue;
  if (s.js) { const r = await Promise.race([S("Runtime.evaluate", { expression: s.js, awaitPromise: true, returnByValue: true }), sleep(12000).then(() => ({ result: { result: { value: "TIMEOUT" } } }))]); if (r.result?.exceptionDetails) report.console.push("shot-js " + s.name + ": " + r.result.exceptionDetails.text); else jsValue = r.result?.result?.value; await sleep(s.after ?? 900); }
  const m = await S("Runtime.evaluate", { expression: "JSON.stringify({sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth, sh: document.documentElement.scrollHeight, title: document.title, text: (document.querySelector('#main')||document.body).innerText.slice(0,160)})", returnByValue: true });
  const metrics = JSON.parse(m.result.result.value);
  let clip;
  if (s.full) clip = { x: 0, y: 0, width: s.w, height: Math.min(metrics.sh, 6000), scale: 1 };
  const shot = await S("Page.captureScreenshot", { format: "png", captureBeyondViewport: !!s.full, ...(clip ? { clip } : {}) });
  const file = join(outDir, s.name + ".png");
  await writeFile(file, Buffer.from(shot.result.data, "base64"));
  report.shots.push({ name: s.name, file, overflowX: metrics.sw > metrics.cw, ...metrics, ...(jsValue !== undefined ? { jsValue } : {}) });
}
await S("Network.emulateNetworkConditions", { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
down = false; ws.close(); killChrome(); server.close();
await sleep(800);
await import("node:fs/promises").then((fsp) => fsp.rm(profile, { recursive: true, force: true })).catch(() => {});
report.foreign = [...new Set(report.foreign)];
console.log(JSON.stringify(report, null, 2));
process.exit(0);
