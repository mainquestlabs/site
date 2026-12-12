# Main Quest Labs

The studio site: one page with every Main Quest Labs app on it.

Plain HTML, CSS and JavaScript. No framework, no build step, about 70 KB before images.

## Add an app

Open [`apps.js`](apps.js), copy an entry, change the values, commit. The comments at the
top of the file explain every field.

- Give it an `icon` (a square SVG or PNG in `assets/icons/`), or leave it out and the card
  shows the app's first letter in the app's `color`.
- `featured: true` puts the app in the big card at the top, with up to two phone
  screenshots from `shots` (portrait, about 393 x 852, WebP).

## Run it locally

```sh
python -m http.server 4173
```

Then open http://localhost:4173.

The studio intro plays once per visit. Add `?intro` to the address to play it again, or
`?intro=hold` to keep it on screen.

## What's where

| File | What it is |
| --- | --- |
| `index.html` | The page: intro, hero with the map, the lineup, closing line, footer |
| `styles.css` | All styles. The design tokens (colors, type and spacing steps) are at the top |
| `main.js` | Builds the cards from `apps.js`, runs the intro, the reveals and the closing line |
| `apps.js` | The app list |
| `404.html` | The "off the map" page |
| `assets/topo.svg` | The contour map behind the hero, made by `tools/topo.py` |
| `assets/og.jpg` | The link preview image, rendered from `tools/og.html` |
| `assets/main-quest-labs-1024.png` | The original logo artwork |

## The map

`tools/topo.py` generates the contour map so that its two summits sit exactly under the
peaks of the logo's M, with the flag on the higher one. Run `python tools/topo.py` (needs
numpy) after changing it; set `SEED` for a different landscape.
