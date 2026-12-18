/* AI and Humanity · globe ↔ fields diagram, one canvas
   A drop-in for AIHGlobe (same calls: setColor, setRotation, getRotation, project, redraw, setShape),
   plus setProgress(p) and setMode("a" | "d"): p = 0 is the globe, exactly as engine/globe.js draws it
   (same lattice, light, land mask, orbits, square pixels), p = 1 is the fields pentagon.
     a · Particle assembly: the globe's pixels swirl into dotted outlines of the diagram, then it fills in
     d · Satellites: the orbit rings swing face-on into the diagram's circle, five orbit dots ride round to
         the corners and open into the boxes; the globe stays, small and faint, inside the hub
   Through the morph the globe goes on turning in the same lattice (ROT degrees over the transition).
   Needs land-mask.js loaded first (window.AIH_LAND_MASK). */
(function () {
  "use strict";
  var PI = Math.PI;
  var FIELDS = [["Engineering", "What can we build?"], ["Policy & Governance", "How should we govern it?"],
    ["Responsible AI", "How do we get it right?"], ["Humanities & Society", "What matters to us?"], ["Design & HCI", "How should we live with it?"]];
  var INK = [14, 26, 16], SURF = "247,248,244";
  var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  var lerp = function (a, b, t) { return a + (b - a) * t; };
  var ease = function (t) { t = clamp(t, 0, 1); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
  var easeOut = function (t) { t = clamp(t, 0, 1); return 1 - Math.pow(1 - t, 3); };
  var seg = function (p, a, b) { return clamp((p - a) / (b - a), 0, 1); };
  var rgb = function (c) { return "rgb(" + Math.round(c[0]) + "," + Math.round(c[1]) + "," + Math.round(c[2]) + ")"; };
  var mixc = function (a, b, t) { return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)]; };
  function hash(a, b) { var h = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return h - Math.floor(h); }
  function vnoise(lat, lon) {
    var x = lon / 9, y = lat / 9, xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
    var a = hash(xi, yi), b = hash(xi + 1, yi), c2 = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return (a * (1 - fx) + b * fx) * (1 - fy) + (c2 * (1 - fx) + d * fx) * fy;
  }
  /* per-pixel variety, as the engine's hash(round(a), round(b)), but each jump between neighbouring values is
     half as big: half of it is the stepped hash, half a smooth blend of the same values. As the globe turns, a
     pixel's size changes half as abruptly, so the "jiggle" is halved, and it is the same in every state */
  var CALM = 0.5;
  function vhash(a, b) {
    var ra = Math.round(a), rb = Math.round(b), step = hash(ra, rb);
    var xi = Math.floor(a), yi = Math.floor(b), fx = a - xi, fy = b - yi;
    var sm = (hash(xi, yi) * (1 - fx) + hash(xi + 1, yi) * fx) * (1 - fy) + (hash(xi, yi + 1) * (1 - fx) + hash(xi + 1, yi + 1) * fx) * fy;
    return step + (sm - step) * CALM;
  }
  var MASK = null;
  function land(lat, lon) {
    var x = ((lon + 180) / 360) * MASK.w - 0.5, y = ((90 - lat) / 180) * MASK.h - 0.5;
    x = ((x % MASK.w) + MASK.w) % MASK.w; y = clamp(y, 0, MASK.h - 1.001);
    var x0 = Math.floor(x), y0 = Math.floor(y), fx = x - x0, fy = y - y0, x1 = (x0 + 1) % MASK.w, w = MASK.w, d = MASK.d;
    return (d[y0 * w + x0] * (1 - fx) + d[y0 * w + x1] * fx) * (1 - fy) + (d[(y0 + 1) * w + x0] * (1 - fx) + d[(y0 + 1) * w + x1] * fx) * fy;
  }

  function AIHMorph(canvas, opts) {
    opts = opts || {};
    if (!MASK) MASK = (function (m) { var bin = atob(m.b64), out = new Uint8Array(m.w * m.h); for (var i = 0; i < m.w * m.h; i++) out[i] = (bin.charCodeAt(i >> 3) >> (7 - (i & 7))) & 1; return { w: m.w, h: m.h, d: out }; })(window.AIH_LAND_MASK);
    var ctx = canvas.getContext("2d");
    var ORB = [{ r: 1.34, incl: 74, roll: -16, step: 2.4, dot: 0.12, speed: 1 }, { r: 1.2, incl: 66, roll: 22, step: 3.2, dot: 0.1, speed: -0.6 }];
    var L = (function (v) { var n = Math.hypot(v[0], v[1], v[2]); return [v[0] / n, v[1] / n, v[2] / n]; })([-0.55, -0.6, 0.58]);
    var color = [255, 255, 255], lon = 0, tilt = -14, frozenLon = 0, p = 0, dir = 1, mode = opts.mode || "a";
    /* the globe keeps turning through the morph, the way it was already turning: ROT degrees over the whole transition.
       dir 1: p 0 → 1 turns the globe on from the frozen frame (and scrolling back simply rewinds it);
       dir -1: for playing the way back forwards in time: p 1 → 0 turns the globe on and lands on the frozen frame */
    var ROT = 70;
    function turn() { return frozenLon + dir * ROT * p; }
    var dpr = 1, W = 0, H = 0, S = 0, raf = 0, dirty = true, G = null, D = null, cache = {};

    function geometry() {
      S = Math.min(W, H);
      var R = S * 0.86 / 2;   /* engine "fill" 0.86 */
      G = { cx: W / 2, cy: H / 2, R: R, c: Math.max(6, Math.min(14, Math.round((2 * R) / 66))) };
      var Rp = 0.347 * S, cy = H / 2 + 0.015 * S;
      D = { cx: W / 2, cy: cy, Rp: Rp, hubR: 0.13 * S, bw: 0.28 * S, bh: 0.16 * S, v: [] };
      for (var i = 0; i < 5; i++) { var a = -PI / 2 + i * 2 * PI / 5; D.v.push({ x: D.cx + Rp * Math.cos(a), y: cy + Rp * Math.sin(a), a: a }); }
      cache = {};
    }
    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      var r = canvas.getBoundingClientRect(); W = Math.max(1, r.width); H = Math.max(1, r.height);
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr); geometry(); cache = {}; dirty = true; schedule();
    }

    /* ---- the globe, as engine/globe.js computes it, but as a list of pixels ----
       every slot of the lattice is listed, always in the same order (s = 0 where it is empty),
       so a pixel keeps its identity from frame to frame and the morph can be built on the live globe */
    function cells(atLon) {
      if (cache.cl === atLon && cache.cells) return cache.cells;
      var R = G.R, c = G.c, cx = G.cx, cy = G.cy, lam = atLon * PI / 180, phi = tilt * PI / 180;
      var cl = Math.cos(lam), sl = Math.sin(lam), cp = Math.cos(phi), sp = Math.sin(phi), out = [];
      var cols = Math.ceil((2 * R) / c) + 2, rows = cols, x0 = Math.round((cx - (cols * c) / 2) / c) * c, y0 = Math.round((cy - (rows * c) / 2) / c) * c;
      for (var j = 0; j <= rows; j++) {
        var sy = y0 + j * c + c / 2, ny = (sy - cy) / R;
        for (var i = 0; i <= cols + 1; i++) {
          var sx = x0 + i * c + c / 2, nx = (sx - cx) / R, rr = nx * nx + ny * ny;
          if (rr >= 1) continue;
          var slot = { x: sx, y: sy, s: 0, a: 0, rr: rr }; out.push(slot);
          var nz = Math.sqrt(1 - rr), y1 = ny * cp + nz * sp, z1 = -ny * sp + nz * cp, wx = nx * cl + z1 * sl, wz = -nx * sl + z1 * cl;
          var lat = (-Math.asin(clamp(y1, -1, 1)) * 180) / PI, lo = (Math.atan2(wx, wz) * 180) / PI;
          var lit = 0.38 + 0.62 * Math.max(0, nx * L[0] + ny * L[1] + nz * L[2]), edge = Math.min(1, (1 - rr) * 6), ld = land(lat, lo);
          var tex = 0.5 + 0.38 * vnoise(lat, lo) + 0.3 * vhash(lat * 1.4, lo * 1.4);
          var landR = Math.min(1, ld * (0.62 + 0.38 * lit) * edge * tex), seaR = (1 - ld) * 0.22 * (0.6 + 0.4 * lit) * edge * (0.7 + 0.5 * vhash(lat, lo));
          var r, a; if (landR >= seaR) { r = landR; a = 0.72 + 0.28 * lit; } else { r = seaR; a = 0.42; }
          var px = r * 0.42 * c; if (px < 0.07 * c) continue;
          slot.s = Math.max(1, Math.round(px * 1.9 * dpr)) / dpr; slot.a = a; slot.r = px * 1.9;
        }
      }
      cache.cl = atLon; cache.cells = out; return out;
    }
    /* each pixel eases towards its new size and strength instead of snapping to it (time constant TAU),
       which halves the frame-to-frame "jiggle" of the turning lattice; used by every state, so it never changes */
    var TAU = 300, FIXED = opts.frameMs || 0, unsettled = false, MINF = opts.minFrame || 0, lastDraw = 0;   /* frameMs: a fixed step per drawn frame (for recording) */
    function calm(list) {
      var now = performance.now(), sm = cache.sm;
      if (!sm || sm.n !== list.length) { sm = cache.sm = { n: list.length, r: new Float32Array(list.length), a: new Float32Array(list.length), t: 0 }; for (var i = 0; i < list.length; i++) { sm.r[i] = list[i].r || 0; sm.a[i] = list[i].a; } }
      if (!sm.out || sm.out.length !== list.length) sm.out = list.map(function () { return {}; });   /* reused every frame: no garbage */
      var dt = FIXED || (sm.t ? Math.min(60, now - sm.t) : 0), k = dt > 0 ? 1 - Math.exp(-dt / TAU) : 0, out = sm.out, left = false;
      sm.t = now;
      for (var j = 0; j < list.length; j++) {
        var q = list[j], tr = q.r || 0, ta = q.a || sm.a[j];
        sm.r[j] += (tr - sm.r[j]) * k; sm.a[j] += (ta - sm.a[j]) * k;
        if (Math.abs(tr - sm.r[j]) > 0.15) left = true;
        var r = sm.r[j];
        var o = out[j]; o.x = q.x; o.y = q.y; o.rr = q.rr; o.a = sm.a[j]; o.s = r < 0.07 * G.c * 1.9 ? 0 : Math.max(1, Math.round(r * dpr)) / dpr;
      }
      unsettled = left; return out;
    }
    function px(v) { return Math.round(v * dpr) / dpr; }
    function drawCells(list, col, alpha, x, y, k, kx) {
      ctx.fillStyle = rgb(col); k = k == null ? 1 : k; kx = kx == null ? k : kx;
      for (var n = 0; n < list.length; n++) {
        var q = list[n], s = q.s * k; if (s < 0.5) continue;
        var qx = x + (q.x - G.cx) * kx, qy = y + (q.y - G.cy) * k;
        ctx.globalAlpha = q.a * alpha;
        if (k === 1) ctx.fillRect(px(qx - s / 2), px(qy - s / 2), s, s); else ctx.fillRect(qx - s / 2, qy - s / 2, s, s);
      }
      ctx.globalAlpha = 1;
    }
    /* dotted orbit rings, as the engine draws them; incl / roll / radius can be swung (option d) */
    function orbit(ob, cx, cy, rad, incl, roll, phaseLon, col, alpha, back, hideR) {
      var t = incl * PI / 180, ci = Math.cos(t), si = Math.sin(t), rl = roll * PI / 180, cr = Math.cos(rl), sr = Math.sin(rl), ph = (phaseLon * ob.speed * PI) / 180;
      ctx.fillStyle = rgb(col);
      for (var d = 0; d < 360; d += ob.step) {
        var u = (d * PI) / 180 + ph, x = Math.cos(u), s = Math.sin(u), y = s * ci, zz = -s * si;
        if (back !== zz < 0) continue;
        var sx = cx + (x * cr - y * sr) * rad, sy = cy + (x * sr + y * cr) * rad;
        if (back && hideR && (sx - cx) * (sx - cx) + (sy - cy) * (sy - cy) < hideR * hideR) continue;
        var dep = 0.55 + 0.45 * (zz + 1) / 2, sd = Math.max(1, Math.round(ob.dot * G.c * dep * 2.2 * 1.78 * dpr)) / dpr;
        ctx.globalAlpha = alpha * (back ? 0.45 : 0.95); ctx.fillRect(px(sx - sd / 2), px(sy - sd / 2), sd, sd);
      }
      ctx.globalAlpha = 1;
    }
    function orbitPoint(cx, cy, rad, incl, roll, u) {
      var t = incl * PI / 180, rl = roll * PI / 180, x = Math.cos(u), y = Math.sin(u) * Math.cos(t);
      return { x: cx + (x * Math.cos(rl) - y * Math.sin(rl)) * rad, y: cy + (x * Math.sin(rl) + y * Math.cos(rl)) * rad };
    }
    function plainGlobe(atLon) {
      ORB.forEach(function (ob) { orbit(ob, G.cx, G.cy, G.R * ob.r, ob.incl, ob.roll, atLon, color, 1, true, G.R); });
      drawCells(calm(cells(atLon)), color, 1, G.cx, G.cy);
      ORB.forEach(function (ob) { orbit(ob, G.cx, G.cy, G.R * ob.r, ob.incl, ob.roll, atLon, color, 1, false); });
    }

    /* ---- the diagram ---- */
    function humFont() {   /* "humane" follows the logo's Humanity font (the Logo menu) */
      var h = document.querySelector(".lk-main .hum"); return h ? getComputedStyle(h).fontFamily : "'Rocket Rinder', 'Inter Tight'";
    }
    function rr(x, y, w, h, r) { ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x, y, w, h, r); else ctx.rect(x, y, w, h); }
    function wrap(text, maxW) {
      var words = text.split(" "), lines = [], cur = "";
      words.forEach(function (w) { var t = cur ? cur + " " + w : w; if (ctx.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t; });
      if (cur) lines.push(cur); return lines;
    }
    function drawBox(i, cx, cy, k, alpha, textA) {
      if (alpha <= 0) return;
      var w = D.bw * k, h = D.bh * k, x = cx - w / 2, y = cy - h / 2;
      rr(x, y, w, h, S * 0.024 * k);
      ctx.globalAlpha = alpha; ctx.fillStyle = "rgb(" + SURF + ")"; ctx.fill();
      ctx.lineWidth = 1.5; ctx.strokeStyle = "rgba(14,26,16,.16)"; ctx.stroke(); ctx.globalAlpha = 1;
      if (k < 0.85 || textA <= 0) return;
      var fT = Math.max(11, S * 0.03), fQ = Math.max(10, S * 0.024), pad = S * 0.012;
      ctx.font = "600 " + fT + "px 'Inter Tight'"; var tl = wrap(FIELDS[i][0], w - 2 * pad);
      ctx.font = "400 " + fQ + "px 'Inter Tight'"; var ql = wrap(FIELDS[i][1], w - 2 * pad);
      var hT = tl.length * fT * 1.12, hQ = ql.length * fQ * 1.25, gap = fT * 0.3, top = y + h / 2 - (hT + gap + hQ) / 2;
      ctx.textAlign = "center"; ctx.textBaseline = "top"; ctx.fillStyle = rgb(INK);
      ctx.globalAlpha = alpha * textA; ctx.font = "600 " + fT + "px 'Inter Tight'";
      tl.forEach(function (l, n) { ctx.fillText(l, x + w / 2, top + n * fT * 1.12); });
      ctx.globalAlpha = alpha * textA * 0.7; ctx.font = "400 " + fQ + "px 'Inter Tight'";
      ql.forEach(function (l, n) { ctx.fillText(l, x + w / 2, top + hT + gap + n * fQ * 1.25); });
      ctx.globalAlpha = 1;
    }
    function drawHub(alpha, fillA, textA) {
      if (alpha <= 0) return; var r = D.hubR;
      ctx.save(); ctx.translate(D.cx, D.cy);
      if (fillA > 0) {
        ctx.globalAlpha = alpha * fillA * 0.45; ctx.fillStyle = "rgb(" + SURF + ")"; ctx.beginPath(); ctx.arc(0, 0, r + S * 0.012, 0, 2 * PI); ctx.fill();
        ctx.globalAlpha = alpha * fillA; ctx.beginPath(); ctx.arc(0, 0, r, 0, 2 * PI); ctx.fill();
      }
      ctx.globalAlpha = alpha; ctx.lineWidth = 2; ctx.strokeStyle = rgb(INK); ctx.beginPath(); ctx.arc(0, 0, r, 0, 2 * PI); ctx.stroke();
      if (textA > 0) {
        ctx.globalAlpha = alpha * textA; ctx.fillStyle = rgb(INK); ctx.textAlign = "center"; ctx.textBaseline = "middle";
        var f = Math.max(8, S * 0.021); ctx.font = "500 " + f + "px 'Inter Tight'"; if ("letterSpacing" in ctx) ctx.letterSpacing = (f * 0.14) + "px";
        ctx.fillText("A MORE", f * 0.07, -r * 0.42); ctx.fillText("FUTURE", f * 0.07, r * 0.42);
        if ("letterSpacing" in ctx) ctx.letterSpacing = "0px";
        var hf = S * 0.043; ctx.font = hf + "px " + humFont();
        var tw = ctx.measureText("humane").width; if (tw > r * 1.7) { hf *= r * 1.7 / tw; ctx.font = hf + "px " + humFont(); }
        ctx.fillText("humane", 0, r * 0.02);
      }
      ctx.restore(); ctx.globalAlpha = 1;
    }
    function drawSpoke(i, a) {
      if (a <= 0) return; var v = D.v[i], dx = v.x - D.cx, dy = v.y - D.cy, len = Math.hypot(dx, dy), ux = dx / len, uy = dy / len, s0 = D.hubR + S * 0.016;
      ctx.save(); ctx.globalAlpha = a * 0.45; ctx.strokeStyle = rgb(INK); ctx.lineWidth = 1.4; ctx.setLineDash([S * 0.008, S * 0.01]);
      ctx.beginPath(); ctx.moveTo(D.cx + ux * s0, D.cy + uy * s0); ctx.lineTo(v.x, v.y); ctx.stroke(); ctx.restore();
      ctx.globalAlpha = a; ctx.fillStyle = rgb(INK); ctx.beginPath(); ctx.arc(D.cx + ux * s0, D.cy + uy * s0, Math.max(2, S * 0.005), 0, 2 * PI); ctx.fill(); ctx.globalAlpha = 1;
    }
    function drawRing(a) {
      if (a <= 0) return; ctx.fillStyle = rgb(INK); ctx.globalAlpha = a * 0.3;
      var n = Math.round(2 * PI * D.Rp / (S * 0.016)), s = Math.max(1.2, S * 0.0024);
      for (var k = 0; k < n; k++) { var u = k / n * 2 * PI; ctx.fillRect(D.cx + D.Rp * Math.cos(u) - s / 2, D.cy + D.Rp * Math.sin(u) - s / 2, s, s); }
      ctx.globalAlpha = 1;
    }
    function drawDiagram(a) {
      if (a <= 0) return; drawRing(a); for (var i = 0; i < 5; i++) drawSpoke(i, a);
      drawHub(a, 1, 1); for (i = 0; i < 5; i++) drawBox(i, D.v[i].x, D.v[i].y, 1, a, 1);
    }

    /* ---- a · particle assembly ---- */
    function targetsA() {
      var t = [], c = G.c * 1.05, k, n, u;
      n = Math.round(2 * PI * D.hubR / c); for (k = 0; k < n; k++) { u = k / n * 2 * PI; t.push([D.cx + D.hubR * Math.cos(u), D.cy + D.hubR * Math.sin(u)]); }
      D.v.forEach(function (v) {
        var x0 = v.x - D.bw / 2, y0 = v.y - D.bh / 2, nx = Math.round(D.bw / c), ny = Math.round(D.bh / c);
        for (k = 0; k < nx; k++) { t.push([x0 + k * D.bw / nx, y0]); t.push([x0 + D.bw - k * D.bw / nx, y0 + D.bh]); }
        for (k = 0; k < ny; k++) { t.push([x0 + D.bw, y0 + k * D.bh / ny]); t.push([x0, y0 + D.bh - k * D.bh / ny]); }
        var dx = v.x - D.cx, dy = v.y - D.cy, len = Math.hypot(dx, dy), s1 = len - D.bh / 2 - c;
        for (var s = D.hubR + c; s < s1; s += c * 1.6) t.push([D.cx + dx / len * s, D.cy + dy / len * s]);
      });
      n = Math.round(2 * PI * D.Rp / (c * 2.2)); for (k = 0; k < n; k++) { u = k / n * 2 * PI; t.push([D.cx + D.Rp * Math.cos(u), D.cy + D.Rp * Math.sin(u)]); }
      return t;
    }
    function drawA() {
      /* the globe goes on turning in its lattice, exactly as at rest (same pixels, same jiggle); some of its pixels
         let go and ease into the diagram's outlines, the rest fade where they are */
      var L = turn(), live = calm(cells(L));
      if (!cache.A || cache.A.n !== live.length) {
        var ids = live.map(function (q, i) { return { i: i, ang: Math.atan2(q.y - G.cy, q.x - G.cx), rr: q.rr }; })
          .filter(function (q) { return q.rr < 0.86; }).sort(function (a, b) { return a.ang - b.ang; });
        var tg = targetsA().map(function (q) { return { x: q[0], y: q[1], ang: Math.atan2(q[1] - D.cy, q[0] - D.cx) }; }).sort(function (a, b) { return a.ang - b.ang; });
        var to = new Array(live.length), d = new Array(live.length);
        for (var i = 0; i < live.length; i++) d[i] = hash(live[i].x, live[i].y) * 0.22;
        tg.forEach(function (t, k) { to[ids[Math.floor(k * ids.length / tg.length)].i] = t; });
        cache.A = { n: live.length, to: to, d: d };
      }
      var f = seg(p, 0.72, 1), oa = 1 - seg(p, 0, 0.25), dotA = 1 - f * 0.9, A = cache.A;
      ORB.forEach(function (ob) { orbit(ob, G.cx, G.cy, G.R * ob.r, ob.incl, ob.roll, L, color, oa, true, G.R); });
      drawDiagram(f);
      for (var n = 0; n < live.length; n++) {
        var q = live[n], t = A.to[n], u = ease(seg(p, A.d[n], A.d[n] + 0.6));
        if (!t) {
          var s = q.s * (1 - u); if (s < 0.5) continue;
          ctx.globalAlpha = q.a * (1 - u); ctx.fillStyle = rgb(color);
          if (u <= 0) ctx.fillRect(px(q.x - s / 2), px(q.y - s / 2), s, s); else ctx.fillRect(q.x - s / 2, q.y - s / 2, s, s);
          continue;
        }
        var x = lerp(q.x, t.x, u), y = lerp(q.y, t.y, u), s2 = lerp(q.s, G.c * 0.34, u);
        if (s2 < 0.5) continue;
        ctx.globalAlpha = lerp(q.a, 0.75, u) * (u > 0.99 ? dotA : 1); ctx.fillStyle = rgb(mixc(color, INK, u));
        if (u <= 0) ctx.fillRect(px(x - s2 / 2), px(y - s2 / 2), s2, s2); else ctx.fillRect(x - s2 / 2, y - s2 / 2, s2, s2);
      }
      ctx.globalAlpha = 1;
      ORB.forEach(function (ob) { orbit(ob, G.cx, G.cy, G.R * ob.r, ob.incl, ob.roll, L, color, oa, false); });
    }

    /* ---- d · satellites ---- */
    function drawD() {
      var m = ease(seg(p, 0, 0.7)), k = lerp(1, D.hubR * 0.86 / G.R, m), x = lerp(G.cx, D.cx, m), y = lerp(G.cy, D.cy, m), col = mixc(color, INK, m);
      var o1 = ORB[0], o2 = ORB[1], inc1 = lerp(o1.incl, 0, m), rol1 = lerp(o1.roll, 0, m), rad1 = lerp(G.R * o1.r, D.Rp, m);
      var inc2 = lerp(o2.incl, 0, m), rol2 = lerp(o2.roll, 0, m), rad2 = lerp(G.R * o2.r, D.Rp, m), a2 = 1 - seg(p, 0.2, 0.6), ringA = lerp(1, 0.55, m), ph = turn() * (1 - m);
      orbit(o1, x, y, rad1, inc1, rol1, ph, col, ringA, true, G.R * k); orbit(o2, x, y, rad2, inc2, rol2, ph, col, a2 * ringA, true, G.R * k);
      for (var i = 0; i < 5; i++) drawSpoke(i, seg(p, 0.8, 1));
      var hubA = seg(p, 0.45, 0.8);
      drawHub(hubA, 1, 0);
      drawCells(calm(cells(turn())), color, lerp(1, 0.22, seg(p, 0.45, 0.85)), x, y, k);   /* still turning, as it shrinks into the hub */
      if (hubA > 0) drawHub(hubA, 0, seg(p, 0.7, 0.95));
      orbit(o1, x, y, rad1, inc1, rol1, ph, col, ringA, false); orbit(o2, x, y, rad2, inc2, rol2, ph, col, a2 * ringA, false);
      for (i = 0; i < 5; i++) {
        var end = D.v[i].a, start = end - 1.6 - i * 0.12, uu = lerp(start, end, ease(seg(p, 0, 0.72)));
        var sp = orbitPoint(x, y, rad1, inc1, rol1, uu), b = easeOut(seg(p, 0.55 + i * 0.04, 0.9 + i * 0.02));
        if (b < 1) { var ss = lerp(G.c * 0.5, G.c * 1.4, seg(p, 0, 0.5)) * (1 - b); ctx.fillStyle = rgb(col); ctx.fillRect(sp.x - ss / 2, sp.y - ss / 2, ss, ss); }
        if (b > 0) drawBox(i, sp.x, sp.y, lerp(0.08, 1, b), seg(b, 0, 0.25), seg(b, 0.8, 1));
      }
    }

    function draw() {
      raf = 0; if (!dirty) return;
      var tnow = performance.now();   /* minFrame: while the globe only spins, at most one redraw per minFrame ms (phones: 30 a second) */
      if (MINF && p <= 0 && tnow - lastDraw < MINF - 2) { raf = requestAnimationFrame(draw); return; }   /* only while it just spins: the morph itself runs at full rate */
      lastDraw = tnow; dirty = false;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
      if (p <= 0) plainGlobe(lon);
      else if (p >= 1) drawDiagram(1);
      else if (mode === "d") drawD(); else drawA();
      if (unsettled && p < 1 && !FIXED) { unsettled = false; dirty = true; schedule(); }   /* let the pixels finish easing after the turn stops */
    }
    function schedule() { if (!raf) raf = requestAnimationFrame(draw); }
    var ro = "ResizeObserver" in window ? new ResizeObserver(resize) : null;
    if (ro) ro.observe(canvas); else window.addEventListener("resize", resize);
    resize();
    if (document.fonts) document.fonts.ready.then(function () { dirty = true; schedule(); });

    return {
      setShape: function () {}, redraw: function () { dirty = true; schedule(); },
      setColor: function (c) { color = String(c).split(",").map(Number); cache.A = null; dirty = true; schedule(); },
      setRotation: function (lonDeg, tiltDeg) {
        if (tiltDeg != null) tilt = tiltDeg;
        if (p > 0) return;                       /* frozen while the diagram is out */
        if (lonDeg !== lon) { lon = lonDeg; dirty = true; schedule(); }
      },
      getRotation: function () { return { lon: lon, tilt: tilt }; },
      project: function (latDeg, lonDeg) {
        var R = S * 0.86 / 2, la = (latDeg * PI) / 180, lo = ((lonDeg - lon) * PI) / 180;
        var x = Math.cos(la) * Math.sin(lo), y = -Math.sin(la), z = Math.cos(la) * Math.cos(lo);
        var phi = (tilt * PI) / 180, y2 = y * Math.cos(phi) - z * Math.sin(phi), z2 = y * Math.sin(phi) + z * Math.cos(phi);
        return z2 > 0 ? { x: W / 2 + x * R, y: H / 2 + y2 * R, z: z2 } : null;
      },
      setProgress: function (v, d) {
        v = clamp(v, 0, 1); if (d) dir = d < 0 ? -1 : 1;
        if (v > 0 && p <= 0) frozenLon = lon;
        if (v !== p) { p = v; dirty = true; schedule(); }
      },
      getProgress: function () { return p; },
      setMode: function (m) { mode = m === "d" ? "d" : "a"; dirty = true; schedule(); },
      destroy: function () { if (ro) ro.disconnect(); cancelAnimationFrame(raf); }
    };
  }
  window.AIHMorph = AIHMorph;
})();
