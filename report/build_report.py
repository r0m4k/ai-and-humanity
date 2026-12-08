"""AI and Humanity · issue brief, five pages (US Letter), in the website's design language.
Layout after the structure of Stanford HAI's issue briefs (cover with key takeaways, the problem, the gap,
recommendations, conclusion); all text, names and figures are original sample content for this design study.

Each page has its own generative ground (captured from the website's shader: assets/bg-1..5.jpg) and one of the
website's five line patterns, bending across the page along straight runs joined by rounded right-angle turns
(assets/report-lines.js). Type: the "Version 4" set (Inter Tight titles and UI, Space Grotesk card titles,
Newsreader body) with the pixel script for single words; detection boxes as captions and frames.

Run: python3 build_report.py  → index.html (open in a browser; print or export to PDF at US Letter, no margins)."""
import json
from pathlib import Path

HERE = Path(__file__).parent
A = HERE / "assets"
XH = '<i class="h tl"></i><i class="h tr"></i><i class="h bl"></i><i class="h br"></i>'


def script(name, k=None):
    svg = (A / f"{name}.svg").read_text()
    style = f' style="--k:{k}"' if k else ""
    return svg.replace("<svg ", f'<svg class="script" aria-hidden="true"{style} ', 1).replace('role="img" ', "")


def word(name, text, k=None):
    return f'<span class="sw"><span class="vh">{text}</span>{script(name, k)}</span>'


def det(cls, label, inner, tag="span", extra=""):
    return f'<{tag} class="det on {extra}" data-class="{cls}" data-label="{label}">{XH}{inner}</{tag}>'


def line(pattern, route, radius=60, rows=14, ink="255,255,255", alpha=1):
    return (f'<canvas class="pline" aria-hidden="true" data-pattern="{pattern}" data-route="{json.dumps(route)}" '
            f'data-radius="{radius}" data-rows="{rows}" data-ink="{ink}" data-alpha="{alpha}"></canvas>')


INK = "24,60,34"   # dark green, for lines on the palest grounds (as the globe turns dark on pale gradients)


def running(n):
    return f'''<header class="run"><span class="lock sm">AI and {script("humanity")}</span><span class="rmeta"><b>Issue brief</b> · Auditing the auditors</span></header>
  <footer class="pfoot"><span>Design study · sample content</span><span class="pno">{n}</span></footer>'''


LOCK = f'<span class="lock">AI and {script("humanity")}</span>'

PAGES = []

# ---- 1 · cover ----
PAGES.append(("bg-1.jpg", line(6, [[-40, 440], [300, 440], [460, 250], [460, -40]], radius=170, rows=22) + line(2, [[-40, 1010], [420, 1010], [640, 900], [860, 900]], radius=180, rows=12), f'''
  <header class="cover-top">{LOCK}
    <p class="cmeta"><b>Issue brief</b><br>AI and Humanity Series<br>HCXAI Lab, Northeastern University<br>November 2026</p></header>
  <div class="cover-title">
    <h1>Auditing the {word("script-auditors", "auditors", 1.45)}</h1>
    <p class="deck">Why independent AI audits need access to the system, money that does not come from the audited company, and a public mandate.</p>
    <p class="by">Mei Lin Tran · with the AI and Humanity series editors</p>
  </div>
  <aside class="takeaways">{det("lime", "Key takeaways", '''<ul>
      <li>Most published audits test a model’s outputs; few can see its training data or how it is used in practice.</li>
      <li>When the audited company chooses and pays the auditor, independence rests on a contract the public never reads.</li>
      <li>Audit pools funded by a small levy, with auditors assigned at random, would separate payment from judgement.</li>
      <li>Results should be published in plain language, with a named contact for the people affected.</li></ul>''', tag="div")}</aside>
  <section class="cover-lead">
    <h2 class="h-sm">The problem</h2>
    <p><b>New rules in the European Union and in several US cities require independent audits of high-risk AI systems. An audit is only as good as what the auditor can see, who pays for it, and whether anyone outside the company reads the result.</b> Today all three are weak, and the people an AI system decides about have no way to tell a careful audit from a box-ticking one.</p>
  </section>
  <footer class="pfoot"><span>Design study · sample content</span><span class="pno">1</span></footer>'''))

