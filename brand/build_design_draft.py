"""AI and Humanity · design draft v2 (2026-11-18)
Builds brand/design-draft.html: every final decision and rule, shown with the live components lifted from the built
site (site/index.html), so the draft can never drift from the site. Run after site/build_site.py:

    python3 brand/build_design_draft.py
Serve ai-and-humanity-v3/ (launch config "aih-brand", port 8770) and open /brand/design-draft.html."""
import re
from pathlib import Path

HERE = Path(__file__).parent
SITE = HERE.parent / "site"
html = (SITE / "index.html").read_text()


def block(start_pat, end="</li>"):
    i = html.index(start_pat)
    j = html.index(end, i) + len(end)
    return html[i:j]


def by_indent(start_pat):
    """from the line holding start_pat to the closing tag at the same indent"""
    i = html.index(start_pat)
    ls = html.rfind("\n", 0, i) + 1
    indent = html[ls:i]
    j = html.index("\n" + indent + "</div>", i) + len(indent) + 7
    return html[ls:j]


def fix(s):
    s = s.replace(' rise"', '"').replace(" rise ", " ").replace('src="assets/', 'src="../site/assets/')
    return s


upcoming = fix(block('<li class="card talk upcoming"'))
past = fix(block('<li class="card talk past"'))
article = fix(block('<li class="card post"'))
way = fix(block('<li class="way'))
nxt = fix(by_indent('<div class="next'))
filters = fix(by_indent('<div class="filters"'))
lock = re.search(r'<a class="lock" href="#top"[^>]*>.*?</a>', html, re.S).group(0)
navs = re.search(r'<nav aria-label="Main"><ul>.*?</ul></nav>', html, re.S).group(0)
foot = fix(block('<footer class="foot">', "</footer>"))
script_data = (SITE / "assets/script-data.svg").read_text().replace("<svg ", '<svg class="script" aria-hidden="true" ', 1)

SW = [  # token, hex, role
    ("--det-lime", "#B6F23A", "Upcoming talk · the next session · Speak · About link"),
    ("--det-blue", "#5CC8FF", "Past talk · Read (paper club) · Talks and articles link"),
    ("--det-magenta", "#FF3FD8", "Article · Co-host · Become a part link"),
    ("--det-red", "#FF3B30", "AI incident on the globe · All filter · Talk (Discord)"),
]
SURF = [("--ink", "#0E1A10", "all text on light; black underline of every button"),
        ("--surface", "#F7F8F4", "light cards: talks, the strip, Become a part, sheet"),
        ("--surface-deep", "#173B12", "dark green cards: articles only, white text"),
        ("#FFFFFF", "#FFFFFF", "the slim header bar once you scroll")]
GROUND = [("lagoon", ["#5fb6e2", "#eef5f8", "#1f8fc9", "#2f8a3a", "#a9d6ee", "#1d5a26"]),
          ("meadow", ["#cfe4dc", "#f5f7ef", "#9fd0e6", "#cfe05a", "#9cc23e", "#e1d84c"]),
          ("bokeh", ["#8fb84a", "#e8eef0", "#e1d84c", "#c9de5a", "#3a6a22", "#5d8f2e"])]


def sw(t, h, r, dark=False):
    return f'<li><span class="chip" style="background:{h}"></span><b>{t}</b><code>{h}</code><span>{r}</span></li>'


def rule(items):
    return "<ul class='rules'>" + "".join(f"<li>{x}</li>" for x in items) + "</ul>"


def sec(n, title, intro, body):
    return f'''<section class="dsec" id="s{n}"><div class="dl"><p class="dn">{n:02d}</p><h2>{title}</h2><p class="di">{intro}</p></div><div class="dr">{body}</div></section>'''


S = []
S.append(sec(1, "Name and lock-up", "Final name. The lock-up pairs the grotesk with the one fixed script word.",
             f'<div class="panel g-mist big-lock">{lock}</div>' + rule([
                 "Name: <b>AI and Humanity</b>. Written in full, never abbreviated in the interface.",
                 "Lock-up: “AI and” in Inter Tight 500, “Humanity” in the pixel script. It links back to the top.",
                 "Header: large on the ground at the top, smaller once the page scrolls. Footer: the same lock-up, small."])))
