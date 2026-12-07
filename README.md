# Website
The Carnegie Mellon Spring Carnival website. <http://www.springcarnival.org>

When testing locally you will need to use a webserver that supports server-side includes (SSI).  A lightweight and easy-to-use webserver is [ssi-server](https://github.com/danvk/ssi-server).

## How the site is put together

- Pages are `.shtml` files that pull in shared pieces from `html/` with SSI: `head.html` (fonts and `css/carnival.css`), `header.html`, `navigation.html`, `footer.html`, `script.html` (loads the menu script) and `google-tag-manager.html`.
- `css/carnival.css` holds the design tokens (brand red `#C41230`), type and shared components. `css/home.css` lays out the homepage and `css/inner.css` the other pages.
- `js/carnival-nav.js` runs the menu on every page. `js/carnival-ui.js` runs the homepage widgets (and the schedule tabs on `eventschedule.shtml`); it loads `js/vendor/three.min.js` and `js/carnival-scene.js` only when the 3D hero is on the page. `js/booth-status.js` powers `downtime.shtml`.
- Everything honours `prefers-reduced-motion`. Check changes at 1440px and 390px wide.
- Keep photos at most 1600px wide (portraits 800px) and give every `<img>` real alt text, or `alt=""` if it only repeats nearby text.
