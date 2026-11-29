# Direction v2: the 3D climb

## Round 18 (2026-11-30): one bottom bar, the satellite look on the ground and in the weather
- Wide screens (≥ 900 px), climbing: the station card and the route strip are one bar along the bottom
  (120 px high), in three sections: the station, its colour edge to edge (white open, orange the newest,
  dashed the next or closed), with bigger facts (number 46 px, height 22 px); the story (title, two lines);
  the route strip. The card takes `clamp(580px, 58vw, 880px)`, the strip the rest. In Arabic the bar
  mirrors (station at the right edge, route at the left).
  In Arabic the climb itself reads right to left too: the route profile and its station names are mirrored
  (Azau at the right, the summit at the left), clicks on it follow, and the names still read normally.
  When the strip is narrower than 470 px (windows around 1 000 px), every second station name on it is
  hidden and the rest get smaller, so they never overlap. Picked from five prototypes (variant B,
  "flush colour"); the prototype is kept on the local branch `prototype/bottom-bar`.
- Closing a story: the sheet style (the story rising from below) is gone from the ⚙ menu. Three are left:
  card (now the default), side rail, corner button. A saved "sheet" falls back to the card.
- Satellite look, the path: the trail between the stations is painted onto the photo near the climber,
  exactly as on the digital terrain (one shared shader snippet, `trailPaint` in synthwave.ts). The mapped
  OSM routes are hidden during the climb (a second line that did not pass the stations), and in the
  overview the routes on foot are draped on the relief: split every 8 m, each point 2.5 m above the
  ground (they were 8 m above it, with points up to ~300 m apart, so they floated over hollows).
  Cable cars keep their heights.
- Satellite look, the weather: the forecast now shows there too, in daylight colours (the photo has no
  night): a cloud layer drifting with the wind, grey overcast, dark storms with lightning, haze and fog by
  visibility (the land fades into the same grey), rain and snow, and a duller light under clouds. A clear
  sky still renders on demand; moving weather renders every frame. The sky clock and weather chip stay
  digital-only.
- Satellite look, a grey screen in the climb: the satellite look renders on demand, and the climb camera's
  glide toward the station did not ask for frames, so drawing stopped with the camera still high above the
  slope in the haze (the digital look draws every frame and never showed it). The camera now asks for
  frames until it settles.

## Round 17 (2026-11-27): sharing a story everywhere
- Under each open story, «Поделиться историей»: a round button per network, lit in its brand colour on
  hover, ordered by the page's language (RU: Telegram, VK, WhatsApp, OK, email first; ZH: WeChat, Weibo,
  QQ, Xiaohongshu; AR: WhatsApp, X, Snapchat, Instagram; EN: WhatsApp, X, Facebook, Instagram), then the
  rest: Pinterest, YouTube, Signal, Viber, Snapchat, TikTok, Threads, Bluesky, Reddit, LINE, Discord.
  Below: copy link, embed code (an `<iframe>` of the story), and the system's own share sheet where the
  browser has one (`share.ts`).
- How each works:
  - a share address the network offers (Telegram, WhatsApp, VK, OK, X, Facebook, Pinterest, Weibo, QQ,
    Snapchat, Threads, Bluesky, Reddit, LINE, email; Viber through its app link): opens in a new tab;
  - WeChat has no web share address: a QR code to scan in WeChat (+ → Scan);
  - Instagram, YouTube, TikTok, Signal, Xiaohongshu and Discord take no link from a web page: on phones the
    system sheet (where those apps are), elsewhere the link is copied with "paste it into Instagram".
  - On phones every app without a share address goes through the system sheet, which also reaches Botim,
    LinkedIn and anything else installed.
- Logos from Simple Icons (CC0, `simple-icons`); QR codes from `qrcode-generator` (MIT). LinkedIn and Botim
  have no logo there.
- Links carry the story in the hash (`#story=15`), so link previews in messengers show the site, not the
  story, and the page has no preview tags yet.

## Round 16 (2026-11-27): heights above sea level, one bottom row, the story's side column
- Every height says it is above sea level: «2 554 м н. у. м.», "2,554 m a.s.l.", «海拔 2,554 米» (海拔 before the
  number), «2,554 م فوق سطح البحر». On the station card, the phone pill, the story page, the peak labels, the
  hover and camera readouts and the weather tooltip (`elevation()` / `elevationParts()` in i18n.ts). The
  grid's scale («2 350 м … 5 642 м») stays short.
