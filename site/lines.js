/* AI and Humanity · one line object before "Become a part", after the bundles of fine parallel lines in Stanford HAI's
   briefs, drawn in the globe's language (square pixels on a lattice fixed to the page, with glitches: sliced offsets,
   dropped pixels, the odd pixel in a detection colour).
   The route: in from the left edge beside the last talk cards, a long curved bend down through the left margin, straight
   across the space above the "Become a part" title, a long curved bend down through the right margin, out at the right
   edge beside the four cards. Every option is a pattern drawn in a band that follows that route: the pattern is laid out
   on a strip (cols along the route, rows across it) and each strip cell is placed on the curve.
   Options are chosen in the review menu (options.js) through window.AIHLines.set(n); 0 hides the line. */
(function () {
  "use strict";
  var still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var INK = "255,255,255", ACC = ["#B6F23A", "#5CC8FF", "#FF3FD8", "#FF3B30"], CELL = 5, ROWS = 18, SEED = 1.3;
  function hash(a, b) { var h = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return h - Math.floor(h); }

  /* each pattern draws on the strip through P: cols, rows, t (seconds), seed, px(i, j, alpha, size, accent) and
     line(f, alpha) for a connected curve j = f(i) */
  var OPTIONS = [
    { name: "Glitch scan lines", draw: function (P) {
      var step = Math.floor(P.t * 4);
      for (var j = 1; j < P.rows; j += 3) { var band = Math.floor(j / 6), shift = hash(band + P.seed, step) > .72 ? Math.round((hash(band, step + 9) - .5) * 40) : 0;
        var len = P.cols * (.75 + .25 * hash(j, P.seed)), start = hash(j + 3, P.seed) * (P.cols - len);
        for (var i = 0; i < len; i++) { if (hash(i + step * 31, j) < .07) continue; P.px(Math.round(start + i + shift), j, .3 + .6 * (1 - i / len), 1, shift && hash(i, j + step) > .97); } } } },
    { name: "Data streams", draw: function (P) {
      for (var j = 1; j < P.rows; j += 2) { var sp = .6 + 1.8 * hash(j, P.seed), off = P.t * sp * 14;
        for (var i = 0; i < P.cols; i++) { var u = Math.floor((i - off) / 6);
          if (hash(u, j) > .45) P.px(i, j, .25 + .6 * hash(u + 1, j), 1, hash(u, j + 7) > .985); } } } },
    { name: "Sine waves", draw: function (P) {
      for (var n = 0; n < 7; n++) { var base = (n + .5) * P.rows / 7, amp = P.rows * (.1 + .05 * Math.sin(n * 1.3 + P.seed)), fr = .05 + .012 * n;
        P.line(function (i) { return base + amp * Math.sin(i * fr + P.t * (.6 + n * .07) + n * .9); }, .3 + .08 * n); } } },
    { name: "Sine streams", draw: function (P) {
      for (var n = 0; n < 7; n++) { var base = (n + .5) * P.rows / 7, amp = P.rows * .1, sp = .7 + 1.5 * hash(n, P.seed), off = P.t * sp * 14;
        for (var i = 0; i < P.cols; i++) { var u = Math.floor((i - off) / 5); if (hash(u, n) < .42) continue;
          P.px(i, Math.round(base + amp * Math.sin(i * .07 + n * .8 + P.t * .5)), .3 + .6 * hash(u + 1, n), 1, hash(u, n + 7) > .985); } } } },
    { name: "Glitch sine", draw: function (P) {
      var step = Math.floor(P.t * 4);
      for (var j = 1; j < P.rows; j += 3) { var band = Math.floor(j / 6), shift = hash(band + P.seed, step) > .75 ? Math.round((hash(band, step + 9) - .5) * 36) : 0;
        for (var i = 0; i < P.cols; i++) { if (hash(i + step * 31, j) < .08) continue;
          var y = Math.round(j + 2.2 * Math.sin((i + shift) * .06 + j * .35 + P.t * .7));
          P.px(i + shift, y, .3 + .5 * (.5 + .5 * Math.sin(i * .02 + j)), 1, shift && hash(i, j + step) > .97); } } } }
  ];

  /* ---- one canvas placed on the page (it scrolls with the content, so scrolling never has to redraw it and the line
     cannot lag behind), between the ground and the content: the line passes behind the cards ---- */
  var pc = document.createElement("canvas"); pc.setAttribute("aria-hidden", "true");
  pc.style.cssText = "position:absolute;left:0;top:0;width:100%;height:0;z-index:0;pointer-events:none;display:none";
  var box = { top: 0, h: 0, w: 0 };
  var gr = document.querySelector(".grounds"); if (gr && gr.parentNode) gr.parentNode.insertBefore(pc, gr.nextSibling); else document.body.appendChild(pc);
  var st = document.createElement("style"); st.textContent = "html[data-lines] main{position:relative;z-index:1}"; document.head.appendChild(st);

  /* ---- the route, measured from the layout (page coordinates), sampled once per cell along its length ---- */
  var route = [];   /* [{x, y, nx, ny}] one per strip column */
  function bez(a, b, c, d, n, out) { for (var k = 1; k <= n; k++) { var u = k / n, v = 1 - u;
    out.push([v * v * v * a[0] + 3 * v * v * u * b[0] + 3 * v * u * u * c[0] + u * u * u * d[0], v * v * v * a[1] + 3 * v * v * u * b[1] + 3 * v * u * u * c[1] + u * u * u * d[1]]); } }
  function measure() {
    function R(sel) { var e = document.querySelector(sel); if (!e) return null; var r = e.getBoundingClientRect(); return { l: r.left, r: r.right, t: r.top + scrollY, b: r.bottom + scrollY }; }
    var W = innerWidth, wall = R("#wall"), jh = R("#h-join"), ways = R(".ways");
    route = []; if (!wall || !jh || !ways) return;
    var gl = Math.max(14, wall.l / 2), grx = Math.min(W - 14, ways.r + (W - ways.r) / 2);
    var y0 = wall.b - 120, yMid = wall.b + (jh.t - wall.b) * .55, yEnd = ways.t + 50;
    /* long, soft bends: each one is an S-curve whose ends run flat, reaching well either side of the margin */
    var w1 = Math.max(120, (yMid - y0) * 1.1), w2 = Math.max(120, (yEnd - yMid) * 1.1);
    if (W < 700) { w1 = Math.min(w1, W * .2); w2 = Math.min(w2, W * .2); }   /* phones: tighter bends, so the line does not cross the title */
    var pts = [[-80, y0]];
    function lineTo(x, y) { var a = pts[pts.length - 1], n = Math.max(1, Math.ceil(Math.hypot(x - a[0], y - a[1]) / 30)); for (var k = 1; k <= n; k++) pts.push([a[0] + (x - a[0]) * k / n, a[1] + (y - a[1]) * k / n]); }
    if (gl - w1 > -80) lineTo(gl - w1, y0); else pts = [[gl - w1, y0]];
    bez(pts[pts.length - 1], [gl + w1 * .15, y0], [gl - w1 * .15, yMid], [gl + w1, yMid], 40, pts);
    lineTo(grx - w2, yMid);
    bez(pts[pts.length - 1], [grx + w2 * .15, yMid], [grx - w2 * .15, yEnd], [grx + w2, yEnd], 40, pts);
    if (grx + w2 < W + 80) lineTo(W + 80, yEnd);
    /* resample every CELL px of length, with the normal (pointing to the right of the direction of travel) */
    var L = [0]; for (var k = 1; k < pts.length; k++) L.push(L[k - 1] + Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]));
    var total = L[L.length - 1], seg = 0;
    for (var s = 0; s <= total; s += CELL) {
      while (seg < L.length - 2 && L[seg + 1] < s) seg++;
      var a = pts[seg], b = pts[seg + 1], len = (L[seg + 1] - L[seg]) || 1, u = (s - L[seg]) / len, dx = (b[0] - a[0]) / len, dy = (b[1] - a[1]) / len;
      route.push({ x: a[0] + (b[0] - a[0]) * u, y: a[1] + (b[1] - a[1]) * u, nx: -dy, ny: dx });
    }
    /* the canvas covers the route's height (plus the band and glitch room), the full width of the page */
    var lo = 1e9, hi = -1e9; route.forEach(function (q) { lo = Math.min(lo, q.y); hi = Math.max(hi, q.y); });
    var m = ROWS * CELL + 40; box.top = Math.floor((lo - m) / CELL) * CELL; box.h = Math.ceil(hi + m - box.top); box.w = document.documentElement.clientWidth;
    pc.style.top = box.top + "px"; pc.style.height = box.h + "px"; pc.style.width = box.w + "px";
  }

  var opt = 0;
  function paint(t) {
    var dpr = Math.min(devicePixelRatio || 1, 2), W = Math.round(box.w * dpr), H = Math.round(box.h * dpr), cols = route.length;
    if (!cols || !H) return;
    /* skip the work while the line is off screen */
    if (box.top + box.h < scrollY - 100 || box.top > scrollY + innerHeight + 100) return;
    if (pc.width !== W || pc.height !== H) { pc.width = W; pc.height = H; }
    var x = pc.getContext("2d"), sy = box.top, side = Math.max(1, Math.round(CELL * .8 * dpr));
    x.clearRect(0, 0, W, H);
    var step = Math.floor(t * 3);
    function edge(i, j) { return Math.max(0, Math.min(1, i / 8, (cols - i) / 8, j / 2.5, (ROWS - j) / 2.5)); }
    var P = { cols: cols, rows: ROWS, t: t, seed: SEED,
      px: function (i, j, a, sz, ac) {
        if (i < 0 || i >= cols || j < 0 || j >= ROWS) return; var e = edge(i, j); if (e <= 0) return;
        var q = route[i], off = (j - ROWS / 2) * CELL * .95, px = q.x + q.nx * off, py = q.y + q.ny * off;
        var gx = Math.round(px / CELL) * CELL, gy = Math.round(py / CELL) * CELL - sy;   /* the lattice is fixed to the page */
        var sd = sz == null || sz === 1 ? side : Math.max(1, Math.round(side * sz));
        x.globalAlpha = Math.max(0, Math.min(1, a * e)); x.fillStyle = ac ? ACC[(i + j) & 3] : "rgb(" + INK + ")";
        x.fillRect(Math.round(gx * dpr), Math.round(gy * dpr), sd, sd); },
      line: function (f, alpha) { var prev = null;
        for (var i = 0; i < cols; i++) { var y = Math.round(f(i)), a = typeof alpha === "function" ? alpha(i) : alpha;
          var g = hash(Math.floor(i / 9) + SEED * 7, step) > .965 ? Math.round((hash(i, step) - .5) * 6) : 0;   /* a short slice jumps */
          if (prev != null && !g) { var lo = Math.min(prev, y), hi = Math.max(prev, y); for (var k = lo + 1; k < hi; k++) P.px(i, k, a, 1); }
          if (hash(i + 17, Math.floor(t * 5) + y) > .04) P.px(i, y + g, a, 1, g !== 0 && hash(i, y) > .7);
          prev = g ? null : y; } } };
    OPTIONS[opt - 1].draw(P); x.globalAlpha = 1;
  }
  var last = 0;
  requestAnimationFrame(function tick(ms) { if (opt && !still && ms - last > 33) { last = ms; paint(ms / 1000); } requestAnimationFrame(tick); });   /* about 30 frames a second */
  if (still) addEventListener("scroll", function () { if (opt) paint(4); }, { passive: true });   /* still: draw once when the line comes into view */
  var mt = 0;
  addEventListener("resize", function () { clearTimeout(mt); mt = setTimeout(measure, 120); });
  addEventListener("load", measure);
  document.querySelectorAll("#filters button").forEach(function (b) { b.addEventListener("click", function () { setTimeout(measure, 60); }); });
  function set(n) {
    opt = Math.max(0, Math.min(OPTIONS.length, +n || 0));
    if (opt) document.documentElement.setAttribute("data-lines", opt); else document.documentElement.removeAttribute("data-lines");
    pc.style.display = opt ? "block" : "none"; measure(); if (opt) { pc.width = 0; paint(still ? 4 : performance.now() / 1000); }
  }
  window.AIHLines = { set: set, list: function () { return OPTIONS.map(function (o, i) { return [String(i + 1), (i + 1) + " · " + o.name]; }); } };
})();