S.append(sec(2, "Colour", "Four recognition colours, each with one job per element. Surfaces are flat; no glass anywhere.",
             '<h3>Recognition colours</h3><ul class="swl">' + "".join(sw(*x) for x in SW) + "</ul>"
             + '<h3>Ink and surfaces</h3><ul class="swl">' + "".join(sw(*x) for x in SURF) + "</ul>"
             + rule(["Captions on lime, blue, magenta and red use dark ink (<code>--det-ink</code>).",
                     "No glass, no blur on cards, buttons, labels or the header (the header is solid white when slim)."])))
S.append(sec(3, "Type", "Inter Tight for everything; the handwritten pixel script for one word, in a few fixed places only.",
             f'''<div class="panel g-mist typespec">
  <p class="t-h2">Talks and articles</p><p class="t-sub">Section titles · Inter Tight 500 · clamp(32–52px) · always classical</p>
  <p class="t-card">Whose {script_data} is it?</p><p class="t-sub">Talk titles · 26px · one script word where the talk has one</p>
  <p class="t-body">AI and Humanity is a speaker series at Northeastern University about how artificial intelligence is changing the way people learn, work and are judged.</p><p class="t-sub">Body · 17–20px · plain, never script</p>
</div>''' + rule([
                 "<b>Script: yes</b> — the lock-up (“Humanity”), the original talk titles (<i>data</i>, <i>auditors</i>, <i>no?</i>), the upcoming-talk strip, the four Become-a-part titles (<i>talk, club, event, Discord</i>).",
                 "<b>Script: no</b> — section titles, the About text, article titles, buttons, filters, captions, the footer.",
                 "One script word per line of text, at most. It sits on the shared baseline (30/14 pixel frame).",
                 "New words: <code>tools/pixel-script.html?text=…&amp;px=7&amp;size=240</code> → <code>site/assets/script-&lt;word&gt;.svg</code>. Each keeps the plain word as hidden text."])))
S.append(sec(4, "Ground", "One generative WebGL ground behind the whole page: soft colour fields that flow slowly and morph scene to scene as you scroll (“Horizon flow”).",
             '<div class="scenes">' + "".join(
                 f'<figure><div class="scene" style="background:radial-gradient(60% 55% at 25% 15%,{c[1]} 0%,transparent 62%),radial-gradient(55% 60% at 80% 40%,{c[2]} 0%,transparent 66%),radial-gradient(60% 55% at 30% 90%,{c[3]} 0%,transparent 62%),radial-gradient(50% 50% at 85% 95%,{c[4]} 0%,transparent 60%),{c[0]}"></div><figcaption>{n}</figcaption></figure>'
                 for n, c in GROUND) + "</div>" + rule([
                 "Order: lagoon (first screen) → meadow (talks and articles) → bokeh (Become a part, footer). The saturated greens at the end stay.",
                 "Fields are generated, never images. They drift slowly; scroll moves each field from one scene to the next.",
                 "Film grain: one fixed noise tile at device-pixel size, opacity .22, overlay. Fine and still — never animated (“no TV static”).",
                 "Readability: a pale wash sits behind the About text (right side) and along the top of the first screen, so the header and lock-up read."])))
S.append(sec(5, "Detection box", "The image-recognition box is the brand’s one graphic device: a 2px frame, four square handles centred on its corners, and a caption on its top edge.",
             f'<div class="panel g-mist"><ol class="wall demo-cards one">{upcoming}</ol></div>' + rule([
                 "The caption is joined to the frame: it sits on the top edge with no gap, flush with the left side.",
                 "Handles sit centred on the corners. Frame and caption share the element’s colour.",
                 "Captions are short nouns: “Upcoming talk”, “Past talk”, “Article”, “AI incident”, “Speak / Read / Co-host / Talk”.",
                 "Buttons never carry a caption — only the box."])))