# ---- 2 · the problem ----
PAGES.append(("bg-2.jpg", line(7, [[-40, 990], [500, 990], [700, 860], [860, 860]], radius=170, rows=18) + line(3, [[860, 150], [700, 150], [610, -40]], radius=150, rows=14), f'''
  {running(2)}
  <h2 class="ht">The problem</h2>
  <div class="cols">
    <p>An audit is meant to answer a plain question: does this system do what its makers say, and does it do so fairly? For AI used in hiring, lending, housing and public services, the answer increasingly decides whether a system may be sold at all. Regulators have chosen audits because they cannot inspect every model themselves.</p>
    <p>But an audit is a narrow window. Of the twelve published audits reviewed for this brief,<sup>*</sup> nine were limited to testing a model’s outputs on a sample of cases chosen by the company. Only three auditors could examine the training data, and only one observed the system where it actually makes decisions about people.</p>
    <p>That matters because many failures live outside the model. A screening tool can score fairly in the lab and unfairly in practice, once it is combined with a recruiter’s shortcuts or with a database that misses whole neighbourhoods.</p>
  </div>
  <figure class="quote">{det("magenta", "In short", '<blockquote>An audit can only judge what it is allowed to see.</blockquote>', tag="div")}</figure>
  <div class="cols">
    <p>The second weakness is money. In most current arrangements the company being audited selects the auditor, sets the scope and pays the fee. An auditor who asks for too much risks losing the next contract, and an auditor who finds too much risks the same.</p>
    <p>None of this is hidden, yet none of it is visible either. The engagement letter that sets the limits of an audit is almost never published, so readers of an audit summary cannot tell which questions were never asked.</p>
    <p class="note"><sup>*</sup> Sample figures, for this design study.</p>
  </div>'''))

# ---- 3 · the gap ----
STATS = [("blue", "Audits reviewed", "12", "published audits of high-risk AI systems"),
         ("lime", "Saw the training data", "3", "auditors with access beyond the model’s outputs"),
         ("red", "Watched it in use", "1", "audit that observed the system in deployment")]
stats = "".join(f'<div class="stat">{det(c, cap, f"<b>{n}</b>", tag="div")}<p>{t}</p></div>' for c, cap, n, t in STATS)
PAGES.append(("bg-3.jpg", line(5, [[-40, 476], [220, 476], [400, 540], [860, 540]], radius=170, rows=16) + line(10, [[-40, 1000], [420, 1000], [600, 940], [860, 940]], radius=170, rows=14), f'''
  {running(3)}
  <h2 class="ht">The gap between audit rules<br>and audit practice</h2>
  <div class="stats">{stats}</div>
  <div class="cols gap-text">
    <p>Most audit rules say what must be checked, not how deeply. They name categories of harm, such as discrimination or loss of privacy, and leave access, method and reporting to negotiation. The result is a market in which two audits with the same title can mean very different things.</p>
    <p>Three gaps stand out. <b>Access:</b> auditors rarely have a right to data, documentation or interviews with the staff who run a system. <b>Independence:</b> payment and selection sit with the company. <b>Publicity:</b> summaries are optional, and full reports are treated as trade secrets.</p>
    <p>Each gap can be closed with tools that other fields already use. Financial audits come with legal rights of access, rotation of audit firms and public filings. Clinical trials are registered before they begin, so that results cannot quietly disappear.</p>
    <p>Nothing in these tools is specific to finance or medicine. What they share is a decision that the check matters to people outside the room, and that the rules of the check should not be set by the party being checked.</p>
  </div>'''))

