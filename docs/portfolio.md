# docs/portfolio.md — the sales page + animated showcase

(Lives in `docs/` so it never deploys — `portfolio/` is uploaded publicly. See root `../CLAUDE.md`.)

The sales page is **one self-contained file: `portfolio/index.html`** (no build step, no framework). It
deploys to Cloudflare Pages with `portfolio/showcase/` (demo images) and the favicon assets. See the root
`../CLAUDE.md` for deploy + business context. This file covers the page internals — especially the
**animated project showcase** and the **screenshot-capture pipeline**, which are the only non-trivial parts.

## index.html structure (top → bottom)

1. **CONFIG block** (~line 22) — the 5 editable lines (NAME/EMAIL/STRIPE_LINK/PRICE/DEMO). `DEMO` is now
   unused (its old work-card was removed). Edit here, then deploy.
2. **Favicon / manifest `<link>`s + `theme-color`** in `<head>`.
3. **Big `<style>`** — all CSS. Brand vars `--brand #6c8cff / --brand2 #a86cff / --pink #ff6cc4`, dark
   theme, Bricolage Grotesque + Inter. Showcase CSS lives in its own `<style>` block lower down
   (`.sc-*` classes) and in the head style (`.sc-tabs/.sc-tab/.sc-meta/.sc-eyebrow`).
4. **Hero** — left column = headline + CTAs (`Start for $599` → `#start`, `See how it works` → `#process`)
   + trust bar. Right column (`.heroVisual`) = **the animated showcase player** (see below).
5. **Marquee**, **bento** (why-me + guarantees), **`#pricing`** (Starter $599 founder), **`#process`**
   (5-day horizontal timeline), **`#faq`** (2-col), final CTA **`#start`**, footer.
6. **Commented-out testimonials block** — uncomment after client #1 (real quotes only).
7. **Two `<script>`s**: the showcase engine (right after the hero/showcase CSS) and the page glue
   (CONFIG wiring, magnetic buttons, marquee dup, scroll-reveal) near the end.

> History worth knowing: the hero used to be an interactive "rebuild your industry" mockup
> (Salon/Plumber/Café/Gym) and there was a separate lower "Recent work" section. **Both were removed** —
> the project showcase replaced them as the hero. The old switcher/3D-tilt JS was deleted. If you see
> leftover unused CSS (`.switcher`, `.mock*`, `.swpill`, `.frame`, `.demo-badge`, `.realnote`,
> `.sc-rail`, `.sc-card`) it's harmless dead style from that era.

## The animated showcase (the centerpiece)

A scripted "screencast" of the owner's **3 real, shipped apps**, playing inside a browser-chrome mockup
in the hero. It auto-cycles; the 3 `.sc-tab` buttons below let you jump between projects; a dynamic
`#scMeta` line shows the active project's blurb + an "Open live ↗" link.

The 3 projects (all real; screenshots captured from the live sites):
| Tab | App | Live link in showcase? |
|---|---|---|
| 🗾 Anpi | `anpi-learning.pages.dev` — Japanese-learning app | yes (stable URL) |
| 📊 Dropship | Dropship Command — multi-store profit dashboard | **no** — its URL is an ephemeral tunnel; labeled "internal tool" |
| 🎯 AnpiesPicks | `join.anpieo7.workers.dev` — offer funnel + proof page | yes (stable URL) |

### Engine (the `<script>` IIFE just below the showcase markup)

- **`P`** = array of 3 projects, each `{ meta:'<html blurb + link>', scenes:[{img,h}], steps:[...] }`.
  `scenes[i].img` = a file in `showcase/`; `h` = that image's doc-height (informational, for authoring
  scroll/zoom targets). `meta` HTML is injected into `#scMeta` on project start.
