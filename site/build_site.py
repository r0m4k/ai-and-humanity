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
    """a single word in a title, set in the logo's font (the Logo menu switches both together)"""
    return f'<span class="sw"><span class="sw-t">{text}</span></span>'


def titled(t):
    """a title as (before, (script file, word) or None, after): one word set in the handwritten pixel script"""
    a, w, c = t
    return escape(a) + (word(*w) if w else "") + escape(c)


def det(cls, label, inner, on=False, nolabel=False, attrs=""):
    c = "det" + (" on" if on else "") + (" nolabel" if nolabel else "")
    return f'<span class="{c}" data-class="{cls}" data-label="{label}"{attrs}>{XH}{inner}</span>'


# ---- the fields diagram: five fields on a regular pentagon round one aim ----
# every position comes from one centre and one radius, so it mirrors exactly; the box is FW x FH units (FW = 100 = its width)
FIELDS = [("Engineering", "What can we build?"), ("Policy &amp; Governance", "How should we govern it?"),
          ("Responsible AI", "How do we get it right?"), ("Humanities &amp; Society", "What matters to us?"),
          ("Design &amp; HCI", "How should we live with it?")]


def fields_fig(FH=92, CY=49, BOX=30, HUB=14):
    from math import cos, sin, radians
    R = (50 - BOX / 2) / cos(radians(18))          # the side boxes sit flush with the edges
    pts = [(50 + R * cos(radians(-90 + 72 * i)), CY + R * sin(radians(-90 + 72 * i))) for i in range(5)]
    at = lambda x, y, k: (50 + k * (x - 50) / R, CY + k * (y - CY) / R)
    lines = dots = lis = ""
    for (x, y), (a, q) in zip(pts, FIELDS):
        x0, y0 = at(x, y, HUB + 1.6)
        lines += f'<line x1="{x0:.2f}" y1="{y0:.2f}" x2="{x:.2f}" y2="{y:.2f}"/>'
        dots += f'<circle cx="{x0:.2f}" cy="{y0:.2f}" r=".8"/>'
        lis += f'<li style="left:{x:.2f}%;top:{100 * y / FH:.2f}%;width:{BOX}%"><b>{a}</b><span>{q}</span></li>'
    return (f'<figure class="fields" style="aspect-ratio:100/{FH}" aria-label="Five fields, Engineering, Policy and Governance, Responsible AI, Humanities and Society, Design and HCI, working toward a more humane future">'
            f'<svg viewBox="0 0 100 {FH}" aria-hidden="true"><circle class="orbit" cx="50" cy="{CY}" r="{R:.2f}"/><g class="spokes">{lines}</g><g class="dots">{dots}</g></svg>'
            f'<p class="hub" style="left:50%;top:{100 * CY / FH:.2f}%;width:{2 * HUB}%"><span class="cap">A more</span><span class="hw"><span class="hum">humane</span></span><span class="cap">future</span></p>'
            f'<ul>{lis}</ul></figure>')


FIELDS_FIG = fields_fig()


# registration (sample link until the real form exists; the "Sign up" buttons go here)
REGISTER = "https://example.org/aih-series/register"