- Wide screens (≥ 900 px), climbing: the station card and the route strip share one row at the bottom
  (the card on the left, the strip to its right), so the scene keeps the height of the second row.
- Story page, right column (picked from five prototypes, kept on the local branch `prototype/story-side`):
  - no «Вы здесь» label;
  - the story you read is pink in the grid (with a soft pulse), like the "you are here" marker on the
    mountain; «история № 15» under the grid is pink too;
  - the height and distance on the left, the stage to their right behind a thin rule;
  - the next opening is one solid orange button: «Следующая станция откроется через [время]» with the
    countdown, and a bell with «Напомнить об открытии». (Reminders still only say «Скоро: напоминания».)

## Round 15 (2026-11-27): one station card
- The station panel (top left) and the story card (bottom left) are one card, where the story card was,
  no bigger than it was (438 × ≤ 100 px). The top-left corner is free now.
- On the left, a tile says where you are: the station number large with a small "/250", then, behind a thin
  rule, the height, the distance from Azau and the walking time. The tile has the stone's colour on the map:
  white open, orange the newest, dashed orange (pulsing) the next, dashed grey closed. That colour replaces
  the "История открыта / Закрыта" line, which is gone (on phones too). In Arabic the tile is on the right and
  the number still reads "12/250".
- On the right, the story: its title (the way in) and two lines of the teaser. The stage ("Участок Мир →
  Гарабаши") and the reminder button left the desktop card; phones keep both in the pill's panel.
- The tile grows a little for long walking times high up (up to ~234 px at station 250).
- Picked from seven prototypes on the real page (badge, stripe, height-first, ring, caption, and two
  reworked badges); the prototype is kept on the local branch `prototype/station-card`.

## Round 14 (2026-11-27): leaving a story, mountaineering names
- The button is just "Назад" / "Back" / "返回" / "رجوع" (was "Назад к горе").
- Wider than a phone (≥ 701 px): one way out, chosen by the visitor in a new ⚙ menu at the right of the top row
  ("Как закрывать историю", remembered in localStorage, `storyExit.ts`):
  - **Шторка / Sheet** (default): the story rises from below, a strip of the mountain stays on top; the strip
    and its "⌄ Назад" pill close it.
  - **Карточка / Card**: a card over the dimmed mountain, ✕ in the window's corner, a click outside closes it.
  - **Полоса сбоку / Side rail**: the whole left edge is one big Back.
  - **Кнопка в углу / Corner button**: the page stays full width, one Back in the bottom-left corner.
  In Arabic the rail and the corner button sit on the right, and the ✕ on the left. The wheel over the mountain
  strip and the rail still scrolls the story. Esc and the browser's Back work in every style.
  Picked from six prototypes on the real page (also a side sheet and a breadcrumb bar); the prototype is
  kept on the local branch `prototype/story-back`. It replaced a first try with four Backs at once (both
  side margins, a top button and a bottom one).
- Phones follow the browser's habits: no side margins or bottom button. The top bar hides while reading down
  and returns on any scroll up.
- Every screen: a story gets its own history entry, so the browser's Back (Android back key, iPhone swipe)
  closes the story instead of leaving the site, and Forward reopens it. A shared `#story=n` link gets
  `#station=n` under it, so Back lands on that stone. Our own Back steps the history back too, so entries
  don't pile up.
- Climb buttons speak mountaineering: «К вершине» / «К лагерю» (To summit / To base camp, 向峰顶 / 回大本营,
  إلى القمة / إلى المخيم) instead of Выше / Ниже. On phones the pill keeps its arrows; the names are in the labels
  screen readers hear.
- A new link in the same page while a story is open (e.g. `#station=30`) closes the story and goes there; only
  Back onto the entry under a story keeps the camera where it is.
- Checked on the Galaxy A33 with real taps. Chrome on Android skips history entries made without a real tap,
  so scripted clicks can't test this.

## Round 13 (2026-11-26): phones: speed and the pill layout

**Measured on a Galaxy A33 5G** (Exynos 1280, Mali-G68, Android 13, Chrome 158) over adb and
Chrome DevTools, frame rate per scenario:

| | before | after |
|---|---|---|
| climb, standing | 14 fps | 41 fps |
| climb, walking | – | 40 fps |
| whole mountain, idle / turning | – | 58–60 fps |
| story open | – | 47 fps |

- **The main cost was the frosted glass:** 19 HUD panels with `backdrop-filter: blur()` over the
  moving canvas; the browser redoes every blur every frame (26 → 60 fps without it). Touch
  devices now get no blur and more solid panels; desktops keep it.
- **Dynamic resolution** (`adaptResolution`): phones start at 1.5× (was 1.75×); when most frames
  miss a refresh the scale steps down (to 0.85× at most) and never retries a scale that proved
  too slow; it steps back up when frames are at full speed. The A33 settles at 1.375×.
- **Cheaper shaders:** the sky's Milky Way and moon-crater noise only where it can show; the sky
  dome is drawn after the terrain (only where sky shows); the trail painting skips far segments.
- The other phones on the rack (Pixel 7a, Pixel 4, Galaxy XCover Pro ×2, A26 ×2, A05s) were
  blocked by Chrome's first-run screen (accepting its terms is the owner's call): not measured.