# ---- 4 · recommendations ----
RECS = [("lime", "Before an audit", ("Open the ", ("script-data", "data"), ""), "Give accredited auditors a legal right to training data, documentation and deployment logs, under confidentiality rules modelled on financial audits."),
        ("blue", "During an audit", ("Write the ", ("script-rules", "rules"), ""), "Fund audits through a small levy paid into a public pool, and assign auditors at random, so that no company chooses who judges it."),
        ("magenta", "After an audit", ("Tell the ", ("script-public", "public"), ""), "Publish every audit’s scope, method and findings in plain language, with a named contact who answers questions from the people affected.")]
recs = "".join(f'''<article class="rec"><span class="rtab {c}">{tab}</span>{det(c, tab, f"<h3>{a}{word(*w)}{z}</h3>", tag="div")}<p>{txt}</p></article>'''
               for c, tab, (a, w, z), txt in RECS)
PAGES.append(("bg-4.jpg", line(4, [[-40, 196], [360, 196], [520, 120], [860, 120]], radius=170, rows=16) + line(8, [[-40, 930], [440, 930], [660, 1100]], radius=220, rows=20), f'''
  {running(4)}
  <h2 class="ht rec-h">Recommendations: close the three gaps</h2>
  <p class="intro">Three changes that regulators could adopt without new technology, each matched to a stage of the audit.</p>
  <div class="recs">{recs}</div>
  <div class="cols after-recs">
    <p>None of these steps is radical. Taken together, they move AI audits from a private service bought by companies toward a public check carried out on behalf of the people those systems decide about.</p>
    <p>They also make audits comparable. When access, payment and reporting follow the same rules, a reader can set two audit results side by side and know that they answer the same questions.</p>
  </div>'''))

# ---- 5 · conclusion ----
PAGES.append(("bg-5.jpg", line(9, [[-40, 890], [250, 890], [430, 966], [860, 966]], radius=170, rows=20) + line(1, [[860, 420], [660, 420], [540, -40]], radius=220, rows=16), f'''
  {running(5)}
  <h2 class="ht">Conclusion</h2>
  <div class="concl">
    <p>Audits are becoming the main way societies decide whether an AI system may be used on people. That makes their limits a public matter. An audit that cannot see the data, is chosen by the company it judges and is never published offers reassurance rather than accountability.</p>
    <p>The fixes are known: give auditors access, separate payment from judgement, and make the results public. The open question is whether regulators will write them into the rules before audits settle into routine.</p>
  </div>
  <div class="about">
    {det("blue", "About the series", '<p>AI and Humanity is a speaker series and paper club from the Human-Centered Explainable AI (HCXAI) Lab at Northeastern University, on making AI systems explainable, accountable and responsible. Talks and the paper club run online every week, free and open to all.</p>', tag="div")}
    {det("red", "About this brief", '<p>This brief follows Mei Lin Tran’s talk “Auditing the auditors” on 12 November. It is a design study after the layout of Stanford HAI issue briefs; names, figures and text are sample content.</p>', tag="div")}
  </div>
  <p class="contact"><b>AI and Humanity</b> · HCXAI Lab, Northeastern University · Online, every week</p>'''))

pages = "\n".join(f'''<section class="page">
  <img class="bgimg" src="assets/{bg}" alt="">   <!-- a real image, so it always prints -->
  {ln}
  <div class="pc">{body}
  </div>
</section>''' for bg, ln, body in PAGES)