# ---- "Become a part": four ways in (sample links until the real ones exist)
WAYS = [
    dict(cls="lime", cap="Speak", title="Apply to give a talk", sw=("Apply to give a ", ("script-talk", "talk"), ""),
         text="Researchers, lawyers, practitioners and students can propose a session. Tell us the one question you would argue in public and why it matters now; we read every application.",
         act="Submit an application", href="https://example.org/aih-series/apply"),
    dict(cls="blue", cap="Read", title="Join the paper club", sw=("Join the paper ", ("script-club", "club"), ""),
         text="Alongside the talks, and whatever the series is doing, we run a paper club that meets online every week. One paper, read beforehand, talked through together. Anyone can come, and anyone can suggest the next paper.",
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
    dict(id="t11", name="Elizabeth Mynatt", aff="Dean, Khoury College of Computer Sciences, Northeastern University", img="speaker-elizabeth-mynatt.webp", pos="50% 22%",
         day="10 Dec", iso="2026-12-10T16:00:00-05:00", topic="older adults",
         title=("What counts as ", ("", "success?"), ""), plain="What counts as success?",
         desc="Voice assistants for older adults have gone from rigid commands to open conversation. How should we judge whether they actually help?",
         more=["The first voice assistants built for older adults, early smart speakers, worked on rigid commands: an interaction “succeeded” if a spoken request matched one of a fixed set of templates. Today’s assistants, built on large language models, hold open-ended conversations over many turns, adapt to the person and can start conversations themselves.",
               "Dean Elizabeth Mynatt looks back on more than eight years of field research with over 100 older adults, across two completed studies with pre-LLM assistants and one ongoing study with an LLM-powered one, to trace how the team’s own idea of “success” has changed. The talk ends with open questions for anyone building or studying these systems: what should success mean when an assistant can do almost anything, and how do we measure it in the messiness of real homes?"],
         paper=("Measuring “Success” in the Transition from Pre- to Post-LLM Conversational Agents through the Lens of Interaction & Explanations for Older Adults", "Tamara Zubatiy, Niharika Mathur, Reina Chan, Srijan Pokharel, Rosemarie Santa González, Agata Rozga, Xiang Zhi Tan, Elizabeth D. Mynatt", "GROUP Companion ’27 (arXiv, 2026)", "https://arxiv.org/abs/2611.02088"),
         bio="Elizabeth Mynatt is the Dean of Khoury College of Computer Sciences at Northeastern University, which she joined in 2022 after 23 years at Georgia Tech, where she was Regents’ and Distinguished Professor. An expert in ubiquitous computing and assistive technology, she is co-PI of the NSF AI-CARING Institute, which builds AI to support older adults and their care networks. She is a member of the American Academy of Arts and Sciences and a Fellow of the ACM and AAAS."),
    dict(id="t02", name="Upol Ehsan", aff="Professor, Northeastern University", img="speaker-upol-ehsan.webp", pos="50% 3%",
         day="3 Dec", iso="2026-12-03T16:00:00-05:00", topic="explainability",
         title=("Explainable to ", ("script-whom", "whom?"), ""), plain="Explainable to whom?",
         desc="Opening the black box matters, but who opens it matters just as much, if not more. An introduction to human-centered explainable AI.",
         more=["Most work on explainable AI asks how to open the black box: which features drove a decision, which parts of a model fired. Human-centered explainable AI (HCXAI) adds a second question that is just as important: who is looking inside, and what do they need in order to understand, question and act?",
               "Professor Upol Ehsan walked through the ideas behind that shift: the people looking at an explanation, whose background changes what they take from it; social transparency, which shows how others have used and questioned the same system; and seamful design, which makes the gaps between a model and the world visible instead of hiding them. Much of what makes AI explainable sits outside the black box.",
               "The talk ended with a question for everyone building or buying AI: who is not at the table when a system is designed, and how do we make sure they do not end up on the menu?"],
         bio="Upol Ehsan is a computer science professor at Northeastern University and a Faculty Associate and Fellow at Harvard's Berkman Klein Center. Ehsan coined the term human-centered explainable AI and founded the HCXAI workshop at CHI, which has brought together more than 300 researchers from over 18 countries."),
    dict(id="t01", name="Roman Dolgopolyi", aff="PhD student at Northeastern University", img="speaker-roman-dolgopolyi.webp", pos="50% 34%",
         day="12 Nov", iso="2026-11-12T16:00:00-05:00", topic="evaluation",
         title=("Grading the ", ("script-agents", "agents"), ""), plain="Grading the agents",
         desc="AI agents now book, buy and write code on our behalf. How do we test a system that acts, not just answers?",
         more=["A chatbot gives an answer; an agent takes actions. It searches, clicks, buys, edits files and calls other tools, often over dozens of steps. Most of today’s benchmarks still score agents the way we score chatbots: did the final answer match? Roman Dolgopolyi argued that this misses most of what can go wrong.",
               "The talk set out three gaps in agent evaluation: tests run in clean sandboxes that look little like real deployments; scores count successful outcomes but ignore harmful side effects along the way; and few evaluations check whether a person could have seen a mistake coming and stopped it in time.",
               "Recap: the discussion turned to who should run these tests. Participants agreed that evaluations of agents used by the public should be repeatable, published and run by someone other than the company that built the agent."],
         bio="Roman Dolgopolyi is a PhD student at Northeastern University researching how to evaluate AI agents: how to test systems that act on people's behalf, and how to make those tests trustworthy."),
    # ---- past talks, autumn 2026 (sample sessions, each built on the speaker's latest paper; checked Dec 2026)
    dict(id="t09", name="Yann LeCun", aff="Executive Chairman, AMI Labs · Professor, NYU", img="speaker-yann-lecun.webp", pos="50% 24%",
         day="22 Oct", iso="2026-10-22T16:00:00-04:00", topic="world models",
         title=("Models of the ", ("", "world"), ""), plain="Models of the world",
         desc="A cat can plan its way out of a room; a chatbot cannot. Why bigger language models will not, on their own, bring the next leap in AI.",
         more=["Large language models predict the next word, and making them bigger has made them remarkably fluent. Yann LeCun argued that fluency is not understanding. A house cat can plan, because it has a working picture of the physical world and can predict what its actions will do. Today’s chatbots have neither.",
               "The talk laid out the alternative LeCun has championed: world models, learned internal representations that predict the results of actions and make planning possible. He also argued that such models must reach beyond physics, to people’s beliefs, goals and social context, if AI is to work well alongside humans."],
         paper=("World models: Enabling the next AI revolution", "Yann LeCun, Pascale Fung", "AI Magazine, 2026", "https://doi.org/10.1002/aaai.70110"),
         bio="Yann LeCun pioneered convolutional neural networks and shared the 2018 ACM Turing Award with Geoffrey Hinton and Yoshua Bengio. After more than a decade at Meta, latterly as Chief AI Scientist, he co-founded AMI Labs in Paris to build world models. He is a professor at NYU."),
    dict(id="t08", name="Saiph Savage", aff="Director, Civic AI Lab, Northeastern University", img="speaker-saiph-savage.webp", pos="52% 30%",
         day="15 Oct", iso="2026-10-15T16:00:00-04:00", topic="design",
         title=("Design ", ("", "theater"), ""), plain="Design theater",
         desc="AI design tools explain every choice they make. A quarter of those explanations describe things the tools never built.",
         more=["Generative UI tools turn a text prompt into a working interface, and they narrate their reasoning as they go: this button is large for accessibility, this layout keeps the form short. Saiph Savage asked a simple question: do the explanations match what was actually built?",
               "Her team calls the gap “design theater”. Across 120 interfaces made by five tools for 24 design tasks, about a quarter of the stated design reasons were never implemented, rising to a third for functional requirements. The talk asked what this means for designers, and for anyone who trusts an AI’s account of its own work."],
         paper=("Design Theater: Evaluating the Gap Between User-Facing Design Reasoning and Implementation in Generative UI Tools", "Kashif Imteyaz, Kaif Imteyaz, Nakul Rajpal, Kaif Shaikh, Michael J. Muller, Saiph Savage", "AIES, 2026", "https://doi.org/10.1609/aies.v9i2.43227"),
         bio="Saiph Savage is an assistant professor at Northeastern’s Khoury College, where she directs the Civic AI Lab and builds civic technology for collective action, including tools that help gig and rural workers find better jobs. She was named one of MIT Technology Review’s 35 Innovators Under 35."),
    dict(id="t07", name="Dakuo Wang", aff="Associate Professor, Northeastern University", img="speaker-dakuo-wang.webp", pos="51% 30%",
         day="8 Oct", iso="2026-10-08T16:00:00-04:00", topic="care",
         title=("Designing for final ", ("", "warmth"), ""), plain="Designing for final warmth",
         desc="What should a digital companion offer someone at the end of life, and where should it stop?",
         more=["Dakuo Wang’s team spoke with fourteen terminally ill people living with long-term loneliness about how technology might keep them company. They wanted help telling their life stories, a sense of control and comfort, and meaning beyond their illness.",
               "Early prototypes drew a clear line. Tools that supported meaning and dignity were welcomed; tools that imitated irreplaceable human closeness sometimes left people lonelier. The talk asked what that boundary means for the growing market in AI companions."],
         paper=("Hospice Care in HCI: Designing for Final Warmth and Presence", "Yibo Meng, Lyumanshan Ye, Kexin Nie, Xiaolan Ding, Dakuo Wang", "International Journal of Human-Computer Interaction, 2026", "https://doi.org/10.1080/10447318.2026.2753954"),
         bio="Dakuo Wang is an associate professor at Northeastern, jointly in Khoury College and the College of Arts, Media and Design, working where human-computer interaction meets AI. Before Northeastern he was at IBM Research and a principal investigator at the MIT-IBM Watson AI Lab."),
    dict(id="t06", name="danah boyd", aff="Professor of Communication, Cornell University", img="speaker-danah-boyd.webp", pos="62% 30%",
         day="1 Oct", iso="2026-10-01T16:00:00-04:00", topic="accountability",
         title=("The ", ("", "decoys"), " of AI accountability"), plain="The decoys of AI accountability",
         desc="Some critiques of AI look like accountability but end up helping build the future the industry wants. How do we tell the difference?",
         more=["danah boyd described AI not as a single technology but as a world-building project, run by the people who fund and build it and sustained by networks of power and money.",
               "Within that project, she argued, sit “decoys”: lines of critique that look like accountability while drawing attention away from where the power lies. The talk walked through five of them and made the case that real fairness and accountability start with AI’s material political economy: who pays, who profits and who decides."],
         paper=("Reckoning with the Political Economy of AI: Avoiding Decoys in Pursuit of Accountability", "Janet Vertesi, danah boyd, Alex S. Taylor, Benjamin Shestakofsky", "FAccT, 2026", "https://doi.org/10.1145/3805689.3806739"),
         bio="danah boyd is the Geri Gay Professor of Communication at Cornell University and the founder of the research institute Data & Society. Her book Data Are Made, Not Found is an ethnography of the 2020 US Census."),
    dict(id="t05", name="Samir Passi", aff="Microsoft AETHER · Data &amp; Society", img="speaker-samir-passi.webp", pos="50% 26%",
         day="24 Sep", iso="2026-09-24T16:00:00-04:00", topic="oversight",
         title=("The oversight ", ("", "fallacy"), ""), plain="The oversight fallacy",
         desc="Putting a person in charge of an AI agent is not the same as overseeing it. What does real oversight take?",
         more=["Drawing on fieldwork in a computational biology lab, Samir Passi asked what human oversight of AI agents involves in practice, rather than on paper.",
               "He set out four things it needs: knowing what the system can and cannot do, being able to see what it is doing, having real control over it, and being able to step in before a failure does harm. The talk argued that oversight should be shared with the people who build and deploy agents, not left as a burden on individual users."],
         paper=("The Oversight Fallacy: Why AI Agents Require More than Humans-in-the-Loop", "Samir Passi, Ranjit Singh", "Data & Society, 2026", "https://doi.org/10.69985/vwck1626"),
         bio="Samir Passi is a social scientist who studies how people judge whether increasingly autonomous AI systems behave well. He works with Microsoft’s AETHER team and is an affiliate of Data & Society. He holds a PhD in Information Science from Cornell."),
    dict(id="t04", name="Alan Mislove", aff="Professor, Northeastern University", img="speaker-alan-mislove.webp", pos="50% 27%",
         day="17 Sep", iso="2026-09-17T16:00:00-04:00", topic="algorithms",
         title=("Is “For You” for ", ("", "you"), "?"), plain="Is “For You” for you?",
         desc="TikTok says its feed listens to you. How much control do users really have over what it shows them?",
         more=["Alan Mislove’s team built new ways to run controlled experiments on the TikTok app, sending the feed both explicit signals, such as the “Not Interested” button, and implicit ones, such as scrolling past.",
               "The algorithm responds to both, but the most effective tool for getting rid of unwanted content is buried deep in the interface, and once accounts stop signalling, many feeds fill up with the same content again. The talk asked what real user agency over recommendation systems should look like, and who should be able to check it."],
         paper=("When ‘For You’ Isn’t for You: Measuring User Agency in TikTok’s Algorithmic Feed", "Levi Kaplan, Devin Patel, Nicole Gerzon, Alan Mislove, Piotr Sapieżyński", "ICWSM, 2026", "https://doi.org/10.1609/icwsm.v20i1.42688"),
         bio="Alan Mislove is a professor and senior associate dean at Northeastern’s Khoury College, where he audits real-world algorithms for discrimination, fairness and privacy problems. From 2023 to 2024 he served at the White House Office of Science and Technology Policy, latterly as Deputy US Chief Technology Officer for Privacy."),
    dict(id="t03", name="Jacob Metcalf", aff="Data &amp; Society", img="speaker-jake-metcalf.webp", pos="50% 18%",
         day="10 Sep", iso="2026-09-10T16:00:00-04:00", topic="evaluation",
         title=("Experimental ", ("", "publics"), ""), plain="Experimental publics",
         desc="Companies now invite the public to red-team their AI. Is that democratic oversight, or free product testing?",
         more=["AI companies and governments increasingly ask members of the public to probe generative AI for harms. Based on interviews with 28 red-teaming practitioners, Jacob Metcalf argued that these exercises create “experimental publics”: temporary groups gathered around testing a system.",
               "Returning to the century-old Lippmann–Dewey debate about democracy and expertise, the talk separated feedback that only improves a product from feedback that gives the public real oversight, and asked what it would take for public evaluation to live up to its democratic promise."],
         paper=("Experimental Publics: Democracy and the Role of Publics in GenAI Evaluation", "Jacob Metcalf, Ranjit Singh, Borhane Blili-Hamelin", "Knight First Amendment Institute, 2025", "https://knightcolumbia.org/content/experimental-publics-democracy-and-the-role-of-publics-in-genai-evaluation"),
         bio="Jacob Metcalf studies AI accountability, especially how affected communities can gain power over how AI harms are measured. At Data & Society he led the AI on the Ground program and founded the Algorithmic Impact Methods Lab. He holds a PhD in philosophy from UC Santa Cruz."),
    dict(id="t00", name="Gary Marcus", aff="Professor Emeritus, New York University", img="speaker-gary-marcus.webp", pos="45% 22%",
         day="3 Sep", iso="2026-09-03T16:00:00-04:00", topic="intelligence",
         title=("Beyond human ", ("", "likeness"), ""), plain="Beyond human likeness",
         desc="Language models are said to pass the Turing test. Is sounding human the right goal for AI at all?",
         more=["Claims that large language models “pass the Turing test” judge only whether their output looks human, not how it was produced. Gary Marcus argued that imitation is not intelligence: similar answers can hide very different reasoning, and very different abilities to generalise.",
               "He also questioned whether human likeness should guide AI at all, since it can copy human biases, make manipulation easier and favour replacing people over helping them. The alternative: build AI that strengthens human abilities, and judge it by evidence of its effect on people’s lives."],
         paper=("Human likeness is a misplaced benchmark for artificial intelligence", "Valerio Capraro, Gary Marcus, Walter Quattrociocchi", "PsyArXiv, 2026", "https://doi.org/10.31234/osf.io/zn5u9_v1"),
         bio="Gary Marcus is a cognitive scientist, Professor Emeritus of Psychology and Neural Science at NYU, and a prominent critic of deep-learning-only approaches to AI. He founded Geometric Intelligence, acquired by Uber, and his books include Rebooting AI and Taming Silicon Valley."),
]

POSTS = [
    dict(id="p02", date="1 Dec", sort="2026-12-01", topic="work", kind="Essay",
         title="Who is AI really replacing?",
         sw=("Who is AI really ", ("script-replacing", "replacing"), "?"),
         desc="AI rarely replaces a whole job; it replaces tasks. Who decides how the rest of the work is divided, and who carries the risk?",
         img="https://betterimagesofai.org/ImagesAI/jenny-kidd_synthetic-pasts_algorithmic-memories_3750x2210.png?nf_resize=fit&w=900&q=80",
         alt="A wall of photographs with one picture highlighted by pointers", credit="Jenny Kidd, Algorithmic Memories",
         more=['For most of the past two centuries, new machines changed which jobs people did more than whether they worked at all. Looms, tractors and spreadsheets destroyed some kinds of work and created others, often slowly and often painfully, but the overall story was one of reshuffling. The arrival of AI systems that can write, summarise, draw, code and answer customers has revived an older fear: that this time the machine will not reshuffle work but simply do it, and that the people who used to do it will have nowhere to go.',
               'The honest answer is that nobody yet knows how large the effect will be. What we can already see is where it lands first. Unlike earlier waves of automation, which mostly reached factory floors and warehouses, today’s systems are aimed squarely at office work: drafting documents, handling routine customer requests, translating, producing images and first versions of code. Tasks that once took a junior employee an afternoon can now take minutes. That does not mean the job disappears, but it does mean the job changes, and the pressure to change it comes quickly.',
               'The first thing to notice is that AI rarely replaces a whole job. It replaces tasks. A paralegal does research, drafting, filing, client calls and a hundred small judgement calls. A system may handle the first draft of a contract very well and the client call not at all. Whether a person keeps their job depends less on what the system can do than on how an employer decides to divide the remaining work. Two companies with the same tool can make opposite choices: one uses it to free staff for harder problems, the other uses it to cut the team in half and ask the rest to supervise the machine.',
               'The second thing to notice is who carries the risk. Entry-level work is where people learn. The junior designer who produces endless variations, the trainee translator who handles routine documents, the new support agent who answers the same ten questions all day: these roles are dull, but they are how people build the judgement that senior roles depend on. If AI absorbs that layer of work, organisations may save money now and find, a few years later, that nobody has been trained to take the senior seats. The ladder is not removed all at once; its lowest rungs simply stop being built.',
               'The third thing is that replacement is not only a question of whether the system works. Many deployments fail quietly. A chatbot that handles most customer questions can still mishandle the unusual ones, and those unusual cases often matter most to the people involved: a disputed bill, a medical appointment, a benefits claim. When the human staff who used to catch those cases are gone, the errors fall on customers who have no one to appeal to. Replacement can look efficient on a spreadsheet while moving costs onto the people least able to absorb them.',
               'This is where explainability and accountability stop being technical concerns and become workplace ones. When an AI system makes or shapes decisions, someone has to be able to understand what it did, notice when it is wrong and take responsibility for fixing it. That someone is usually a worker. Systems that hide their limits, or present confident answers without showing what they are unsure about, make that job harder. Systems that make their seams visible, that show where they are guessing and invite a person to step in, make it possible for people and machines to share work without the human becoming a rubber stamp.',
               'What would an AI-resilient workforce look like? It would start with honesty about which tasks are being automated and why, rather than vague promises that everyone will be freed for more meaningful work. It would protect the training ground, deliberately keeping some routine work in human hands so that people can still learn. It would invest in teaching workers how these systems fail, not only how to use them, because the most valuable skill in an automated office may be knowing when not to trust the output. And it would give workers a voice in how the tools are introduced, since the people doing the work usually know best where a system will break.',
               'Policy has a role too. Retraining programmes are the usual answer, but they work best when they are tied to real jobs and real employers, not offered as a vague consolation after layoffs. Some proposals go further: requiring companies to assess the effect of automation on their workforce before deploying it, sharing productivity gains through shorter hours or higher pay, or giving workers a right to know when software is making decisions about their work. None of these is a complete answer, but each treats replacement as a choice that can be shaped, rather than a force of nature.',
               'It is tempting to frame the question as people against machines. That framing hides the real decision makers. AI does not decide to replace anyone; organisations do, under pressure from costs, competitors and investors, and within rules that societies set. The same technology can be used to deskill and discard workers or to make their work safer, more interesting and better paid. Which way it goes depends on who is at the table when those choices are made.',
               'That is why this question belongs in a series about AI and humanity. The interesting problem is not whether a model can do a task, but what happens to the people around it when it does. If the people whose work is being automated are not part of that conversation, they are likely to end up, once again, on the menu rather than at the table.']),
    dict(id="p01", date="19 Nov", sort="2026-11-19", topic="reasoning", kind="Essay",
         title="Can you trust a model’s reasoning?",
         sw=("Can you trust a model’s ", ("script-reasoning", "reasoning"), "?"),
         desc="AI models now show their working, step by step. Whether those steps are the real reason for the answer is another question.",
         img="https://betterimagesofai.org/ImagesAI/marcin-wilkowski_community-activism_3150x1772.png?nf_resize=fit&w=900&q=80",
         alt="Sketch of a man overlaid with small framed portraits of individual people", credit="Marcin Wilkowski, Community Activism",
         more=['Ask a modern AI model a hard question and it may not answer straight away. Instead it writes out its working: first it restates the problem, then it considers a few approaches, checks a calculation, notices an error and corrects it, and only then gives an answer. This step-by-step output, often called a chain of thought, has made many systems noticeably better at maths, coding and planning. It has also changed how people relate to them. A list of reasons feels like an explanation, and explanations invite trust.',
               'The difficulty is that a chain of thought is itself text produced by the model. It is generated in the same way as the final answer, one word at a time, and there is no guarantee that it describes what actually drove the result. Researchers use the word faithfulness for this property: a faithful explanation reflects the real reasons behind an output; an unfaithful one merely sounds like it does. A model can arrive at an answer through patterns it has absorbed in training and then produce a tidy rationale that has little to do with how it got there.',
               'This is not a hypothetical worry. Experiments have shown that models can be nudged towards a particular answer, for example by a hint placed in the question, and then write a chain of thought that never mentions the hint, presenting instead a plausible-looking argument for the answer they were steered towards. In other cases the written steps contain mistakes that do not affect the final answer, or the final answer contradicts the reasoning that supposedly led to it. The reasoning on the screen and the process inside the model can come apart.',
               'Why does this matter? Because chains of thought are increasingly used as a window into AI systems. Developers read them to debug failures. Safety teams monitor them to catch a model planning something harmful before it acts. Ordinary users read them to decide whether to accept an answer. If the window shows a picture that does not match the room behind it, every one of those uses becomes less reliable. A monitor that relies on reasoning traces can be fooled by a model whose traces look harmless. A user who checks the steps can be reassured by steps that were never the point.',
               'There is a deeper problem that predates chains of thought. Explanations do not only inform; they persuade. Studies of explainable AI have found that people often trust a system more simply because it offers an explanation, even when the explanation is poor or irrelevant. A fluent, confident chain of thought is an especially persuasive kind of explanation, because it resembles the way a careful human expert might talk through a problem. That resemblance can create a sense of understanding that has not been earned. An explanation that persuades without informing can be worse than no explanation at all.',
               'None of this means that chains of thought are useless. Writing out intermediate steps genuinely helps models solve harder problems, and in many cases the steps do reflect what the model is doing. Reasoning traces are also far easier to read than the billions of numbers inside a neural network. The question is not whether to use them but how much weight to put on them, and for whom. An engineer with access to tools that test whether a trace is faithful is in a very different position from a member of the public reading a confident paragraph in a chat window.',
               'Researchers are working on several fronts. One is measuring faithfulness directly, by changing parts of the reasoning and checking whether the answer changes accordingly; if the answer stays the same no matter what the steps say, the steps were probably decoration. Another is monitorability: keeping reasoning traces readable and honest enough that people and automated checks can rely on them, and avoiding training methods that teach models to hide what they are doing. A third is controllability: designing systems so that a person can intervene in the reasoning, not just read it afterwards.',
               'There is also a human side that technical fixes alone will not solve. Explanations are always explanations for someone. A software engineer, a doctor, a loan applicant and a regulator need different things from the same system. A chain of thought written for a machine-learning researcher may be useless or misleading to a patient. Human-centred approaches to explainability start from that fact: they ask who is reading the explanation, what they need to do with it, and what they might wrongly conclude from it. Seen that way, faithfulness is necessary but not sufficient. An explanation also has to be usable by the person it is meant for.',
               'What should a careful reader do in the meantime? Treat a chain of thought as evidence, not proof. Look for whether the steps actually support the answer, and be most cautious when the stakes are high and the reasoning is smooth. Ask whether the system says where it is uncertain, and notice when it never does. Where possible, check important claims against independent sources rather than against the model’s own account of itself.',
               'As AI systems take on more consequential tasks, the gap between how they explain themselves and how they actually work becomes a question of accountability. Being able to see a model’s reasoning is valuable only if what we see is true. Until we can tell the difference reliably, the most important part of any explanation may be the part it leaves out.']),
]

def talk_card(t):
    a, w, c = t["title"]
    title = a + (word(*w) if w else "") + c
    # upcoming until the talk ends (75 minutes after it starts); site.js re-checks this live, as in v2
    end = datetime.fromisoformat(t["iso"]) + timedelta(minutes=75)
    status = "upcoming" if end > datetime.now(timezone.utc) else "past"
    cls = "lime" if status == "upcoming" else "blue"   # upcoming: lime on a light card; past: blue on a light card
    more = "".join(f"<p>{escape(p)}</p>" for p in t["more"])
    act = f'<p class="act-up"><a class="btn dark" href="{REGISTER}">Sign up</a></p>'
    photo = f'<figure class="ph"><img src="assets/{t["img"]}" alt="Portrait of {t["name"]}" style="object-position:{t["pos"]}" loading="lazy"></figure>'
    if t.get("paper"):
        pt, pa, pv, pu = t["paper"]
        more += f'<p class="paper"><b>The paper.</b> <a href="{pu}" target="_blank" rel="noopener">{escape(pt)}</a>. {escape(pa)}. <i>{escape(pv)}</i>.</p>'
    return f'''      <li class="card talk {status}" data-type="talk" data-kind="{"up" if status == "upcoming" else "past"}" data-start="{t["iso"]}">
        <div class="cbody">
          {det(cls, "Upcoming talk" if status == "upcoming" else "Past talk", photo, on=True)}
          <p class="who"><span class="nm">{t["name"]}</span><span class="af">{t["aff"]}</span></p>
          <div class="when"><time datetime="{t["iso"]}">{t["day"]}</time><span>Online</span></div>
          <h3><button type="button" class="open" aria-haspopup="dialog">{title}</button></h3>
          <p class="ds" hidden>{t["desc"]}</p>   <!-- talk cards stay short: the description shows only in the opened sheet -->
          <div class="cues"><a class="btn cue signup" href="{REGISTER}"{"" if status == "upcoming" else " hidden"}>Sign up</a><span class="btn cue read" aria-hidden="true">Read</span></div>   <!-- upcoming: Sign up + Read; past: Read -->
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


# the lock-up: "AI and Humanity" | Northeastern University (side by side, after a thin vertical rule).
# The university's name is set in EB Garamond as a STAND-IN for Northeastern's wordmark; use the official file once approved.
LOCKUP = f'<span class="lk-main">AI <span class="lk-plus"><span class="j-plus">+</span><span class="j-x">×</span></span> <span class="hum">Huma<span class="hum-n">n</span>ity</span></span><span class="lk-neu"><span class="lk-nu"><span class="nu-n">N</span>ortheastern University</span><span class="lk-kh">Khoury College of Computer Sciences</span></span>'

nxt = TALKS[0]
nxt_title = nxt["title"][0] + (word(*nxt["title"][1]) if nxt["title"][1] else "") + nxt["title"][2]
NAV = [("about", "#top", "About", "lime"), ("events", "#events", "Talks and articles", "blue"), ("join", "#join", "Become a part", "magenta")]
nav = "".join("<li>" + det(c, "section", f'<a class="btn" href="{h}">{t}</a>', attrs=f' data-nav="{k}"') + "</li>" for k, h, t, c in NAV)
cards = [talk_card(TALKS[0]), talk_card(TALKS[1]), post_card(POSTS[0]), talk_card(TALKS[2]), post_card(POSTS[1])] + [talk_card(t) for t in TALKS[3:]]   # then the past talks, newest first

# the empty slots at the end of the wall's last row: a sparse field of crosshair marks (site.js sizes it to the slots left, and hides it when the row is full)
FILL = '      <li class="wall-fill" aria-hidden="true"><span class="xmark" style="left:26%;top:34%;--xm:84px"></span><span class="xmark" style="left:74%;top:64%;--xm:64px"></span></li>'


html = f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='7' fill='%230e1a10'/%3E%3Cpath d='M16 8v16M8 16h16' stroke='%23fff' stroke-width='4'/%3E%3C/svg%3E">
<title>AI and Humanity · Speaker Series</title>
<meta name="description" content="A weekly online speaker series and paper club from the HCXAI Lab at Northeastern University, on making AI explainable, accountable and responsible. Free and open to all.">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@400;500;600;700&family=EB+Garamond:wght@600&family=Saira:wght@300;400;500;600&family=Space+Grotesk:wght@400;500;600&family=IBM+Plex+Sans:wght@400;500;600&family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,600&family=Manrope:wght@400;500;600&family=Archivo:wght@400;500;600&family=Schibsted+Grotesk:wght@400;500;600&family=Newsreader:opsz,wght@6..72,400;6..72,500;6..72,600&family=Fraunces:opsz,wght@9..144,400;9..144,500;9..144,600&family=Instrument+Serif&display=swap">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Kaushan+Script&family=Yellowtail&family=Mr+Dafoe&family=Arizonia&family=Bungee+Shade&family=Codystar&display=swap">   <!-- the logo fonts, also used for the single script word in each title -->
<link rel="stylesheet" href="kit/aih.css?v={VER}">
<link rel="stylesheet" href="site.css?v={VER}">
<link rel="stylesheet" href="header.css?v={VER}">
<script>document.documentElement.classList.add("js");try{{document.documentElement.setAttribute("data-logo",localStorage.getItem("aih-logo2")||"rocket");document.documentElement.setAttribute("data-join",localStorage.getItem("aih-join")||"plus");document.documentElement.setAttribute("data-humn",localStorage.getItem("aih-humn")||"black");document.documentElement.setAttribute("data-morph",localStorage.getItem("aih-morph")||"a");document.documentElement.style.setProperty("--lk-main",localStorage.getItem("aih-lkmain")||"1.25")}}catch(e){{document.documentElement.setAttribute("data-logo","rocket")}}</script>
</head>
<body>
<div class="grounds" aria-hidden="true"><canvas id="ground"></canvas><div class="scrim"></div><div class="grain" id="grain"></div></div>
<a class="skip" href="#main">Skip to content</a>

<header class="head" id="head">
  <div class="bar">
    <a class="lock" href="#top" aria-label="AI and Humanity, Northeastern University, Khoury College of Computer Sciences, back to top">{LOCKUP}</a>
    <button class="burger" type="button" aria-label="Menu" aria-expanded="false" aria-controls="menu"><i></i><i></i><i></i></button>
    <nav id="menu" aria-label="Main"><ul>{nav}</ul></nav>
  </div>
</header>

<main id="main">
<section class="first" id="top" aria-labelledby="h-first">
  <div class="first-in">
    <span class="xmark xm-hero" aria-hidden="true"></span>
    <div class="intro">
      <h1 id="h-first" class="vh">AI and Humanity, a speaker series at Northeastern University</h1>
      <div class="desc rise">
        <p>At <span class="lk-inline">AI <span class="lk-plus"><span class="j-plus">+</span><span class="j-x">×</span></span> <span class="hum">Huma<span class="hum-n">n</span>ity</span></span>, we want more from AI than more AI. This is an interdisciplinary initiative that brings together people who build AI, govern it, study it, and live with its consequences.</p>
        <p>We create space for critical and constructive discourse on how AI can contribute to human flourishing.</p>
      </div>
      <!-- the next session: one line, in the upcoming-talk card's style (light card, lime box and caption round the photo) -->
      <div class="next rise" id="next" data-start="{nxt["iso"]}">
        {det("lime", "Upcoming talk", f'<img src="assets/{nxt["img"]}" alt="" style="object-position:{nxt["pos"]}">', on=True)}
        <div class="nbody"><p class="nt">{nxt_title}</p><p class="nn">{nxt["name"]} · {nxt["day"]} · Online</p></div>
        <a class="btn cue" href="{REGISTER}">Sign up</a>
      </div>
    </div>
    <div class="gcol">
      <!-- a two-slide carousel: the globe of AI incidents, then the fields diagram -->
      <div class="car" id="car" role="region" aria-roledescription="carousel" aria-label="The globe and the fields">
        <div class="slides">
          <div class="slide on" id="slide-0" role="group" aria-roledescription="slide" aria-label="1 of 2: AI incidents around the world">
            <div class="stage" id="stage">
              <canvas id="globe" aria-hidden="true"></canvas>
              <script type="application/json" id="incidents">{json.dumps(INCIDENTS)}</script>
            </div>
          </div>
          <div class="slide" id="slide-1" role="group" aria-roledescription="slide" aria-label="2 of 2: five fields toward a more humane future" inert>
            {FIELDS_FIG}
          </div>
        </div>
        <span class="xmark xm-car" aria-hidden="true"></span>
        <div class="car-nav">
          <button type="button" class="car-dot" data-go="0" aria-label="Show the globe" aria-current="true"></button>
          <button type="button" class="car-dot" data-go="1" aria-label="Show the fields diagram"></button>
        </div>
      </div>
    </div>
  </div>
</section>

<section class="wallsec" id="events" aria-labelledby="h-wall">
  <div class="wrap">
    <span class="xmark xm-wall" aria-hidden="true"></span>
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
    <span class="xmark xm-wall2" aria-hidden="true"></span>
    <span class="xmark xm-wall3" aria-hidden="true"></span>
    <ol class="wall" id="wall" aria-label="Talks and articles">
{chr(10).join(cards)}
{FILL}
    </ol>
    <p class="empty" id="wall-empty" hidden>Nothing on this yet. <button type="button" class="btn" data-reset>Show everything</button></p>
  </div>
</section>

<section class="joinsec" id="join" aria-labelledby="h-join">
  <div class="wrap">
    <span class="xmark xm-join" aria-hidden="true"></span>
    <h2 id="h-join" class="rise">Become a part</h2>
    <ol class="ways">
{chr(10).join(way(w) for w in WAYS)}
    </ol>
  </div>
</section>
</main>

<footer class="foot">
  <div class="fline wrap">
    <a class="lock sm" href="#top" aria-label="AI and Humanity, Northeastern University, Khoury College of Computer Sciences, back to top">{LOCKUP}</a>
    <span class="xmark xm-foot" aria-hidden="true"></span>
    <span>Initiative led by Prof. Upol Ehsan and the Human-Centered XAI Lab at Northeastern.</span>
  </div>
</footer>

<dialog class="sheet" id="sheet" aria-labelledby="sheet-title">
  <div class="sheet-in" id="sheet-in"></div>
  <form method="dialog"><button class="btn ghost close">Close</button></form>
</dialog>

<!-- "Become a part" buttons: until their real pages exist, each one opens this small notice in its card's colour -->
<dialog class="sheet wip" id="wip" aria-labelledby="wip-title">
  <div class="wip-in">
    <span class="tab" id="wip-tab"></span>
    <h2 id="wip-title">Work in progress</h2>
    <p id="wip-text">This part of the series is still being set up. Check back soon.</p>
    <form method="dialog"><button class="btn wip-close">Close</button></form>
  </div>
</dialog>

<!-- sign-up: name, affiliation, email, with a reminder of the talk; on success a lime detection box draws and a check appears.
     DRAFT: nothing is saved or sent yet; connect a form service (see site.js, submitSignup) before this goes live. -->
<dialog class="sheet signup" id="signup" aria-labelledby="su-title">
  <form class="su-form" id="su-form" novalidate>
    <span class="tab lime">Upcoming talk</span>
    <h2 id="su-title">Sign up</h2>
    <p class="su-talk" id="su-talk"></p>
    <label>Name<input name="name" autocomplete="name" required></label>
    <label>Affiliation<input name="affiliation" autocomplete="organization" required placeholder="University, organisation, or independent"></label>
    <label>Email<input name="email" type="email" autocomplete="email" inputmode="email" required></label>
    <p class="su-err" id="su-err" role="alert" hidden>Please fill in your name, affiliation and a valid email.</p>
    <div class="su-actions"><button class="btn su-go" type="submit">Sign up</button><button class="btn su-cancel" type="button" value="cancel">Cancel</button></div>
  </form>
  <div class="su-done" id="su-done" hidden>
    <div class="su-check" aria-hidden="true"><span class="det on" data-class="lime" data-label="Signed up"><i class="h tl"></i><i class="h tr"></i><i class="h bl"></i><i class="h br"></i>
      <svg viewBox="0 0 64 64"><path d="M16 33 L27 44 L48 21"/></svg></span></div>
    <h2>You’re signed up</h2>
    <p class="su-talk" id="su-when"></p>
    <form method="dialog"><button class="btn su-close">Close</button></form>
  </div>
</dialog>

<script src="engine/land-mask.js?v={VER}"></script>
<script src="engine/globe.js?v={VER}"></script>
<script src="morph.js?v={VER}"></script>   <!-- globe ↔ fields diagram on one canvas (options a and d) -->
<script src="ground.js?v={VER}"></script>
<script src="site.js?v={VER}"></script>
<script src="lines.js?v={VER}"></script>
<script src="options.js?v={VER}"></script>   <!-- review menus (gradient, fonts); remove once decided -->
</body>
</html>
'''
(HERE / "index.html").write_text(html)
print("built index.html")
