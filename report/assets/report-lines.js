/* AI and Humanity · issue brief · line objects for the pages.
   The website's five line patterns (glitch scan lines, data streams, sine waves, sine streams, glitch sine), each drawn
   in a band that follows a route of straight runs joined by rounded right-angle bends, like the lines in Stanford HAI's
   briefs. Pixels sit on a lattice fixed to the page. A page declares its line on the canvas:
     <canvas class="pline" data-pattern="2" data-route="[[x,y],...]" data-radius="70" data-rows="14" data-ink="255,255,255">
   Coordinates are CSS px on the 816 × 1056 page. The lines move slowly on screen and hold still when printed. */
(function () {
  "use strict";
  var ACC = ["#B6F23A", "#5CC8FF", "#FF3FD8", "#FF3B30"], CELL = 4, SEED = 1.3, SCALE = 2;   /* SCALE: canvas pixels per CSS px (192 dpi in print) */
  function hash(a, b) { var h = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return h - Math.floor(h); }
  var PATTERNS = [
    function scan(P) {
      var step = Math.floor(P.t * 4);
      for (var j = 1; j < P.rows; j += 3) { var band = Math.floor(j / 6), shift = hash(band + P.seed, step) > .72 ? Math.round((hash(band, step + 9) - .5) * 40) : 0;
        var len = P.cols * (.75 + .25 * hash(j, P.seed)), start = hash(j + 3, P.seed) * (P.cols - len);
        for (var i = 0; i < len; i++) { if (hash(i + step * 31, j) < .07) continue; P.px(Math.round(start + i + shift), j, .35 + .6 * (1 - i / len), shift && hash(i, j + step) > .97); } } },
    function streams(P) {
      for (var j = 1; j < P.rows; j += 2) { var sp = .6 + 1.8 * hash(j, P.seed), off = P.t * sp * 14;
        for (var i = 0; i < P.cols; i++) { var u = Math.floor((i - off) / 6); if (hash(u, j) > .45) P.px(i, j, .3 + .6 * hash(u + 1, j), hash(u, j + 7) > .985); } } },
    function sines(P) {
      for (var n = 0; n < 6; n++) { var base = (n + .5) * P.rows / 6, amp = P.rows * (.1 + .05 * Math.sin(n * 1.3 + P.seed)), fr = .05 + .012 * n;
        P.line(function (i) { return base + amp * Math.sin(i * fr + P.t * (.6 + n * .07) + n * .9); }, .35 + .1 * n); } },
    function sineStreams(P) {
      for (var n = 0; n < 6; n++) { var base = (n + .5) * P.rows / 6, amp = P.rows * .1, sp = .7 + 1.5 * hash(n, P.seed), off = P.t * sp * 14;
        for (var i = 0; i < P.cols; i++) { var u = Math.floor((i - off) / 5); if (hash(u, n) < .42) continue;
          P.px(i, Math.round(base + amp * Math.sin(i * .07 + n * .8 + P.t * .5)), .35 + .6 * hash(u + 1, n), hash(u, n + 7) > .985); } } },
    function glitchSine(P) {
      var step = Math.floor(P.t * 4);
      for (var j = 1; j < P.rows; j += 3) { var band = Math.floor(j / 6), shift = hash(band + P.seed, step) > .75 ? Math.round((hash(band, step + 9) - .5) * 36) : 0;
        for (var i = 0; i < P.cols; i++) { if (hash(i + step * 31, j) < .08) continue;
          var y = Math.round(j + 2.2 * Math.sin((i + shift) * .06 + j * .35 + P.t * .7));
          P.px(i + shift, y, .35 + .5 * (.5 + .5 * Math.sin(i * .02 + j)), shift && hash(i, j + step) > .97); } } },
    function bundle(P) {          /* 6 · a bundle of solid parallel lines, as in the HAI briefs, with dropouts */
      for (var j = 1; j < P.rows; j += 2) for (var i = 0; i < P.cols; i++) if (hash(i + Math.floor(P.t * 4) * 17, j) > .05) P.px(i, j, .55 + .4 * (j % 4 === 1), false); },
    function dissolve(P) {        /* 7 · parallel lines that break into scattered pixels along their length */
      for (var j = 1; j < P.rows; j += 2) for (var i = 0; i < P.cols; i++) { var d = .5 + .5 * Math.sin(i / P.cols * Math.PI * 3 + P.t * .4), k = Math.floor(P.t * 3);
        if (hash(i * 3 + j, k) < d * .7) continue; P.px(i, Math.round(j + d * d * 8 * (hash(i, j + k) - .5)), .4 + .55 * (1 - d), d > .8 && hash(i, j) > .96); } },
    function twist(P) {           /* 8 · a ribbon that twists: rows fan out and pinch together */
      for (var n = 0; n < 8; n++) P.line(function (i) { var w = Math.cos(i * .035 + P.t * .5); return P.rows / 2 + (n - 3.5) * (P.rows / 9) * w; },
        function (i) { return .3 + .65 * Math.abs(Math.cos(i * .035 + P.t * .5)); }); },
    function morse(P) {           /* 9 · thick dashes and dots moving along, like a signal */
      for (var j = 2; j < P.rows - 1; j += 4) { var off = P.t * (8 + 6 * hash(j, 2)); for (var i = 0; i < P.cols; i++) { var u = Math.floor((i - off) / 4), on = hash(u, j) > .5;
        if (on) { P.px(i, j, .9, hash(u, j + 5) > .97); P.px(i, j + 1, .9, false); } } } },
    function checker(P) {         /* 10 · a dithered band whose density rises and falls, like a gradient in pixels */
      for (var j = 0; j < P.rows; j++) for (var i = 0; i < P.cols; i++) { var dsty = .5 + .45 * Math.sin(i * .03 - P.t * .6) * Math.cos(j * .4);
        if (hash(i, j + Math.floor(P.t * 2) * 7) < dsty * .75) P.px(i, j, .7, false); } }
  ];
  /* a polyline with rounded corners, resampled every CELL px with its normal */
  function route(points, r) {
    var pts = [points[0]];
    function seg(a, b) { var n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 12)); for (var k = 1; k <= n; k++) pts.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]); }
    for (var k = 1; k < points.length - 1; k++) {
      var p = points[k - 1], c = points[k], n = points[k + 1];
      var d1 = Math.hypot(c[0] - p[0], c[1] - p[1]), d2 = Math.hypot(n[0] - c[0], n[1] - c[1]), rr = Math.min(r, d1 / 2, d2 / 2);
      var a = [c[0] + (p[0] - c[0]) * rr / d1, c[1] + (p[1] - c[1]) * rr / d1], b = [c[0] + (n[0] - c[0]) * rr / d2, c[1] + (n[1] - c[1]) * rr / d2];
      seg(pts[pts.length - 1], a);
      for (var s = 1; s <= 16; s++) { var u = s / 16, v = 1 - u; pts.push([v * v * a[0] + 2 * v * u * c[0] + u * u * b[0], v * v * a[1] + 2 * v * u * c[1] + u * u * b[1]]); }
    }
    seg(pts[pts.length - 1], points[points.length - 1]);
    var L = [0]; for (var q = 1; q < pts.length; q++) L.push(L[q - 1] + Math.hypot(pts[q][0] - pts[q - 1][0], pts[q][1] - pts[q - 1][1]));
    var out = [], sgi = 0;
    for (var sl = 0; sl <= L[L.length - 1]; sl += CELL) {
      while (sgi < L.length - 2 && L[sgi + 1] < sl) sgi++;
      var A = pts[sgi], B = pts[sgi + 1], len = (L[sgi + 1] - L[sgi]) || 1, w = (sl - L[sgi]) / len;
      out.push({ x: A[0] + (B[0] - A[0]) * w, y: A[1] + (B[1] - A[1]) * w, nx: -(B[1] - A[1]) / len, ny: (B[0] - A[0]) / len });
    }
    return out;
  }
  var lines = [].slice.call(document.querySelectorAll("canvas.pline")).map(function (cv) {
    var d = cv.dataset;
    return { cv: cv, pat: PATTERNS[(+d.pattern || 1) - 1], rows: +d.rows || 14, ink: d.ink || "255,255,255",
             alpha: +d.alpha || 1, rt: route(JSON.parse(d.route), +d.radius || 60), seed: SEED + (+d.pattern || 1) };
  });
  function paint(o, t) {
    var cv = o.cv, W = 816 * SCALE, H = 1056 * SCALE; if (cv.width !== W) { cv.width = W; cv.height = H; }
    var x = cv.getContext("2d"), cols = o.rt.length, rows = o.rows, side = Math.round(CELL * .8 * SCALE);
    x.clearRect(0, 0, W, H);
    function edge(i, j) { return Math.max(0, Math.min(1, i / 6, (cols - i) / 6, j / 2.2, (rows - j) / 2.2)); }
    var P = { cols: cols, rows: rows, t: t, seed: o.seed,
      px: function (i, j, a, ac) { if (i < 0 || i >= cols || j < 0 || j >= rows) return; var e = edge(i, j); if (e <= 0) return;
        var q = o.rt[i], off = (j - rows / 2) * CELL * .95, gx = Math.round((q.x + q.nx * off) / CELL) * CELL, gy = Math.round((q.y + q.ny * off) / CELL) * CELL;
        x.globalAlpha = Math.max(0, Math.min(1, a * e * o.alpha)); x.fillStyle = ac ? ACC[(i + j) & 3] : "rgb(" + o.ink + ")";
        x.fillRect(gx * SCALE, gy * SCALE, side, side); },
      line: function (f, alpha) { var prev = null, step = Math.floor(t * 3);
        for (var i = 0; i < cols; i++) { var y = Math.round(f(i)), g = hash(Math.floor(i / 9) + SEED * 7, step) > .965 ? Math.round((hash(i, step) - .5) * 6) : 0;
          if (prev != null && !g) { var lo = Math.min(prev, y), hi = Math.max(prev, y); for (var k = lo + 1; k < hi; k++) P.px(i, k, alpha); }
          if (hash(i + 17, Math.floor(t * 5) + y) > .04) P.px(i, y + g, alpha, g !== 0 && hash(i, y) > .7);
          prev = g ? null : y; } } };
    o.pat(P);
    /* glitches on top of every pattern: a few short blocks of the band torn sideways, and loose white pixels nearby */
    var gs = Math.floor(t * 2);
    for (var b = 0; b < 7; b++) {
      var i0 = Math.floor(hash(b * 3.1 + o.seed, gs) * (cols - 30)), w = 6 + Math.floor(hash(b, gs + 2) * 22), dj = Math.round((hash(b + 9, gs) - .5) * rows * 1.4);
      var j0 = Math.floor(hash(b + 4, gs + 5) * rows * .6), h = 2 + Math.floor(hash(b, gs + 7) * 4);
      for (var ii = i0; ii < i0 + w; ii++) for (var jj = j0; jj < j0 + h; jj++) if (hash(ii, jj + gs) > .35) P.px(ii, Math.max(0, Math.min(rows - 1, jj + dj)), .9, hash(ii + jj, gs) > .93);
    }
    for (var d = 0; d < 60; d++) { var di = Math.floor(hash(d + o.seed, gs + 11) * cols), q = o.rt[di]; if (!q) continue;
      var off = (hash(d, gs + 13) - .5) * rows * CELL * 3.2, gx = Math.round((q.x + q.nx * off) / CELL) * CELL, gy = Math.round((q.y + q.ny * off) / CELL) * CELL;
      x.globalAlpha = .5 + .5 * hash(d, gs); x.fillStyle = hash(d + 3, gs) > .9 ? ACC[d & 3] : "rgb(" + o.ink + ")"; x.fillRect(gx * SCALE, gy * SCALE, side, side); }
    x.globalAlpha = 1;
  }
  var still = matchMedia("(prefers-reduced-motion: reduce)").matches || /print/.test(location.search);
  lines.forEach(function (o) { paint(o, 4); });
  if (!still) { var last = 0; requestAnimationFrame(function tick(ms) { if (ms - last > 50) { last = ms; lines.forEach(function (o) { paint(o, ms / 1000); }); } requestAnimationFrame(tick); }); }
  /* printing: draw the still frame and hand each line to the printer as an image (canvases can drop out of PDFs) */
  window.AIHReportFreeze = function () { lines.forEach(function (o) { paint(o, 4);
    var im = new Image(); im.src = o.cv.toDataURL("image/png"); im.className = "pline"; im.alt = ""; o.cv.replaceWith(im); o.cv = document.createElement("canvas"); });
    lines = []; };
  addEventListener("beforeprint", function () { if (window.AIHReportFreeze) AIHReportFreeze(); });
})();
