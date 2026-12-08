/* AI and Humanity · generative ground (WebGL)
   A fixed canvas behind the page draws eight soft colour fields with a fragment shader. The fields are never images:
   they flow slowly (noise-warped), and as you scroll each field glides from its place in one scene to its place in
   the next, so the page passes through composed scenes taken from the moodboard (Horizon flow: lagoon → meadow → bokeh)
   and settles into a final one at the end. Film grain is a separate still layer: one noise tile at device-pixel size, made once. */
(function () {
  "use strict";
  var cv = document.getElementById("ground");
  if (!cv) return;
  var still = matchMedia("(prefers-reduced-motion: reduce)").matches;

  function hex(h) { var n = parseInt(h.slice(1), 16); return [(n >> 16) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; }
  /* a field: [x, y, radius, alpha, colour, stretch, angle]; x and y in 0..1 of the viewport */
  function S(bg, warp, streak, fields) { return { bg: hex(bg), warp: warp, streak: streak, f: fields.map(function (a) { return [a[0], a[1], a[2], a[3], hex(a[4]), a[5] || 1, a[6] || 0]; }) }; }
  var SCENES = {
    lagoon: S("#5fb6e2", .18, 0, [
      [.50, -.02, .62, .97, "#eef5f8", 4.2, 0], [.70, .48, .55, .75, "#1f8fc9", 3.2, 0], [.15, .92, .45, .9, "#2f8a3a", 1.8, 0], [.80, .98, .42, .85, "#4a9a34", 1.8, 0],
      [.95, .70, .30, .6, "#2ba3d8"], [.55, .30, .32, .7, "#a9d6ee", 2.0, 0], [.45, 1.05, .30, .8, "#1d5a26", 2.0, 0], [.05, .40, .30, .6, "#cfe7f2"]]),
    bokeh: S("#8fb84a", .12, 0, [
      [.15, .20, .16, .9, "#e8eef0"], [.40, .65, .18, .9, "#e1d84c"], [.70, .30, .17, .85, "#c9de5a"], [.88, .75, .16, .9, "#e8eef0"],
      [.55, .90, .22, .8, "#3a6a22"], [.25, .85, .16, .85, "#d6e05a"], [.62, .08, .15, .8, "#e1d84c"], [.95, .15, .20, .75, "#5d8f2e"]]),
  };
  SCENES.meadow = S("#cfe4dc", .2, 0, [
      [.30, .00, .55, .95, "#f5f7ef", 2.6, 0], [.80, .25, .40, .75, "#9fd0e6", 2.0, 0], [.20, .78, .45, .9, "#cfe05a", 2.4, .1], [.70, .92, .45, .9, "#9cc23e", 2.6, -.1],
      [.95, 1.05, .32, .8, "#4e8a2e", 2.0, 0], [.05, .45, .30, .6, "#e7efd8"], [.50, .62, .30, .7, "#e1d84c", 2.2, 0], [.40, 1.05, .30, .85, "#6f9f30", 2.4, 0]]);

  /* ---- gradient versions for review (switch in the bottom-left menu, or ?g=<key>) ---- */
  var Z = [.5, .5, .1, 0, "#ffffff"];   /* an empty field, for scenes that need fewer than eight */
  /* Pastel meadow: the meadow greens kept, with Data & Society's pink and apricot at the edges of the first and last screens */
  SCENES.pTop = S("#e2eee8", .18, 0, [
      [.50, -.02, .65, .97, "#f8faf8", 4.2, 0], [.60, .50, .40, .45, "#a9d4ea", 2.5, 0], [.15, .95, .45, .7, "#bddc84", 2.0, 0], [.82, 1.0, .42, .6, "#c9e07a", 2.0, 0],
      [.98, .35, .45, .65, "#fbdcc0", 1.4, 0], [.50, .30, .35, .8, "#f4f8f4", 2.0, 0], [.45, 1.05, .30, .55, "#93bf5c", 2.0, 0], [.02, .40, .45, .6, "#f3cfe9", 1.4, 0]]);
  SCENES.pEnd = S("#e4eed6", .12, 0, [
      [.15, .20, .22, .85, "#f9d9ec"], [.40, .65, .22, .7, "#eee48c"], [.70, .30, .22, .8, "#f7f8f0"], [.88, .75, .20, .7, "#fbd6b6"],
      [.55, .90, .26, .6, "#9cc25e"], [.25, .85, .20, .7, "#dfea98"], [.62, .08, .22, .9, "#fcfcf8"], [.95, .15, .24, .6, "#c7e2ee"]]);
  /* Data & Society pastel, with much less pink (2026-12-08): pale sky blue and mint where the pinks were, apricot on the right,
     one faint blush left at the end, lots of white */
  SCENES.dsTop = S("#eef3e6", .16, 0, [
      [.50, -.02, .60, .9, "#fbfaf6", 4.0, 0], [.50, .60, .45, .8, "#e3f4cf", 2.0, 0], [.00, .95, .45, .7, "#e2f0d6"], [1.0, .95, .45, .7, "#f9cfa6"],
      [.98, .30, .50, .85, "#fcd9b8", 1.4, 0], [.30, .20, .30, .6, "#f4f2ee"], [.50, 1.05, .35, .6, "#d5efbd", 2.0, 0], [.02, .35, .50, .85, "#d6eaf3", 1.4, 0]]);
  SCENES.dsMid = S("#eaf3df", .18, 0, [
      [.30, .00, .55, .9, "#fbfaf4", 2.6, 0], [.85, .20, .40, .6, "#cfe6f2", 2.0, 0], [.10, .60, .40, .55, "#dbeef0"], [.75, .90, .45, .7, "#d9efb8", 2.6, 0],
      [.95, 1.05, .32, .6, "#f9d6b4", 2.0, 0], [.05, .45, .30, .6, "#f4f6ec"], [.50, .62, .30, .7, "#e9f5d2", 2.2, 0], [.40, 1.05, .30, .6, "#cbe6a8", 2.4, 0]]);
  SCENES.dsEnd = S("#f6eadc", .14, 0, [
      [.15, .20, .35, .8, "#f5e4e4"], [.40, .65, .30, .7, "#fbe0c2"], [.70, .30, .30, .8, "#fbfaf4"], [.88, .75, .30, .7, "#e2eef6"],
      [.55, .90, .35, .6, "#f9caa8"], [.25, .85, .30, .6, "#e4f2cf"], [.62, .08, .30, .85, "#fdfbf6"], [.95, .15, .30, .6, "#d9ebf4"]]);
  /* Pastel blend: halfway between Pastel meadow and D&S pastel, field by field (place, size, strength and colour) */
  function blend(x, y, k) {
    function mix(a, b) { return a.map(function (v, i) { return v + (b[i] - v) * k; }); }
    return { bg: mix(x.bg, y.bg), warp: x.warp + (y.warp - x.warp) * k, streak: 0,
      f: x.f.map(function (fa, j) { var fb = y.f[j]; return [0, 1, 2, 3].map(function (i) { return fa[i] + (fb[i] - fa[i]) * k; }).concat([mix(fa[4], fb[4]), fa[5] + (fb[5] - fa[5]) * k, fa[6] + (fb[6] - fa[6]) * k]); }) };
  }
  SCENES.bTop = blend(SCENES.pTop, SCENES.dsTop, .5);
  SCENES.bMid = blend(SCENES.meadow, SCENES.dsMid, .5);
  SCENES.bEnd = blend(SCENES.pEnd, SCENES.dsEnd, .5);
  /* a little more colour: coloured fields (not the near-white ones) a touch stronger */
  ["bTop", "bMid", "bEnd"].forEach(function (n) { SCENES[n].f.forEach(function (f) { if (Math.min(f[4][0], f[4][1], f[4][2]) < .93) f[3] = Math.min(1, f[3] * 1.15); }); });

  /* Northeastern red: every pink or lilac field turned into a pale Northeastern red (#D41B2C) of the same lightness */
  var NEU = hex("#d41b2c"), NEU_L = .299 * NEU[0] + .587 * NEU[1] + .114 * NEU[2];
  function toRed(src) {
    return { bg: src.bg.slice(), warp: src.warp, streak: 0, f: src.f.map(function (f) {
      var c = f[4], g = f.slice();
      if (c[0] > .85 && c[2] > c[1] + .03) {
        var L = .299 * c[0] + .587 * c[1] + .114 * c[2], k = Math.min(1, (1 - L) / (1 - NEU_L));
        g[4] = [1 + (NEU[0] - 1) * k, 1 + (NEU[1] - 1) * k, 1 + (NEU[2] - 1) * k];
      }
      return g;
    }) };
  }
  SCENES.nMid = toRed(SCENES.bMid);

  /* Pastel blend variants with colour pooled behind the globe (left half of the first screen) */
  function withGlobe(name, edits) {
    var src = SCENES.bTop, sc = { bg: src.bg.slice(), warp: src.warp, streak: 0, f: src.f.map(function (f) { return f.slice(); }) };
    Object.keys(edits).forEach(function (i) { var e = edits[i]; sc.f[i] = [e[0], e[1], e[2], e[3], hex(e[4]), e[5] || 1, e[6] || 0]; });
    SCENES[name] = sc;
  }
  /* sky: a clear blue pool with green beneath it, deep enough for white pixels (as in the first version) */
  withGlobe("bSky", { 1: [.22, .50, .46, .97, "#5cb2e2", 1.0, 0], 5: [.22, .90, .32, .9, "#5fa83e", 1.8, 0], 7: [-.06, .22, .32, .75, "#f2c4e6", 1.2, 0] });

  SCENES.nSky = toRed(SCENES.bSky);

  /* Become a part alternatives for Sky globe · Northeastern: less yellow and pink at the end of the page */
  /* meadow: the Talks meadow, lighter, with one red-rose touch at the right edge */
  SCENES.eMeadow = S("#e3efe6", .2, 0, [
      [.30, .00, .55, .95, "#f7f9f3", 2.6, 0], [.85, .22, .40, .7, "#a9d6ec", 2.0, 0], [.15, .85, .42, .75, "#c6e08a", 2.4, .1], [.72, .95, .45, .75, "#a8cf6a", 2.6, -.1],
      [.98, .60, .30, .5, "#f3c9c9"], [.05, .45, .30, .6, "#eef4ea"], [.50, .62, .32, .55, "#e6f0d0", 2.2, 0], [.42, 1.05, .30, .7, "#86b552", 2.4, 0]]);
  /* sky: the first screen again, closing the loop: blue pools, green along the bottom, red and apricot only at the corners */
  SCENES.eSky = S("#e4eff2", .18, 0, [
      [.50, .05, .55, .9, "#f8faf9", 3.0, 0], [.22, .45, .40, .75, "#9fd0ec", 1.4, 0], [.78, .40, .38, .65, "#b9def0", 1.6, 0], [.25, .95, .40, .75, "#8fc463", 2.2, 0],
      [.75, 1.0, .40, .7, "#a9d36a", 2.2, 0], [.50, .55, .35, .7, "#f2f6f4", 2.0, 0], [-.04, .20, .28, .55, "#f2c4c6"], [1.02, .85, .28, .5, "#fbdcc0"]]);

  /* D&S clean: after datasociety.net. Very light pastels in broad fields (pink left, mint middle, apricot right, a lilac
     corner), little warp, mixed in OKLab so two colours meet without a grey-brown middle, no saturation boost, faint grain */
  SCENES.cTop = S("#eef6e2", .08, 0, [
      [-.05, .30, .55, .9, "#f6cdef", 1.2, 0], [-.02, .95, .45, .8, "#e6d8f5"], [1.05, .25, .55, .9, "#fde3c6", 1.2, 0], [1.02, .90, .45, .8, "#fbe8cf"],
      [.50, .45, .45, .85, "#ecf8d6", 1.8, 0], [.50, -.05, .50, .7, "#fbfbf6", 3.0, 0], [.30, .70, .30, .5, "#e4f3dc"], [.75, .60, .30, .5, "#f3f4dc"]]);
  SCENES.cMid = S("#eff6e8", .08, 0, [
      [1.05, .20, .50, .85, "#f6d2ef", 1.2, 0], [-.05, .85, .50, .85, "#fde4c8", 1.2, 0], [-.05, .15, .45, .7, "#dfeef7"], [1.02, .95, .45, .7, "#e9ddf5"],
      [.50, .50, .50, .8, "#eaf7d6", 1.8, 0], [.50, -.05, .50, .6, "#fbfbf6", 3.0, 0], [.30, .40, .30, .4, "#eef7e0"], [.70, .70, .30, .4, "#f5f3de"]]);
  SCENES.cEnd = S("#f4f3ea", .08, 0, [
      [-.05, .30, .50, .85, "#fde1c6", 1.2, 0], [1.05, .35, .50, .85, "#f5d0ee", 1.2, 0], [.50, 1.05, .50, .8, "#e7f5d3", 2.0, 0], [.50, -.05, .50, .6, "#fbfbf6", 3.0, 0],
      [.15, .95, .40, .6, "#e5dcf4"], [.90, .95, .40, .6, "#fbe6cf"], [.50, .50, .30, .4, "#f2f7e6"], [.30, .60, .30, .35, "#f0e8f4"]]);

  var OPTIONS = {
    h: { name: "Current", seq: ["lagoon", "meadow", "bokeh"], sat: 1.28, globe: "255,255,255" },
    b: { name: "Pastel blend", seq: ["bTop", "bMid", "bEnd"], sat: 1.32, globe: "34,78,44" },
    m: { name: "NE · end meadow", seq: ["nSky", "nMid", "eMeadow"], sat: 1.32, globe: "255,255,255" },
    s: { name: "NE · end sky", seq: ["nSky", "nMid", "eSky"], sat: 1.32, globe: "255,255,255" },
    mc: { name: "NE · end meadow clean", seq: ["nSky", "nMid", "eMeadow"], sat: 1.1, lab: 1, grain: .07, globe: "255,255,255" },   /* NE · end meadow, blended in OKLab, light grain */
    c: { name: "D&S clean", seq: ["cTop", "cMid", "cEnd"], sat: 1.0, lab: 1, grain: .07, globe: "34,78,44" },
    d: { name: "D&S pastel", seq: ["dsTop", "dsMid", "dsEnd"], sat: 1.05, globe: "34,78,44" }
  };

  var gl = cv.getContext("webgl", { antialias: false, premultipliedAlpha: false });
  if (!gl) { cv.style.background = "linear-gradient(160deg,#cfe3e6,#a9cf8c 50%,#4f8a3a)"; return; }

  var VS = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";
  var FS = [
    "precision highp float;",
    "uniform vec2 res;uniform float t,warp,streak,seed,sat,lab;uniform vec3 bg;",
    /* OKLab, for clean blends (D&S clean): sRGB in and out with a 2.2 curve, which is close enough for soft fields */
    "vec3 toLab(vec3 c){c=pow(max(c,0.),vec3(2.2));float l=pow(.4122214708*c.r+.5363325363*c.g+.0514459929*c.b,1./3.),m=pow(.2119034982*c.r+.6806995451*c.g+.1073969566*c.b,1./3.),s=pow(.0883024619*c.r+.2817188376*c.g+.6299787005*c.b,1./3.);",
    " return vec3(.2104542553*l+.7936177850*m-.0040720468*s,1.9779984951*l-2.4285922050*m+.4505937099*s,.0259040371*l+.7827717662*m-.8086757660*s);}",
    "vec3 fromLab(vec3 c){float l=c.x+.3963377774*c.y+.2158037573*c.z,m=c.x-.1055613458*c.y-.0638541728*c.z,s=c.x-.0894841775*c.y-1.2914855480*c.z;l=l*l*l;m=m*m*m;s=s*s*s;",
    " vec3 r=vec3(4.0767416621*l-3.3077115913*m+.2309699292*s,-1.2684380046*l+2.6097574011*m-.3413193965*s,-.0041960863*l-.7034186147*m+1.7076147010*s);return pow(clamp(r,0.,1.),vec3(1./2.2));}",
    "uniform vec4 B[8];uniform vec3 C[8];uniform vec2 T[8];",
    /* the next scene, for a cross-fade (clean gradients): xk is how far through it, or -1 when fields move instead */
    "uniform vec4 B2[8];uniform vec3 C2[8];uniform vec2 T2[8];uniform vec3 bg2;uniform float xk;",
    "float h(vec2 p){vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}",
    "float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);",
    " return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}",
    "float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*n(p);p=p*2.03+17.;a*=.5;}return s;}",
    "void main(){",
    " vec2 uv=gl_FragCoord.xy/res;uv.y=1.-uv.y;float asp=res.x/res.y;",
    " vec2 q=vec2(uv.x*asp,uv.y);",
    " vec2 w=vec2(fbm(q*1.6+vec2(t*.035,0.)),fbm(q*1.6+vec2(5.2,t*.03)))-.5;",
    " vec2 pq=q+w*warp;",
    " vec3 col=lab>.5?toLab(bg):bg;",
    " for(int i=0;i<8;i++){",
    "  vec2 c=vec2(B[i].x*asp,B[i].y);vec2 d=pq-c;float a=T[i].y,cs=cos(a),sn=sin(a);",
    "  d=vec2(cs*d.x+sn*d.y,-sn*d.x+cs*d.y);d.x/=T[i].x;d.y*=sqrt(T[i].x);",
    "  float r=B[i].z,f=exp(-dot(d,d)/(r*r*.42))*B[i].w;",
    "  if(streak>0.){float s=n(vec2((cs*pq.x+sn*pq.y)*1.2+t*.02,(-sn*pq.x+cs*pq.y)*38.+float(i)*3.1));f*=mix(1.,.45+.9*s,streak);}",
    "  col=mix(col,lab>.5?toLab(C[i]):C[i],clamp(f,0.,1.));",
    " }",
    " if(xk>=0.){vec3 c2=lab>.5?toLab(bg2):bg2;",
    "  for(int i=0;i<8;i++){",
    "   vec2 c=vec2(B2[i].x*asp,B2[i].y);vec2 d=pq-c;float a=T2[i].y,cs=cos(a),sn=sin(a);",
    "   d=vec2(cs*d.x+sn*d.y,-sn*d.x+cs*d.y);d.x/=T2[i].x;d.y*=sqrt(T2[i].x);",
    "   float r=B2[i].z,f=exp(-dot(d,d)/(r*r*.42))*B2[i].w;",
    "   c2=mix(c2,lab>.5?toLab(C2[i]):C2[i],clamp(f,0.,1.));",
    "  }",
    "  col=mix(col,c2,xk);}",
    " if(lab>.5)col=fromLab(col);",
    " col=mix(vec3(dot(col,vec3(.299,.587,.114))),col,sat);",
        " gl_FragColor=vec4(col,1.);}"
  ].join("\n");
  function sh(type, src) { var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; }
  var pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { cv.style.background = "#cfe3e6"; return; }
  gl.useProgram(pr);
  var buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  var loc = gl.getAttribLocation(pr, "p"); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  var U = {}; ["res", "t", "warp", "streak", "seed", "sat", "lab", "bg", "B2", "C2", "T2", "bg2", "xk", "B", "C", "T"].forEach(function (k) { U[k] = gl.getUniformLocation(pr, k); });

  var key = "d";   /* default for new visitors: D&S pastel */
  try { key = localStorage.getItem("aih-ground") || key; } catch (e) {}
  var qg = new URLSearchParams(location.search).get("g"); if (qg) key = qg;
  if (!OPTIONS[key]) key = "d";
  /* grain strength follows the gradient (D&S clean keeps it faint) */
  function grainFor() { var el = document.getElementById("grain"); if (el) el.style.opacity = OPTIONS[key].grain != null ? OPTIONS[key].grain : ""; }
  function tell() { grainFor(); dispatchEvent(new CustomEvent("aih-ground", { detail: OPTIONS[key] })); }

  var scale = 0.5;   /* the fields are soft, so they render at half size; the grain is a separate, sharp layer */
  /* size from the canvas itself (it fills .grounds, which is the large viewport), not innerHeight, which on iPhone stops above the toolbar */
  function resize() { var w = cv.clientWidth || innerWidth, h = cv.clientHeight || innerHeight; cv.width = Math.max(2, Math.round(w * scale)); cv.height = Math.max(2, Math.round(h * scale)); gl.viewport(0, 0, cv.width, cv.height); }
  var stops = [0, 1, 2];
  function measure() {
    var wall = document.getElementById("events"), max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
    var mid = wall ? Math.min(max * .8, Math.max(innerHeight * .6, wall.offsetTop - innerHeight * .3)) : max / 2;
    stops = [0, mid, max];
  }
  function ease(x) { return x * x * (3 - 2 * x); }
  function lerp(a, b, k) { return a + (b - a) * k; }
  var Bv = new Float32Array(32), Cv = new Float32Array(24), Tv = new Float32Array(16);
  var B2v = new Float32Array(32), C2v = new Float32Array(24), T2v = new Float32Array(16);
  /* one scene's fields into the arrays as they are (with the slow drift), for the cross-fade */
  function fill(sc, Bx, Cx, Tx, t) {
    for (var j = 0; j < 8; j++) { var f = sc.f[j];
      Bx[j * 4] = f[0] + (still ? 0 : Math.sin(t * .07 + j * 1.9) * .025); Bx[j * 4 + 1] = f[1] + (still ? 0 : Math.cos(t * .06 + j * 2.7) * .025);
      Bx[j * 4 + 2] = f[2]; Bx[j * 4 + 3] = f[3]; Cx[j * 3] = f[4][0]; Cx[j * 3 + 1] = f[4][1]; Cx[j * 3 + 2] = f[4][2]; Tx[j * 2] = f[5]; Tx[j * 2 + 1] = f[6]; }
  }
  function draw(ms) {
    var seq = OPTIONS[key].seq, y = scrollY, i, k;
    if (y <= stops[1]) { i = 0; k = ease(Math.min(1, Math.max(0, y / stops[1]))); }
    else { i = 1; k = ease(Math.min(1, (y - stops[1]) / Math.max(1, stops[2] - stops[1]))); }
    var a = SCENES[seq[i]], b = SCENES[seq[i + 1]], t = still ? 0 : ms / 1000;
    /* every gradient cross-fades between whole scenes while you scroll, so no field travels across the page changing
       colour on the way (a deep green passing through pale mint read as a dark smudge). The moving-fields path below is
       kept for reference: set xf to false to see it. */
    var xf = true;
    if (xf) { fill(a, Bv, Cv, Tv, t); fill(b, B2v, C2v, T2v, t); gl.uniform4fv(U.B2, B2v); gl.uniform3fv(U.C2, C2v); gl.uniform2fv(U.T2, T2v);
      gl.uniform3f(U.bg2, b.bg[0], b.bg[1], b.bg[2]); }
    gl.uniform1f(U.xk, xf ? k : -1);
    for (var j = 0; j < 8 && !xf; j++) {
      var fa = a.f[j], fb = b.f[j];
      Bv[j * 4] = lerp(fa[0], fb[0], k) + (still ? 0 : Math.sin(t * .07 + j * 1.9) * .025);
      Bv[j * 4 + 1] = lerp(fa[1], fb[1], k) + (still ? 0 : Math.cos(t * .06 + j * 2.7) * .025);
      Bv[j * 4 + 2] = lerp(fa[2], fb[2], k); Bv[j * 4 + 3] = lerp(fa[3], fb[3], k);
      for (var c = 0; c < 3; c++) Cv[j * 3 + c] = lerp(fa[4][c], fb[4][c], k);
      Tv[j * 2] = lerp(fa[5], fb[5], k); Tv[j * 2 + 1] = lerp(fa[6], fb[6], k);
    }
    gl.uniform2f(U.res, cv.width, cv.height); gl.uniform1f(U.t, t);
    gl.uniform1f(U.warp, lerp(a.warp, b.warp, k)); gl.uniform1f(U.streak, lerp(a.streak, b.streak, k));
    gl.uniform1f(U.sat, OPTIONS[key].sat || 1.28); gl.uniform1f(U.lab, OPTIONS[key].lab || 0);
    gl.uniform1f(U.seed, 1);   /* fixed seed: the grain never changes */
    if (xf) gl.uniform3f(U.bg, a.bg[0], a.bg[1], a.bg[2]);
    else gl.uniform3f(U.bg, lerp(a.bg[0], b.bg[0], k), lerp(a.bg[1], b.bg[1], k), lerp(a.bg[2], b.bg[2], k));
    gl.uniform4fv(U.B, Bv); gl.uniform3fv(U.C, Cv); gl.uniform2fv(U.T, Tv);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
  /* film grain: one noise tile made once at device-pixel size and repeated over the page, so it is fine and never changes */
  (function grain() {
    var el = document.getElementById("grain"); if (!el) return;
    var dpr = Math.min(window.devicePixelRatio || 1, 3), N = 256, t = document.createElement("canvas"); t.width = N; t.height = N;
    var x = t.getContext("2d"), im = x.createImageData(N, N), d = im.data, seedv = 1234567;
    for (var i = 0; i < d.length; i += 4) { seedv = (seedv * 1103515245 + 12345) & 0x7fffffff; var v = seedv % 256; d[i] = d[i + 1] = d[i + 2] = v; d[i + 3] = 255; }
    x.putImageData(im, 0, 0);
    el.style.backgroundImage = "url(" + t.toDataURL() + ")"; el.style.backgroundSize = (N / dpr) + "px " + (N / dpr) + "px";
  })();
  resize(); measure(); draw(performance.now()); grainFor();
  var raf = 0;
  function loop(ms) { draw(ms); raf = requestAnimationFrame(loop); }
  if (!still) raf = requestAnimationFrame(loop);
  else addEventListener("scroll", function () { requestAnimationFrame(function () { draw(0); }); }, { passive: true });
  addEventListener("resize", function () { resize(); measure(); draw(performance.now()); });
  addEventListener("load", measure);
  document.addEventListener("visibilitychange", function () { if (document.hidden) cancelAnimationFrame(raf); else if (!still) raf = requestAnimationFrame(loop); });
  window.AIHGround = { measure: measure, current: function () { return OPTIONS[key]; }, key: function () { return key; },
    list: function () { return Object.keys(OPTIONS).map(function (k) { return { key: k, name: OPTIONS[k].name }; }); },
    set: function (k) { if (!OPTIONS[k]) return; key = k; try { localStorage.setItem("aih-ground", k); } catch (e) {} draw(performance.now()); tell(); } };
})();