S.append(sec(6, "Buttons", "Every button is plain text over a black underline. On hover, focus or press the line turns into a detection box. Hover these.",
             f'''<div class="panel g-mist btnrow">
  <span class="det" data-class="lime" data-label=""><i class="h tl"></i><i class="h tr"></i><i class="h bl"></i><i class="h br"></i><a class="btn" href="#s6">Sign up</a></span>
  <span class="det" data-class="blue" data-label=""><i class="h tl"></i><i class="h tr"></i><i class="h bl"></i><i class="h br"></i><a class="btn" href="#s6">Read</a></span>
  <span class="det" data-class="magenta" data-label=""><i class="h tl"></i><i class="h tr"></i><i class="h bl"></i><i class="h br"></i><a class="btn" href="#s6">Become a part</a></span>
</div>
<ol class="steps"><li><b>0–.15s</b> the black line drops ~5px, still black</li><li><b>.15–.33s</b> it widens to the box and takes the colour</li><li><b>.33–.53s</b> two sides grow up from its ends</li><li><b>.53–.71s</b> the top closes from both corners to the middle</li><li><b>.71s</b> the corner handles appear</li></ol>''' + rule([
                 "The text is centred in the box: 10px above and below, 12px beyond each side.",
                 "Leaving runs it backwards; reduced motion shows the box without the animation.",
                 "A selected filter keeps its box. Card buttons animate when the whole card is hovered.",
                 "Rows of buttons step in by 12px so the boxes, not the words, meet the margin.",
                 "Labels: <b>Sign up</b> (upcoming talks → registration), <b>Read</b> (past talks and articles → the sheet)."])))
S.append(sec(7, "Header", "Fixed. Tall and transparent at the top; a slim solid white bar once you scroll past 40px.",
             f'''<div class="panel g-lagoon demo-head"><header class="head">{'<div class="bar">'}{lock}{navs}</div></header></div>
<div class="panel g-lagoon demo-head"><header class="head scrolled"><div class="bar">{lock}{navs}</div></header></div>''' + rule([
                 "Links: <b>About · Talks and articles · Become a part</b> — all three are buttons (section 06), lime · blue · magenta.",
                 "Heights: 96px tall → 70px slim on desktop; on phones the links take a second row under the lock-up.",
                 "No transparency effect on the slim bar: plain white.",
                 "The page cannot be pulled above the header (no rubber-band)."])))
S.append(sec(8, "Globe", "A pixel globe of white squares that turns on its own and faster as you scroll. Red boxes mark AI incidents.",
             '<div class="panel g-lagoon globe-demo"><div class="stage" id="dstage"><canvas id="dglobe"></canvas></div></div>' + rule([
                 "Squares, not dots, in many sizes: size follows land, coastline and a texture fixed to the map, so it never forms rings.",
                 "Rotation: about 6° a second, plus scroll. It sits under the lock-up on desktop, centred in its column.",
                 "Incidents: a hand-curated list, <b>one per continent</b>, each a red box captioned “AI incident” that links to its original source.",
                 "A box shows only on the globe’s face and fades out before the edge; never floating off the sphere."])))
S.append(sec(9, "Cards", "Talks and articles share one card, the same size whatever the type or filter.",
             f'<div class="panel g-meadow"><ol class="wall demo-cards">{upcoming}{past}{article}</ol></div>' + rule([
                 "<b>Upcoming talk</b>: light card, lime box, “Upcoming talk”, button “Sign up”.",
                 "<b>Past talk</b>: light card, blue box, “Past talk”, button “Read”. A talk turns past on its own 75 minutes after it starts.",
                 "<b>Article</b>: dark green card, magenta box, always “Article”, button “Read”.",
                 "Talk cards: photo, speaker, affiliation, date box, title — the description lives only in the opened sheet.",
                 "No lift on hover; the button animates instead. The whole card opens the sheet."])))
S.append(sec(10, "Filter", "One choice at a time.",
             f'<div class="panel g-meadow demo-filters">{filters}</div>' + rule([
                 "Options: <b>All · Upcoming talks · Past talks · Articles</b>. Choosing the active one again goes back to All.",
                 "Order of cards: upcoming talks soonest first, then everything else newest first.",
                 "A hidden line reads “n of N shown” to screen readers; an empty filter says “Nothing on this yet. Show everything”."])))
S.append(sec(11, "Upcoming talk strip", "One line on the first screen, in the upcoming card’s style.",
             f'<div class="panel g-lagoon demo-next">{nxt}</div>' + rule([
                 "Caption “Upcoming talk” on a small lime box round the photo; title with its script word; speaker · date · time; “Sign up”.",
                 "Clicking anywhere else opens the talk’s sheet."])))
S.append(sec(12, "Become a part", "Four ways in, as light cards with the title inside the box.",
             f'<div class="panel g-bokeh"><ol class="ways one">{way}</ol></div>' + rule([
                 "Speak (lime) · Read — weekly paper club, independent of the series (blue) · Co-host — open to every domain (magenta) · Talk — Discord (red).",
                 "No numbers. The section title stays classical."])))
