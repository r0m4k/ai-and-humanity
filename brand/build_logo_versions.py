"""AI and Humanity × Northeastern University: ten lock-up versions on one review page.

The Northeastern parts here are STAND-INS, not the university's artwork:
  · the wordmark is set in EB Garamond, a free serif close to Northeastern's wordmark;
  · the "N" monogram is a serif capital N in Northeastern red (#C8102E).
For anything public, replace them with the official files from Northeastern's brand team, and check the brand rules:
universities usually do not allow their marks to be altered or merged into another logo (versions 7–9 and 10).

Run: python3 build_logo_versions.py  → logo-versions/index.html (open it in a browser)."""
from pathlib import Path

HERE = Path(__file__).parent
OUT = HERE / "logo-versions"
SITE_ASSETS = HERE.parent / "site" / "assets"


def svg(path, k=None):
    s = Path(path).read_text()
    style = f' style="--k:{k}"' if k else ""
    return s.replace("<svg ", f'<svg class="script" aria-hidden="true"{style} ', 1).replace('role="img" ', "")


HUM = svg(SITE_ASSETS / "humanity.svg")
HUMA = svg(OUT / "script-Huma.svg")
ITY = svg(OUT / "script-ity.svg")
NEU = "Northeastern University"

LOCK = f'<span class="lock">AI and {HUM}</span>'
N_SERIF = '<span class="n-serif" aria-hidden="true">N</span>'
N_BADGE = '<span class="n-badge" aria-hidden="true">N</span>'
LOCK_N = f'<span class="lock" aria-label="AI and Humanity">AI and <span class="hn">{HUMA}{N_SERIF}{ITY}</span></span>'
LOCK_NB = f'<span class="lock" aria-label="AI and Humanity">AI and <span class="hn">{HUMA}{N_BADGE}{ITY}</span></span>'

# ---- the N in "and": "AI aNd Humanity" ----
def and_n(n): return f'<span class="lock" aria-label="AI and Humanity">AI a{n}d {HUM}</span>'
N_AND_RED = '<span class="n-and" aria-hidden="true">N</span>'
N_AND_INK = '<span class="n-and ink" aria-hidden="true">N</span>'
N_AND_LOW = '<span class="n-and low" aria-hidden="true">N</span>'
N_AND_BADGE = '<span class="n-badge in-and" aria-hidden="true">N</span>'
AND_VERSIONS = [
    ("Red serif N in “and”", "The n of “and” becomes a serif capital N in Northeastern red, at full height.",
     f'<div class="stack">{and_n(N_AND_RED)}</div>'),
    ("Red serif N, lowercase height", "The same N, scaled down to the height of the other letters in “and”, so the word still reads as one.",
     f'<div class="stack">{and_n(N_AND_LOW)}</div>'),
    ("Ink serif N in “and”", "A quieter take: the serif N in the lock-up’s own ink, so only the letterform hints at Northeastern.",
     f'<div class="stack">{and_n(N_AND_INK)}</div>'),
    ("N badge in “and”", "The n of “and” becomes the red N monogram badge.",
     f'<div class="stack">{and_n(N_AND_BADGE)}</div>'),
    ("Red serif N, wordmark below", "The red serif N in “and”, with Northeastern University set below to explain it.",
     f'<div class="stack">{and_n(N_AND_RED)}<span class="neu">{NEU}</span></div>'),
    ("N badge, wordmark below", "The N badge in “and”, with the wordmark below.",
     f'<div class="stack">{and_n(N_AND_BADGE)}<span class="neu">{NEU}</span></div>'),
]

VERSIONS = [
    ("Wordmark below", "The lock-up as it is, with Northeastern's wordmark set under it, left-aligned, in ink.",
     f'<div class="stack">{LOCK}<span class="neu">{NEU}</span></div>'),
    ("Wordmark below, in red", "The same, with the wordmark in Northeastern red.",
     f'<div class="stack">{LOCK}<span class="neu red">{NEU}</span></div>'),
    ("Wordmark below a rule", "A thin rule the width of the lock-up separates the series from the university.",
     f'<div class="stack ruled">{LOCK}<span class="neu">{NEU}</span></div>'),
    ("Lab and university", "Names the lab as well: HCXAI Lab · Northeastern University.",
     f'<div class="stack">{LOCK}<span class="neu"><span class="lab">HCXAI Lab</span> · {NEU}</span></div>'),
    ("Side by side", "The university sits to the right, on two lines, after a vertical rule. Good for a wide header.",
     f'<div class="side">{LOCK}<span class="vrule"></span><span class="neu two">Northeastern<br>University</span></div>'),
    ("Monogram first", "The red N monogram before the lock-up, like a seal.",
     f'<div class="side">{N_BADGE.replace("n-badge", "n-badge big")}{LOCK}</div>'),
    ("N inside Humanity", "The n of Humanity becomes a serif N in Northeastern red.",
     f'<div class="stack">{LOCK_N}</div>'),
    ("N badge inside Humanity", "The n of Humanity becomes the red N monogram.",
     f'<div class="stack">{LOCK_NB}</div>'),
    ("N inside, wordmark below", "Version 7 with the wordmark under it, so the N is explained.",
     f'<div class="stack">{LOCK_N}<span class="neu">{NEU}</span></div>'),
    ("Centred seal", "Monogram above, lock-up, wordmark below, all centred. For a cover, a slide or a poster.",
     f'<div class="stack centre">{N_BADGE.replace("n-badge", "n-badge big")}{LOCK}<span class="neu">{NEU}</span></div>'),
]

def card(i, name, note, art):
    return f'''  <article class="v{' wide' if 'class="side"' in art else ''}"><span class="num">{i}</span>
    <div class="art">{art}</div>
    <div class="cap"><b>{name}</b><span>{note}</span></div>
  </article>'''