html = f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Auditing the auditors · AI and Humanity issue brief</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@400;500;600;700&family=Space+Grotesk:wght@400;500;600&family=Newsreader:ital,opsz,wght@0,6..72,400;0,6..72,500;0,6..72,600;1,6..72,400&display=swap">
<link rel="stylesheet" href="assets/aih.css">
<style>
  @page {{ size: 8.5in 11in; margin: 0; }}
  :root {{ --title:"Inter Tight",system-ui,sans-serif; --card:"Space Grotesk",system-ui,sans-serif; --body:"Newsreader",Georgia,serif; }}
  html {{ background:#cfd6cf; }}
  body {{ margin:0; color:var(--ink); font-family:var(--body); -webkit-font-smoothing:antialiased; }}
  body::after {{ display:none; }}
  .vh {{ position:absolute; width:1px; height:1px; overflow:hidden; clip:rect(0 0 0 0); white-space:nowrap; }}
  .sw {{ white-space:nowrap; }}
  .page {{ width:816px; height:1056px; margin:28px auto; position:relative; overflow:hidden; background:#eef2ec center/cover no-repeat;
          box-shadow:0 10px 40px rgba(11,26,7,.18); -webkit-print-color-adjust:exact; print-color-adjust:exact; }}
  .bgimg {{ position:absolute; inset:0; width:100%; height:100%; object-fit:cover; z-index:0; }}
  .pline {{ position:absolute; left:0; top:0; width:816px; height:1056px; pointer-events:none; z-index:1; }}
  .pc {{ position:absolute; inset:0; z-index:2; }}
  @media print {{ html {{ background:none; }} .page {{ margin:0; box-shadow:none; break-after:page; }} .page:last-child {{ break-after:auto; }} }}

  /* lock-up and running header */
  .lock {{ font:500 26px/1 var(--title); letter-spacing:-.02em; white-space:nowrap; }}
  .lock.sm {{ font-size:15px; }}
  .run {{ position:absolute; left:56px; right:56px; top:40px; display:flex; justify-content:space-between; align-items:center; }}
  .rmeta {{ font:400 11px/1.3 var(--title); color:#33463a; }} .rmeta b {{ font-weight:600; color:var(--ink); }}
  .pfoot {{ position:absolute; left:56px; right:56px; bottom:30px; display:flex; justify-content:space-between; font:400 10px/1 var(--title); color:#33463a; }}
  .pno {{ font-weight:600; color:var(--ink); }}

  /* headings and text */
  .page:is(:nth-child(2),:nth-child(3),:nth-child(5)) .ht {{ right:auto; background:#FFFFFF; border-radius:12px; padding:10px 18px 12px; margin-left:-18px; }}
  .ht {{ position:absolute; left:56px; right:56px; top:104px; margin:0; font:500 34px/1.08 var(--title); letter-spacing:-.03em; }}
  .h-sm {{ margin:0 0 10px; font:500 21px/1.1 var(--title); letter-spacing:-.02em; }}
  .cols {{ column-count:2; column-gap:30px; font:400 12.6px/1.58 var(--body); }}
  .cols p, .concl p, .about p, .cover-lead p {{ margin:0 0 10px; }}
  .cols b {{ font-weight:600; }}
  .note {{ font-size:10.5px !important; color:#33463a; }}
  sup {{ font-size:.65em; }}

  /* 1 · cover */
  .cover-top {{ position:absolute; left:56px; right:56px; top:52px; display:flex; justify-content:space-between; align-items:flex-start; }}
  .cmeta {{ margin:0; font:400 12px/1.5 var(--title); text-align:right; }} .cmeta b {{ font-weight:600; }}
  .cover-title {{ position:absolute; left:56px; width:470px; top:500px; }}
  /* white type only on the saturated pages (1 blue, 4 green); dark ink on the pale ones */
  .page:is(:nth-child(1),:nth-child(4)) :is(.cover-title,.ht,.intro,.pfoot,.pno),.page:nth-child(4) :is(.run,.rmeta,.rmeta b),.page:nth-child(1) .cover-lead {{ color:#F7F8F4; }}
  .cover-title h1 {{ margin:0; font:500 56px/1.02 var(--title); letter-spacing:-.035em; }}
  .deck {{ margin:18px 0 14px; font:italic 400 18px/1.42 var(--body); }}
  .by {{ margin:0; font:500 13px/1.3 var(--title); }}
  .takeaways {{ position:absolute; right:56px; width:204px; top:548px; }}
  .takeaways .det {{ display:block; background:#FFFFFF; border-radius:4px; padding:14px 14px 4px; }}
  .takeaways ul {{ list-style:none; margin:0; padding:0; font:400 12px/1.45 var(--body); }}
  .takeaways li {{ padding:0 0 10px; margin:0 0 10px; border-bottom:1px dashed rgba(14,26,16,.25); }}
  .takeaways li:last-child {{ border:0; margin:0; }}
  .cover-lead {{ position:absolute; left:56px; width:470px; top:800px; font:400 12.8px/1.55 var(--body);  }}
  .cover-lead b {{ font-weight:600; }}

  /* 2 · the problem */
  .page:nth-child(2) .cols {{ position:relative; margin:0 56px; background:#FFFFFF; border-radius:14px; padding:18px 22px 8px; box-sizing:border-box; }}
  .page:nth-child(2) .cols:first-of-type {{ margin-top:170px; }}
  .quote {{ margin:26px 112px 30px; }}
  .quote .det {{ display:block; background:#173B12; color:#F7F8F4; border-radius:4px; padding:22px 26px; }}
  .quote blockquote {{ margin:0; font:500 27px/1.2 var(--card); letter-spacing:-.02em; }}

  /* 3 · the gap */
  .stats {{ position:absolute; left:56px; right:56px; top:234px; display:grid; grid-template-columns:repeat(3,1fr); gap:24px; }}
  .stat {{ background:#FFFFFF; border-radius:16px; padding:34px 18px 16px; }}
  .stat .det {{ display:block; margin:0 6px; }}
  .stat .det b {{ display:block; font:500 64px/1 var(--card); letter-spacing:-.04em; padding:6px 8px; }}
  .stat p {{ margin:14px 6px 0; font:400 12px/1.4 var(--body); }}
  .gap-text {{ position:absolute; left:56px; right:56px; top:574px; background:#FFFFFF; border-radius:14px; padding:18px 22px 8px; box-sizing:border-box; }}

  /* 4 · recommendations */
  .rec-h {{ top:236px; }}
  .intro {{ position:absolute; left:56px; width:520px; top:290px; margin:0; font:italic 400 15px/1.45 var(--body); }}
  .recs {{ position:absolute; left:56px; right:56px; top:368px; display:grid; grid-template-columns:repeat(3,1fr); gap:20px; }}
  .rec:nth-child(2) {{ background:#173B12 !important; color:#F7F8F4; }}
  .rec {{ background:#FFFFFF; border-radius:18px; padding:16px 16px 18px; position:relative; }}
  .rec .rtab {{ display:none; }}
  .rec .det {{ display:block; margin:30px 8px 14px; }}
  .rec h3 {{ margin:0; padding:6px 4px 4px; font:500 23px/1.12 var(--card); letter-spacing:-.025em; }}
  .rec h3 .script {{ --k:1.25; }}
  .rec p {{ margin:0 2px; font:400 12px/1.5 var(--body); }}
  .after-recs {{ position:absolute; left:56px; right:56px; top:690px; background:#FFFFFF; border-radius:14px; padding:18px 22px 8px; box-sizing:border-box; }}

  /* 5 · conclusion */
  .concl {{ position:absolute; left:56px; width:560px; top:166px; font:400 15px/1.55 var(--body); background:#FFFFFF; border-radius:14px; padding:18px 22px 8px; box-sizing:border-box; }}
  .about {{ position:absolute; left:56px; right:56px; top:470px; display:grid; grid-template-columns:1fr 1fr; gap:28px; }}
  .about .det {{ display:block; background:#FFFFFF; border-radius:4px; padding:16px 16px 6px; margin-top:28px; font:400 12.5px/1.5 var(--body); }}
  .contact {{ position:absolute; left:56px; right:auto; top:740px; margin:0; background:#FFFFFF; border-radius:10px; padding:10px 16px; font:400 12px/1.4 var(--title); }} .contact b {{ font-weight:600; }}

  /* detection-box captions a touch smaller on paper */
  .det::after {{ font-size:12px; }}
</style>
</head>
<body>
{pages}
<script src="assets/report-lines.js"></script>
</body>
</html>
'''
(HERE / "index.html").write_text(html)
print("built report/index.html")
