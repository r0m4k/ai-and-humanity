/* AI and Humanity · dot globe
   One glyph (a circle) on a fixed screen lattice. Each cell samples the rotating Earth;
   land and light set the radius. Rotation is a plain value, so the globe can follow scroll,
   time, a pointer or a slider.

   const g = AIHGlobe(canvas, { cell: 9 });
   g.setRotation(lonDeg, tiltDeg);   // redraws on the next frame
   g.destroy();

   Needs land-mask.js loaded first (window.AIH_LAND_MASK). */
(function () {
  "use strict";

  function decodeMask(m) {
    var bin = atob(m.b64), w = m.w, h = m.h, out = new Uint8Array(w * h);
    for (var i = 0; i < w * h; i++) out[i] = (bin.charCodeAt(i >> 3) >> (7 - (i & 7))) & 1;
    return { w: w, h: h, d: out };
  }
  var MASK = null;

  function AIHGlobe(canvas, opts) {
    opts = opts || {};
    var o = {
      cell: opts.cell || 0,            // lattice pitch in CSS px; 0 = auto (about 66 cells across the globe, 6–14px)
      maxR: opts.maxR || 0.42,         // largest dot radius as a share of the cell
      minR: opts.minR || 0.07,         // smallest visible dot
      ocean: opts.ocean == null ? 0.22 : opts.ocean, // ocean dot size relative to land (0 hides the ocean)
      oceanAlpha: opts.oceanAlpha == null ? 0.42 : opts.oceanAlpha,
      color: opts.color || "255,255,255",
      light: opts.light || [-0.55, -0.6, 0.58], // from top left, toward the viewer
      shape: opts.shape || "circle",   // "circle" (dots) or "square" (pixels)
      pills: opts.pills !== false,     // fuse bright horizontal neighbours into pills (circles only)
      orbits: opts.orbits || [         // dotted orbit rings: radius (× globe), tilt (deg), spacing (deg), dot r (× cell), phase speed
        { r: 1.34, incl: 74, roll: -16, step: 2.4, dot: 0.12, speed: 1 },
        { r: 1.2, incl: 66, roll: 22, step: 3.2, dot: 0.1, speed: -0.6 }
      ],
      fill: opts.fill || 0.86,         // globe diameter as a share of the smaller canvas side (orbits get the rest)
      tiltDefault: opts.tilt == null ? -14 : opts.tilt
    };
    if (!MASK) MASK = decodeMask(window.AIH_LAND_MASK);
    var ctx = canvas.getContext("2d");
    var cellNow = 9, lon = 0, tilt = o.tiltDefault, dpr = 1, W = 0, H = 0, raf = 0, dirty = true;
    var L = norm(o.light);

    function norm(v) { var n = Math.hypot(v[0], v[1], v[2]); return [v[0] / n, v[1] / n, v[2] / n]; }

    /* texture fixed to the planet (lat/lon), so it turns with the globe and never shimmers:
       a soft value noise (terrain-like patches) plus a per-cell hash (pixel-to-pixel variety) */
    function hash(a, b) { var h = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return h - Math.floor(h); }
    function vnoise(lat, lon) {
      var x = lon / 9, y = lat / 9, xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
      fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
      var a = hash(xi, yi), b = hash(xi + 1, yi), c2 = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
      return (a * (1 - fx) + b * fx) * (1 - fy) + (c2 * (1 - fx) + d * fx) * fy;
    }

    /* bilinear land sample → 0..1, so coastlines get intermediate dot sizes */
    function land(latDeg, lonDeg) {
      var x = ((lonDeg + 180) / 360) * MASK.w - 0.5, y = ((90 - latDeg) / 180) * MASK.h - 0.5;
      x = ((x % MASK.w) + MASK.w) % MASK.w; y = Math.max(0, Math.min(MASK.h - 1.001, y));
      var x0 = Math.floor(x), y0 = Math.floor(y), fx = x - x0, fy = y - y0, x1 = (x0 + 1) % MASK.w, w = MASK.w, d = MASK.d;
      return (d[y0 * w + x0] * (1 - fx) + d[y0 * w + x1] * fx) * (1 - fy) + (d[(y0 + 1) * w + x0] * (1 - fx) + d[(y0 + 1) * w + x1] * fx) * fy;
    }

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      var r = canvas.getBoundingClientRect();
      W = Math.max(1, r.width); H = Math.max(1, r.height);
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      dirty = true; schedule();
    }

    function draw() {
      raf = 0; if (!dirty) return; dirty = false;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      var R = Math.min(W, H) * o.fill / 2, c = o.cell || Math.max(6, Math.min(14, Math.round((2 * R) / 66))), cx = W / 2, cy = H / 2;
      cellNow = c;
      var lam = (lon * Math.PI) / 180, phi = (tilt * Math.PI) / 180;
      var cl = Math.cos(lam), sl = Math.sin(lam), cp = Math.cos(phi), sp = Math.sin(phi);

      drawOrbits(cx, cy, R, true);

      var cols = Math.ceil((2 * R) / c) + 2, rows = cols, x0 = cx - (cols * c) / 2, y0 = cy - (rows * c) / 2;
      // snap the lattice to whole pixels from the canvas origin, so the grid never shimmers while rotating
      x0 = Math.round(x0 / c) * c; y0 = Math.round(y0 / c) * c;
      ctx.fillStyle = "rgb(" + o.color + ")";
      for (var j = 0; j <= rows; j++) {
        var sy = y0 + j * c + c / 2, ny = (sy - cy) / R, run = 0, runStart = 0;
        for (var i = 0; i <= cols + 1; i++) {
          var sx = x0 + i * c + c / 2, nx = (sx - cx) / R, rr = nx * nx + ny * ny, r = 0, a = 1;
          if (rr < 1) {
            var nz = Math.sqrt(1 - rr);
            // view space → world: undo tilt (about x), then spin (about y)
            var y1 = ny * cp + nz * sp, z1 = -ny * sp + nz * cp;
            var wx = nx * cl + z1 * sl, wz = -nx * sl + z1 * cl, wy = y1;
            var lat = (-Math.asin(Math.max(-1, Math.min(1, wy))) * 180) / Math.PI;
            var lo = (Math.atan2(wx, wz) * 180) / Math.PI;
            var shade = Math.max(0, nx * L[0] + ny * L[1] + nz * L[2]);
            var lit = 0.38 + 0.62 * shade;                         // never fully dark: the far side still reads
            var edge = Math.min(1, (1 - rr) * 6);                  // soft limb
            var ld = land(lat, lo);
            var tex = 0.5 + 0.38 * vnoise(lat, lo) + 0.3 * hash(Math.round(lat * 1.4), Math.round(lo * 1.4));
            var landR = Math.min(1, ld * (0.62 + 0.38 * lit) * edge * tex), seaR = (1 - ld) * o.ocean * (0.6 + 0.4 * lit) * edge * (0.7 + 0.5 * hash(Math.round(lat), Math.round(lo)));
            if (landR >= seaR) { r = landR; a = 0.72 + 0.28 * lit; } else { r = seaR; a = o.oceanAlpha; }
          }
          var px = r * o.maxR * c;
          var full = o.shape === "circle" && a > 0.7 && r > 0.9 && run < 4;
          if (o.pills && full) { if (!run) runStart = sx; run++; continue; }
          if (run) { pill(runStart, sx - c, sy, o.maxR * c * 0.86); run = 0; }
          if (px >= o.minR * c) {
            ctx.globalAlpha = a;
            if (o.shape === "square") {
              // pixel: snap the side to whole pixels so squares stay crisp; a square holds about as much ink as the dot it replaces
              var side = Math.max(1, Math.round(px * 1.9 * dpr)) / dpr;
              ctx.fillRect(Math.round((sx - side / 2) * dpr) / dpr, Math.round((sy - side / 2) * dpr) / dpr, side, side);
            } else { ctx.beginPath(); ctx.arc(sx, sy, px, 0, 6.2832); ctx.fill(); }
          }
        }
        if (run) { pill(runStart, x0 + (cols + 1) * c + c / 2, sy, o.maxR * c * 0.86); run = 0; }
      }
      ctx.globalAlpha = 1;
      drawOrbits(cx, cy, R, false);
    }

    function pill(xa, xb, y, r) {
      ctx.globalAlpha = 1; ctx.beginPath();
      if (xb - xa < 1) { ctx.arc(xa, y, r, 0, 6.2832); ctx.fill(); return; }
      ctx.moveTo(xa, y - r); ctx.lineTo(xb, y - r); ctx.arc(xb, y, r, -1.5708, 1.5708);
      ctx.lineTo(xa, y + r); ctx.arc(xa, y, r, 1.5708, 4.7124); ctx.fill();
    }

    /* dotted orbits, split into a back half (under the globe) and a front half (over it) */
    function drawOrbits(cx, cy, R, back) {
      ctx.fillStyle = "rgb(" + o.color + ")";
      o.orbits.forEach(function (ob) {
        var t = (ob.incl * Math.PI) / 180, ci = Math.cos(t), si = Math.sin(t), rl = (ob.roll * Math.PI) / 180, cr = Math.cos(rl), sr = Math.sin(rl), phase = (lon * ob.speed * Math.PI) / 180;
        for (var d = 0; d < 360; d += ob.step) {
          var u = (d * Math.PI) / 180 + phase, x = Math.cos(u), s = Math.sin(u);
          var y = s * ci, zz = -s * si;                      // ring inclined toward the viewer: a flat ellipse
          var xr = x * cr - y * sr, yr = x * sr + y * cr;    // then rolled in the picture plane
          if (back !== zz < 0) continue;
          var sx = cx + xr * R * ob.r, sy = cy + yr * R * ob.r;
          if (back && (sx - cx) * (sx - cx) + (sy - cy) * (sy - cy) < R * R) continue; // hidden behind the globe
          var depth = 0.55 + 0.45 * (zz + 1) / 2;
          ctx.globalAlpha = back ? 0.45 : 0.95;
          var rad = ob.dot * cellNow * depth * 2.2;
          if (o.shape === "square") { var sd = Math.max(1, Math.round(rad * 1.78 * dpr)) / dpr; ctx.fillRect(Math.round((sx - sd / 2) * dpr) / dpr, Math.round((sy - sd / 2) * dpr) / dpr, sd, sd); }
          else { ctx.beginPath(); ctx.arc(sx, sy, rad, 0, 6.2832); ctx.fill(); }
        }
      });
      ctx.globalAlpha = 1;
    }

    function schedule() { if (!raf) raf = requestAnimationFrame(draw); }

    var ro = "ResizeObserver" in window ? new ResizeObserver(resize) : null;
    if (ro) ro.observe(canvas); else window.addEventListener("resize", resize);
    resize();

    return {
      setShape: function (sh) { o.shape = sh; dirty = true; schedule(); },
      setColor: function (rgb) { o.color = rgb; dirty = true; schedule(); },
      setRotation: function (lonDeg, tiltDeg) { lon = lonDeg; if (tiltDeg != null) tilt = tiltDeg; dirty = true; schedule(); },
      getRotation: function () { return { lon: lon, tilt: tilt }; },
      /* geometry for annotation overlays (detection boxes): screen position of a lat/lon, or null when it faces away */
      project: function (latDeg, lonDeg) {
        var R = Math.min(W, H) * o.fill / 2, la = (latDeg * Math.PI) / 180, lo = ((lonDeg - lon) * Math.PI) / 180;
        var x = Math.cos(la) * Math.sin(lo), y = -Math.sin(la), z = Math.cos(la) * Math.cos(lo);
        var phi = (tilt * Math.PI) / 180, y2 = y * Math.cos(phi) - z * Math.sin(phi), z2 = y * Math.sin(phi) + z * Math.cos(phi);
        return z2 > 0 ? { x: W / 2 + x * R, y: H / 2 + y2 * R, z: z2 } : null;
      },
      redraw: function () { dirty = true; schedule(); },
      destroy: function () { if (ro) ro.disconnect(); cancelAnimationFrame(raf); }
    };
  }
  window.AIHGlobe = AIHGlobe;
})();
