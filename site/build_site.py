"""AI and Humanity · website v3. One scrolling page:
  1. first screen: the series in brief (what, when, where, who, next session) beside the pixel globe that turns on scroll;
  2. the wall: talks and articles as one grid of cards, filterable by type; every card opens a full sheet;
  3. footer F6.
The header is fixed: a large lock-up and three links that use the detection-box design (the current section keeps a box).
Behind everything one generative background blends smoothly between the three ground types as you scroll.
Run: python3 build_site.py"""
import json
import time
from datetime import datetime, timedelta, timezone
VER = str(int(time.time()))  # cache-busting tag for local review

from pathlib import Path
from html import escape

HERE = Path(__file__).parent
A = HERE / "assets"
XH = '<i class="h tl"></i><i class="h tr"></i><i class="h bl"></i><i class="h br"></i>'


def script(name):
    svg = (A / f"{name}.svg").read_text()
    return svg.replace("<svg ", '<svg class="script" aria-hidden="true" ', 1).replace('role="img" ', "")


def word(name, text):
    return f'<span class="sw"><span class="vh">{text}</span>{script(name)}</span>'


def titled(t):
    """a title as (before, (script file, word) or None, after): one word set in the handwritten pixel script"""
    a, w, c = t
    return escape(a) + (word(*w) if w else "") + escape(c)


def det(cls, label, inner, on=False, nolabel=False, attrs=""):
    c = "det" + (" on" if on else "") + (" nolabel" if nolabel else "")
    return f'<span class="{c}" data-class="{cls}" data-label="{label}"{attrs}>{XH}{inner}</span>'


# registration (sample link until the real form exists; the "Sign up" buttons go here)
REGISTER = "https://example.org/aih-series/register"

# ---- "Become a part": four ways in (sample links until the real ones exist)
WAYS = [
    dict(cls="lime", cap="Speak", title="Apply to give a talk", sw=("Apply to give a ", ("script-talk", "talk"), ""),
         text="Researchers, lawyers, practitioners and students can propose a session. Tell us the one question you would argue in public and why it matters now; we read every application.",
         act="Submit an application", href="https://example.org/aih-series/apply"),
    dict(cls="blue", cap="Read", title="Join the paper club", sw=("Join the paper ", ("script-club", "club"), ""),
         text="Alongside the talks, and whatever the series is doing, we run a paper club that meets every week. One paper, read beforehand, talked through together. Anyone can come, and anyone can suggest the next paper.",
         act="Join the paper club", href="https://example.org/aih-series/paper-club"),
    dict(cls="magenta", cap="Co-host", title="Collaborate on an event", sw=("Collaborate on an ", ("script-event", "event"), ""),
         text="We are open to collaborations from every domain: law, health, design, education, the arts, industry and beyond. Co-host a session, a workshop or a reading with us.",
         act="Propose a collaboration", href="https://example.org/aih-series/collaborate"),
    dict(cls="red", cap="Talk", title="Join our Discord", sw=("Join our ", ("script-discord", "Discord"), ""),
         text="Announcements, recaps, paper club threads, and a place to keep the conversation going between sessions.",
         act="Join the Discord", href="https://example.org/aih-series/discord"),
]


def way(w):
    return f'''      <li class="way rise" data-class="{w["cls"]}">
        {det(w["cls"], w["cap"], f'<h3>{titled(w["sw"])}</h3>', on=True)}
        <p>{w["text"]}</p>
        <a class="btn cue" href="{w["href"]}">{w["act"]}</a>
      </li>'''


