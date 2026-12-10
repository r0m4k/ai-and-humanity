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
  var g = MORPH === "carousel" ? AIHGlobe(cvs, { shape: "square" }) : AIHMorph(cvs, { mode: MORPH });
  /* the gradient menu (ground.js) tells the globe which colour reads on the chosen ground */
  function globeColour(e) { if (e.detail && e.detail.globe) g.setColor(e.detail.globe); }
  addEventListener("aih-ground", globeColour);
  if (window.AIHGround && AIHGround.current) globeColour({ detail: AIHGround.current() });
  /* the globe turns on its own (a slow 6° a second) and scrolling adds to the turn */
  var spin = +new URLSearchParams(location.search).get("spin") || 0, lastT = 0;   /* ?spin=deg starts the turn elsewhere (for review) */
  var rotOff = 0, wasMorphed = false;
  function globe() {
    var target = still ? -62 : -62 + spin + (scrollY / innerHeight) * 90;
    if (g.getProgress) {   /* while the diagram is out the globe is frozen; when it comes back, carry on from that frame (no jump) */
      if (g.getProgress() > 0) wasMorphed = true;
      else if (wasMorphed) { rotOff = g.getRotation().lon - target; wasMorphed = false; }
    }
    g.setRotation(target + rotOff);
    placeIncidents();
  }

  /* ---- AI incidents: a curated list (build_site.py, INCIDENTS) drawn as red detection boxes on the globe.
     Each box says only "AI incident" and is not a link; the title shows on hover. ---- */
  var incs = [];
  try { incs = JSON.parse(document.getElementById("incidents").textContent); } catch (e) {}
  incs = incs.map(function (d) {
    var a = document.createElement("span");
    a.className = "det on"; a.dataset.class = "red"; a.dataset.label = "AI incident";
    a.title = d.title; a.setAttribute("role", "img"); a.setAttribute("aria-label", "AI incident: " + d.title);
    a.style.position = "absolute"; a.style.opacity = 0; a.style.pointerEvents = "none";   /* hidden until placed on the globe */
    a.innerHTML = '<i class="h tl"></i><i class="h tr"></i><i class="h bl"></i><i class="h br"></i>';
    stage.appendChild(a); return { d: d, el: a };
  });
  function placeIncidents() {
    var W = stage.clientWidth, s = Math.max(0.05 * W, innerWidth < 641 ? 40 : 30);   /* never smaller than a fingertip (40px on phones) */
    var away = g.getProgress ? Math.min(1, g.getProgress() * 6) : 0;   /* the boxes leave first when the globe morphs into the diagram */
    incs.forEach(function (o) {
      var el = o.el, p = away >= 1 ? null : g.project(o.d.lat, o.d.lon);
      /* only on the face of the globe: a box fades out well before the edge, so it never hangs off the sphere */
      if (!p || p.z < 0.62) { el.style.opacity = 0; el.style.pointerEvents = "none"; return; }
      el.style.opacity = Math.min(1, (p.z - 0.62) / 0.12) * (1 - away); el.style.pointerEvents = away ? "none" : "";
      el.style.left = (p.x - s / 2) + "px"; el.style.top = (p.y - s / 2) + "px"; el.style.width = el.style.height = s + "px";
    });
  }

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

  /* ---- the carousel: globe and diagram; arrows, dots, arrow keys and a swipe ---- */
  (function () {
    var car = document.getElementById("car"); if (!car) return;
    var slides = car.querySelectorAll(".slide"), dots = car.querySelectorAll(".car-dot"), cur = 0;
    var morph = MORPH !== "carousel", anim = 0, MS = 2600;
    if (morph) {   /* one canvas: the diagram slide stays in the page for screen readers only */
      car.classList.add("morph"); slides[1].removeAttribute("inert"); slides[1].classList.add("vh");
      /* scrolling drives the morph. Wide screens: the first screen is pinned (sticky) for a stretch of scroll while the
         globe turns into the diagram, then lets go. Phones: the morph follows the globe as it crosses the screen. */
      var first = document.getElementById("top");
      function pinned() { return innerWidth >= 861; }
      function layout() { first.classList.toggle("scrolly", pinned()); }
      function onScroll() {
        var q;
        if (pinned()) { var r = first.getBoundingClientRect(), run = first.offsetHeight - innerHeight; q = run > 0 ? -r.top / run : 0; q = (q - 0.1) / 0.75; }
        else { var b = stage.getBoundingClientRect(); q = (innerHeight * 0.72 - b.top) / (innerHeight * 0.55); }
        q = Math.max(0, Math.min(1, q));
        if (q !== g.getProgress()) { g.setProgress(q); placeIncidents(); }
      }
      layout(); onScroll();
      addEventListener("scroll", onScroll, { passive: true });
      addEventListener("resize", function () { layout(); onScroll(); });
      /* the two dots: which morph, Assemble (a) or Satellites (d); remembered with the settings menu's choice */
      var M = ["a", "d"], NAMES = ["Assemble: the globe's pixels fly into the diagram", "Satellites: the orbits carry the boxes into place"];
      dots.forEach(function (d, k) {
        d.removeAttribute("data-go"); d.dataset.mode = M[k]; d.setAttribute("aria-label", "Transition: " + NAMES[k]); d.title = NAMES[k].split(":")[0];
        d.setAttribute("aria-current", M[k] === MORPH ? "true" : "false");
      });
      car.querySelector(".car-nav").setAttribute("aria-label", "Choose how the globe turns into the diagram");
      car.querySelector(".car-nav").setAttribute("role", "group");
      car.addEventListener("click", function (e) {
        var b = e.target.closest(".car-dot"); if (!b) return;
        MORPH = b.dataset.mode; g.setMode(MORPH);
        try { localStorage.setItem("aih-morph", MORPH); } catch (er) {}
        document.documentElement.setAttribute("data-morph", MORPH);
        dots.forEach(function (d) { d.setAttribute("aria-current", d === b ? "true" : "false"); });
      });
      return;   /* no timer, no swipe: scrolling is the control */
    }
    function morphTo(i) {   /* run the canvas from where it is now to 0 (globe) or 1 (diagram) */
      cancelAnimationFrame(anim);
      var from = g.getProgress(), t0 = 0, dur = MS * Math.abs(i - from);
      if (still || dur < 1) { g.setProgress(i); placeIncidents(); return; }
      anim = requestAnimationFrame(function step(t) {
        if (!t0) t0 = t; var k = Math.min(1, (t - t0) / dur);
        g.setProgress(from + (i - from) * (k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2)); placeIncidents();
        if (k < 1) anim = requestAnimationFrame(step);
      });
    }
    function go(i) {
      i = (i + slides.length) % slides.length; if (i === cur) return;
      if (morph) { morphTo(i); dots.forEach(function (d, k) { d.setAttribute("aria-current", k === i ? "true" : "false"); }); cur = i; return; }
      slides.forEach(function (s, k) {
        s.classList.toggle("on", k === i); s.classList.toggle("left", k < i);
        if (k === i) s.removeAttribute("inert"); else s.setAttribute("inert", "");
      });
      dots.forEach(function (d, k) { d.setAttribute("aria-current", k === i ? "true" : "false"); });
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
  if (!still) requestAnimationFrame(function turn(t) {
    if (lastT && !(g.getProgress && g.getProgress() > 0)) spin = (spin + Math.min(0.1, (t - lastT) / 1000) * 6) % 360;   /* no turning while the diagram is out */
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
