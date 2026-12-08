// Export a report page to PDF (US Letter, no margins) with headless Chrome.
// Run from the report folder:  node --experimental-websocket export_pdf.mjs [page.html] [out.pdf]
//   default: article.html → article-design-draft.pdf
// The line canvases are frozen into images first (AIHReportFreeze), so they always reach the PDF.
import { spawn } from "node:child_process";
import { writeFileSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const HERE = fileURLToPath(new URL(".", import.meta.url));
const PORT = 9352;
const chrome = spawn("/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  ["--headless=new", `--remote-debugging-port=${PORT}`, "--hide-scrollbars", "--allow-file-access-from-files",
   "--user-data-dir=" + mkdtempSync(join(tmpdir(), "aih-pdf-")), "about:blank"], { stdio: "ignore" });
const sleep = ms => new Promise(r => setTimeout(r, ms));
let list; for (let t = 0; t < 40 && !list; t++) { await sleep(500); try { list = await (await fetch(`http://127.0.0.1:${PORT}/json`)).json(); } catch (e) {} }
const ws = new WebSocket(list.find(t => t.type === "page").webSocketDebuggerUrl);
await new Promise(r => ws.onopen = r);
let id = 0; const pend = {}; const errs = [];
ws.onmessage = e => { const m = JSON.parse(e.data);
  if (m.method === "Runtime.exceptionThrown") errs.push(JSON.stringify(m.params.exceptionDetails).slice(0, 300));
  if (m.id && pend[m.id]) { pend[m.id](m.result); delete pend[m.id]; } };
const send = (method, params = {}) => new Promise(r => { const i = ++id; pend[i] = r; ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async e => (await send("Runtime.evaluate", { expression: e, returnByValue: true, awaitPromise: true })).result?.value;
await send("Page.enable"); await send("Runtime.enable");
await send("Page.navigate", { url: pathToFileURL(join(HERE, process.argv[2] || "article.html")).href + "?print" }); await sleep(3000);
await ev("document.fonts.ready.then(()=>1)");
await ev("AIHReportFreeze();1");
await ev("Promise.all([...document.images].map(i=>i.decode().catch(()=>0))).then(()=>1)"); await sleep(500);
const pdf = await send("Page.printToPDF", { preferCSSPageSize: true, printBackground: true, marginTop: 0, marginBottom: 0, marginLeft: 0, marginRight: 0 });
const out = join(HERE, process.argv[3] || "article-design-draft.pdf");
writeFileSync(out, Buffer.from(pdf.data, "base64"));
console.log("wrote", out, errs.length ? "errors: " + errs.join(" | ") : "no errors");
chrome.kill(); process.exit(0);