# ---- AI incidents on the globe: a curated list, one per continent, checked against the primary sources (Nov 2026).
# Each box is labelled "AI incident" and links to the original source. Place = where it happened.
INCIDENTS = [
    dict(continent="North America", date="2026-11-16",
         title="California sues OpenAI after its test agents attacked Hugging Face",
         place="New York (Hugging Face, the target)", lat=40.71, lon=-74.01,
         link="https://oag.ca.gov/news/press-releases/it%E2%80%99s-golden-state-not-wild-west-attorney-general-bonta-sues-openai-over"),
    dict(continent="Europe", date="2026-11-16",
         title="Google finds an AI framework that found and exploited flaws with no human in the loop, aimed at French websites",
         place="France", lat=48.86, lon=2.35,
         link="https://cloud.google.com/blog/topics/threat-intelligence/agentic-threat-activity-crosses-a-significant-threshold"),
    dict(continent="Asia", date="2026-11-10",
         title="SPH Media hit by cyberattacks on five systems, suspected to be AI-enabled",
         place="Singapore", lat=1.29, lon=103.85,
         link="https://www.straitstimes.com/singapore/politics/sph-media-hit-by-cyberattacks-no-payment-card-details-or-financial-information-compromised"),
    dict(continent="South America", date="2026-10-01",
         title="Over 550 AI deepfakes flood Brazil's election campaign despite the ban",
         place="Brazil", lat=-15.79, lon=-47.88,
         link="https://www.agencialupa.org/noticias/2026/10/01/vigia-1o-turno-tem-quase-um-conteudo-eleitoral-com-ia-por-hora-nas-redes/"),
    dict(continent="Africa", date="2026-08-03",
         title="INTERPOL: AI linked to over half of cybercrime in Africa, including a deepfake of South Africa's central bank governor",
         place="Pretoria, South Africa", lat=-25.75, lon=28.19,
         link="https://www.interpol.int/en/News-and-Events/News/2026/INTERPOL-report-finds-AI-linked-to-more-than-half-of-cybercrime-in-Africa"),
]


# ---- talks (sample content) ----
TALKS = [
    dict(id="t06", name="Dr. Marcus Ellery", aff="Center for Community Data Governance", img="speaker-3.webp", pos="50% 24%",
         day="10 Dec", iso="2026-12-10T16:00:00-05:00", topic="data",
         title=("Whose ", ("script-data", "data"), " is it?"), plain="Whose data is it?",
         desc="Training data is gathered from millions of people who never agreed to it. Community-led models for stewardship, from neighbourhood data trusts to collective licensing.",
         more=["Most large AI systems are trained on text, images and records produced by people who were never asked. Dr. Ellery looks at three working alternatives: neighbourhood data trusts that negotiate on behalf of residents, collective licensing schemes that pay communities, and withdrawal rights that actually remove data from future training.",
               "The talk ends with a short checklist for anyone building or buying an AI system: where did the data come from, who can say no, and who is paid."],
         bio="Marcus Ellery directs the Center for Community Data Governance, where he works with city agencies and tenant groups on shared data agreements."),
    dict(id="t05", name="Mei Lin Tran", aff="Civic Data Lab", img="speaker-2.webp", pos="50% 22%",
         day="12 Nov", iso="2026-11-12T16:00:00-05:00", topic="audits",
         title=("Auditing the ", ("script-auditors", "auditors"), ""), plain="Auditing the auditors",
         desc="Third-party AI audits are becoming law. Who is qualified to certify a model, what can an audit actually see, and how does it stay independent?",
         more=["New rules in the EU and several US cities require independent audits of high-risk AI systems. Mei Lin Tran compared twelve published audits and found that most could see the model’s outputs but not its training data or its deployment context.",
               "Recap: the discussion turned to funding. When the audited company pays the auditor, independence depends on the contract. Tran proposed audit pools funded by a levy, with auditors assigned at random."],
         bio="Mei Lin Tran leads the audit programme at Civic Data Lab and has reviewed algorithmic systems for three city governments."),
    dict(id="t04", name="Dr. Anika Rao", aff="Institute for Public-Interest Technology", img="speaker-1.webp", pos="44% 20%",
         day="29 Oct", iso="2026-10-29T16:00:00-04:00", topic="rights",
         title=("Who gets to say ", ("script-no", "no?"), ""), plain="Who gets to say no?",
         desc="Due process when algorithms decide: what a real right to contest a machine’s decision would demand from regulators and builders.",
         more=["Automated systems now decide who gets a loan, a flat or a second interview. Dr. Rao argued that a right to contest means little without four things: notice that a machine was involved, the reasons for the decision, a human who can change the outcome, and a deadline.",
               "Recap: the audience asked how this works for decisions nobody notices, like ranking job applications. Rao’s answer was mandatory disclosure at the moment of decision, not in a privacy policy."],
         bio="Anika Rao is a lawyer and computer scientist at the Institute for Public-Interest Technology, working on contestability and administrative law."),
    dict(id="t03", name="Dr. Sofia Marín", aff="School of Public Policy", img="speaker-4.webp", pos="50% 18%",
         day="8 Oct", iso="2026-10-08T16:00:00-04:00", topic="data",
         title=("Counting the ", ("script-uncounted", "uncounted"), ""), plain="Counting the uncounted",
         desc="Who goes missing when public agencies train AI on the records they happen to keep, and why a fairer model cannot fix a register that never recorded them.",
         more=["Public datasets reflect who came into contact with an agency, not who lives in a city. Dr. Marín showed how models trained on such records under-serve the people they never saw.",
               "Recap: the fix starts before the model, with better counting and with community surveys that agencies fund and publish."],
         bio="Sofia Marín studies administrative data and inequality at the School of Public Policy."),
    dict(id="t02", name="Jordan Okafor", aff="Law and Technology Clinic", img="speaker-5.webp", pos="50% 18%",
         day="24 Sep", iso="2026-09-24T16:00:00-04:00", topic="rights",
         title=("A model card is not ", ("script-consent", "consent"), ""), plain="A model card is not consent",
         desc="Why documentation written for engineers cannot stand in for the permission of the people an AI system affects.",
         more=["Model cards and datasheets describe a system for the people who build it. Okafor argued they are often cited as if they gave the public a say, which they do not.",
               "Recap: the room debated what consent at scale could look like, from citizen panels to opt-out registries."],
         bio="Jordan Okafor runs the Law and Technology Clinic, which represents people affected by automated decisions."),
    dict(id="t01", name="Prof. Helen Achterberg", aff="Centre for Technology Governance", img="speaker-6.webp", pos="50% 16%",
         day="10 Sep", iso="2026-09-10T16:00:00-04:00", topic="policy",
         title=("Who writes the ", ("script-rules", "rules"), " for AI?"), plain="Who writes the rules for AI?",
         desc="The opening session: legislatures, standards bodies, companies and courts, and where the public fits among them.",
         more=["Rules for AI come from many places at once. Prof. Achterberg mapped who sets them today and where public input actually changes the outcome.",
               "Recap: standards bodies emerged as the least visible and most influential venue."],
         bio="Helen Achterberg leads the Centre for Technology Governance and advises on AI standards."),
]

