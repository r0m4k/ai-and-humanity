"""Two font versions of "Humanity" in the AI and Humanity | Northeastern University lock-up, next to the current one.
Fonts (SIL OFL, in site/assets/fonts): Instrument Serif and Libre Caslon Display; current: Gloock in small caps.
Run: python3 build_humanity_fonts.py → logo-versions/humanity.html"""
from pathlib import Path
HERE = Path(__file__).parent
F = "../../site/assets/fonts/"
VERS = [("1", "Instrument Serif", "Narrow, high-contrast display serif, as in “In a Rush? Get This in Your Mush.”", "v-inst"),
        ("2", "Libre Caslon Display", "Classic old-style serif with tall ascenders, as in “what now?”", "v-cas"),
        ("Now", "Gloock, small caps", "The current logo on the site, for comparison.", "v-glo")]
def lock(cls, size):
    return (f'<span class="lock {size} {cls}">AI and <span class="hum">Humanity</span><span class="lk-rule"></span>'
            f'<span class="lk-neu">Northeastern<br>University</span></span>')
cards = "\n".join(f'''  <article class="v"><span class="num">{n}</span>
    <div class="row big">{lock(c, "big")}</div>
    <div class="row slim">{lock(c, "sm")}</div>
    <div class="cap"><b>{name}</b><span>{note}</span></div>
  </article>''' for n, name, note, c in VERS)
html = f'''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Humanity · two font versions</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@500;600&family=EB+Garamond:wght@600&display=swap">
<style>
  @font-face {{ font-family:"Instrument Serif"; src:url("{F}InstrumentSerif-Regular.ttf") format("truetype"); }}
  @font-face {{ font-family:"Libre Caslon Display"; src:url("{F}LibreCaslonDisplay-Regular.ttf") format("truetype"); }}
  @font-face {{ font-family:"Gloock"; src:url("{F}Gloock-Regular.woff2") format("woff2"); }}
  body {{ margin:0; font-family:"Inter Tight",system-ui,sans-serif; color:#0E1A10; background:url("../../report/assets/art-bg-1.jpg") center/cover fixed, #f3e8f1; }}
  header {{ max-width:1100px; margin:0 auto; padding:44px 32px 4px; }} h1 {{ margin:0; font:500 36px/1.1 "Inter Tight"; letter-spacing:-.03em; }}
  header p {{ margin:10px 0 0; max-width:70ch; font-size:15px; line-height:1.5; color:#33463a; }}
  main {{ max-width:1100px; margin:0 auto; padding:24px 32px 60px; display:grid; gap:20px; }}
  .v {{ position:relative; background:rgba(247,248,244,.92); border-radius:22px; padding:30px 32px 20px; display:grid; gap:18px; }}
  .num {{ position:absolute; top:16px; right:20px; font:600 13px/1 "Inter Tight"; color:#8a978e; }}
  .row.slim {{ background:#fff; border-radius:10px; padding:12px 16px; justify-self:start; }}
  .cap {{ display:grid; gap:3px; font-size:14px; color:#33463a; border-top:1px solid rgba(14,26,16,.1); padding-top:12px; }} .cap b {{ color:#0E1A10; font-size:15px; }}
  /* the site's lock-up */
  .lock {{ font:500 46px/1 "Inter Tight"; letter-spacing:-.03em; white-space:nowrap; }} .lock.sm {{ font-size:28px; }}
  .lk-rule {{ display:inline-block; width:max(1px,.03em); height:1.5em; background:rgba(14,26,16,.45); margin:0 .42em 0 .36em; vertical-align:-.42em; }}
  .lk-neu {{ display:inline-block; vertical-align:-.12em; font:600 .4em/1.08 "EB Garamond",Georgia,serif; letter-spacing:.005em; color:#141414; }}
  .hum {{ font-weight:400; line-height:1; letter-spacing:0; margin-left:.02em; }}
  .v-inst .hum {{ font-family:"Instrument Serif",serif; font-size:1.32em; letter-spacing:-.01em; }}
  .v-cas .hum {{ font-family:"Libre Caslon Display",serif; font-size:1.22em; }}
  .v-glo .hum {{ font-family:"Gloock",serif; font-variant-caps:small-caps; font-size:1.04em; letter-spacing:.01em; }}
</style></head><body>
<header><h1>“Humanity”, two font versions</h1>
<p>The logo as it sits in the website’s header (large) and in the slim header after scrolling (small), on the site’s gradient. Fonts: Instrument Serif and Libre Caslon Display, both SIL Open Font License; the current Gloock version is last for comparison.</p></header>
<main>
{cards}
</main></body></html>'''
(HERE / "logo-versions" / "humanity.html").write_text(html)
print("built brand/logo-versions/humanity.html")
