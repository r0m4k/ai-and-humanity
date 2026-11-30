/* AI and Humanity · website v3 behaviour */
(function () {
  "use strict";
  var still = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---- pixel globe: rotation follows scroll; boxes ride on the sphere and fade before the limb ---- */
  var stage = document.getElementById("stage"), g = AIHGlobe(document.getElementById("globe"), { shape: "square" });
  /* the gradient menu (ground.js) tells the globe which colour reads on the chosen ground */
  function globeColour(e) { if (e.detail && e.detail.globe) g.setColor(e.detail.globe); }
  addEventListener("aih-ground", globeColour);
  if (window.AIHGround && AIHGround.current) globeColour({ detail: AIHGround.current() });
  /* the globe turns on its own (a slow 6° a second) and scrolling adds to the turn */
  var spin = +new URLSearchParams(location.search).get("spin") || 0, lastT = 0;   /* ?spin=deg starts the turn elsewhere (for review) */
  function globe() {
    g.setRotation(still ? -62 : -62 + spin + (scrollY / innerHeight) * 90);
    placeIncidents();
  }

  /* ---- AI incidents: a curated list (build_site.py, INCIDENTS) drawn as red detection boxes on the globe.
     Each box says only "AI incident" and links to the original source; the title shows on hover. ---- */
  var incs = [];
  try { incs = JSON.parse(document.getElementById("incidents").textContent); } catch (e) {}
  incs = incs.map(function (d) {
    var a = document.createElement("a");
    a.className = "det on"; a.dataset.class = "red"; a.dataset.label = "AI incident";
    a.href = d.link; a.target = "_blank"; a.rel = "noopener";
    a.title = d.title; a.setAttribute("aria-label", "AI incident: " + d.title + " (opens the original source)");
    a.style.position = "absolute"; a.style.opacity = 0; a.style.pointerEvents = "none"; a.tabIndex = -1;   /* hidden until placed on the globe */
    a.innerHTML = '<i class="h tl"></i><i class="h tr"></i><i class="h bl"></i><i class="h br"></i>';
    stage.appendChild(a); return { d: d, el: a };
  });
  function placeIncidents() {
    var W = stage.clientWidth, s = Math.max(0.05 * W, innerWidth < 641 ? 40 : 30);   /* never smaller than a fingertip (40px on phones) */
    incs.forEach(function (o) {
      var el = o.el, p = g.project(o.d.lat, o.d.lon);
      /* only on the face of the globe: a box fades out well before the edge, so it never hangs off the sphere */
      if (!p || p.z < 0.62) { el.style.opacity = 0; el.style.pointerEvents = "none"; el.tabIndex = -1; return; }
      el.style.opacity = Math.min(1, (p.z - 0.62) / 0.12); el.style.pointerEvents = ""; el.tabIndex = 0;
      el.style.left = (p.x - s / 2) + "px"; el.style.top = (p.y - s / 2) + "px"; el.style.width = el.style.height = s + "px";
    });
  }

  /* ---- the wall (logic and naming as in v2) ----
     A talk is upcoming until it ends (75 minutes after it starts), then becomes a past talk on its own.
     Order: upcoming talks soonest first, then everything else newest first.
     Filter: All · Upcoming talks · Past talks · Articles, one choice at a time; choosing the active one again goes back
     to All. A visually hidden line reads out "n of N shown". */
  var wall = document.getElementById("wall"), cards = [].slice.call(wall.children), TALK_LEN = 75 * 60000;
  function classify() {
    var now = Date.now();
    cards.forEach(function (c) {
      if (c.dataset.type !== "talk") { c.dataset.t = Date.parse(c.dataset.date); return; }
      var start = Date.parse(c.dataset.start), past = start + TALK_LEN <= now, d = c.querySelector(".cbody>.det");
      c.dataset.kind = past ? "past" : "up"; c.dataset.t = start;
      c.classList.toggle("past", past); c.classList.toggle("upcoming", !past);
      d.dataset.label = past ? "Past talk" : "Upcoming talk"; d.dataset.class = past ? "blue" : "lime";
      /* the card's button: "Sign up" (to registration) while upcoming; once past, "Read" (opens the card) */
      var cue = c.querySelector(".cue");
      if (past) { cue.textContent = "Read"; cue.removeAttribute("href"); cue.setAttribute("aria-hidden", "true"); }
      else { cue.textContent = "Sign up"; cue.setAttribute("href", cue.dataset.href); cue.removeAttribute("aria-hidden"); }
    });
  }
  function order() {
    cards.sort(function (a, b) {
      var ua = a.dataset.kind === "up", ub = b.dataset.kind === "up";
      if (ua !== ub) return ua ? -1 : 1;
      return ua ? a.dataset.t - b.dataset.t : b.dataset.t - a.dataset.t;
    }).forEach(function (c) { wall.appendChild(c); });
  }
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
    head.classList.toggle("scrolled", scrollY > 40);
  }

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
  function setFilter(f) {
    filter = MATCH[f] ? f : "all";
    fb.forEach(function (x) { x.setAttribute("aria-pressed", x.dataset.f === filter ? "true" : "false"); });
    var t = MATCH[filter], n = 0;
    cards.forEach(function (c) { var on = t(c); c.hidden = !on; if (on) n++; });
    document.getElementById("wall-empty").hidden = n > 0;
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
    sin.innerHTML = "";
    var media = c.querySelector(".ph");
    if (media) { var m = media.cloneNode(true); m.classList.remove("art"); var fc = m.querySelector("figcaption"); if (fc) fc.remove(); sin.appendChild(m); }
    var dt = c.querySelector(".cbody>.det"), tab = document.createElement("span");   /* the card's box label, as a tag */
    tab.className = "tab " + dt.dataset.class; tab.textContent = dt.dataset.label; tab.style.margin = "0"; tab.style.borderRadius = "8px"; sin.appendChild(tab);
    var h = document.createElement("h2"); h.id = "sheet-title"; h.innerHTML = c.querySelector("h3 .open").innerHTML; sin.appendChild(h);
    ["who", "when", "meta"].forEach(function (k) { var e = c.querySelector("." + k); if (e) sin.appendChild(e.cloneNode(true)); });
    var d = document.createElement("p"); d.textContent = c.querySelector(".ds").textContent; sin.appendChild(d);
    [].slice.call(c.querySelector(".more").children).forEach(function (e) { if (e.classList.contains("act-up") && c.dataset.kind === "past") return; sin.appendChild(e.cloneNode(true)); });
    if (media && media.querySelector("figcaption")) { var cr = document.createElement("p"); cr.className = "meta"; cr.textContent = "Picture: " + media.querySelector("figcaption").textContent; sin.appendChild(cr); }
    [].forEach.call(sin.querySelectorAll("[data-close]"), function (a) { a.addEventListener("click", function () { sheet.close(); }); });
    if (sheet.showModal) sheet.showModal(); else sheet.setAttribute("open", "");
    sheet.scrollTop = 0;
  }
  cards.forEach(function (c) { c.addEventListener("click", function (e) { if (!e.target.closest("a[href]")) openCard(c); }); });
  /* the next-session card opens the sheet of the upcoming talk it shows */
  var nextEl = document.getElementById("next");
  if (nextEl) nextEl.addEventListener("click", function (e) { if (e.target.closest("a[href]")) return;
    var c = cards.filter(function (x) { return x.dataset.start === nextEl.dataset.start; })[0]; if (c) openCard(c); });
  sheet.addEventListener("click", function (e) { if (e.target === sheet) sheet.close(); });

  /* ---- loop ---- */
  var raf = 0;
  addEventListener("scroll", function () { if (!raf) raf = requestAnimationFrame(function () { raf = 0; globe(); header(); }); }, { passive: true });
  /* on wide screens the globe sits under the "AI and Humanity" lock-up: its centre lines up with the lock-up's centre,
     but it never goes past the page gutter */
  var lock = document.querySelector(".head .lock");
  function alignGlobe() {
    stage.style.translate = "";
    if (innerWidth < 861 || !lock) return;
    var l = lock.getBoundingClientRect(), r = stage.getBoundingClientRect();
    var dx = (l.left + l.width / 2) - (r.left + r.width / 2);
    dx = Math.max(dx, 16 - r.left);                       /* keep the left edge on screen */
    stage.style.translate = Math.round(dx) + "px 0";
  }
  alignGlobe();
  addEventListener("load", alignGlobe);
  addEventListener("resize", function () { requestAnimationFrame(function () { alignGlobe(); globe(); sizeCards(); }); });
  addEventListener("load", sizeCards);   /* once the fonts and images have settled */
  globe(); setFilter("all");
  if (!still) requestAnimationFrame(function turn(t) {
    if (lastT) spin = (spin + Math.min(0.1, (t - lastT) / 1000) * 6) % 360;
    lastT = t; globe(); requestAnimationFrame(turn);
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