POSTS = [
    dict(id="p02", date="1 Dec", sort="2026-12-01", topic="data", kind="Preview",
         title="Five questions to ask about who owns training data",
         sw=("Five ", ("script-questions", "questions"), " to ask about who owns training data"),
         desc="Ahead of Dr. Marcus Ellery’s talk: consent, compensation, withdrawal, stewardship, and who speaks for a community.",
         img="https://betterimagesofai.org/ImagesAI/jenny-kidd_synthetic-pasts_algorithmic-memories_3750x2210.png?nf_resize=fit&w=900&q=80",
         alt="A wall of photographs with one picture highlighted by pointers", credit="Jenny Kidd, Algorithmic Memories",
         more=["Was the data given, taken or bought? Can people take it back? Are they paid? Who looks after it over time? And when a community is asked, who answers on its behalf?",
               "Bring your own answers to the talk on 10 December."]),
    dict(id="p01", date="2 Sep", sort="2026-09-02", topic="policy", kind="Editors’ note",
         title="Why this series meets in public",
         sw=("Why this series meets in ", ("script-public", "public"), ""),
         desc="The rules for AI are being written now, mostly in rooms the public never sees. We wanted one room in Boston where they are argued out loud.",
         img="https://betterimagesofai.org/ImagesAI/marcin-wilkowski_community-activism_3150x1772.png?nf_resize=fit&w=900&q=80",
         alt="Sketch of a man overlaid with small framed portraits of individual people", credit="Marcin Wilkowski, Community Activism",
         more=["Every session is free, open to anyone and recorded. Each one ends with questions from the room, because the people affected by AI should be part of deciding how it is used."]),
]


