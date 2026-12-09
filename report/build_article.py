"""AI and Humanity · article PDF (three US Letter pages) in the website's current design.

The words come straight from the website's source (site/build_site.py): the first article in "Talks and articles",
the series description and the upcoming talk, so the PDF always matches the site.
Look: the site's default gradient (D&S pastel, captured by capture_grounds.mjs into assets/art-bg-1..3.jpg), the default
fonts (Version 3: Inter Tight titles, Saira text, Fraunces buttons), the white Glitch sine line, the lock-up
"AI + Humanity" over Northeastern University / Khoury College, detection-box captions, the forest-green article card, white boxes behind text.

Run: python3 build_article.py   → article.html
     node --experimental-websocket export_pdf.mjs article.html article-design-draft.pdf"""
import ast
import json
import re
from html import escape
from pathlib import Path

HERE = Path(__file__).parent
SITE = HERE.parent / "site"
A = SITE / "assets"
XH = '<i class="h tl"></i><i class="h tr"></i><i class="h bl"></i><i class="h br"></i>'

# ---- the website's words ----
src = (SITE / "build_site.py").read_text()
tree = ast.parse(src)
data = {}
for node in tree.body:
    if isinstance(node, ast.Assign) and isinstance(node.targets[0], ast.Name) and node.targets[0].id in ("TALKS", "POSTS"):
        data[node.targets[0].id] = eval(compile(ast.Expression(node.value), "build_site.py", "eval"), {"__builtins__": {}, "dict": dict})   # only dict() is allowed
POST = data["POSTS"][0]            # the first article on the site
TALK = data["TALKS"][0]            # the upcoming talk
about = re.findall(r'<div class="desc rise">\s*<p>(.*?)</p>\s*<p>(.*?)</p>', src, re.S)[0]


def titled(t, k=None):
    """a title with one word in the site's title script (Kaushan Script), as on the website"""
    a, w, c = t
    return escape(a) + (f'<span class="sw sw-t">{escape(w[1])}</span>' if w else "") + escape(c)


def det(cls, label, inner, tag="div", extra=""):
    return f'<{tag} class="det on {extra}" data-class="{cls}" data-label="{label}">{XH}{inner}</{tag}>'


def line(route, radius=180, rows=16, pattern=5):
    return (f'<canvas class="pline" aria-hidden="true" data-pattern="{pattern}" data-route="{json.dumps(route)}" '
            f'data-radius="{radius}" data-rows="{rows}" data-ink="255,255,255"></canvas>')


# the website's lock-up: "AI + Humanity" (Humanity in Rocket Rinder) over Northeastern University / Khoury College
LOCKUP = ('<span class="lock"><span class="lk-main">AI <span class="lk-plus">+</span> <span class="hum">Humanity</span></span>'
          '<span class="lk-neu"><span class="lk-nu"><span class="nu-n">N</span>ortheastern University</span><span class="lk-kh">Khoury College of Computer Sciences</span></span></span>')
P = [escape(p) for p in POST["more"]]
title = titled(POST["sw"], 1.45)
date = POST["date"] + " 2026"


def running(n):
    return f'''<header class="top">{LOCKUP}<p class="meta"><b>{escape(POST["kind"])}</b><br>{escape(POST["title"])}<br>{date}</p></header>
  <footer class="pfoot"><span>AI and Humanity · HCXAI Lab, Northeastern University</span><span class="pno">{n}</span></footer>'''


# a sentence from the article for the forest-green card on page 2
QUOTE = "The ladder is not removed all at once; its lowest rungs simply stop being built."

page1 = f'''
  <header class="top">{LOCKUP}<p class="meta"><b>{escape(POST["kind"])}</b><br>{date}<br>Series editors</p></header>
  <div class="hero">
    <span class="tab magenta">Article</span>
    <h1>{title}</h1>
    <p class="deck">{escape(POST["desc"])}</p>
  </div>
  <div class="box lead"><p class="first">{P[0]}</p><p>{P[1]}</p></div>
  <footer class="pfoot"><span>AI and Humanity · HCXAI Lab, Northeastern University</span><span class="pno">1</span></footer>'''

page2 = f'''
  {running(2)}
  <div class="box cols p2a"><p>{P[2]}</p><p>{P[3]}</p></div>
  <figure class="quote">{det("blue", "From the essay", f"<blockquote>{escape(QUOTE)}</blockquote>")}</figure>
  <div class="box cols p2b"><p>{P[4]}</p><p>{P[5]}</p></div>'''

