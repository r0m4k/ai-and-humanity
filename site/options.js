/* AI and Humanity · review menus (bottom-left): Gradient and Fonts.
   Gradient switches the ground scenes (ground.js). Fonts sets a font for each location on the page (styles in
   site.css, "Font review"), from a pairing or one by one. Choices are kept in this browser.
   Remove this file and its <script> tag once the final design is chosen. */
(function () {
  "use strict";
  var root = document.documentElement, G = window.AIHGround;

  /* ---- fonts: key → [menu name, CSS stack, group, wide caps?] ---- */
  var FONTS = {
    inter: ["Inter Tight (current)", '"Inter Tight",system-ui,sans-serif', "Sans"],
    saira: ["Saira", '"Saira",system-ui,sans-serif', "Sans"],
    sairaCaps: ["Saira · wide caps", '"Saira",system-ui,sans-serif', "Sans", true],
    space: ["Space Grotesk", '"Space Grotesk",system-ui,sans-serif', "Sans"],
    plex: ["IBM Plex Sans", '"IBM Plex Sans",system-ui,sans-serif', "Sans"],
    dm: ["DM Sans", '"DM Sans",system-ui,sans-serif', "Sans"],
    manrope: ["Manrope", '"Manrope",system-ui,sans-serif', "Sans"],
    archivo: ["Archivo", '"Archivo",system-ui,sans-serif', "Sans"],
    schibsted: ["Schibsted Grotesk", '"Schibsted Grotesk",system-ui,sans-serif', "Sans"],
    newsreader: ["Newsreader", '"Newsreader",Georgia,serif', "Serif"],
    fraunces: ["Fraunces", '"Fraunces",Georgia,serif', "Serif"],
    instrument: ["Instrument Serif", '"Instrument Serif",Georgia,serif', "Serif"]
  };
  /* locations on the page; caps = whether the wide-caps style is offered there */
  var PLACES = [["title", "Section titles", true], ["card", "Card and talk titles", false], ["body", "Body text", false],
                ["ui", "Navigation and buttons", true], ["label", "Box captions", true], ["date", "Dates", true]];
  function all(k) { var o = {}; PLACES.forEach(function (p) { o[p[0]] = k; }); return o; }
  function mix(base, over) { var o = all(base); for (var k in over) o[k] = over[k]; return o; }
  var PAIRS = [
    ["Current", all("inter")],
    ["Version 2", mix("inter", { body: "space", ui: "newsreader" })],   /* chosen 19 Nov: Space Grotesk text, Newsreader links and buttons */
    ["Version 3", mix("inter", { body: "saira", ui: "fraunces" })],     /* chosen 19 Nov: Saira text, Fraunces links and buttons */
    ["Version 4", mix("inter", { card: "space", body: "newsreader" })],   /* chosen 25 Nov: Space Grotesk card titles, Newsreader text */
    ["Saira titles", mix("inter", { title: "sairaCaps", date: "saira" })],
    ["Saira + Inter", mix("inter", { title: "saira", card: "saira", label: "saira", date: "saira" })],
    ["Saira everywhere", all("saira")],
    ["Space Grotesk + Inter", mix("inter", { title: "space", card: "space", date: "space" })],
    ["Newsreader + Inter", mix("inter", { title: "newsreader", card: "newsreader" })],
    ["Instrument Serif + Inter", mix("inter", { title: "instrument", card: "instrument" })],
    ["Fraunces + DM Sans", mix("dm", { title: "fraunces", card: "fraunces" })],
    ["IBM Plex Sans", all("plex")]
  ];
  var fs;
  try { fs = JSON.parse(localStorage.getItem("aih-fonts")); } catch (e) {}
  if (!fs || typeof fs !== "object") fs = mix("inter", { body: "saira", ui: "fraunces" });   /* default for new visitors: Version 3 */
  PLACES.forEach(function (p) { if (!FONTS[fs[p[0]]] || (FONTS[fs[p[0]]][3] && !p[2])) fs[p[0]] = "inter"; });
  function applyFonts() {
    var custom = false;
    PLACES.forEach(function (p) {
      var f = FONTS[fs[p[0]]];
      root.style.setProperty("--f-" + p[0], f[1]);
      if (f[3]) root.setAttribute("data-caps-" + p[0], ""); else root.removeAttribute("data-caps-" + p[0]);
      if (fs[p[0]] !== "inter") custom = true;
    });
    root.classList.toggle("fx", custom);
    try { localStorage.setItem("aih-fonts", JSON.stringify(fs)); } catch (e) {}
    sync();
    /* card heights and the ground's scene stops depend on the type: re-measure once the fonts are in */
    (document.fonts ? document.fonts.ready : Promise.resolve()).then(function () {
      requestAnimationFrame(function () { dispatchEvent(new Event("resize")); if (G) G.measure(); });
    });
  }

  /* ---- menus ---- */
  var css = document.createElement("style");
  css.textContent =
    ".rmenu{position:fixed;left:12px;bottom:12px;z-index:70;max-width:calc(100vw - 24px);font:500 13px/1.2 system-ui,sans-serif;color:#0b1a07}" +
    ".rmenu{display:flex;flex-direction:column;align-items:flex-start;gap:8px}.rmenu .tabs{display:none;gap:6px}.rmenu.open .tabs{display:flex}" +
    ".rmenu .gear{order:3;display:grid;place-items:center;width:40px;height:40px;border:0;border-radius:50%;background:rgba(255,255,255,.92);color:#0b1a07;cursor:pointer;box-shadow:0 4px 18px rgba(11,26,7,.16);transition:transform .3s ease}" +
    ".rmenu .gear:hover{transform:rotate(30deg)}.rmenu.open .gear{background:#0b1a07;color:#fff;transform:rotate(60deg)}.rmenu .tabs{order:2}.rmenu .pan{order:1}" +
    ".rmenu .tabs button{font:600 13px/1 system-ui,sans-serif;border:0;border-radius:10px;padding:10px 14px;background:#fff;color:#0b1a07;cursor:pointer;box-shadow:0 4px 18px rgba(11,26,7,.16)}" +
    ".rmenu .tabs button[aria-expanded=true]{background:#0b1a07;color:#fff}" +
    ".rmenu .pan{width:min(440px,calc(100vw - 24px));max-height:calc(100vh - 90px);overflow:auto;margin-bottom:8px;padding:14px;border-radius:14px;background:rgba(255,255,255,.97);box-shadow:0 6px 28px rgba(11,26,7,.2);display:grid;gap:12px}" +
    ".rmenu .pan[hidden]{display:none}" +
    ".rmenu .lab{font-size:11px;font-weight:600;letter-spacing:.08em;text-transform:uppercase;color:#5a6a5e}" +
    ".rmenu .seg{display:flex;flex-wrap:wrap;gap:4px}" +
    ".rmenu .seg button{font:inherit;border:1px solid #dfe5dc;border-radius:8px;padding:7px 10px;background:#fff;color:inherit;cursor:pointer}" +
    ".rmenu .seg button:hover{background:#eef2ec}.rmenu .seg button[aria-pressed=true]{background:#0b1a07;border-color:#0b1a07;color:#fff}" +
    ".rmenu .grid{display:grid;grid-template-columns:auto 1fr;gap:6px 12px;align-items:center}" +
    ".rmenu select{font:inherit;padding:6px 8px;border:1px solid #dfe5dc;border-radius:8px;background:#fff;color:inherit;min-width:0}" +
    ".rmenu .row{display:grid;gap:6px}";
  document.head.appendChild(css);
  var box = document.createElement("div"); box.className = "rmenu";
  box.innerHTML = '<div class="pan" id="rm-g" hidden></div><div class="pan" id="rm-f" hidden></div><div class="pan" id="rm-l" hidden></div><div class="pan" id="rm-o" hidden></div>' +
    '<div class="tabs"><button type="button" data-p="rm-g" aria-expanded="false">Gradient</button><button type="button" data-p="rm-f" aria-expanded="false">Fonts</button>' +
    '<button type="button" data-p="rm-l" aria-expanded="false">Lines</button>' +
    '<button type="button" data-p="rm-o" aria-expanded="false">Logo</button></div>' +
    '<button type="button" class="gear" aria-expanded="false" aria-label="Display settings" title="Display settings">' +
    '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' +
    '<circle cx="12" cy="12" r="3.2"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg></button>';
  /* one small gear: it opens the three settings (Gradient, Fonts, Lines); closing it also closes any open panel */
  var gear = box.querySelector(".gear");
  gear.onclick = function () {
    var open = !box.classList.contains("open"); box.classList.toggle("open", open); gear.setAttribute("aria-expanded", open);
    if (!open) { box.querySelectorAll(".tabs button").forEach(function (x) { x.setAttribute("aria-expanded", "false"); }); box.querySelectorAll(".pan").forEach(function (p) { p.hidden = true; }); }
  };
  var pg = box.querySelector("#rm-g"), pf = box.querySelector("#rm-f"), pl = box.querySelector("#rm-l"), po = box.querySelector("#rm-o");
  box.querySelectorAll(".tabs button").forEach(function (b) {
    b.onclick = function () {
      var open = b.getAttribute("aria-expanded") !== "true";
      box.querySelectorAll(".tabs button").forEach(function (x) { x.setAttribute("aria-expanded", "false"); });
      pg.hidden = pf.hidden = pl.hidden = po.hidden = true;
      if (open) { b.setAttribute("aria-expanded", "true"); box.querySelector("#" + b.dataset.p).hidden = false; }
    };
  });
  function row(panel, label) { var r = document.createElement("div"); r.className = "row"; r.innerHTML = '<span class="lab">' + label + "</span>"; panel.appendChild(r); return r; }
  function seg(r, items, pick, name) {
    var s = document.createElement("div"); s.className = "seg"; s.dataset.name = name;
    items.forEach(function (it) { var b = document.createElement("button"); b.type = "button"; b.dataset.k = it[0]; b.textContent = it[1]; b.onclick = function () { pick(it[0]); }; s.appendChild(b); });
    r.appendChild(s); return s;
  }
  /* gradient */
  if (G) seg(row(pg, "Gradient"), G.list().map(function (o) { return [o.key, o.name]; }), function (k) { G.set(k); }, "gradient");
  /* fonts: pairings, then one select per location */
  seg(row(pf, "Pairing"), PAIRS.map(function (p, i) { return [String(i), p[0]]; }), function (i) {
    var p = PAIRS[+i][1]; for (var k in p) fs[k] = p[k]; applyFonts(); }, "pair");
  var gr = row(pf, "By location"), grid = document.createElement("div"); grid.className = "grid"; gr.appendChild(grid);
  PLACES.forEach(function (p) {
    var l = document.createElement("label"); l.textContent = p[1]; l.htmlFor = "rm-" + p[0];
    var sel = document.createElement("select"); sel.id = "rm-" + p[0]; sel.dataset.place = p[0];
    ["Sans", "Serif"].forEach(function (g) {
      var og = document.createElement("optgroup"); og.label = g;
      Object.keys(FONTS).forEach(function (k) { var f = FONTS[k]; if (f[2] !== g || (f[3] && !p[2])) return;
        var o = document.createElement("option"); o.value = k; o.textContent = f[0]; og.appendChild(o); });
      sel.appendChild(og);
    });
    sel.onchange = function () { fs[p[0]] = sel.value; applyFonts(); };
    grid.appendChild(l); grid.appendChild(sel);
  });
  /* the joiner between "AI" and "Humanity": two versions, + or × */
  var join = "plus"; try { join = localStorage.getItem("aih-join") || join; } catch (e) {}
  if (join !== "x") join = "plus";
  var jn = seg(row(po, "Between AI and Humanity"), [["plus", "AI + Humanity"], ["x", "AI × Humanity"]], function (k) { join = k; applyJoin(); }, "join");
  jn.style.cssText = "display:grid;grid-template-columns:1fr 1fr;gap:4px";
  function applyJoin() {
    try { localStorage.setItem("aih-join", join); } catch (e) {}
    document.documentElement.setAttribute("data-join", join);
    jn.querySelectorAll("button").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.k === join); });
    if (window.AIHAlignGlobe) AIHAlignGlobe();   /* the two glyphs differ slightly in width */
  }
  applyJoin();
  /* the "N" of Humanity: black (default) or Northeastern red, like the N of Northeastern */
  var humn = "black"; try { humn = localStorage.getItem("aih-humn") || humn; } catch (e) {}
  if (humn !== "red") humn = "black";
  var hn = seg(row(po, "N in Humanity"), [["black", "Black"], ["red", "Red"]], function (k) { humn = k; applyHumn(); }, "humn");
  hn.style.cssText = "display:grid;grid-template-columns:1fr 1fr;gap:4px";
  function applyHumn() {
    try { localStorage.setItem("aih-humn", humn); } catch (e) {}
    document.documentElement.setAttribute("data-humn", humn);
    hn.querySelectorAll("button").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.k === humn); });
  }
  applyHumn();
  /* the globe and the diagram: morph a (particle assembly), morph d (satellites), or the two-slide carousel; reloads the page */
  var mph = document.documentElement.getAttribute("data-morph") || "a";
  var mp = seg(row(po, "Globe and diagram"), [["a", "Assemble"], ["d", "Satellites"], ["carousel", "Carousel"]], function (k) {
    try { localStorage.setItem("aih-morph", k); } catch (e) {} location.reload(); }, "morph");
  mp.style.cssText = "display:grid;grid-template-columns:1fr 1fr 1fr;gap:4px";
  mp.querySelectorAll("button").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.k === mph); });
  /* size of "AI + Humanity" in the lock-up: a slider, 1× to 2.5× (default 1.25×) */
  var lkm = 1.25; try { lkm = parseFloat(localStorage.getItem("aih-lkmain")) || lkm; } catch (e) {}
  var sr = row(po, "Size of AI + Humanity"), sl = document.createElement("input"), out = document.createElement("output");
  sl.type = "range"; sl.min = "1"; sl.max = "2.5"; sl.step = "0.05"; sl.value = lkm; sl.setAttribute("aria-label", "Size of AI + Humanity");
  sl.style.cssText = "width:calc(100% - 64px);vertical-align:middle;accent-color:#141414";
  out.style.cssText = "display:inline-block;width:56px;text-align:right;font-variant-numeric:tabular-nums;font-size:13px";
  sr.appendChild(sl); sr.appendChild(out);
  function applyLkm() {
    try { localStorage.setItem("aih-lkmain", lkm); } catch (e) {}
    document.documentElement.style.setProperty("--lk-main", lkm);
    out.textContent = Math.round(lkm * 100) + "%";
    if (window.AIHHeadRoom) AIHHeadRoom();
    if (window.AIHAlignGlobe) AIHAlignGlobe();
  }
  sl.oninput = function () { lkm = parseFloat(sl.value); applyLkm(); };
  applyLkm();
  /* the logo's "Humanity": four script fonts (numbers from brand/logo-versions/humanity-100.html) */
  var LOGOS = [["kaushan", "95 · Kaushan Script"], ["yellowtail", "97 · Yellowtail"], ["dafoe", "102 · Mr Dafoe"], ["arizonia", "105 · Arizonia"],
               ["bungee", "112 · Bungee Shade"], ["codystar", "130 · Codystar"], ["tron", "Tron"], ["rocket", "Rocket Rinder"]];
  var LOGO_FAM = { kaushan: "Kaushan Script", yellowtail: "Yellowtail", dafoe: "Mr Dafoe", arizonia: "Arizonia", bungee: "Bungee Shade", codystar: "Codystar", tron: "Tron", rocket: "Rocket Rinder" };
  var logo = "rocket"; try { logo = localStorage.getItem("aih-logo2") || logo; } catch (e) {}
  if (!LOGOS.some(function (l) { return l[0] === logo; })) logo = "rocket";
  var lg = seg(row(po, "Humanity in the logo"), LOGOS, function (k) { logo = k; applyLogo(); }, "logo");
  lg.style.cssText = "display:grid;grid-template-columns:1fr 1fr;gap:4px";
  /* each button shows "Humanity" in its own font (only those letters are loaded), with the number and name underneath */
  lg.querySelectorAll("button").forEach(function (b) {
    var fam = LOGO_FAM[b.dataset.k], label = b.textContent;
    b.innerHTML = '<span style="display:block;font:400 24px/1.1 \'' + fam + '\',cursive">Humanity</span><span style="display:block;font-size:11px;opacity:.75;margin-top:4px">' + label + '</span>';
    b.style.textAlign = "left"; b.style.padding = "9px 12px";
  });
  function applyLogo(fallback) {
    if (!fallback) try { localStorage.setItem("aih-logo2", logo); } catch (e) {}   /* a fallback is not saved as a choice */
    document.documentElement.setAttribute("data-logo", logo);
    lg.querySelectorAll("button").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.k === logo); });
    /* the logo's width changes with the font: once it has loaded, the globe re-centres under the lock-up */
    var fam = LOGO_FAM[logo];
    (document.fonts ? document.fonts.load('40px "' + fam + '"', "Humanity") : Promise.resolve()).then(function () { if (window.AIHAlignGlobe) AIHAlignGlobe(); });
  }
  /* Rocket Rinder is not deployed (its licence forbids serving it publicly): where its file is missing, hide its button */
  function noRocket() {
    var b = lg.querySelector('button[data-k="rocket"]'); if (b) b.remove();
    if (logo === "rocket") { logo = "kaushan"; applyLogo(true); }
  }
  /* a missing file makes the load reject (not resolve empty), so both outcomes are handled */
  if (document.fonts) document.fonts.load('24px "Rocket Rinder"', "Humanity").then(function (f) { if (!(f && f.length)) noRocket(); }, noRocket);
  applyLogo();
  /* line objects in the blank spaces (lines.js): ten options, or none */
  var lin = "5"; try { lin = localStorage.getItem("aih-lines") || "5"; } catch (e) {}   /* default for new visitors: 5 · Glitch sine */
  var ls = window.AIHLines ? seg(row(pl, "Lines in the blank spaces"), [["0", "None"]].concat(AIHLines.list()), function (k) { lin = k; applyLin(); }, "lines") : null;
  if (ls) ls.style.cssText = "display:grid;grid-template-columns:1fr 1fr;gap:4px";
  function applyLin() {
    try { localStorage.setItem("aih-lines", lin); } catch (e) {}
    if (window.AIHLines) AIHLines.set(lin);
    if (ls) ls.querySelectorAll("button").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.k === lin); b.style.textAlign = "left"; });
  }
  applyLin();
  function sync() {
    var g = G ? G.key() : "", pair = "";
    PAIRS.forEach(function (p, i) { if (PLACES.every(function (pl) { return p[1][pl[0]] === fs[pl[0]]; })) pair = String(i); });
    box.querySelectorAll('.seg[data-name="gradient"],.seg[data-name="pair"]').forEach(function (s) { s.querySelectorAll("button").forEach(function (b) {
      b.setAttribute("aria-pressed", b.dataset.k === (s.dataset.name === "gradient" ? g : pair)); }); });
    box.querySelectorAll("select[data-place]").forEach(function (s) { s.value = fs[s.dataset.place]; });
  }
  document.body.appendChild(box);
  addEventListener("aih-ground", sync);
  applyFonts();
})();