**Phone layout: the pill** (chosen from three drafts on the local branch
`prototype/mobile-layouts`; `climbHud.ts` `layout()`): on screens ≤ 700 px the station card,
story card and up/down buttons become one pill at the bottom (↓ № · altitude ↑); tapping it
opens the stage, the story and the route strip above it. Look, language, time/weather and help
move behind one ⚙ button. The same live elements are moved between the desktop and phone places
(and back on a resize), so nothing is duplicated. The view is centred above the pill. The guide
points at the ⚙ menu and the pill on phones, opens them for its steps, with phone wording in
all four languages. Arabic mirrors the pill.

**No Read button:** the story's title is the way in (a link-like button with a small → that
flips in Arabic), on desktop and in the pill's panel; the card is shorter for it. Closed stations
keep their one button, "Remind me when it opens", and their title is not a link. The guide says
"tap the title" (four languages).

## Round 12 (2026-11-26): the altimeter loading screen

- Five loading-screen designs were compared (sunrise poster, altimeter climb, contour map,
  250 stars, poster with facts); the prototype is kept on the local branch
  `prototype/loading-screens`. **The altimeter climb won.**
- **Inline in `index.html`**, so it shows the moment the page opens, before the ~900 kB of code
  arrives (the page used to be blank until then). A big altitude counter climbs from 2 350 m to
  5 642 m along the real route profile (81 samples of the trail), a glowing dot walks the line,
  and the station name changes as it passes (Азау … Вершина).
- **Progress:** while the code downloads it creeps up the first slopes (to 16%); then it follows
  the real loading progress (`window.elbrusBoot.set`, from `hud.ts`), eased so it never jumps;
  when the mountain is ready (`done`) it climbs to the summit and fades out, then is removed. On a
  load error it is removed at once so the error message shows.
- **Adaptive:** sizes follow the screen (phone to desktop, short landscape screens); on narrow
  screens every second station label is hidden.
- **Four languages**, chosen the same way as the app (`?lang=`, saved choice, browser); Arabic
  reads right to left (the route is mirrored, the text right-aligned, without letter-spacing).
- Accessible as a progress bar (`role="progressbar"`, `aria-valuenow`); reduced motion: no easing
  or fade, no glow.
- The old loader (`.eu-loading` in `hud.ts`) is gone.

## Round 11 (2026-11-26): the dome camera and an opening view per language

- **A dome over the mountain** (`domeReach` in `ElbrusMap.ts`): the overview camera stays under an
  ellipsoid 20 km across at sea level and 12 km high over the centre. Going up brings you closer
  to the mountain; you can never leave it. Enforced by shortening the zoom distance only
  (`dollyTo`), which leaves a rotation in progress alone. Replaces round 10's "below 5000 m"
  rule and its after-rest corrections.
- **Down to the ground:** tilt goes below horizontal (to 100°); the ground is the only floor
  (clearance 25 m, or 0.4% of the distance). You can stand in a valley and look up.
- **The pivot is low:** 3400 m, inside the mountain, no longer pulled onto the surface. Panning
  moves it across the map at that height (truck with vertical drag forward), and the wheel zooms
  toward it (not toward the cursor).
