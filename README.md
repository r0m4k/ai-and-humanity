# AI and Humanity · website v3

A one-page site for the AI and Humanity speaker series at Northeastern University (work in progress, sample content).

## Online

Live draft: https://r0m4k.github.io/ai-and-humanity/ (rebuilt and published from `site/` on every push to `main`).

## Run it locally

```bash
cd site
python3 build_site.py              # writes site/index.html
python3 -m http.server 8771        # then open http://localhost:8771
```

## Review menus (bottom-left of the page)

The draft keeps three menus so design choices can still be compared on the live page. Each choice is remembered in the browser.

- Defaults for new visitors: gradient **D&S pastel**, fonts **Version 3**, line **5 · Glitch sine**. The three menus sit behind the small gear icon (bottom-left).
- **Gradient**: the generative background (`site/ground.js`, `OPTIONS`). Also selectable by URL, e.g. `?g=mc`.
  Current `h` · Pastel blend `b` · NE end meadow `m` · NE end sky `s` · NE end meadow clean `mc` · D&S clean `c` · D&S pastel `d`.
- **Fonts**: a font per location (section titles, card titles, body, navigation and buttons, box captions, dates), or a saved pairing:
  Current, Version 2, Version 3, Version 4, and more (`site/options.js`, `PAIRS`).
- **Lines**: the white pixel line before "Become a part", in five patterns (`site/lines.js`, `OPTIONS`), or none.

To fix a choice for good, set it as the default in the matching file and remove `options.js` and its `<script>` tag in `site/build_site.py`.

## Folders

| Folder | What it holds |
|---|---|
| `site/` | the website: `build_site.py` (content and markup), `site.css`, `header.css`, `site.js`, `ground.js` (WebGL gradient), `lines.js`, `options.js` (review menus), `engine/` (pixel globe), `kit/` (brand CSS), `assets/` (photos, pixel-script words) |
| `report/` | a five-page issue-brief design study in the site's style: `build_report.py` → `index.html`, exported to `auditing-the-auditors-brief.pdf` |
| `brand/` | design rules and references: `DECISIONS.md`, `design-draft.html` (current reference), brand kit |
| `tools/` | helpers, e.g. `pixel-script.html?text=word&px=7&size=240` makes the pixel-script word SVGs |
| `vendor-data/` | Natural Earth land data used for the globe (see its licence file) |

## Before publishing

- Speakers, talks, articles, links (`example.org`) and the issue brief are sample content.
- Article images come from Better Images of AI (CC-BY 4.0): their credits must be restored before the site goes public.