S.append(sec(13, "Footer", "F6, a quiet line.", f'<div class="panel g-bokeh demo-foot">{foot}</div>'))
S.append(sec(14, "Layout and mobile", "", rule([
    "Content width 1280px with a 16–56px gutter. Boxes and frames meet the margin, not the words inside them.",
    "First screen: globe left (wider column), text right; no taller than the screen. Sections follow closely (24–40px top padding).",
    "Phones: one column, text before the globe; the strip becomes photo + text with Sign up underneath; filters on one line from 390px.",
    "Tap targets 30px and up (incident boxes ≥30px); a Close stays at the top of an opened sheet and the page behind does not scroll.",
    "Checked at 1440, 1000, 760, 390 and 320px: no sideways scroll."])))
S.append(sec(15, "Draft notes", "Things that are placeholders or must change before launch.", rule([
    "Links: registration, apply, paper club, collaborate and Discord go to <code>example.org</code> placeholders.",
    "Photo credits were removed from article images for the draft. They are CC-BY 4.0: restore each author’s credit before launch.",
    "Speakers, talks and articles are sample content. The paper club has no day, time or place yet.",
    "Retired: glass surfaces, numbered cards, the search bar, Blog, “Region Humanity / Region AI”, the live incident feed, pill buttons, button captions, the 12 header versions."])))