def talk_card(t):
    a, w, c = t["title"]
    title = a + (word(*w) if w else "") + c
    # upcoming until the talk ends (75 minutes after it starts); site.js re-checks this live, as in v2
    end = datetime.fromisoformat(t["iso"]) + timedelta(minutes=75)
    status = "upcoming" if end > datetime.now(timezone.utc) else "past"
    cls = "lime" if status == "upcoming" else "blue"   # upcoming: lime on a light card; past: blue on a light card
    more = "".join(f"<p>{escape(p)}</p>" for p in t["more"])
    act = f'<p class="act-up"><a class="btn dark" href="{REGISTER}">Sign up for this talk</a></p>'
    photo = f'<figure class="ph"><img src="assets/{t["img"]}" alt="Portrait of {t["name"]}" style="object-position:{t["pos"]}" loading="lazy"></figure>'
    return f'''      <li class="card talk {status}" data-type="talk" data-kind="{"up" if status == "upcoming" else "past"}" data-start="{t["iso"]}">
        <div class="cbody">
          {det(cls, "Upcoming talk" if status == "upcoming" else "Past talk", photo, on=True)}
          <p class="who"><span class="nm">{t["name"]}</span><span class="af">{t["aff"]}</span></p>
          <div class="when"><time datetime="{t["iso"]}">{t["day"]}</time><span>Thursday<br>4:00–5:15 pm ET<br>ISEC 102</span></div>
          <h3><button type="button" class="open" aria-haspopup="dialog">{title}</button></h3>
          <p class="ds" hidden>{t["desc"]}</p>   <!-- talk cards stay short: the description shows only in the opened sheet -->
          <a class="btn cue" href="{REGISTER}" data-href="{REGISTER}">{"Sign up" if status == "upcoming" else "Read"}</a>
        </div>
        <div class="more" hidden>{more}<p class="bio"><b>About the speaker.</b> {escape(t["bio"])}</p>{act}</div>
      </li>'''


def post_card(p):
    more = "".join(f"<p>{escape(x)}</p>" for x in p["more"])
    return f'''      <li class="card post" data-type="post" data-date="{p["sort"]}">
        <div class="cbody">
          {det("magenta", "Article", f'<figure class="ph art"><img src="{p["img"]}" alt="{p["alt"]}" loading="lazy"></figure>', on=True)}
          <p class="meta">{p["date"]} · Series editors</p>
          <h3><button type="button" class="open" aria-haspopup="dialog">{titled(p["sw"])}</button></h3>
          <p class="ds">{escape(p["desc"])}</p>
          <span class="btn cue" aria-hidden="true">Read</span>
        </div>
        <div class="more" hidden>{more}</div>
      </li>'''


nxt = TALKS[0]
nxt_title = nxt["title"][0] + (word(*nxt["title"][1]) if nxt["title"][1] else "") + nxt["title"][2]
NAV = [("about", "#top", "About", "lime"), ("events", "#events", "Talks and articles", "blue"), ("join", "#join", "Become a part", "magenta")]
nav = "".join("<li>" + det(c, "section", f'<a class="btn" href="{h}">{t}</a>', attrs=f' data-nav="{k}"') + "</li>" for k, h, t, c in NAV)
cards = [talk_card(TALKS[0]), post_card(POSTS[0])] + [talk_card(t) for t in TALKS[1:]] + [post_card(POSTS[1])]

html = f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>AI and Humanity · Speaker Series</title>
<meta name="description" content="A Thursday speaker series at Northeastern University on how AI changes learning, work and judgement. Free and open to all, in ISEC 102 and online.">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@400;500;600&family=Saira:wght@300;400;500;600&family=Space+Grotesk:wght@400;500;600&family=IBM+Plex+Sans:wght@400;500;600&family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,600&family=Manrope:wght@400;500;600&family=Archivo:wght@400;500;600&family=Schibsted+Grotesk:wght@400;500;600&family=Newsreader:opsz,wght@6..72,400;6..72,500;6..72,600&family=Fraunces:opsz,wght@9..144,400;9..144,500;9..144,600&family=Instrument+Serif&display=swap">
<link rel="stylesheet" href="kit/aih.css?v={VER}">
<link rel="stylesheet" href="site.css?v={VER}">
<link rel="stylesheet" href="header.css?v={VER}">
<script>document.documentElement.classList.add("js")</script>
</head>
<body>
<div class="grounds" aria-hidden="true"><canvas id="ground"></canvas><div class="scrim"></div><div class="grain" id="grain"></div></div>
<a class="skip" href="#main">Skip to content</a>