talk_title = titled(TALK["title"])
page3 = f'''
  {running(3)}
  <div class="box cols p3a"><p>{P[6]}</p><p>{P[7]}</p><p>{P[8]}</p><p>{P[9]}</p></div>
  <div class="ends">
    {det("blue", "About the series", f"<p>{about[0]}</p><p>{about[1]}</p>")}
    <div class="next">{det("lime", "Upcoming talk", f'<img src="../site/assets/{TALK["img"]}" alt="" style="object-position:{TALK["pos"]}">', tag="span")}
      <div><p class="nt">{talk_title}</p><p class="nn">{escape(TALK["name"])} · {TALK["day"]} · Online</p></div></div>
  </div>'''

PAGES = [
    ("art-bg-1.jpg", line([[-40, 300], [330, 300], [520, 210], [860, 210]], radius=200, rows=16), page1),
    ("art-bg-2.jpg", line([[-40, 968], [420, 968], [620, 900], [860, 900]], radius=200, rows=14), page2),
    ("art-bg-3.jpg",
     # one line through the open space, after the drawn shape: level from the left, a long fall past the middle,
     # a low run, and a lift out at the right edge
     line([[-40, 656], [300, 635], [400, 648], [476, 706], [545, 762], [640, 792], [740, 797], [860, 756]], radius=80, rows=16), page3)]

pages = "\n".join(f'''<section class="page">
  <img class="bgimg" src="assets/{bg}" alt="">
  {ln}
  <div class="pc">{body}
  </div>
</section>''' for bg, ln, body in PAGES)