and_cards = "\n".join(card(f"A{i + 1}", *v) for i, v in enumerate(AND_VERSIONS))
cards = "\n".join(f'''  <article class="v{' wide' if 'class="side"' in art else ''}"><span class="num">{i + 1}</span>
    <div class="art">{art}</div>
    <div class="cap"><b>{name}</b><span>{note}</span></div>
  </article>''' for i, (name, note, art) in enumerate(VERSIONS))

html = f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Logo versions · AI and Humanity × Northeastern</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@400;500;600&family=EB+Garamond:wght@500;600&display=swap">
<link rel="stylesheet" href="../kit/aih.css">
<style>
  :root {{ --neu-red:#C8102E; --neu:"EB Garamond",Garamond,Georgia,serif; }}
  body {{ margin:0; font-family:var(--sans); color:var(--ink); background:linear-gradient(160deg,#f3e8f1,#eef5e6 45%,#f8ead8); min-height:100vh; }}
  body::after {{ display:none; }}
  header {{ max-width:1180px; margin:0 auto; padding:48px 32px 8px; }}
  h1 {{ margin:0; font:500 40px/1.1 var(--sans); letter-spacing:-.03em; }}
  .lede {{ max-width:70ch; margin:12px 0 0; font-size:16px; line-height:1.55; color:#33463a; }}
  .lede b {{ color:var(--ink); }}
  main {{ max-width:1180px; margin:0 auto; padding:28px 32px 64px; display:grid; grid-template-columns:repeat(auto-fill,minmax(520px,1fr)); gap:22px; }}
  .v {{ position:relative; background:#F7F8F4; border-radius:22px; padding:28px 30px 22px; display:grid; gap:22px; }}
  .v.wide {{ grid-column:1/-1; }}
  .sec {{ max-width:1180px; margin:24px auto 0; padding:0 32px; font:600 13px/1 var(--sans); letter-spacing:.08em; text-transform:uppercase; color:#5a6a5e; }}
  .n-and {{ font:600 1.04em/1 var(--neu); color:var(--neu-red); letter-spacing:0; margin:0 .01em; }}
  .n-and.ink {{ color:var(--ink); }}
  .n-and.low {{ font-size:.74em; }}
  .n-badge.in-and {{ font-size:inherit; width:.76em; height:.76em; vertical-align:-.02em; margin:0 .05em; }}
  .n-badge.in-and {{ font-size:.62em; width:1.18em; height:1.18em; }}
  .num {{ position:absolute; top:16px; right:20px; font:600 13px/1 var(--sans); color:#8a978e; }}
  .art {{ min-height:150px; display:flex; align-items:center; }}
  .cap {{ display:grid; gap:4px; font-size:14px; line-height:1.45; color:#33463a; border-top:1px solid rgba(14,26,16,.1); padding-top:12px; }}
  .cap b {{ color:var(--ink); font-size:15px; }}

  .lock {{ font:500 52px/1 var(--sans); letter-spacing:-.03em; white-space:nowrap; }}
  .stack {{ display:grid; justify-items:start; gap:10px; }}
  .stack.centre {{ justify-items:center; text-align:center; width:100%; }}
  .neu {{ font:600 24px/1.1 var(--neu); letter-spacing:.005em; color:#141414; }}
  .neu.red {{ color:var(--neu-red); }}
  .neu .lab {{ font-family:var(--sans); font-weight:600; font-size:.82em; letter-spacing:0; }}
  .neu.two {{ font-size:22px; line-height:1.08; }}
  .stack.ruled .neu {{ border-top:1.5px solid rgba(14,26,16,.55); padding-top:10px; justify-self:stretch; }}
  .side {{ display:flex; align-items:center; gap:22px; }}
  .vrule {{ width:1.5px; align-self:stretch; background:rgba(14,26,16,.45); margin:6px 0; }}
  .hn {{ white-space:nowrap; }}
  .n-serif {{ font:600 1.02em/1 var(--neu); color:var(--neu-red); margin:0 .02em 0 .01em; }}
  .n-badge {{ display:inline-grid; place-items:center; width:.86em; height:.86em; background:var(--neu-red); color:#fff;
             font:600 .7em/1 var(--neu); border-radius:.08em; vertical-align:-.06em; margin:0 .06em; }}
  .hn .n-badge {{ font-size:1em; width:.9em; height:.9em; }} .hn .n-badge {{ font-size:inherit; }}
  .n-badge.big {{ width:64px; height:64px; font-size:46px; border-radius:6px; }}
  @media (max-width:640px) {{ main {{ grid-template-columns:1fr; padding:20px 16px 48px; }} header {{ padding:32px 16px 0; }}
    .lock {{ font-size:34px; }} .neu {{ font-size:17px; }} .v {{ padding:24px 18px 18px; }} .side {{ flex-wrap:wrap; }} }}
</style>
</head>
<body>
<header>
  <h1>Logo versions</h1>
  <p class="lede">Ten ways to bring Northeastern University into the AI and Humanity lock-up. <b>The Northeastern wordmark and the red N are stand-ins</b>
  (EB Garamond and a serif N in Northeastern red), not the university’s artwork: swap in the official files before anything is published, and check
  Northeastern’s brand rules, which usually forbid altering the university’s marks or merging them into another logo (A1–A6 and versions 7–10).</p>
</header>
<h2 class="sec">The N in “and”</h2>
<main>
{and_cards}
</main>
<h2 class="sec">Earlier versions</h2>
<main>
{cards}
</main>
</body>
</html>
'''
(OUT / "index.html").write_text(html)
print("built brand/logo-versions/index.html")
