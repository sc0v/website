# Spring Carnival website

Official site of Carnegie Mellon Spring Carnival (springcarnival.org). Static `.shtml` pages using Apache server-side includes (SSI). No build step, no package manager.

## How to work with me

I usually run you with `claude -p "..."`, so you can't ask me questions partway through.

- My messages may be short or rough. Work out the most likely meaning and do it. Don't stop at a plan.
- If something is unclear, pick the sensible option, do it, and tell me what you assumed.
- Stop and ask only if you'd have to delete something, or invent real facts (names, dates, winners, links).
- Change only what I asked for. Mention other problems instead of fixing them.
- Reply in plain language: what changed, in which files, and anything I need to do. Keep it short.
- If a permission blocks you, give me the exact command to run next.
- Don't commit or push unless I ask.

## Every time

1. Before starting, read the Progress log at the bottom of this file. "It", "that" or "continue" usually means the latest entry.
2. After changing any files, add an entry at the top of the log: date, what I asked, what you changed, and what's left. Keep it to a few lines. Never put keys or passwords in it.

## Where things are

| Path | What it is |
| --- | --- |
| `index.shtml` | Home: dates, slideshow, current theme |
| `booth.shtml`, `buggy.shtml`, `mobot.shtml` | Traditions pages |
| `designer.shtml`, `pastThemes.shtml` | Theme logo designer, past themes |
| `events.shtml`, `downtime.shtml` | Featured Events, Booth Status |
| `committee.shtml`, `timelapse.shtml` | Committee, timelapse |
| `webcam.shtml`, `merch.shtml` | Exist, but their menu links are commented out |
| `eventschedule.shtml` | Not in the menu; "Full Schedule" links to an external Cvent page |
| `walkthrough.shtml` | Empty file |
| `html/` | Shared pieces: head, header, navigation, footer, scripts |
| `css/global.css` | Our styles. Edit this one |
| `js/custom.js`, `js/animation.js` | Slideshow setup and scroll effect; home page load animation |
| `img/` | Images; people's photos are in `img/committee/` |
| `.htaccess` | Short-link redirects such as `/binder` and `/waiver` |

Don't edit third-party code: `css/foundation*.css`, `css/normalize.css`, `js/foundation*`, `js/vendor/`, `slick/`.

## Conventions

- Menu, footer and `<head>` changes go in `html/`, and affect every page.
- For a new page, copy the structure of `designer.shtml`: includes, `<article class="main">`, then the script at the end that marks the menu item active. Add its link and `nav-...` id in `html/navigation.html`.
- Layout uses the Foundation grid (`row`, `large-10 large-centered columns`). Match the surrounding markup.
- Image paths are relative (`img/...`). Match upper and lower case exactly, including the extension: it can work on a Mac and break on the server.

## Yearly theme update

- `index.shtml`: dates, theme name, logo and description
- `designer.shtml`: year, theme name, designer's photo and bio
- `pastThemes.shtml`: theme entry, with its logo at `img/<year>_logo.png`

## Previewing

Opening a page directly as a file won't load the menu or footer. Use a server that supports SSI, such as [ssi-server](https://github.com/danvk/ssi-server), as the README says. Its files are git-ignored.

## Progress log

Newest first.

### 2026-12-07: Ticket shape, even logo sizes, logo grid
- Asked: give the home page "Admit all" ticket the shape of a reference ticket (shape only) and make it say just "Carnegie Mellon"; make the past theme logos about the same size; put the years without descriptions three to a row with the name above the logo; remove every "Back to the cards" link.
- Changed: ticket drawn as an SVG with scalloped sides, notched corners and a perforated stub (`index.shtml`, `css/home.css`). Each logo in `pastThemes.shtml` and `designer.shtml` sets `--cw`, `--zoom` and `--crop` (style attribute) so its artwork shows at an even size with the empty margin trimmed. 2019 to 2015 moved into a `.theme-grid` list (`css/inner.css`). Raised `?v=` to 4 for changed files.
- Left: for a new year's logo, copy the style attribute from a logo of the same shape, or ask Claude to measure it.

### 2026-12-07: Arrows, committee grid, logo frames, debug bar
- Asked: remove the photo arrows, 3 people per committee row, tent logo instead of the dice, no team list on the committee page, no frames around theme logos, hide the ride buttons.
- Changed: `index.shtml`, `committee.shtml`, `merch.shtml`, `html/footer.html`, `js/carnival-ui.js` and the three CSS files. The footer tent is turned white with CSS. The ride buttons only show at `localhost:8000/?rides`. Changed files now load with `?v=3`, including `css/inner.css` on every inner page.
- Left: the 2015 logo keeps a dark background because it is white artwork. At tablet width the home page prize wheel covers the theme buttons (older problem, not fixed).

### 2026-12-07: Menu logo fixed
- Asked: the menu logo showed up huge; use the new icon file instead.
- Changed: the menu uses `img/icon-192x192.png` at 44px (`html/navigation.html`, `css/carnival.css`). The cause was the browser using an old saved copy of the CSS, so `html/head.html` and `index.shtml` now load changed files with `?v=2`. Raise that number after changing them.
- Left: nothing.

