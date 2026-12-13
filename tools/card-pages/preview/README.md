# Card pages: local preview

Scripts for looking at the card pages before they go live (merging into `main` publishes them, so the pages
are shown to the owner and merged only with his OK).

- `serve404.py <site clone>`: a local server on 127.0.0.1:8765 that answers an unknown path with `404.html`,
  as GitHub Pages does (the fallback for an unknown card or gift).
- `shoot.js`: Playwright screenshots of the pages (iPhone 13, Pixel 7, iPhone SE, desktop at 2x) into
  `/tmp/shots2/`, with each page's state (kind, code, picture size, store link) and any console errors.
- `copy.js`: the Copy code button (clipboard, the "Copied" label, the code box keeps its height).
- `board.py <out dir>`: two boards from those screenshots (three phone pages side by side, the desktop page).

Run: `python3 tools/card-pages/preview/serve404.py "$PWD" &`, then `node tools/card-pages/preview/shoot.js`
(Playwright with Chromium installed), then `python3 tools/card-pages/preview/board.py <out dir>`.

State 13.12.2026 (afternoon, live): every page carries the game's own pictures from the PC export (cards thread):
40 card fronts from PC round 10 (`.wt/runs/2026-12-13_cards-round10/site-cards/`) and, since round 11, the box on
the gift page opened with all three cats in view (Bun, Croissant and Baguette fanned out of the torn pack,
592x720). The export also has `box_bread_pack.png` (the sealed pack, 505x720), which no page uses. Rebuild with
`python3 tools/card-pages/make.py --cards <game>/game/data/cards.json --fronts <folder of the PC export>`;
a front missing from `--fronts` keeps the picture the page already has. `board.py` also makes
`3-link-previews.png`: the 1200x630 pictures a chat shows under a link.
