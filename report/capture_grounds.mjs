// Capture the website's generative ground (no content) at US Letter proportions, as page backgrounds for the article PDF.
// Needs the local site running (http://localhost:8771). Run from the report folder:
//   node --experimental-websocket capture_grounds.mjs [gradientKey]      (default: d = D&S pastel, the site's default)
import { spawn } from "node:child_process";
import { writeFileSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = fileURLToPath(new URL(".", import.meta.url));
const G = process.argv[2] || "d", PORT = 9367;
const chrome = spawn("/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  ["--headless=new", `--remote-debugging-port=${PORT}`, "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--hide-scrollbars",
   "--user-data-dir=" + mkdtempSync(join(tmpdir(), "aih-bg-")), "about:blank"], { stdio: "ignore" });
const sleep = ms => new Promise(r => setTimeout(r, ms));
let list; for (let t = 0; t < 40 && !list; t++) { await sleep(500); try { list = await (await fetch(`http://127.0.0.1:${PORT}/json`)).json(); } catch (e) {} }
const ws = new WebSocket(list.find(t => t.type === "page").webSocketDebuggerUrl);
await new Promise(r => ws.onopen = r);
let id = 0; const pend = {};
ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && pend[m.id]) { pend[m.id](m.result); delete pend[m.id]; } };
const send = (method, params = {}) => new Promise(r => { const i = ++id; pend[i] = r; ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async e => (await send("Runtime.evaluate", { expression: e, returnByValue: true })).result?.value;
await send("Page.enable");
await send("Emulation.setDeviceMetricsOverride", { width: 816, height: 1056, deviceScaleFactor: 2, mobile: false });
await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });   // a still ground
// page n of the article takes the ground from the top, the middle (talks) and the end of the website
// page 3 stops a third of the way from the middle to the end: the end of the site warms to apricot and a faint blush
for (const [n, where] of [[1, 0], [2, 1], [3, 1.35]]) {
  await send("Page.navigate", { url: `http://localhost:8771/?g=${G}&x=${Date.now()}` }); await sleep(2500);
  await ev(`(()=>{const s=document.createElement('style');s.textContent='.head,main,footer,.rmenu,.skip{visibility:hidden!important}canvas:not(#ground){display:none!important}.scrim{display:none}';document.head.appendChild(s);
    document.documentElement.style.scrollBehavior='auto';const m=document.getElementById('events').offsetTop-80,e=document.documentElement.scrollHeight,w=${where};const y=w<=1?w*m:m+(w-1)*(e-m);scrollTo(0,y);dispatchEvent(new Event('scroll'));return 1})()`);
  await sleep(1500);
  const s = await send("Page.captureScreenshot", { format: "jpeg", quality: 90 });
  writeFileSync(join(HERE, "assets", `art-bg-${n}.jpg`), Buffer.from(s.data, "base64"));
}
console.log("captured art-bg-1..3.jpg from gradient", G);
chrome.kill(); process.exit(0);