- **Opening view per language** (`computeHome`): the route seen side-on, framed to fit the
  screen, from a little above it (72°): Azau on the left and the summit on the right in Russian,
  English and Chinese; mirrored in Arabic. Switching language while the guide's mountain view is
  up turns the view around.
  - Arabic uses a view picked by hand: the summit upper left, the route coming down to the lower
    right, 62° tilt, turned 48° further round, 10.1 km away in a 1015 x 859 window (scaled to
    other screens the same way).
- **Start and "You are here" markers** (`climbMarkers.ts`) in the whole-mountain view: station 1
  and the station you last stood at; click either to go back into the climb there. Drawn above
  the place labels, which step aside where they overlap. At station 1 they merge into one.
- **Camera flights are no longer cut short:** the dome is checked on where the camera is heading,
  and the ground correction lets a flight pass when it is headed above the ground (the way from
  the climb to the home view dips through the slope now that the pivot sits inside the mountain).

## Round 10 (2026-11-26): a compact round world, a lower camera

Round 9 was too much: 72 km of zoom and land out to 180 km. Drafts at 15, 20 and 30 km radius
were compared; 30 km was chosen.
- **Round world, 30 km radius** (`WORLD_RADIUS` in `synthwave.ts`), in both looks: from 60% of
  the radius the land sinks to a low flat rim and fades into the haze colour, and it ends at the
  radius. Below the horizon the sky is that same haze colour, so the edge is never seen.
  - Only the inner ring of the surrounding land is drawn, cropped to the circle: about 16,000
    triangles instead of 218,000. The outer ring is no longer used.
  - Place labels beyond 62% of the radius stay hidden (they would float over the haze).
  - Satellite look: the same rim, fade and cut, patched into three's Lambert shader (`roundWorld`).
  - Fix: the fade happens after the colour-space conversion; three's `fogColor` is already in
    the output colour space, so fading before it gave a light ring at the edge.
- **Zoom-out at most 20 km** from the point you look at; that point stays within 10 km of the
  centre, and the camera within 24 km.
- **A lower camera:** the farther out, the flatter the view. Close up you may look down steeply;
  from 6 to 12 km out the camera is also held below 5000 m, so from afar you look up at the summit.
  - Only the allowed tilt range changes each frame (camera-controls applies it when you rotate).
    A first version forced the angle every frame; it fought the ground clearance (which lifts the
    camera with an instant move that cancels any zoom or tilt in progress) and froze both.
  - When the camera comes to rest out of range (zoomed out from a view from above, or too far
    from the centre) it glides back once (`settleCamera`), unless the ground just had to lift it.
- **Wheel over a place label zooms** (labels sit above the canvas and used to swallow it).

## Round 9 (2026-11-26): land to the horizon

- **Zoom-out limit 72 km** (was 90 km): the last 20%, where the block looked like a slab in space.
- **Real land around the block** (`pipeline/build_horizon.py` → `horizon.json` + `horizon.bin`,
  247 kB; `viewer/src/horizon.ts`): two rings of real heights from Copernicus DEM GLO-90, read at
  low resolution straight from the public files on AWS (free, also for commercial use):
  - ring 1: about 120 km square, a vertex every ~400 m; ring 2: about 360 km, every ~2 km;
  - ring 1's inner edge takes the block's own edge heights, its outer edge follows ring 2, so
    there are no cracks; the walls of the block still fill the small gaps along the edge;
  - beyond the block the ground drops with the earth's curvature (about 1.8 km at 150 km out);
  - digital look: the same palette, facets, contour lines, grid and light (day, night, weather)
    as the terrain, with snow by height; satellite look: colours by height like the summer photo.
  - The Main Caucasus Ridge to the south, the Bermamyt plateau and the plains to the north are
    real. If the files are missing, the block shows alone as before.
- **Haze closes the view at 150 km** at most, so the ring's far edge (about 180 km out) is never
  seen.
- Pipeline: `build_horizon.py` runs after `build_web.py` in `run_all.sh`.

## Round 8 (2026-11-26): real weather in the sky

