/* AI and Humanity · website v3 behaviour */
(function () {
  "use strict";
  var still = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---- pixel globe: rotation follows scroll; boxes ride on the sphere and fade before the limb ---- */
  /* the globe and the fields diagram: "a" (particle assembly) or "d" (satellites) morph one into the other on one canvas
     (morph.js); "carousel" keeps them as two slides. Chosen in the settings menu (localStorage aih-morph). */
  var MORPH = document.documentElement.getAttribute("data-morph") || "a";
  if (MORPH !== "d" && MORPH !== "carousel") MORPH = "a";
  if (!window.AIHMorph) MORPH = "carousel";
  var stage = document.getElementById("stage"), cvs = document.getElementById("globe");
  /* phones and tablets (a coarse pointer or a narrow window) redraw the globe and its network 30 times a second, not 60:
     it turns 2.5° a second, so it looks the same, at half the work and battery */
  var LITE = matchMedia("(pointer: coarse)").matches || innerWidth < 861, FRAME = LITE ? 33 : 0;
  var g = MORPH === "carousel" ? AIHGlobe(cvs, { shape: "square" }) : AIHMorph(cvs, { mode: MORPH, minFrame: FRAME });
  /* the gradient menu (ground.js) tells the globe which colour reads on the chosen ground */
  function globeColour(e) { if (e.detail && e.detail.globe) g.setColor(e.detail.globe); }
  addEventListener("aih-ground", globeColour);
  if (window.AIHGround && AIHGround.current) globeColour({ detail: AIHGround.current() });
  /* the globe turns on its own (a slow 2.5° a second, SPEED) and scrolling adds to the turn */
  var spin = +new URLSearchParams(location.search).get("spin") || 0, lastT = 0;   /* ?spin=deg starts the turn elsewhere (for review) */
  var rotOff = 0, wasMorphed = false;
  /* on load the campus network sits in the middle of the globe, a little right of centre (it drifts left as the globe
     turns): the view is centred on 85°W, over the Great Lakes, so the West Coast sits well inside the left edge and London stays on the near side, and tilted to bring the northern mid-latitudes
     (where every campus is) towards the middle. SPEED: degrees a second */
  var START = +(new URLSearchParams(location.search).get("lon0") || -85), TILT = +(new URLSearchParams(location.search).get("tilt") || -30), SPEED = 2.5;
  function globe() {
    /* wide screens: scrolling adds to the turn (the first screen is pinned, so it starts from the load position). Phones and
       tablets: no scroll turn, or the globe would have turned the campuses away by the time it is scrolled into view */
    var target = START + (still ? 0 : spin + (innerWidth >= 861 ? (scrollY / innerHeight) * 90 : 0));
    if (g.getProgress) {   /* while the diagram is out the globe is frozen; when it comes back, carry on from that frame (no jump) */
      if (g.getProgress() > 0) wasMorphed = true;
      else if (wasMorphed) { rotOff = g.getRotation().lon - target; wasMorphed = false; }
    }
    g.setRotation(target + rotOff, TILT);
    placeNet();
  }

  /* ---- Northeastern's campuses (build_site.py, CAMPUSES), drawn over the globe on its own canvas: nine identical red
     dots and names, none put first, and a network among them. Links open between pairs of campuses in turn, all to all:
     a dashed line draws itself across, marching from one campus to the other, with packets running along it, then it
     retracts. It turns with the globe and leaves first when the globe becomes the diagram. ---- */
  var camps = [], net = document.getElementById("net"), nctx = net && net.getContext("2d");
  try { camps = JSON.parse(document.getElementById("campuses").textContent); } catch (e) {}
  var RED = "#C8102E", INKC = "#141414", HALO = "#fff", D2R = Math.PI / 180, hot = null;
  /* each campus is a link to its own page, with two hit areas kept in place as the globe turns: one over its name
     (the link a keyboard and a screen reader use) and one over its red dot (for the pointer only) */
  function hover(c, on) { if (on) hot = c; else if (hot === c) hot = null; placeNet(); }
  function link(c, dot) {
    var a = document.createElement("a");
    a.className = "camp"; a.href = c.url; a.target = "_blank"; a.rel = "noopener"; a.style.visibility = "hidden";
    if (dot) { a.tabIndex = -1; a.setAttribute("aria-hidden", "true"); }
    else a.setAttribute("aria-label", "Northeastern University " + c.name + ", opens in a new tab");
    a.addEventListener("pointerenter", function () { hover(c, true); });
    a.addEventListener("pointerleave", function () { hover(c, false); });
    a.addEventListener("focus", function () { hover(c, true); });
    a.addEventListener("blur", function () { hover(c, false); });
    stage.appendChild(a); return a;
  }
  camps.forEach(function (c) { if (c.url) { c.el = link(c, false); c.dotEl = link(c, true); } c.hv = 0; });
  function unit(lat, lon) { var la = lat * D2R, lo = lon * D2R; return [Math.cos(la) * Math.sin(lo), -Math.sin(la), Math.cos(la) * Math.cos(lo)]; }
  camps.forEach(function (c) { c.v = unit(c.lat, c.lon); });
  /* the arc between two campuses: a great circle, lifted off the sphere in the middle (higher for longer hops) */
  function arcPts(a, b, n) {
    var dot = a[0] * b[0] + a[1] * b[1] + a[2] * b[2], ang = Math.acos(Math.max(-1, Math.min(1, dot))), so = Math.sin(ang), out = [];
    var lift = 0.025 + ang * 0.17;
    for (var i = 0; i <= n; i++) {
      var t = i / n, ka = Math.sin((1 - t) * ang) / so, kb = Math.sin(t * ang) / so, h = 1 + lift * Math.sin(Math.PI * t);
      out.push([(a[0] * ka + b[0] * kb) * h, (a[1] * ka + b[1] * kb) * h, (a[2] * ka + b[2] * kb) * h]);
    }
    return out;
  }
  /* every pair of campuses, each with its arc; links are dealt from a shuffled deck of all the pairs, so over time every
     campus talks to every other equally. A new link opens every GAP ms and lasts LIFE ms, so a few are live at once */
  var pairs = [], deck = [], live = [], GAP = 450, LIFE = 4200, nextAt = 0;
  for (var i = 0; i < camps.length; i++) for (var j = i + 1; j < camps.length; j++) pairs.push({ a: camps[i], b: camps[j], pts: arcPts(camps[i].v, camps[j].v, 64) });
  function deal(ok) {   /* the next pair from the deck whose two ends are in view (reshuffled when it runs out) */
    for (var tries = 0; tries < pairs.length; tries++) {
      if (!deck.length) { deck = pairs.slice(); for (var n = deck.length - 1; n > 0; n--) { var m = Math.floor(Math.random() * (n + 1)), t = deck[n]; deck[n] = deck[m]; deck[m] = t; } }
      var p = deck.pop();
      if (ok(p) && live.every(function (l) { return l.p !== p; })) return p;
      deck.unshift(p);
    }
    return null;
  }
  var nW = 0, nH = 0, ndpr = 1;
  function placeNet() {
    if (!nctx) return;
    var r = net.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (r.width !== nW || r.height !== nH || dpr !== ndpr) { nW = r.width; nH = r.height; ndpr = dpr; net.width = Math.round(nW * dpr); net.height = Math.round(nH * dpr); }
    nctx.setTransform(ndpr, 0, 0, ndpr, 0, 0); nctx.clearRect(0, 0, nW, nH);
    var away = g.getProgress ? Math.min(1, g.getProgress() * 6) : 0;
    camps.forEach(function (c) { c.shown = false; });
    if (away >= 1 || !nW) { hideLinks(); return; }
    var rot = g.getRotation(), lam = -rot.lon * D2R, phi = rot.tilt * D2R, cl = Math.cos(lam), sl = Math.sin(lam), cp = Math.cos(phi), sp = Math.sin(phi);
    var R = Math.min(nW, nH) * 0.86 / 2, cx = nW / 2, cy = nH / 2, k = R / 300;   /* k: everything scales with the globe */
    /* world → screen, as the globe projects it (spin about y, then tilt about x); vis: not hidden behind the sphere */
    function pr(v) {
      var x = v[0] * cl + v[2] * sl, z = -v[0] * sl + v[2] * cl, y = v[1];
      var y2 = y * cp - z * sp, z2 = y * sp + z * cp;
      return { x: cx + x * R, y: cy + y2 * R, z: z2, vis: z2 > 0 || x * x + y2 * y2 > 1 };
    }
    var fade = function (z) { return Math.max(0, Math.min(1, (z - 0.08) / 0.22)); };
    nctx.globalAlpha = 1 - away; nctx.lineCap = "round";
    /* the network: open a new link now and then, draw the live ones */
    var now = performance.now(), vz = function (c) { return pr(c.v).z; };
    var inView = function (p) { return vz(p.a) > 0.35 && vz(p.b) > 0.35; };
    if (still) {   /* reduced motion: no traffic, every pair drawn faint and still */
      live = pairs.filter(inView).map(function (p) { return { p: p, t0: now - LIFE * 0.5, dir: 1, still: true }; });
    } else {
      if (now >= nextAt && away === 0) { var np = deal(inView); if (np) live.push({ p: np, t0: now, dir: Math.random() < 0.5 ? 1 : -1 }); nextAt = now + GAP * (0.7 + Math.random() * 0.6); }
      live = live.filter(function (l) { return now - l.t0 < LIFE; });
    }
    var ease = function (x) { x = Math.max(0, Math.min(1, x)); return x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2; };
    var dash = Math.max(4, 6 * k), space = Math.max(3, 5 * k);
    live.forEach(function (l) {
      var u = l.still ? 0.5 : (now - l.t0) / LIFE, pts = l.p.pts, N = pts.length - 1;
      /* the line grows from the sender over the first 35% and retracts into the receiver over the last 30% */
      var head = l.still ? 1 : ease(u / 0.35), tail = l.still ? 0 : ease((u - 0.7) / 0.3);
      var ends = Math.max(0, Math.min(1, (Math.min(vz(l.p.a), vz(l.p.b)) - 0.04) / 0.2));   /* gone as an end goes round the back */
      if (ends <= 0 || head <= tail) return;
      var at = function (s) { s = Math.max(0, Math.min(1, l.dir > 0 ? s : 1 - s)); var f = s * N, i = Math.min(N - 1, Math.floor(f)), r = f - i, A = pts[i], B = pts[i + 1]; return pr([A[0] + (B[0] - A[0]) * r, A[1] + (B[1] - A[1]) * r, A[2] + (B[2] - A[2]) * r]); };
      nctx.globalAlpha = (1 - away) * ends * (l.still ? 0.35 : 1);   /* full Northeastern red */
      nctx.strokeStyle = RED; nctx.lineWidth = Math.max(1.5, 2.2 * k);
      nctx.setLineDash([dash, space]); nctx.lineDashOffset = l.still ? 0 : -(now - l.t0) * 0.03 * k;   /* the dashes march from sender to receiver */
      nctx.beginPath();
      var steps = Math.max(2, Math.ceil((head - tail) * 64)), pen = false;
      for (var i = 0; i <= steps; i++) {
        var q = at(tail + (head - tail) * i / steps);
        if (!q.vis) { pen = false; continue; }
        if (pen) nctx.lineTo(q.x, q.y); else { nctx.moveTo(q.x, q.y); pen = true; }
      }
      nctx.stroke(); nctx.setLineDash([]);
      if (l.still) return;
      /* packets: three small dots that travel the whole way, one after another, between 15% and 85% of the link's life */
      for (var n = 0; n < 3; n++) {
        var s2 = (u - 0.15 - n * 0.08) / 0.55; if (s2 <= 0 || s2 >= 1) continue;
        var pp = at(ease(s2)); if (!pp.vis) continue;
        var pr2 = Math.max(2, 3 * k);
        nctx.globalAlpha = (1 - away) * ends;
        nctx.fillStyle = HALO; nctx.beginPath(); nctx.arc(pp.x, pp.y, pr2 + Math.max(1, 1.4 * k), 0, 6.2832); nctx.fill();
        nctx.fillStyle = RED; nctx.beginPath(); nctx.arc(pp.x, pp.y, pr2, 0, 6.2832); nctx.fill();
      }
    });
    nctx.setLineDash([]);
    /* dots: all the same */
    var labels = [];
    camps.forEach(function (c) {   /* hv: how selected (hovered or focused) a campus is, eased so it grows smoothly */
      var t = c === hot ? 1 : 0; c.hv = still ? t : c.hv + (t - c.hv) * 0.3; if (Math.abs(t - c.hv) < 0.01) c.hv = t;
      var q = pr(c.v), a = fade(q.z); if (a <= 0) return;
      nctx.globalAlpha = a * (1 - away); nctx.fillStyle = RED; nctx.strokeStyle = RED;
      nctx.beginPath(); nctx.arc(q.x, q.y, Math.max(3.5, 5.5 * k) * (1 + 0.35 * c.hv), 0, 6.2832); nctx.fill();
      /* a name goes before its dot does: it has faded out by the time the dot starts to fade (z 0.3), and it is never
         shown for a dot outside the canvas, so there is no name without its dot */
      var la = Math.max(0, Math.min(1, (q.z - 0.3) / 0.15)), inside = q.x > 4 && q.x < nW - 4 && q.y > 4 && q.y < nH - 4;
      if (la > 0 && inside) labels.push({ c: c, x: q.x, y: q.y, a: la, side: c.lon < -100 && nW >= 560 ? -1 : 1 });   /* small globes (phones): every name to the right, where there is room */
    });
    /* names: beside the dot (west of the Rockies to the left, the rest to the right); names on the same side are pushed
       apart so they never overlap */
    var FONT = getComputedStyle(document.body).fontFamily;   /* the body text's font, whatever the Fonts menu has set */
    nctx.textBaseline = "middle"; nctx.lineJoin = "round";
    labels.forEach(function (l) {
      l.fs = Math.max(12, 18 * k);
      l.off = 10 * k + 3;
      nctx.font = "600 " + l.fs.toFixed(1) + "px " + FONT;
      var w = l.w = nctx.measureText(l.c.name).width + 4;
      /* a name keeps its side (no flipping, which made it jump); as it nears the canvas edge it fades out instead */
      var over = l.side < 0 ? w - (l.x - l.off) : l.x + l.off + w - nW;
      if (over > -28) l.a *= Math.max(0, Math.min(1, (-4 - over) / 24));   /* gone 4px before the edge, never clipped */
    });
    [-1, 1].forEach(function (side) {
      var grp = labels.filter(function (l) { return l.side === side; }).sort(function (p, q) { return p.y - q.y; }), last = null;
      /* the push from the name above eases away as that name fades, so a name never snaps when its neighbour goes */
      grp.forEach(function (l) { if (l.a <= 0) return; l.ly = last ? Math.max(l.y, l.y + (last.ly + (last.fs + l.fs) * 0.5 + 3 - l.y) * Math.min(1, last.a * 1.5)) : l.y; last = l; });
    });
    labels.forEach(function (l) {
      if (l.a <= 0) return;   /* faded out at the canvas edge */
      var tx = l.x + l.side * l.off;
      nctx.globalAlpha = l.a * (1 - away);
      if (Math.abs(l.ly - l.y) > 2) {   /* moved off its dot: a hairline leads back to it */
        nctx.strokeStyle = INKC; nctx.lineWidth = 1; nctx.globalAlpha = l.a * (1 - away) * 0.45;
        nctx.beginPath(); nctx.moveTo(l.x + l.side * 5 * k, l.y); nctx.lineTo(tx - l.side * 2, l.ly); nctx.stroke();
        nctx.globalAlpha = l.a * (1 - away);
      }
      /* selected (hovered or focused): the name grows by 18%, turns red and is underlined, as a link */
      var hv = l.c.hv, fs = l.fs * (1 + 0.18 * hv);
      nctx.font = "600 " + fs.toFixed(1) + "px " + FONT;
      var w = nctx.measureText(l.c.name).width;
      nctx.textAlign = l.side < 0 ? "right" : "left";
      nctx.strokeStyle = HALO; nctx.lineWidth = Math.max(3, 4.5 * k); nctx.strokeText(l.c.name, tx, l.ly);   /* a white outline round the name */
      nctx.fillStyle = hv > 0.5 ? RED : INKC; nctx.fillText(l.c.name, tx, l.ly);
      if (hv > 0.5) { nctx.fillStyle = RED; nctx.fillRect(l.side < 0 ? tx - w : tx, l.ly + fs * 0.55, w, Math.max(1, 1.5 * k)); }
      /* the hit areas: one round the name, one round the dot (each at least 32px, for a fingertip) */
      var vis = away > 0.5 || l.a < 0.5 ? "hidden" : "", el = l.c.el, de = l.c.dotEl; l.c.shown = true;
      if (el) {
        var hh = Math.max(32, fs * 1.3), x0 = (l.side < 0 ? tx - w : tx) - 4;
        el.style.left = x0 + "px"; el.style.top = (l.ly - hh / 2) + "px"; el.style.width = (w + 8) + "px"; el.style.height = hh + "px"; el.style.visibility = vis;
      }
      if (de) {
        /* no bigger than the gap to the nearest other dot, so two close campuses (Boston, Portland) never share one */
        var near = 1e9; labels.forEach(function (m) { if (m !== l) near = Math.min(near, Math.hypot(m.x - l.x, m.y - l.y)); });
        var ds = Math.max(10, Math.min(Math.max(28, 22 * k), near));
        de.style.left = (l.x - ds / 2) + "px"; de.style.top = (l.y - ds / 2) + "px"; de.style.width = de.style.height = ds + "px"; de.style.visibility = vis;
      }
    });
    hideLinks(true);
    nctx.globalAlpha = 1;
  }
  function hideLinks(onlyUnshown) { camps.forEach(function (c) { if (c.el && (!onlyUnshown || !c.shown)) { c.el.style.visibility = "hidden"; c.dotEl.style.visibility = "hidden"; } }); }
  if (document.fonts) document.fonts.ready.then(placeNet);

  /* ---- the wall (logic and naming as in v2) ----
     A talk is upcoming until it ends (75 minutes after it starts), then becomes a past talk on its own.
     Order: upcoming talks soonest first, then everything else newest first.
     Filter: All · Upcoming talks · Past talks · Articles, one choice at a time; choosing the active one again goes back
     to All. A visually hidden line reads out "n of N shown". */
  var wall = document.getElementById("wall"), fill = wall.querySelector(".wall-fill"), cards = [].slice.call(wall.children).filter(function (c) { return c !== fill; }), TALK_LEN = 75 * 60000;
  function classify() {
    var now = Date.now();
    cards.forEach(function (c) {
      if (c.dataset.type !== "talk") { c.dataset.t = Date.parse(c.dataset.date); return; }
      var start = Date.parse(c.dataset.start), past = start + TALK_LEN <= now, d = c.querySelector(".cbody>.det");
      c.dataset.kind = past ? "past" : "up"; c.dataset.t = start;
      c.classList.toggle("past", past); c.classList.toggle("upcoming", !past);
      d.dataset.label = past ? "Past talk" : "Upcoming talk"; d.dataset.class = past ? "blue" : "lime";
      /* the card's buttons: "Sign up" (to registration) and "Read" (opens the card) while upcoming; once past, only "Read" */
      var su = c.querySelector(".cue.signup"); if (su) su.hidden = past;
    });
  }
  /* the wall keeps the order it is written in (build_site.py): talk, article, talk, article */
  var seq = cards.slice();
  function order() { seq.forEach(function (c) { wall.appendChild(c); }); if (fill) wall.appendChild(fill); }   /* the crosshair field stays last */
  var MATCH = { all: function () { return true; },
    up: function (c) { return c.dataset.type === "talk" && c.dataset.kind === "up"; },
    past: function (c) { return c.dataset.type === "talk" && c.dataset.kind === "past"; },
    posts: function (c) { return c.dataset.type === "post"; } };
  var fb = [].slice.call(document.querySelectorAll("#filters button"));
  var filter = "all";
  classify(); order();
  /* ---- header: the link for the section in view keeps a standing detection box.
     About = the first screen; Events = the wall; Become a part = the last section */
  var head = document.getElementById("head"), navs = [].slice.call(head.querySelectorAll("[data-nav]"));
  function header() {
    /* while the first screen is pinned for the globe ↔ diagram scroll, the header stays as it is at the top of the page;
       it turns white and slim only once the page itself starts moving again */
    var f = document.getElementById("top"), hold = f && f.classList.contains("scrolly") ? Math.max(0, f.offsetHeight - innerHeight) : 0;
    head.classList.toggle("scrolled", scrollY > hold + 40);
  }
  /* the first screen starts below the header at its full (top-of-page) height, which depends on the logo's size slider */
  var firstIn = document.querySelector(".first-in");
  function headRoom() {
    if (!firstIn) return;
    var was = head.classList.contains("scrolled"), bar = head.querySelector(".bar"), lock = head.querySelector(".lock");
    if (was) { bar.style.transition = lock.style.transition = "none"; head.classList.remove("scrolled"); }
    var h = head.getBoundingClientRect().height;
    if (was) { head.classList.add("scrolled"); void head.offsetHeight; bar.style.transition = lock.style.transition = ""; }
    firstIn.style.paddingTop = Math.round(h + 32) + "px";
  }
  /* ---- burger menu (≤860px): opens the sections on demand; closes on a link, Escape, a tap outside, or a wider window ---- */
  var burger = head.querySelector(".burger");
  function setMenu(open) {
    head.classList.toggle("menu-open", open);
    if (burger) { burger.setAttribute("aria-expanded", open ? "true" : "false"); burger.setAttribute("aria-label", open ? "Close menu" : "Menu"); }
  }
  if (burger) {
    burger.addEventListener("click", function (e) { e.stopPropagation(); setMenu(!head.classList.contains("menu-open")); });
    head.querySelectorAll("nav a").forEach(function (a) { a.addEventListener("click", function () { setMenu(false); }); });
    document.addEventListener("click", function (e) { if (head.classList.contains("menu-open") && !e.target.closest("#menu")) setMenu(false); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && head.classList.contains("menu-open")) { setMenu(false); burger.focus(); } });
    addEventListener("resize", function () { if (innerWidth > 860) setMenu(false); });
  }
  window.AIHHeadRoom = headRoom;
  headRoom();
  addEventListener("resize", function () { requestAnimationFrame(headRoom); });
  if (document.fonts) document.fonts.ready.then(headRoom);

  /* every card is the same height whatever the filter: measured with all cards showing, then kept */
  function sizeCards() {
    /* one column (phones): each card keeps its own height, so short cards do not carry empty space */
    if (getComputedStyle(wall).gridTemplateColumns.split(" ").length < 2) { wall.style.gridAutoRows = "auto"; return; }
    var keep = cards.map(function (c) { return c.hidden; });
    cards.forEach(function (c) { c.hidden = false; }); wall.style.gridAutoRows = "";
    var h = Math.max.apply(null, cards.map(function (c) { return c.getBoundingClientRect().height; }));
    cards.forEach(function (c, i) { c.hidden = keep[i]; });
    wall.style.gridAutoRows = Math.ceil(h) + "px";
  }
  /* the crosshair field takes the empty slots at the end of the last row, in any filter; with no empty slot (or one column) it hides */
  function placeFill(n) {
    if (!fill) return;
    if (n == null) n = cards.filter(function (c) { return !c.hidden; }).length;
    var cols = getComputedStyle(wall).gridTemplateColumns.split(" ").length, left = (cols - n % cols) % cols;
    fill.hidden = n === 0 || cols < 2 || left === 0;
    fill.style.gridColumn = left ? "span " + left : "";
    fill.dataset.span = left;
  }
  function setFilter(f) {
    filter = MATCH[f] ? f : "all";
    fb.forEach(function (x) { x.setAttribute("aria-pressed", x.dataset.f === filter ? "true" : "false"); });
    var t = MATCH[filter], n = 0;
    cards.forEach(function (c) { var on = t(c); c.hidden = !on; if (on) n++; });
    document.getElementById("wall-empty").hidden = n > 0;
    placeFill(n);
    document.getElementById("wall-count").textContent = n + " of " + cards.length + " shown";
    sizeCards();
    if (window.AIHGround) AIHGround.measure();
    header();
  }
  fb.forEach(function (x) { x.addEventListener("click", function () {
    var f = x.dataset.f; if (f === filter) f = "all"; setFilter(f); }); });
  document.querySelectorAll("[data-reset]").forEach(function (r) { r.addEventListener("click", function () { setFilter("all"); }); });
  /* talks change state while the page is open: re-check every minute and when the tab is shown again */
  function refresh() {
    var before = cards.map(function (c) { return c.dataset.kind; }).join();
    classify(); if (before !== cards.map(function (c) { return c.dataset.kind; }).join()) { order(); setFilter(filter); }
  }
  setInterval(refresh, 60000); document.addEventListener("visibilitychange", function () { if (!document.hidden) refresh(); });
  /* a nav link shows its detection box only when clicked, for a moment, then hides again */
  var navTimer = 0;
  navs.forEach(function (n) { n.querySelector("a").addEventListener("click", function () {
    navs.forEach(function (o) { o.classList.toggle("on", o === n); });
    clearTimeout(navTimer); navTimer = setTimeout(function () { n.classList.remove("on"); }, 1800);
  }); });

  /* ---- a card opened: the whole card is clickable; the title is the keyboard button ---- */
  var sheet = document.getElementById("sheet"), sin = document.getElementById("sheet-in");
  function openCard(c) {
    current = c;
    sin.innerHTML = "";
    var media = c.querySelector(".ph");
    /* the opened sheet is text only: no photograph */
    var dt = c.querySelector(".cbody>.det"), tab = document.createElement("span");   /* the card's box label, as a tag */
    sheet.dataset.c = dt.dataset.class;   /* the sheet's buttons take the card's colour: lime upcoming, blue past, magenta article */
    tab.className = "tab " + dt.dataset.class; tab.textContent = dt.dataset.label; tab.style.margin = "0"; tab.style.borderRadius = "8px"; sin.appendChild(tab);
    var h = document.createElement("h2"); h.id = "sheet-title"; h.innerHTML = c.querySelector("h3 .open").innerHTML; sin.appendChild(h);
    ["who", "when", "meta"].forEach(function (k) { var e = c.querySelector("." + k); if (e) sin.appendChild(e.cloneNode(true)); });
    var d = document.createElement("p"); d.textContent = c.querySelector(".ds").textContent; sin.appendChild(d);
    [].slice.call(c.querySelector(".more").children).forEach(function (e) { if (e.classList.contains("act-up") && c.dataset.kind === "past") return; sin.appendChild(e.cloneNode(true)); });
    if (false && media && media.querySelector("figcaption")) { var cr = document.createElement("p"); cr.className = "meta"; cr.textContent = "Picture: " + media.querySelector("figcaption").textContent; sin.appendChild(cr); }
    [].forEach.call(sin.querySelectorAll("[data-close]"), function (a) { a.addEventListener("click", function () { sheet.close(); }); });
    if (sheet.showModal) sheet.showModal(); else sheet.setAttribute("open", "");
    /* focus the text, not the first button, so no button looks pressed when a card opens */
    sin.setAttribute("tabindex", "-1"); sin.focus({ preventScroll: true });
    sheet.scrollTop = 0;
  }
  cards.forEach(function (c) { c.addEventListener("click", function (e) { if (!e.target.closest("a[href]")) openCard(c); }); });
  /* the next-session card opens the sheet of the upcoming talk it shows */
  var nextEl = document.getElementById("next");
  if (nextEl) nextEl.addEventListener("click", function (e) { if (e.target.closest("a[href]")) return;
    var c = cards.filter(function (x) { return x.dataset.start === nextEl.dataset.start; })[0]; if (c) openCard(c); });
  sheet.addEventListener("click", function (e) { if (e.target === sheet) sheet.close(); });

  /* ---- sign-up: every "Sign up" for an upcoming talk opens a short form with a reminder of the talk ---- */
  var su = document.getElementById("signup"), suForm = document.getElementById("su-form"), suDone = document.getElementById("su-done"),
      suErr = document.getElementById("su-err"), current = null;
  function talkInfo(c) {
    var nm = c.querySelector(".who .nm"), when = c.querySelector(".when span"), day = c.querySelector(".when time");
    return { title: c.querySelector("h3 .open").innerHTML, speaker: nm ? nm.textContent : "", day: day ? day.textContent : "",
             when: when ? when.innerHTML.split("<br>").map(function (t) { return t.trim(); }).join(" · ") : "" };
  }
  function openSignup(c) {
    if (!c) return; var t = talkInfo(c);
    document.getElementById("su-title").innerHTML = t.title;
    document.getElementById("su-talk").textContent = t.speaker + " · " + t.day + " · " + t.when;
    document.getElementById("su-when").textContent = "See you online on " + t.day + ".";
    suForm.hidden = false; suDone.hidden = true; suErr.hidden = true; su.classList.remove("done");
    if (sheet.open) sheet.close();
    if (su.showModal) su.showModal(); else su.setAttribute("open", "");
    suForm.querySelector("input").focus({ preventScroll: true });
  }
  /* DRAFT: the details are not saved or sent anywhere yet. Connect a form service here (e.g. a Google Form, Formspree,
     or the HCXAI Lab's own endpoint) and only show the check once it confirms. */
  function submitSignup(data) { return Promise.resolve(data); }
  suForm.addEventListener("submit", function (e) {
    e.preventDefault();
    if (!suForm.checkValidity()) { suErr.hidden = false; var bad = suForm.querySelector(":invalid"); if (bad) bad.focus(); return; }
    suErr.hidden = true;
    submitSignup(Object.fromEntries(new FormData(suForm))).then(function () {
      suForm.hidden = true; suDone.hidden = false; requestAnimationFrame(function () { su.classList.add("done"); });
      suForm.reset();
    });
  });
  suForm.querySelector(".su-cancel").addEventListener("click", function () { su.close(); });
  su.addEventListener("click", function (e) { if (e.target === su) su.close(); });
  /* ---- "Become a part": every button opens a "Work in progress" notice, in the colour of its card ---- */
  var wip = document.getElementById("wip");
  document.querySelectorAll(".ways .way a.btn").forEach(function (a) {
    a.addEventListener("click", function (e) {
      e.preventDefault();
      var way = a.closest(".way"), cls = way.dataset.class, det = way.querySelector(".det");
      var tab = document.getElementById("wip-tab"); tab.className = "tab " + cls; tab.textContent = det ? det.dataset.label : "";
      document.getElementById("wip-text").textContent = "“" + a.textContent.trim() + "” is still being set up. Check back soon.";
      wip.dataset.c = cls;
      if (wip.showModal) wip.showModal(); else wip.setAttribute("open", "");
      wip.querySelector(".wip-in").setAttribute("tabindex", "-1"); wip.querySelector(".wip-in").focus({ preventScroll: true });
    });
  });
  wip.addEventListener("click", function (e) { if (e.target === wip) wip.close(); });
  function cardFor(start) { return cards.filter(function (x) { return x.dataset.start === start; })[0]; }
  document.addEventListener("click", function (e) {
    var a = e.target.closest(".cue.signup, .next .btn.cue, #sheet .act-up a"); if (!a) return;
    e.preventDefault(); e.stopPropagation();
    var c = a.closest(".card") || (a.closest(".next") ? cardFor(nextEl.dataset.start) : current);
    openSignup(c);
  }, true);

  /* ---- loop ---- */
  var raf = 0;
  addEventListener("scroll", function () { if (!raf) raf = requestAnimationFrame(function () { raf = 0; globe(); header(); }); }, { passive: true });
  /* on wide screens the globe sits under the "AI and Humanity" lock-up: its centre lines up with the lock-up's centre,
     but it never goes past the page gutter */
  var lock = document.querySelector(".head .lock");
  /* Always measured against the lock-up at its full (unscrolled) size: once you scroll, the lock-up shrinks into the
     slim bar, and aligning to that smaller size moved the globe left. The width is scaled back up from the current font
     size, so the globe's place depends only on the window width and never shifts while scrolling. */
  var alignedFor = 0;
  function alignGlobe(force) {
    if (!force && innerWidth === alignedFor) return;      /* height-only resizes (phone toolbars, our own resize events) change nothing */
    alignedFor = innerWidth;
    var mover = document.getElementById("car") || stage;   /* the whole carousel moves, so both slides line up */
    mover.style.translate = "";
    if (innerWidth < 861 || !lock) return;
    /* the globe sits midway between the window's left edge and the text: equal space on both sides of the disc */
    var r = mover.getBoundingClientRect(), intro = document.querySelector(".first-in .intro");
    if (!intro) return;
    var D = r.width * 0.86, T = intro.getBoundingClientRect().left;   /* 0.86 = the disc's share of the canvas (globe.js "fill") */
    var dx = (T - D) / 2 - (r.left + (r.width - D) / 2);
    mover.style.translate = Math.round(dx) + "px 0";
  }
  alignGlobe(true);

  /* ---- the first screen: globe and diagram, morphed by scroll (or, in carousel mode, by a timer, arrow keys and a swipe) ---- */
  (function () {
    var car = document.getElementById("car"); if (!car) return;
    var slides = car.querySelectorAll(".slide"), cur = 0;   /* the transition (Assemble / Satellites) is chosen in the settings menu */
    var morph = MORPH !== "carousel", anim = 0, MS = 2600;
    if (morph) {   /* one canvas: the diagram slide stays in the page for screen readers only */
      car.classList.add("morph"); slides[1].removeAttribute("inert"); slides[1].classList.add("vh");
      /* scrolling drives the morph. Wide screens: the first screen is pinned (sticky) for a stretch of scroll while the
         globe turns into the diagram, then lets go. Phones: the morph follows the globe as it crosses the screen. */
      var first = document.getElementById("top");
      function pinned() { return innerWidth >= 861; }
      /* phones and tablets: the globe is pinned in the middle of the screen, under the header, for MRUN px of scroll while
         the morph plays; sized from the small viewport height (svh), so Safari's toolbar coming and going moves nothing */
      var gcol = car.parentNode, probe = document.createElement("div"), head = document.querySelector(".head"), MTOP = 0, MRUN = 0, sizedFor = 0;
      probe.className = "svh-probe"; document.body.appendChild(probe);
      function sizePin() {
        if (sizedFor === innerWidth) return; sizedFor = innerWidth;
        var vh = probe.offsetHeight || innerHeight, hh = head ? head.offsetHeight : 80, ch = car.offsetHeight;
        MTOP = Math.round(hh + Math.max(8, (vh - hh - ch) / 2)); MRUN = Math.round(vh);
        first.style.setProperty("--carh", ch + "px"); first.style.setProperty("--mtop", MTOP + "px"); first.style.setProperty("--mrun", MRUN + "px");
      }
      function layout() {
        first.classList.toggle("scrolly", pinned()); first.classList.toggle("mpin", !pinned());
        if (!pinned()) sizePin(); else sizedFor = 0;
      }
      function onScroll() {
        var q;
        if (pinned()) { var r = first.getBoundingClientRect(), run = first.offsetHeight - innerHeight; q = run > 0 ? -r.top / run : 0; q = (q - 0.1) / 0.75; }
        /* phones: how far the page has scrolled since the globe stuck; the morph runs over the middle 80% of the pin */
        else { var stuck = MTOP - gcol.getBoundingClientRect().top; q = (stuck - MRUN * 0.1) / (MRUN * 0.8); }
        q = Math.max(0, Math.min(1, q));
        if (q !== g.getProgress()) { g.setProgress(q); placeNet(); }
      }
      layout(); onScroll();
      addEventListener("scroll", onScroll, { passive: true });
      addEventListener("resize", function () { layout(); onScroll(); });
      return;   /* no timer, no swipe: scrolling is the control */
    }
    function morphTo(i) {   /* run the canvas from where it is now to 0 (globe) or 1 (diagram) */
      cancelAnimationFrame(anim);
      var from = g.getProgress(), t0 = 0, dur = MS * Math.abs(i - from);
      if (still || dur < 1) { g.setProgress(i); placeNet(); return; }
      anim = requestAnimationFrame(function step(t) {
        if (!t0) t0 = t; var k = Math.min(1, (t - t0) / dur);
        g.setProgress(from + (i - from) * (k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2)); placeNet();
        if (k < 1) anim = requestAnimationFrame(step);
      });
    }
    function go(i) {
      i = (i + slides.length) % slides.length; if (i === cur) return;
      if (morph) { morphTo(i); cur = i; return; }
      slides.forEach(function (s, k) {
        s.classList.toggle("on", k === i); s.classList.toggle("left", k < i);
        if (k === i) s.removeAttribute("inert"); else s.setAttribute("inert", "");
      });
      cur = i;
    }
    /* turns on its own every 10 seconds; holds while the pointer or focus is on it; picking a slide restarts the 10 seconds */
    var timer = null, held = false;
    function tick() { clearInterval(timer); if (!still) timer = setInterval(function () { if (!held && !document.hidden) go(cur + 1); }, 10000); }
    car.addEventListener("pointerenter", function () { held = true; });
    car.addEventListener("pointerleave", function () { held = false; });
    car.addEventListener("focusin", function () { held = true; });
    car.addEventListener("focusout", function () { held = false; });
    function pick(i) { go(i); tick(); }
    tick();
    car.addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      if (b.dataset.go != null) pick(+b.dataset.go);
    });
    car.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight") { pick(cur + 1); e.preventDefault(); }
      if (e.key === "ArrowLeft") { pick(cur - 1); e.preventDefault(); }
    });
    var x0 = null, box = car.querySelector(".slides");
    box.addEventListener("pointerdown", function (e) { x0 = e.clientX; });
    box.addEventListener("pointerup", function (e) {
      if (x0 == null) return; var dx = e.clientX - x0; x0 = null;
      if (Math.abs(dx) > 40) pick(cur + (dx < 0 ? 1 : -1));
    });
  })();
  window.AIHAlignGlobe = function () { alignGlobe(true); };   /* the Logo menu changes the lock-up's width */
  addEventListener("load", function () { alignGlobe(true); });
  if (document.fonts) document.fonts.ready.then(function () { alignGlobe(true); });   /* the lock-up's width changes once its font has loaded */
  addEventListener("resize", function () { requestAnimationFrame(function () { alignGlobe(); globe(); sizeCards(); placeFill(); }); });
  addEventListener("load", sizeCards);   /* once the fonts and images have settled */
  globe(); setFilter("all");
  var lastDraw = 0;
  if (!still) requestAnimationFrame(function turn(t) {
    if (lastT && !(g.getProgress && g.getProgress() > 0)) spin = (spin + Math.min(0.1, (t - lastT) / 1000) * SPEED) % 360;   /* no turning while the diagram is out */
    if (FRAME && t - lastDraw < FRAME - 2) { requestAnimationFrame(turn); return; }
    lastT = t; lastDraw = t; globe(); requestAnimationFrame(turn);
  });

  /* ---- entrances: staggered, once ---- */
  var rises = document.querySelectorAll(".rise");
  if (!still && "IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        var i = [].indexOf.call(e.target.parentElement.children, e.target);
        e.target.style.transitionDelay = Math.min(i, 5) * 80 + "ms";
        e.target.classList.add("in"); io.unobserve(e.target);
      });
    }, { rootMargin: "0px 0px -6% 0px" });
    rises.forEach(function (el) { io.observe(el); });
  } else rises.forEach(function (el) { el.classList.add("in"); });
})();