### 2026-12-07: Painted title font and menu logo
- Asked: big titles in the same lettering as the Spring Carnival sign; menu logo from `img/logo.png`, saying "CMU Spring Carnival".
- Changed: made a font from the sign's letters (`fonts/carnival-paint.woff2`, built by `fonts/build-carnival-paint.py`) and used it for big titles on every page (`--font-title` in `css/carnival.css`). The menu (`html/navigation.html`) shows the tent from `logo.png`, cropped with CSS.
- Left: small headings, buttons and the footer name still use Bungee, and the footer still has the dice icon.

### 2026-12-07: Blue balloon moved in
- Asked: the blue balloon was off screen, move it inwards.
- Changed: it now floats under the coaster's big hill, between the Ferris wheel and the sign (`js/carnival-scene-2d.js`).
- Left: nothing.

### 2026-12-07: Ferris wheel clear of the sign
- Asked: move the Ferris wheel so the board doesn't block it. The coaster is approved, so leave it as is.
- Changed: moved the wheel outward (left) and in front of the track in `js/carnival-scene-2d.js`; shifted the dog house, bushes and a balloon with it.
- Left: choose which rides to keep, then remove the preview buttons.

### 2026-12-07: Track centered, bigger wheel behind the sign
- Asked: center the coaster track, make the Ferris wheel bigger and partly behind the board with no tangents (edges that only just touch), and offset the dog house to the right.
- Changed: positions and draw order in `js/carnival-scene-2d.js`; moved a bush and the balloons to fit.
- Left: nothing.

### 2026-12-07: Coaster flipped
- Asked: make the Ferris wheel a little bigger and flip the roller coaster track.
- Changed: mirrored the track left to right in `js/carnival-scene-2d.js` (loop on the right, big hill arching over the wheel on the left), made the wheel about 13% bigger, and moved the balloons to fit.
- Left: nothing.

### 2026-12-07: Ferris wheel moved, dog house added
- Asked: slower sign lights, Ferris wheel on the left and smaller than the coaster, hide the tent for now, small dog house under the wheel.
- Changed: all in `js/carnival-scene-2d.js`; moved the coaster's left turn so it clears the wheel. Added the tent (hidden by default) to the preview buttons in `js/carnival-ui.js`.
- Left: the tent's old spot is now the wheel's, so it needs a new place if it comes back.

### 2026-12-07: Calmer hero and ride show/hide buttons
- Asked: remove the "Click the letters" hint and the mouse-move shifting, make the background less busy, add show/hide buttons for the carousel, roller coaster and Ferris wheel.
- Changed: did all of that in `js/carnival-scene-2d.js`, `js/carnival-ui.js`, `css/home.css` and `index.shtml`. Removed the skyline and softened the sky and grass texture. The buttons only appear on localhost.
- Left: once the rides are chosen, remove the unwanted ones and the buttons (`addRideToggles` in `js/carnival-ui.js`, `.ride-toggles` in `css/home.css`).

### 2026-12-07: Painted 2D hero
- Asked: try a whimsical, textured 2D hero instead of 3D, joining two reference pictures, and keep the animations.
- Changed: new `js/carnival-scene-2d.js` (canvas drawing, no libraries), started from `js/carnival-ui.js`; updated the hero in `index.shtml` and `css/home.css`. The date ticket moved to the bottom right.
- Left: the 3D version (`js/carnival-scene.js`, `js/vendor/three.min.js`) is kept but unused. Delete it once the 2D version is approved. README still describes the 3D hero.

### 2026-12-07: Ferris wheel legs
- Asked: flip the upside-down V under the Ferris wheel.
- Changed: reversed the leg tilt in `js/carnival-scene.js` so the legs meet at the hub.
- Left: nothing.

### 2026-12-07: Home page hero clean-up
- Asked: remove the "Roll the dice" and "Board Games" circles, center the Spring Carnival text, zoom out.
- Changed: removed both circles (`index.shtml`, `css/home.css`, `js/carnival-ui.js`); fixed the letter centering bug and moved the desktop camera back (`js/carnival-scene.js`). Clicking the 3D dice still rolls them.
- Left: the guide sections above still describe the old site and need updating for the redesign.

### 2026-12-07: Claude setup
- Asked: let `claude -p` edit files, and keep notes so it can catch up each time.
- Changed: added `CLAUDE.md`, `AGENT.md` and `.claude/settings.local.json` (allows Edit and Write).
- Left: nothing.
- Tested: claude -p can edit files.

### Before this log (from git history)
- 2026-11-08: updated the committee page and fixed a missing photo.
- 2026-11-07: switched to the latest fixed version of the logo.
- 2026-10-08 to 2026-10-18: added the 2027 "Board Games" theme and its designer.
- 2026-08-26: updated the 2026 booth winners.