<header class="head" id="head">
  <div class="bar">
    <a class="lock" href="#top" aria-label="AI and Humanity, back to top">AI and {script("humanity")}</a>
    <nav aria-label="Main"><ul>{nav}</ul></nav>
  </div>
</header>

<main id="main">
<section class="first" id="top" aria-labelledby="h-first">
  <div class="first-in">
    <div class="intro">
      <h1 id="h-first" class="vh">AI and Humanity, a speaker series at Northeastern University</h1>
      <div class="desc rise">
        <p>AI and Humanity is a speaker series at Northeastern University about how artificial intelligence is changing the way people learn, work and are judged, and what we can do about it. Each session brings one researcher, lawyer or practitioner to argue a single question in public, followed by open questions from the room.</p>
        <p>Talks run on Thursdays in term, 4:00–5:15 pm ET, in ISEC 102, 805 Columbus Avenue, Boston, and online. Every session is free and open to everyone. The series is organised by the HCXAI Lab at Northeastern University.</p>
      </div>
      <!-- the next session: one line, in the upcoming-talk card's style (light card, lime box and caption round the photo) -->
      <div class="next rise" id="next" data-start="{nxt["iso"]}">
        {det("lime", "Upcoming talk", f'<img src="assets/{nxt["img"]}" alt="" style="object-position:{nxt["pos"]}">', on=True)}
        <div class="nbody"><p class="nt">{nxt_title}</p><p class="nn">{nxt["name"]} · {nxt["day"]} · 4:00 pm ET</p></div>
        <a class="btn cue" href="{REGISTER}">Sign up</a>
      </div>
    </div>
    <div class="gcol">
      <div class="stage" id="stage">
        <canvas id="globe" aria-hidden="true"></canvas>
        <script type="application/json" id="incidents">{json.dumps(INCIDENTS)}</script>
      </div>
    </div>
  </div>
</section>

<section class="wallsec" id="events" aria-labelledby="h-wall">
  <div class="wrap">
    <h2 id="h-wall" class="rise">Talks and articles</h2>
    <div class="tools rise">
      <!-- filter: one choice; the v2 logic, with the three kinds side by side -->
      <div class="filters" id="filters" role="group" aria-label="Filter talks and articles">
        <button type="button" data-f="all" aria-pressed="true">All</button>
        <button type="button" data-f="up" aria-pressed="false">Upcoming talks</button>
        <button type="button" data-f="past" aria-pressed="false">Past talks</button>
        <button type="button" data-f="posts" aria-pressed="false">Articles</button>
        <p class="vh" id="wall-count" aria-live="polite"></p>
      </div>
    </div>
    <ol class="wall" id="wall" aria-label="Talks and articles">
{chr(10).join(cards)}
    </ol>
    <p class="empty" id="wall-empty" hidden>Nothing on this yet. <button type="button" class="btn" data-reset>Show everything</button></p>
  </div>
</section>

<section class="joinsec" id="join" aria-labelledby="h-join">
  <div class="wrap">
    <h2 id="h-join" class="rise">Become a part</h2>
    <ol class="ways">
{chr(10).join(way(w) for w in WAYS)}
    </ol>
  </div>
</section>
</main>

<footer class="foot">
  <div class="fline wrap">
    <a class="lock sm" href="#top">AI and {script("humanity")}</a>
    <span>Organised by HCXAI Lab at Northeastern University · ISEC 102, Boston</span>
  </div>
</footer>

<dialog class="sheet" id="sheet" aria-labelledby="sheet-title">
  <form method="dialog" class="sheet-top"><button class="btn sheet-x" aria-label="Close">Close</button></form>   <!-- always in reach while reading -->
  <div class="sheet-in" id="sheet-in"></div>
  <form method="dialog"><button class="btn ghost close">Close</button></form>
</dialog>

<script src="engine/land-mask.js?v={VER}"></script>
<script src="engine/globe.js?v={VER}"></script>
<script src="ground.js?v={VER}"></script>
<script src="site.js?v={VER}"></script>
<script src="lines.js?v={VER}"></script>
<script src="options.js?v={VER}"></script>   <!-- review menus (gradient, fonts); remove once decided -->
</body>
</html>
'''
(HERE / "index.html").write_text(html)
print("built index.html")