- **Source: Open-Meteo** (`viewer/src/weather.ts`). Free, no key, callable straight from the
  browser. One call gets 72 hours (yesterday, today, tomorrow) of hourly weather for two points,
  Azau (2350 m) and the summit (5642 m): temperature, precipitation, snowfall, weather code,
  cloud cover, visibility, wind speed, gusts and direction.
  - **Free only for non-commercial sites.** Their terms count sites with ads or subscriptions as
    commercial; those need the paid plan (or a self-hosted Open-Meteo: change `WEATHER_URL`).
  - **Credit required (CC BY 4.0):** "Weather data by Open-Meteo.com" is in the data panel.
  - Free limits: 10,000 calls a day, counted per IP; each visitor calls at most once an hour.
  - The visitor's IP address reaches Open-Meteo (only Elbrus coordinates are sent).
- **Time and place:** the sky clock's time picks the hour; your altitude (the climber, or the
  point the overview looks at) blends Azau and the summit, so it can be clear at Azau and snowing
  on top. When the sped-up sky runs past the data, it loops back to the start. Changes ease in
  over a few seconds.
- **If the call fails** (offline, blocked, timeout, odd answer): the last good answer from this
  browser if it is under two days old, else no weather at all: the clear sky as before. Nothing
  throws, nothing is shown as an error.
- **Effects** (digital look):
  - clouds: a cloud layer drifting with the real wind direction and speed (faster when the sky
    runs fast), bright tops and violet bellies, pink at sunset, moonlit at night; they hide the
    stars, the moon and the Milky Way behind them; overcast greys the sky and dims the sunlight;
  - rain (slanted streaks) or snow (swaying flakes), as much as the forecast says; snow when it
    is below about 1 °C at your altitude; wind-blown snow in strong cold wind;
  - fog and haze from visibility (and the fog weather codes): the horizon first, then everything;
  - thunderstorms: a darker sky and lightning flashes that light up the clouds and the slopes.
- **Sky clock** shows the weather icon and the temperature at your altitude; its tooltip gives the
  conditions, wind and gusts, with the source.
- **URL:** `?weather=clear|cloudy|rain|snow|fog|haze|wind|storm` shows that weather instead of the
  real one (for demos and checks); `?weather=off` never calls the service.
- Also: the stones no longer flood the console with a three.js warning.

## Round 7 (2026-11-26): a sky on the visitor's clock

