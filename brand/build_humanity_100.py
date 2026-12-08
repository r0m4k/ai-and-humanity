"""'Humanity' in the AI and Humanity | Northeastern University lock-up, in 160 Google Fonts (all free, SIL OFL or Apache).
Each font loads only the letters of 'Humanity' (Google Fonts text= subsetting), so the page stays light.
Run: python3 build_humanity_100.py → logo-versions/humanity-100.html"""
from pathlib import Path
from urllib.parse import quote_plus
HERE = Path(__file__).parent
GROUPS = {
 "Classic serifs": ["Playfair Display", "Playfair", "Cormorant Garamond", "Cormorant", "EB Garamond", "Libre Baskerville", "Lora", "Merriweather",
   "Crimson Pro", "Crimson Text", "Spectral", "Source Serif 4", "Newsreader", "Fraunces", "DM Serif Display", "DM Serif Text", "Bodoni Moda",
   "Prata", "Abril Fatface", "Gilda Display", "Italiana", "Cinzel", "Marcellus", "Rozha One", "Yeseva One", "Old Standard TT", "Cardo",
   "Sorts Mill Goudy", "Gentium Book Plus", "Alegreya", "Literata", "Noto Serif Display", "Petrona", "Young Serif", "Bellefair", "Forum",
   "Castoro", "Gowun Batang", "Hahmlet", "Rufina", "Linden Hill", "IM Fell English", "IM Fell DW Pica", "Vollkorn", "Libre Caslon Text", "Domine"],
 "Slab serifs": ["Zilla Slab", "Roboto Slab", "Arvo", "Bitter"],
 "Display and sans": ["Syne", "Space Grotesk", "Unbounded", "Bricolage Grotesque", "Archivo Black", "Anton", "Bebas Neue", "Oswald",
   "Big Shoulders Display", "Familjen Grotesk", "Manrope", "Sora", "Outfit", "Plus Jakarta Sans", "Epilogue", "Darker Grotesque",
   "Instrument Sans", "Schibsted Grotesk", "Hanken Grotesk", "Work Sans", "Poppins", "Montserrat", "Raleway", "Josefin Sans", "Jost",
   "Lexend", "Red Hat Display", "Chivo", "IBM Plex Sans Condensed", "Barlow Condensed"],
 "Scripts": ["Pinyon Script", "Great Vibes", "Italianno", "Parisienne", "Allura", "Dancing Script", "Caveat", "Homemade Apple",
   "Mrs Saint Delafield", "Monsieur La Doulaise",
   "Alex Brush", "Tangerine", "Sacramento", "Satisfy", "Kaushan Script", "Pacifico", "Yellowtail", "Cookie", "Damion", "Rouge Script",
   "Herr Von Muellerhoff", "Mr Dafoe", "Petit Formal Script", "Euphoria Script", "Arizonia", "Rochester", "Qwigley", "Lavishly Yours",
   "Imperial Script", "Ballet"],
 "Retro": ["Righteous", "Bungee Shade", "Shrikhand", "Lobster", "Fascinate Inline", "Limelight", "Poiret One", "Gravitas One", "Bevan",
   "Alfa Slab One", "Ultra", "Rye", "Sancreek", "Diplomata SC", "Audiowide", "Chicle", "Racing Sans One", "Bigshot One", "Vast Shadow", "Codystar"],
 "Futuristic and Tron": ["Bruno Ace SC", "Kdam Thmor Pro", "Goldman", "Black Ops One", "Russo One", "Orbitron", "Tektur", "Michroma",
   "Zen Dots", "Turret Road", "Oxanium", "Chakra Petch", "Quantico", "Aldrich", "Electrolize", "Syncopate", "Krona One", "Teko",
   "Sarpanch", "Nova Square"],
 "Mono and experimental": ["Space Mono", "IBM Plex Mono", "DM Mono", "Major Mono Display", "VT323", "Press Start 2P", "Silkscreen",
   "Rubik Glitch", "Monoton", "UnifrakturMaguntia"],
}
ALL = [f for g in GROUPS.values() for f in g]
assert len(set(ALL)) == len(ALL), 'duplicate font'
links = []
for i in range(0, len(ALL), 20):
    fam = "&".join("family=" + quote_plus(f) for f in ALL[i:i + 20])
    links.append(f'<link rel="stylesheet" href="https://fonts.googleapis.com/css2?{fam}&text=Humanity&display=swap">')