- **Two stacked `<img>` layers** (`#scImgA/#scImgB`) inside `#scScreen` (aspect 1366/854, overflow
  hidden). One is `.on` (visible) at a time. Plus overlays: `#scCursor` (fake pointer + click ripple),
  `#scTip` (white tooltip pill), `#scDrop` (the faked NY state dropdown), `#scCap` (caption pill),
  `#scUrl` (address bar), `#scLive` (● LIVE badge, hidden for Dropship).
- **Coordinate system: document CSS pixels at 1366 wide.** All captured images are 1366px wide (DSF1),
  so a step coordinate `[dx,dy]` is just a pixel in the source screenshot. The engine maps doc→screen
  live: `scale() = #scScreen.clientWidth / 1366`.
- **Transform state `tf = {x, y, f}`** = the active image's translate (screen px) + scale. Applied with
  `transform-origin:0 0`. `scrollTarget(docY)` → `{x:0, y:-docY*scale, f:1}`. `zoomTarget(dx,dy,f)` →
  centers doc point (dx,dy) in the frame at scale `f`. `animTo(target,dur,t)` tweens tf via rAF
  (ease-in-out). Cursor/tip/drop screen position = `docX*scale*tf.f + tf.x` (and y) — so they stay
  correct even while zoomed.

### Step primitives (what you author in `steps[]`)

| Step | Effect |
|---|---|
| `{scene:i, url, cap, live, fade, soft, into}` | Switch to `scenes[i]`. `fade:1` = **quick 3D "turn" flip** (page-navigation feel); `soft:1` = **quick opacity crossfade in place** (page re-rendering *without* navigation — e.g. AnpiesPicks home OK→TX when a state is picked); omit both = instant. `into:[dx,dy,f]` = come out of the transition **already panned/zoomed** to that view (no flash of the un-zoomed page — used so Anpi stays zoomed across its turns). Sets address bar (`url`), caption (`cap`), LIVE badge (`live`). |
| `{move:[dx,dy], t}` | Glide the cursor to a doc point over `t` ms (respects current pan/zoom). |
| `{click:1}` | Ripple at the cursor's current spot. |
| `{scroll:docY, t}` | Pan the image so doc Y sits at the top, over `t` ms. |
| `{zoom:[dx,dy,f], t}` | Pan+scale to center doc (dx,dy) at scale `f`. Zoom **out** = zoom back to (≈683,427,1.0). |
| `{cur:0\|1}` | Hide / show the cursor (hide it during a zoom so it doesn't drift off-target). |
| `{tip:['text',dx,dy] \| 0}` | Show / hide the white tooltip pill at a doc point. |
| `{set:[dx,dy,f]}` | **Instantly** set pan/zoom (no tween) — use right after a `{scene}` to *open* a clip already zoomed in (e.g. Anpi starts at 1.7× on the welcome card, then a `zoom` eases out to full). |
| `{drop:1\|0}` | Show / hide the faked state-`<select>` dropdown overlay (betlink only; auto-built + positioned at the `<select>` ≈ doc 886,192). |
| `{dscroll:'XX', t}` | Scroll the open dropdown so state `XX` lands under the centred highlight, over `t` ms (the "scrolling through the options" animation). |
| `{dpick:'XX'}` | Lock the pick: highlight turns solid green, the `XX` row goes dark + shows ✓. |
| `{wait:ms}` | Pause. |

- **The 3D turn** (`showScene` when `fade`): rotateY(-90°) over ~190ms → `swap()` (instant image +
  chrome/caption swap, `tf` reset) → rotateY(90°→0°) over ~240ms. `swap()` flips opacity on both layers
  *instantly* (no crossfade) to avoid the old page ghosting through, and restores cursor opacity.
- **Playback control:** an `IntersectionObserver` (threshold .35) on `#scScreen` starts `play(0)` when the
  hero scrolls into view and pauses (cancels via a `token`) when out; `visibilitychange` pauses/resumes;
  a tab click calls `play(i)`; each project auto-advances to the next ~450ms after its steps finish. The
  active tab's `.pbar` animates over `totalDur(pr)`. `prefers-reduced-motion` → just shows scene 0
  statically.

### Current journeys (summarined)

- **Anpi:** stays at a **constant 1.5× zoom the whole clip — pan only, never zooms out** (user request,
  2026-06-15). Opens zoomed + **horizontally centred** on the welcome text → pans down to the "Start the
  guided path" button → click → *turn* (`into` keeps it zoomed) → the **guided skill-tree** (Duolingo-style
  node rows) → pans down through the colourful rows, back up to the glowing `.st-node.next` node → click →
  *turn* → the **"Particles: the Glue" lesson** → pans down the particle table. All vertical motion is
  `{zoom:[683,Y,1.5]}` pans (NOT `scroll`, which would reset to f:1 = zoomed out).
  > NOTE (2026-06-15): Anpi's guided path was **redesigned** — it's no longer a Leaflet map of Japan, so
  > the old "zoom into the Japan landmass" beat is gone. The site changed; re-capture, don't assume.