doc = f'''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>AI and Humanity · Design draft v2</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@400;500;600;700&display=swap">
<link rel="stylesheet" href="../site/kit/aih.css"><link rel="stylesheet" href="../site/site.css"><link rel="stylesheet" href="../site/header.css">
<style>
body{{background:var(--mist)}}
.dhead{{max-width:1280px;margin:0 auto;padding:56px clamp(16px,4vw,56px) 24px}}
.dhead h1{{font:500 var(--t-display)/1 var(--sans);letter-spacing:-.04em}}
.dhead p{{max-width:62ch;font-size:19px;margin-top:16px}}
.dhead .meta{{font-size:14px;font-weight:600;opacity:.7;margin-top:10px}}
.toc{{display:flex;flex-wrap:wrap;gap:6px 18px;margin-top:22px;font-size:14px}}.toc a{{color:inherit}}
.dsec{{max-width:1280px;margin:0 auto;padding:44px clamp(16px,4vw,56px);display:grid;grid-template-columns:minmax(0,.36fr) minmax(0,1fr);gap:24px 48px;border-top:1px solid rgba(14,26,16,.12)}}
.dn{{font:600 13px var(--sans);opacity:.6}}.dsec h2{{font:500 30px/1.1 var(--sans);letter-spacing:-.025em;margin-top:4px}}.di{{margin-top:10px;font-size:16px;line-height:1.5;opacity:.85}}
.dr{{min-width:0;display:grid;gap:18px;align-content:start}}.dr>h3{{font:600 15px var(--sans)}}
.rules{{padding-left:20px;display:grid;gap:6px;font-size:16px;line-height:1.5}}
.panel{{border-radius:22px;padding:28px;overflow:hidden;position:relative}}
.g-mist{{background:#fff}}
.g-lagoon{{background:radial-gradient(60% 55% at 25% 10%,#eef5f8 0%,transparent 62%),radial-gradient(55% 60% at 80% 50%,#1f8fc9 0%,transparent 66%),radial-gradient(60% 50% at 20% 100%,#2f8a3a 0%,transparent 62%),#5fb6e2}}
.g-meadow{{background:radial-gradient(60% 55% at 30% 0%,#f5f7ef 0%,transparent 62%),radial-gradient(45% 50% at 80% 25%,#9fd0e6 0%,transparent 66%),radial-gradient(60% 55% at 25% 90%,#cfe05a 0%,transparent 62%),#cfe4dc}}
.g-bokeh{{background:radial-gradient(30% 35% at 20% 20%,#e8eef0 0%,transparent 62%),radial-gradient(30% 35% at 45% 70%,#e1d84c 0%,transparent 66%),radial-gradient(30% 35% at 75% 30%,#c9de5a 0%,transparent 62%),radial-gradient(40% 40% at 60% 100%,#3a6a22 0%,transparent 62%),#8fb84a}}
.swl{{list-style:none;padding:0;display:grid;gap:8px}}.swl li{{display:grid;grid-template-columns:34px 140px 90px 1fr;gap:12px;align-items:center;font-size:15px}}
.chip{{width:34px;height:34px;border-radius:8px;box-shadow:inset 0 0 0 1px rgba(0,0,0,.08)}}code{{font-size:13px}}
.big-lock .lock{{font-size:clamp(40px,5vw,64px)}}
.typespec{{display:grid;gap:4px}}.t-h2{{font:500 var(--t-h2)/1.05 var(--sans);letter-spacing:-.03em}}.t-card{{font:500 26px/1.12 var(--sans);letter-spacing:-.025em;margin-top:18px}}.t-body{{font-size:19px;line-height:1.5;margin-top:18px;max-width:58ch}}.t-sub{{font-size:13px;font-weight:600;opacity:.6}}
.scenes{{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px}}.scene{{aspect-ratio:4/3;border-radius:16px}}.scenes figcaption{{font:600 14px var(--sans);margin-top:6px}}
.demo-cards{{grid-template-columns:repeat(3,minmax(0,1fr));grid-auto-rows:auto;margin:0}}.demo-cards.one{{grid-template-columns:minmax(0,420px)}}
.ways.one{{grid-template-columns:minmax(0,340px);margin:0}}
.btnrow{{display:flex;flex-wrap:wrap;gap:22px 44px;padding-left:40px}}
.steps{{padding-left:20px;display:grid;gap:4px;font-size:15px}}
.demo-head{{padding:0;min-height:110px}}.demo-head .head{{position:relative}}.demo-head .head .bar{{padding-inline:28px}}
.globe-demo .stage{{max-width:440px;margin:0 auto}}
.demo-next .next{{margin-top:0}}.demo-filters .filters{{padding-left:12px}}
.demo-foot .foot{{background:none}}.demo-foot .fline,.demo-foot .credits{{padding-inline:0}}
@media (max-width:900px){{.dsec{{grid-template-columns:minmax(0,1fr)}}.demo-cards{{grid-template-columns:minmax(0,1fr)}}.swl li{{grid-template-columns:34px 1fr;}}.swl li code,.swl li span{{grid-column:2}}.scenes{{grid-template-columns:minmax(0,1fr)}}}}
</style></head>
<body>
<header class="dhead">
  <p class="meta">Design draft v2 · 18 November 2026 · replaces brand-sheet.html</p>
  <h1>AI and Humanity</h1>
  <p>Every decision that is final for website v3, with the real components from the built site. Anything not listed here is retired.</p>
  <nav class="toc">{"".join(f'<a href="#s{i+1}">{t}</a>' for i, t in enumerate(["Lock-up","Colour","Type","Ground","Detection box","Buttons","Header","Globe","Cards","Filter","Upcoming strip","Become a part","Footer","Layout and mobile","Draft notes"]))}</nav>
</header>
{chr(10).join(S)}
<script src="../site/engine/land-mask.js"></script><script src="../site/engine/globe.js"></script>
<script>
(function(){{
  var g=AIHGlobe(document.getElementById("dglobe"),{{shape:"square"}}),st=document.getElementById("dstage");
  var box=document.createElement("span");box.className="det on";box.dataset.class="red";box.dataset.label="AI incident";box.style.position="absolute";box.innerHTML='<i class="h tl"></i><i class="h tr"></i><i class="h bl"></i><i class="h br"></i>';st.appendChild(box);
  var spin=0,last=0;function f(t){{if(last)spin+=(t-last)/1000*6;last=t;g.setRotation(-62+spin);var p=g.project(40.7,-74),s=Math.max(30,.05*st.clientWidth);
    if(p&&p.z>.62){{box.style.opacity=1;box.style.left=(p.x-s/2)+"px";box.style.top=(p.y-s/2)+"px";box.style.width=box.style.height=s+"px"}}else box.style.opacity=0;requestAnimationFrame(f)}}
  requestAnimationFrame(f);
  [].forEach.call(document.querySelectorAll("#filters button"),function(b){{b.addEventListener("click",function(){{[].forEach.call(document.querySelectorAll("#filters button"),function(o){{o.setAttribute("aria-pressed",o===b?"true":"false")}})}})}});
}})();
</script>
</body></html>'''
(HERE / "design-draft.html").write_text(doc)
print("built brand/design-draft.html")