n = 0; sections = []
for g, fonts in GROUPS.items():
    cards = []
    for f in fonts:
        n += 1
        cards.append(f'''    <article class="v" data-font="{f}"><span class="num">{n}</span>
      <div class="art"><span class="lock">AI and <span class="hum" style="font-family:'{f}',serif">Humanity</span><span class="lk-rule"></span><span class="lk-neu">Northeastern<br>University</span></span></div>
      <div class="cap">{f}</div></article>''')
    sections.append(f'  <h2>{g} <span>{len(fonts)}</span></h2>\n  <section class="grid">\n' + "\n".join(cards) + "\n  </section>")
html = f'''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Humanity · {len(ALL)} fonts</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@500;600&family=EB+Garamond:wght@600&display=swap">
{chr(10).join(links)}
<style>
  body {{ margin:0; font-family:"Inter Tight",system-ui,sans-serif; color:#0E1A10; background:url("../../report/assets/art-bg-1.jpg") center/cover fixed, #f3e8f1; }}
  header {{ max-width:1240px; margin:0 auto; padding:44px 28px 0; }} h1 {{ margin:0; font:500 36px/1.1 "Inter Tight"; letter-spacing:-.03em; }}
  header p {{ margin:10px 0 0; max-width:72ch; font-size:15px; line-height:1.5; color:#33463a; }}
  h2 {{ max-width:1240px; margin:34px auto 12px; padding:0 28px; font:600 13px/1 "Inter Tight"; letter-spacing:.08em; text-transform:uppercase; color:#5a6a5e; }}
  h2 span {{ color:#8a978e; margin-left:6px; }}
  .grid {{ max-width:1240px; margin:0 auto; padding:0 28px; display:grid; grid-template-columns:repeat(auto-fill,minmax(370px,1fr)); gap:14px; }}
  .v {{ position:relative; background:rgba(247,248,244,.93); border-radius:18px; padding:22px 22px 14px; display:grid; gap:12px; }}
  .num {{ position:absolute; top:12px; right:14px; font:600 12px/1 "Inter Tight"; color:#8a978e; }}
  .art {{ min-height:58px; display:flex; align-items:center; overflow:hidden; }}
  .cap {{ font:600 13px/1.2 "Inter Tight"; color:#33463a; border-top:1px solid rgba(14,26,16,.1); padding-top:9px; }}
  .lock {{ font:500 30px/1 "Inter Tight"; letter-spacing:-.03em; white-space:nowrap; }}
  .lk-rule {{ display:inline-block; width:1px; height:1.5em; background:rgba(14,26,16,.45); margin:0 .42em 0 .36em; vertical-align:-.42em; }}
  .lk-neu {{ display:inline-block; vertical-align:-.12em; font:600 .4em/1.08 "EB Garamond",Georgia,serif; color:#141414; }}
  .hum {{ font-size:1.18em; font-weight:400; line-height:1; letter-spacing:0; margin-left:.02em; }}
  footer {{ max-width:1240px; margin:30px auto 60px; padding:0 28px; font-size:13px; color:#5a6a5e; }}
</style></head><body>
<header><h1>“Humanity” in {len(ALL)} fonts</h1>
<p>Each card is the website’s lock-up with “Humanity” set in a different free Google Font (SIL Open Font License or Apache), grouped by style and numbered so you can pick by number. The fonts are fetched live from Google Fonts, so the page needs an internet connection.</p></header>
{chr(10).join(sections)}
<footer>Fonts not loaded: <span id="missing">checking…</span></footer>
<script>document.fonts.ready.then(()=>{{document.querySelectorAll('.art').forEach(a=>{{const l=a.querySelector('.lock');const k=a.clientWidth/l.scrollWidth;if(k<1)l.style.fontSize=(30*k*.98)+'px';}});const miss=[...document.querySelectorAll('.v')].map(v=>v.dataset.font).filter(f=>!document.fonts.check('30px "'+f+'"','Humanity'));document.getElementById('missing').textContent=miss.length?miss.join(', '):'none, all {len(ALL)} loaded';}});</script>
</body></html>'''
(HERE / "logo-versions" / "humanity-100.html").write_text(html)
print("built brand/logo-versions/humanity-100.html with", len(ALL), "fonts")