html = f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{escape(POST["title"])} · AI and Humanity</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@400;500;600;700&family=Saira:wght@400;500;600&family=Fraunces:opsz,wght@9..144,500;9..144,600&family=EB+Garamond:wght@600&family=Kaushan+Script&display=swap">
<link rel="stylesheet" href="assets/aih.css">
<style>
  @page {{ size: 8.5in 11in; margin: 0; }}
  :root {{ --title:"Inter Tight",system-ui,sans-serif; --body:"Saira",system-ui,sans-serif; --ui:"Fraunces",Georgia,serif; --neu:"EB Garamond",Garamond,Georgia,serif; }}
  html {{ background:#cfd6cf; }}
  body {{ margin:0; color:var(--ink); font-family:var(--body); -webkit-font-smoothing:antialiased; }}
  body::after {{ display:none; }}
  .sw {{ white-space:nowrap; }}
  .sw-t {{ font-family:"Kaushan Script",cursive; font-size:1.12em; line-height:1; }}
  .page {{ width:816px; height:1056px; margin:28px auto; position:relative; overflow:hidden; box-shadow:0 10px 40px rgba(11,26,7,.18);
          -webkit-print-color-adjust:exact; print-color-adjust:exact; }}
  .bgimg {{ position:absolute; inset:0; width:100%; height:100%; object-fit:cover; z-index:0; }}
  .pline {{ position:absolute; left:0; top:0; width:816px; height:1056px; pointer-events:none; z-index:1; }}
  .pc {{ position:absolute; inset:0; z-index:2; }}
  @media print {{ html {{ background:none; }} .page {{ margin:0; box-shadow:none; break-after:page; }} .page:last-child {{ break-after:auto; }} }}

  /* lock-up, as on the site */
  @font-face {{ font-family:"Rocket Rinder"; src:url("../site/assets/fonts/RocketRinder.ttf") format("truetype"); }}
  .lock {{ display:inline-block; font:500 30px/1 var(--title); letter-spacing:-.03em; white-space:nowrap; }}
  .lk-main {{ display:block; font-size:1.25em; margin-bottom:.2em; }}
  .lk-main .hum, .lk-main .lk-plus {{ line-height:0; }}
  .hum {{ font-family:"Rocket Rinder","Kaushan Script",cursive; font-weight:400; letter-spacing:0; margin-left:.06em; }}
  .lk-neu {{ display:block; margin-left:.04em; font:600 .4em/1.08 var(--neu); letter-spacing:.005em; color:#141414; }}
  .lk-nu, .lk-kh {{ display:block; }}
  .lk-nu {{ font-size:1.24em; line-height:1; }}
  .nu-n {{ color:#D41B2C; }}
  .lk-kh {{ font-family:var(--title); font-weight:700; font-size:.94em; line-height:1.1; letter-spacing:-.015em; margin-top:.04em; }}
  .lk-inline {{ font-family:var(--title); font-weight:500; font-size:1.3em; line-height:0; letter-spacing:-.03em; white-space:nowrap; }}
  .lk-inline .hum, .lk-inline .lk-plus {{ line-height:0; }}
  .lk-plus .j-x {{ display:none; }}
  .top {{ position:absolute; left:56px; right:56px; top:40px; display:flex; justify-content:space-between; align-items:flex-start; }}
  .meta {{ margin:0; text-align:right; font:400 12px/1.5 var(--title); }} .meta b {{ font-weight:600; }}
  .run {{ position:absolute; left:56px; right:56px; top:38px; display:flex; justify-content:space-between; align-items:center; }}
  .rmeta {{ font:400 11px/1.3 var(--title); }} .rmeta b {{ font-weight:600; }}
  .pfoot {{ position:absolute; left:56px; right:56px; bottom:28px; display:flex; justify-content:space-between; font:400 10px/1 var(--title); }}
  .pno {{ font-weight:600; }}

  /* page 1 */
  .hero {{ position:absolute; left:56px; right:56px; top:380px; }}
  .tab {{ display:inline-block; font:600 13px/1 var(--title); padding:8px 12px 7px; border-radius:8px 8px 0 0; color:var(--det-ink); }}
  .tab.magenta {{ background:var(--det-magenta); }}
  .hero h1 {{ margin:0; padding:18px 22px 20px; background:#173B12; color:#F7F8F4; border-radius:0 18px 18px 18px; font:500 52px/1.05 var(--title); letter-spacing:-.035em; }}
  .deck {{ margin:16px 0 0; display:inline-block; background:#fff; border-radius:12px; padding:12px 16px; font:500 16px/1.45 var(--body); max-width:560px; }}

  /* white boxes behind the text */
  .box {{ position:absolute; left:56px; right:56px; background:#fff; border-radius:16px; padding:20px 24px 10px; box-sizing:border-box; font:400 12.4px/1.6 var(--body); }}
  .box p {{ margin:0 0 10px; }}
  .cols {{ column-count:2; column-gap:30px; }}
  .lead {{ top:690px; column-count:2; column-gap:30px; }}
  .first::first-line {{ font-weight:600; }}
  .p2a {{ top:150px; }}
  .quote {{ position:absolute; left:120px; right:120px; top:478px; margin:0; }}
  .quote .det {{ display:block; background:#173B12; color:#F7F8F4; border-radius:6px; padding:24px 28px; }}
  .quote blockquote {{ margin:0; font:500 25px/1.25 var(--title); letter-spacing:-.02em; }}
  .p2b {{ top:626px; }}
  .p3a {{ top:150px; }}

  /* page 3 ends: about the series + the upcoming talk, as on the site */
  .ends {{ position:absolute; left:56px; right:56px; bottom:70px; display:grid; grid-template-columns:1.25fr 1fr; gap:26px; align-items:end; }}
  .ends > .det {{ display:block; background:#fff; border-radius:6px; padding:16px 18px 6px; margin-top:28px; font:400 12px/1.5 var(--body); }}
  .ends > .det p {{ margin:0 0 8px; }}
  .next {{ --c:var(--det-lime); display:flex; gap:16px; align-items:center; background:#F7F8F4; border-radius:16px; padding:30px 16px 16px; }}
  .next > .det {{ flex:none; }} .next > .det::before {{ inset:-6px; }}
  .next > .det::after {{ font:600 11px/1 var(--title); padding:4px 7px 3px; bottom:calc(100% + 6px); left:-6px; }}
  .next > .det > .h {{ width:7px; height:7px; }}
  .next > .det > .h.tl {{ left:-9px; top:-9px; }} .next > .det > .h.tr {{ right:-9px; top:-9px; }} .next > .det > .h.bl {{ left:-9px; bottom:-9px; }} .next > .det > .h.br {{ right:-9px; bottom:-9px; }}
  .next img {{ display:block; width:62px; height:62px; border-radius:6px; object-fit:cover; }}
  .nt {{ margin:0; font:500 19px/1.15 var(--title); letter-spacing:-.015em; }}
  .nn {{ margin:4px 0 0; font:400 12px/1.3 var(--body); color:#33463a; }}
  .det::after {{ font-size:12px; }}
</style>
</head>
<body>
{pages}
<script src="assets/report-lines.js"></script>
</body>
</html>
'''
(HERE / "article.html").write_text(html)
print("built report/article.html ·", sum(len(re.sub("<[^>]+>", "", p).split()) for p in POST["more"]), "words of", POST["title"])