- **Dropship:** dark dashboard → hover the revenue chart (tooltip) → **zoom 2× into the chart** (holds) →
  pan up + slow left→right sweep across the KPI cards → zoom back out → click "Guide" → *turn* → dark guide
  page → scroll. *(Dropship runs on an ephemeral quick tunnel that's usually DOWN — its 2 images are kept
  as-is; only re-capture when the user has the tunnel live.)*
- **AnpiesPicks:** home **defaults to OK** (geo) → click the state `<select>` → the faked dropdown
  **scrolls through ~40 state codes and picks `TX`** (`drop`→`dscroll`→`dpick`) → **the page crossfades
  OK→TX** (`{scene:1, soft:1}` swaps the OK home image for the TX one — headline "OK"→"TX", "9 apps in
  OK"→"in TX") so the selection visibly takes effect → scroll to offers → **zoom 1.85× into the DraftKings
  Pick 6 promo** (doc ≈683,1382; holds) → *turn* → `/record` proof page → scroll the "Recent wins" gallery
  → click a `.gcard.win` slip → *turn* → lightbox of a winning 2-leg parlay.
  > The green state code in the headline **is the `<select>` itself**, so selecting a state *is* what
  > changes the headline. Two home images are baked: `betlink-1-home.png` (OK, before) and
  > `betlink-1tx-home.png` (TX, after); the `soft` crossfade between them simulates the live re-render.

### Editing the animation
- **Timing/zoom depth:** edit the numbers in the `steps[]` arrays (durations `t`, `wait`, zoom factor).
- **Add/replace a project:** add a `P` entry + a `.sc-tab` button (`data-i`) + capture its `showcase/`
  images (below). Keep coordinates in doc-space @1366.
- After ANY change, verify locally with Playwright (load `file://.../portfolio/index.html`, check no
  `pageerror`/console errors, screenshot key moments) before deploying. Errors in this script can break
  scroll-reveal and leave page sections invisible.

## Favicon assets
`favicon.svg` (gradient squircle + bold white "A", primary), `favicon-32.png` + `favicon-180.png`
(raster fallbacks), `apple-touch-icon.png` (full-bleed, from `icon-fullbleed.svg`), `icon-512.png` +
`site.webmanifest` (PWA/Android), `theme-color #8a6cff`. PNGs are rendered from the SVGs via Playwright
(set viewport = target px, `setContent` the inline SVG, screenshot). Re-render if you change the SVG.

## Capture pipeline (how to (re)make showcase/ images)

The showcase images are real screenshots driven by Playwright against the **live** sites. Procedure:

1. **Workdir:** `mkdir .capture && cd .capture && npm init -y && npm i playwright@1.60.0`. (Chromium
   1223 is already cached under `~/AppData/Local/ms-playwright`, so this just installs the JS shim. The
   `npm i` sometimes reports a spurious exit-1 the first time — just re-run it; then
   `node -e "require('playwright')"` to confirm.) **`.capture/` is outside `portfolio/`, so it never
   deploys** — delete it when done (a lingering file lock on `rm -rf` is harmless).
2. **Write a capture script** that `goto`s the live site (`waitUntil:'networkidle'`), performs the
   interaction, then `page.screenshot`. Save into `C:/Users/socia/build-service/portfolio/showcase/`.
   Capture at **viewport width 1366, deviceScaleFactor 1** (so image px == doc px == engine coords).
3. **Verify** by viewing the PNG, then delete `.capture/`.

### Capture gotchas — these were all learned the hard way
- **`clip` clamps to the viewport.** To capture a region *taller* than 854px (the guide, betlink home,
  betlink record), DON'T use `screenshot({clip})` — it silently caps at viewport height. Instead set a
  **tall viewport** (e.g. `{width:1366,height:2400}`) and screenshot full. Image doc-heights currently
  (re-captured 2026-06-15): anpi home 854, **path 1660**, lesson 1494, dash 855, guide 2400,
  **betlink home (OK & TX both) 4400, record 4533**, lightbox 854.
- **Anpi guided path (redesigned 2026-06-15).** It's now a Duolingo-style **skill-tree of `.st-node`
  circles**, NOT a map. Capture: click "Start the guided path", `waitForTimeout(~2.5s)`, then screenshot
  full at a tall viewport (path scrollHeight ≈1660). The currently-available lesson node is
  `.st-node.next` (glowing pink ring, ≈ doc 478,610) — **click it to open the lesson** ("Particles: the
  Glue", scrollHeight ≈1494). The other 200 nodes are `.st-node.todo` (locked). *(Old Leaflet "giant
  circles" trap no longer applies — there's no map.)*
- **Betlink — the headline is decorative.** "SPORTSBOOKS LIVE IN [XX]" cycles through *all* state codes
  as an animation; it is NOT a selection. To show a state's offers, set the `<select id="state">` via JS:
  `s.value='TX'; s.dispatchEvent(new Event('change',{bubbles:true}))` (updates the CTA + offers). Offer
  count varies by state (e.g. TX shows **9 offers**, NJ only 2) — pick a busy state for a fuller page.
  Offer cards are centred at x≈683, ~338px apart (Bracco 706, ReBet 1044, DraftKings Pick 6 1382, …). The
  proof/"bets won" page is **`/record`**; its win gallery is `.gcard.win` cards that open a lightbox.
- **Native `<select>` can't be screenshotted** (OS-rendered). So the dropdown in the animation is a
  **faked, fully-scripted `.sc-drop` overlay** — the engine builds the state list in JS and animates it
  with the `drop`/`dscroll`/`dpick` steps (open → scroll through ~40 codes → land on TX with a green ✓).
  It is NOT a captured screenshot, so the home image just needs the *resulting* state's offers (TX).
- **Dropship — ephemeral tunnel + dark mode + auth.** The site is a Cloudflare **quick tunnel**
  (e.g. `supplier-hood-cbs-sees.trycloudflare.com`) whose URL **changes every relaunch** — confirm it's
  live first; if dead, the user must restart it (see the dropship-command project's tunnel memory). The
  app has `DISABLE_AUTH="true"` in its `.env`, so there's **no login wall**. **Dark mode** (the showcase
  uses dark dropship images) = click the **moon icon button** (bottom-right; it's an icon, so match by
  role/aria-label `/dark/i`, not visible text) — it adds class `dark` to `<html>`. Re-toggle after
  navigating to `/guide`. Confirm via `document.documentElement.className` containing `dark`.

> Animation coordinates are hard-coded in the engine's `P` array (doc-space @1366), not read from any
> manifest file — so once you re-capture an image, the existing step coordinates still apply (re-tune them
> only if the new screenshot's layout shifted).