- **Local time.** The digital sky starts at the visitor's own local time: their morning is morning
  on Elbrus, their night is night (the instant is picked so Elbrus clocks, UTC+3, read the same as
  the visitor's). It no longer follows the climb (the old "night at Azau, dawn on the summit").
- **Hold, then speed up** (`viewer/src/skyClock.ts`). Real time for the first 2½ minutes, so the
  sky is what it should be right now; then over 45 s it speeds up to ×240 (one sky hour every
  15 s, a whole day in six minutes). Driven by wall-clock time, so slow frames don't slow it.
- **A real sky** (`viewer/src/celestial.ts`), computed for 43.35° N, 42.44° E:
  - sun and moon from low-precision ephemerides (about a degree; sunset on 26 Nov comes out at
    16:35, the real one is about 16:40);
  - the moon is lit by the sun, so its phase is the real one, with faint earthshine;
  - stars turn with local sidereal time; about 80 of the brightest are placed from a catalogue
    (Big Dipper, Cassiopeia, Orion, the Summer Triangle, the Pleiades…), the faint ones crowd the
    Milky Way;
  - the Milky Way lies along the real galactic plane, brighter and warmer toward the centre in
    Sagittarius, with a dust lane; Andromeda and the Orion Nebula as small glows;
  - a full day: night, twilight (pink horizon on the sun's side), and a violet synthwave day.
    The terrain light follows the sun by day and the moon at night (as bright as its phase).
- **Sky clock** (top right, digital look only): the sky time with a sun or moon icon, "now" while
  it runs in real time, "▸▸ ×240" when fast. Tap to speed up at once, tap again to go back to now.
- **URL:** `?time=21:30` starts the sky at that local time, `?speed=600` runs it that fast from
  the start (handy for checking a sunset).
- The guide's "Digital or satellite" step says this in all four languages.
- Narrow phones (≤ 400 px): the top row is tighter, so "Whole mountain" in English no longer
  pushes the "?" button off screen.

## Round 6 (2026-11-26): the first-visit guide

- **First visit** (nothing saved in the browser, and not arriving by a shared station, story or
  place link): the site opens on the whole mountain, turning slowly, with a welcome card in the
  visitor's language. It says what the site is and offers the four languages,
  "Show me around" and "Skip, go to station 1".
- **The tour** (`viewer/src/tour.ts`), 10 steps with Back / Next (← → keys, Esc closes):
  1. the whole mountain and how to move it (mouse or touch wording)
  2. the places list, compass and reset
  3. Climb / Whole mountain
  4. Digital / Satellite
  5. language
  6. then it walks down to station 1: where you are (status)
  7. the stones and what their colours mean
  8. Up / Down
  9. the story card
  10. the route strip

  Each step spotlights its control and puts the card beside it. The overlay lets clicks
  through, so people can try each control as it is explained. Every step has
  "Go to station 1".
- **The finish:** "Start at station 1" (the first story opens) or "Newest story: No. 87".
- **Afterwards:** the guide is remembered and doesn't come back by itself. The **?** button in
  the top bar replays it, and `?tour` in a link forces it.


## Round 5 (2026-11-26): stations and four languages

- **Станция / station** replaces "дверца / door" in everything users see: the HUD ("Станция 88 / 250"),
  the story card and view ("Эта станция пока закрыта"), labels and links (`#station=88`; old
  `#door=` links still open). The line under the altitude now names the nearby stop as a place
  ("Место: Гарабаши", "Участок Мир → Гарабаши") so it doesn't clash with the word "station".
- **Languages:** Russian, English, Chinese, Arabic. A language button sits next to the look switch.
  Switching is live (no reload) and remembered; `?lang=` sets it in a link.
  - All interface text is in `viewer/src/i18n.ts`, with plural rules per language and local
    number formats (Arabic uses Western digits, like the stone numbers).
  - Arabic turns the page right-to-left and loads Noto Sans Arabic. Charts (the route strip,
    the mountain of 250 cells, the elevation profile) stay left-to-right.
  - Content can be given per language: place and route names and descriptions, and every story
    field in `content/stories.json` (`"title": {"ru": "…", "en": "…", "zh": "…", "ar": "…"}`).
    A missing language falls back to English, then Russian. The panel shows the Russian name
    under the title for other languages.
- Chinese and Arabic place and route texts are machine-drafted and need a native speaker's review.


## Round 4 (2026-11-26): the story view

When you step onto a stone, its story takes over the frame. The 3D stays behind it, dimmed and
blurred, slowly circling the stone. The layout follows the "Открытая история" artboard of the
design canvas:
- **Header:** "← Назад к горе", the wordmark, and previous/next story. Switching stories walks the
  camera to that stone in the background.
- **Article:** the number, opened date and rubric, title, photo or video (with credit), lead, body,
  and share / copy link.
- **"Вы здесь":** the design's mountain of 250 cells (click one to go there), altitude, km from Azau,
  the stage, and the next opening with its countdown and "Напомнить".
- **Closed stones:** "Эта дверца пока закрыта", the opening date, how many stories are still
  ahead, and "Напомнить". Opened via the card's button; they don't pop up on their own while walking.
- **Opening:** it opens after you come to rest on an opened stone you moved to (not on the first
  page load), or from "Читать историю". Esc / ← → work; the link is `#story=<n>`.
- **Content:** `content/stories.json`, copied into the build by `build_web.py`.
  - Per story: title, date, rubric, lead, body paragraphs, media.
  - For the whole set: `opened` (how many are open) and `nextOpensAt` (drives a live countdown).
  - Anything missing shows the design's placeholders.

Still placeholders:
- The story texts and media.
- The opening schedule.
- The "Напомнить" button, which needs a backend: email, push or Telegram.

## Round 3 (2026-11-26): story stones, orbit camera, sky

What changed after feedback on round 2:
- **Story points are stones, not doors.** A low-poly waypoint stone (6 shapes: rune stone, obelisk,
  slab, twin stones, boulder, menhir) with its number glowing above it and thin light along its
  edges. Nothing stands in front of the view.
- **The light show is on the ground,** painted into the terrain shader so it hugs the slope:
  - polygonal rune circles turning in opposite directions (hexagon, dashed octagon, dotted 12-gon)
  - spokes and a few rising sparks
  - pulse waves rippling out from stones you haven't reached yet
  - a shockwave when you arrive
  - colours by story state: open warm, last orange, next magenta, closed violet-blue

  Kept soft so the landscape reads through. The latest opened story sends a faint beam into the sky.
- **Camera: orbits the current story point.** Drag rotates 360° and tilts; looking up, the camera
  slides to the ground and tilts back so you see the sky. Wheel and pinch zoom from 3 to 90 m.
  ▲/▼, the arrow keys, clicking a stone light or the route strip move you between points.
  No person figure.
- **Trail: straight segments, an irregular zigzag.**
  - Points are spaced unevenly (16–90 m, median 54 m).
  - Sideways offsets are random (3–28 m) on top of a slow random drift. The side flips only ~60 %
    of the time, and some legs get an extra kink. Seeded, so the trail is the same on every build.
  - Total 13.6 km. The trail near you is painted into the ground (walked part amber, the part
    ahead dashed magenta, flowing uphill).
- **Sky: a dome where time passes.**
  - A sun (disc, corona, two segmented rings: no synthwave stripes) and a crescent moon on the
    opposite side.
  - Stars turning around the celestial pole at Elbrus's latitude, twinkling and varied in colour,
    with a faint Milky Way and shooting stars.
  - Night at Azau turns into dawn at the summit (as on a real summit push). The sky, fog and the
    light on the terrain follow it.

Not done yet:
- **The full story view** that takes over the frame when you step onto a stone. The story card is still the placeholder.
- **Fonts:** the stone numbers use the system font if Unbounded hasn't loaded yet when a stone is built.
- **Real-phone check** of touch rotate, pinch and performance.

---

## Round 2 (first version)

Built on 2026-11-26. Open `npm run dev` in `viewer/`: it starts at door № 1 at Azau.

## What's there
- **Guided climb** along the southern route (11.9 km, Azau 2,363 m → West Summit 5,625 m on the
  terrain model). 250 doors, one every 48 m.
  - **Moving:** scroll up / ▲ / ↑ / W = next door; scroll down / ▼ / ↓ / S = previous; hold ▲
    to keep climbing; Home = Azau, End = the latest opened door; click a door, a badge, a station
    or a point on the route strip to walk there.
  - **Camera:** it glides along the trail; long jumps speed up but never cut through the mountain.
    Drag to look around; it turns back up the trail when you step on (unless you just looked around).
  - **HUD:** door № / 250, altitude, km from Azau, ≈ walking time, current stage or station;
    the story card for the door you're at (open / opened last / next / closed, the design's
    placeholders); the route strip with the profile, all 250 doors coloured by state, and stations.
- **Digital look** (default) and **Satellite** (toggle), for both the climb and the overview.
- **Overview** ("Вся гора"): the free orbit from phases 2–5, with places, routes and the list panel.
  Click a door's light to start climbing there.
- **Links:** `#door=87` opens the climb at a door; `?opened=120` sets how many doors are open
  (default 87, as in the design); `?look=satellite`.
- **Russian UI**, including place labels and the place and route panels.

## Verified (browser pane, 800×1167 desktop pane and 375×812 phone)
- Climbing up and down, holding to climb, keyboard, wheel; door badges follow the doors.
- Overview ↔ climb switching, the satellite toggle, deep links.
- Phone layout: switches in a top row, status, ▲/▼, story card, strip; no overlaps.
- Render: 15 draw calls, ~150k triangles, 0.2 ms per frame on this Mac (level ≤ 2 tiles in the digital look).
  Production build: app JS 206 KB gzipped.

## Fixed while testing
- The camera looked into the slope and you couldn't see where you were going. It now looks 120 m up the
  trail, and the view is centred above the HUD.
- Door badges trailed behind while moving (a CSS transition fought the label renderer).
- Leaving the climb for the overview stopped the flight halfway: the ground guard cancelled it.
- The snow mask made soft blobs and picked up buildings. Snow is now decided per triangle (crisp facets).
- The sun hung high above the ridges with a dark band below it. It's now lower and smaller, and the
  sky fades into a haze that matches the fog.

## Not done yet
- Story content and the real opening schedule: titles, dates, photos, countdown, and the story page.
  "Читать историю" and "Напомнить" are placeholders.
- 3D structures beyond doors (huts, pylons, monuments).
- Real-phone testing (touch: one finger looks around, pinch zooms, ▲/▼ to climb).
- The lower third of the route follows the cable-car line on the ground (ski-slope corridor),
  not a mapped footpath.
