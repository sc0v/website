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
