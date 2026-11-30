# AI and Humanity · brand v1

> **Current design reference: [design-draft.html](design-draft.html)** (design draft v2, 2026-11-18). It holds every final decision, built from the live site by `python3 brand/build_design_draft.py`. `brand-sheet.html` and `DECISIONS.md` are earlier explorations and partly outdated.


Locked decisions are in `DECISIONS.md`, and the movement text ("Grown Signal") is in `philosophy.md`.
The visual guide is `brand-sheet.html`: open it and scroll, and the globe turns.

## Assets

| Asset | File | Notes |
|---|---|---|
| Grained grounds | `grounds/soft-1..3.jpg`, `motion-4.jpg`, `bokeh-5.jpg` (1800×1200) | Made by `../tools/grounds.html?kind=soft\|motion\|bokeh&seed=N`. CSS versions: `.ground-soft`, `.ground-mist`. |
| Grain | `kit/aih.css` → `body::after` | SVG noise tile, 16% opacity, overlay blend. |
| Pixel script | `wordmark/humanity.svg`, `script-data/auditors/no/people.svg` | Pinyon Script (OFL) rasterised on a 7-unit grid. All words share one frame (44 cells: 30 above the baseline, 14 below), so the single `.script` rule puts any word on the text baseline, scaled ×1.5 to match the grotesk's x-height. Make more words with `../tools/pixel-script.html?text=…&font=Pinyon%20Script&px=7&size=240`; keep `px` and `size` unchanged so the frame stays the same. Uses `currentColor`. |
| Globe | `engine/globe.js` + `engine/land-mask.js` | Canvas renderer: `AIHGlobe(canvas, {shape: "square"})` draws white pixel squares (default on the sheet); `shape: "circle"` draws dots. `.setRotation(lon, tilt)`, `.setShape()`. Built for scroll-driven rotation; `project(lat, lon)` places annotation boxes on the sphere. Test page: `engine/globe-demo.html`. |
| Detection box | `kit/aih.css` → `.det` | `data-class="lime\|magenta\|blue\|red"`, `data-label`. On buttons the label is the action ("sign up", "learn more"); on annotations it is a name ("Region AI"). Draws on hover and focus, and works as the focus ring. Add `.on` for static display. |
| Flat surfaces | `kit/aih.css` → `.surface`, `.surface.deep` | No glass anywhere. One solid tone: light `#F7F8F4` with ink text, or forest `#173B12` with white text. 22px radius, no blur, rim or shadow. |
| Tokens and type | `kit/aih.css` `:root` | Inter Tight (the free stand-in for Neue Haas Grotesk Display): display 500 at −0.035em. |

## Header and footer (exploring)

The sheet shows 8 headers (H1–H8) and 8 footers (F1–F8). Glass is allowed here only as the background of a header or footer (frosted band, capsule or panel: 13% white, 18px blur). Links, buttons and labels on it stay plain. None is chosen yet.

## Colour

- **Ground colours:**
  - mist `#EEF1EC` · sky `#BFD8E6` · cyan `#3FA6DA` · lime `#C9DE5A`
  - yellow-green `#D8D64A` · leaf `#4E8A2E` · forest `#173B12` · deep `#0B1A07`
- **Recognition colours (one meaning each):**
  - lime `#B6F23A`: people, humanity, upcoming;
  - magenta `#FF3FD8`: machine, AI, past;
  - light blue `#5CC8FF`: place, venue, information;
  - red `#FF3B30`: AI region, risk, live now.
- **Label text:** deep ink on every recognition colour (13.5 / 6.0 / 9.6 / 5.1 : 1). White fails on magenta (3.0) and red (3.5).

## Nuance rules

- **Script:** one script word per screen, always the human word. Never phrases, labels or numbers.
- **Colour meaning:** one class, one colour; lime never means "past".
- **Light direction:** from the top left in the grounds, the globe shading and the dots.
- **Type on grounds:**
  - White type only on forest, deep or a deep surface, or over a local deep scrim (as in the hero).
  - Ink type on mist, sky and lime.
  - No body text on cyan or leaf.
- **Globe lattice:** snapped to whole pixels so it never shimmers while turning. The cell size is automatic (about 80 cells across, 5–10px).
- **No glass:** no blur, translucency or outlined panels. Navigation is plain text links. Cards are flat solid surfaces.
- **Moodboard colours:** coral, mauve and orange were technique references only. They stay out of the ground.

## taste-skill inspector

- **Allowed by brand decision:** `gradient, shadow, mixed-font-headline, font-count, button-fx`.
- **Allowed as a false positive:** `eyebrow`. The speaker's affiliation sits under the photo by rule.
- **Current result on `brand-sheet.html`:** 0 FAIL, 2 WARN (size count, no video).

## Credits

Land: Natural Earth 110m (public domain) via world-atlas 2.0.2 (ISC). Pinyon Script and Inter Tight: SIL Open Font License. The speaker photo is a sample from the series assets.
