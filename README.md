# QuantumGlitch Studio

Source of the studio site, https://quantumglitch.eu/ (GitHub Pages, served as is from `main`; the old address https://quantumglitch-dev.github.io/ redirects there).

- `/` — home page: the studio and what it makes (Sofa Cats, Herding Cats, RandomizeIt, Grains of Salt, PenStranding)
- `/herding-cats/` — the game's own page. Every picture the game shares prints this address (`quantumglitch.eu/herding-cats`), so the page sends a phone straight to its store
- `/herding-cats/privacy/` — privacy policy of Herding Cats (the Google Play listing links to it, the path must not change)
- `/sofa-cats/` — the page of Sofa Cats: Snuggle Sort, with level 1 to play and the press kit (`#press`). It does not send a phone to a store: press and players read it first
- `/sofa-cats/privacy/` — privacy policy of Sofa Cats: Snuggle Sort (the game's Settings and both store listings link to it, the path must not change)
- `/app-ads.txt` — Google AdMob sellers file (must stay in the root)
- `/herding-cats/c/<card>/`, `/herding-cats/gift/<series>/` — card pages: a card a friend shares from the game, its code and the way into the stores (see «Card pages» below)
- `404.html`, `robots.txt`, `sitemap.xml`

The site is plain HTML, CSS and JavaScript with no build step and no third-party requests.

- `assets/home/` — the home page: `home.css`, `home.js`, images (`img/`) and fonts (`fonts/`).
  The room and the cat sprite sheets come from the game's own art; the cats are drawn on a canvas frame by frame.
- `assets/img/studio/` — the studio mark (wide logo, light and dark), favicons, the web manifest and the link preview, copied from the studio brand kit (`brand/` in the game repository, built by `tools/brand/make_brand_kit.py`). The logo SVGs have their text as outlines.
- `assets/site.css`, `assets/fonts/` — styles and font of the privacy page.
- `herding-cats/index.html` — the game page, with its styles inline. The script at the top of `<head>` sends a visitor to a store: an iPhone or iPad to the App Store, an Android phone to Google Play and a Windows or Linux computer to Steam. A store whose address in `STORE` is empty keeps the visitor on the page; put the address in the day the game opens there, and in the same commit swap that store's "Coming to" pill for its badge (the note under the badges goes away with the pill). The page stays for `#stay` or `?stay` (to look at it on a phone), for visitors who come from this site and for link previews and search engines.
- `herding-cats/laser.js` — the laser demo at the top of the game page: a copy of the home page's (`home.js`, "Herding Cats: you are the laser") with the same room, sprite sheets and logo from `assets/home/img/`. Change both together; `index.html` asks for it with `?v=` like the home page's files.
- `herding-cats/img/` — the link preview (1200 × 630: the game's key art W03, Pickle and the mug, with the logo, like the Google Play feature graphic) and one frame of each cat from the home page's sprite sheets for the four points under the badges.
- `sofa-cats/index.html` — the Sofa Cats page, with its styles inline. Its top is level 1 of the game (`c01_01`: sofas `aaaabb`, `bbbb`, `aa`) laid out as the game lays a sofa out (`sofa_view.gd`, a seat is `--p` wide); `sofa-cats/demo.js` plays it by the game's rules (`docs/levels/data-format.md` in the game repository) and is asked for with `?v=` like the home page's files.
- `sofa-cats/img/` — made from the game's art (`game/assets/art/`): `sofa.webp` (the sofa of chapter 1 in its dusty rose, with its cloud), `cat-biscuit.webp` and `cat-pepper.webp` (strips of 8 frames, 300 px: sit, blink, lifted, leap, land, curl, happy, yawn), one pose of four other cats for the points, `cloud.webp`, `logo.webp`, the link preview (1200 × 630, from the key art), the icons and the eight English iPhone screenshots (`shots/`). The home page's Sofa Cats card uses the same logo, sofa and cats.
- `sofa-cats/sofa-cats-press-kit.zip` — the press kit: logo, icon, key art, the "Out now" card, 8 iPhone and 8 iPad screenshots, the trailer and `factsheet.md`. Change the zip and the page's press block together.
- `404.html` sends any hand-typed spelling of a game's address (`/Herding-Cats`, `/herdingcats`, `/Sofa-Cats`, `/sofacats`, …) to its page.
- `assets/img/stores/` — the badges of the App Store and Google Play on the RandomizeIt card, as Apple and Google give them (Apple's black badge from App Store Marketing Tools, Google's PNG from its page of badges): never redraw, recolor or crop them. Google's file has a transparent margin, so it is shown 60px high for a 40px badge, as high as Apple's. Their credit line is at the bottom of the page.

If a "pages build and deployment" run stays queued and never starts (seen 13–14 Dec 2026: the Sofa Cats privacy page stayed 404 for 15 hours), Cancel and Re-run do not help: GitHub refuses to cancel a re-run that has not queued. The next commit to `main` starts a fresh run.

GitHub Pages lets a browser keep every file for ten minutes, so a visitor who comes back right after an update could get the new page with the old style sheet or script. That is why `index.html` asks for `home.css` and `home.js` with `?v=` and the first eight digits of the file's SHA-1 (`sha1sum assets/home/home.css | cut -c1-8`). When either file changes, put its new value into `index.html` in the same commit.

Fonts (latin subsets, variable): Inter, Fredoka, Playfair Display and Cormorant Garamond, all under the SIL Open Font License 1.1 (`assets/home/fonts/OFL-*.txt`, `assets/fonts/OFL.txt`).

The 3D book wears the cover of each edition. `assets/home/img/book/` holds `front-<lang>.webp`, `back-<lang>.webp` (672 × 1008) and `spine-<lang>.webp` (92 × 1008) for the nine languages, cut from the paperback cover files (the full wrap: back, spine and front) rendered at 200 dpi, without the 0.125 in bleed. Eight editions are 6 × 9 in with the front on the right of the wrap. The Japanese one is 5 × 7.4 in and bound on the right, so its front is on the left of the wrap, its spine is cut to the same width as the others, and the book on the page turns its spine to the right for it. The cover, the line "This cover reads" and the lit edition change language together; a click on the book or on "Turn the book over" shows the back. A picture is fetched only when its language first comes up, and the backs only when the book is turned over.

The book block lists the nine language editions of Grains of Salt. Two of them need letters the latin subsets lack, so `assets/home/fonts/` also has five tiny subsets that hold only those letters: `cormorant-uk`, `cormorant-italic-uk` and `inter-uk` for the Ukrainian title and language name (Зерна солі, Українська), `noto-serif-jp-title` and `noto-sans-jp-label` (Noto Serif JP, Noto Sans JP) for the Japanese ones (塩の粒, 日本語). If those words change, get new subsets from Google Fonts with the `text=` parameter of the CSS API.

## Card pages

A card the player shares from Herding Cats links to its own page (D-781 in the game repository's `docs/decisions.md`):
`/herding-cats/c/<card>/?c=<kind>#<CODE>`, where kind is `print`, `ask` or `thanks` (a card's code) or `box` (a cat's visit code), and a box given to one friend `/herding-cats/gift/<series>/?c=gift#<CODE>`. The code is after `#`, so it never leaves the browser.

- `herding-cats/c/card.js` (all of them): the words of each kind, the code with «Copy code», and the store buttons. They copy the code before they open the store and carry the share's kind for the stores' own campaign counts: App Store `ct` with the provider token `PT`, Google Play `utm_campaign` and `utm_content`, and the code as `hc` in the install referrer, which the game reads once. Apple shows a campaign only once 5 different accounts have downloaded through it, so there are two campaigns: `card` (a print, an ask, thanks) and `card_box` (a box's card, a gift). No analytics, no cookies, no third-party requests. `STORE` there has the same addresses as `herding-cats/index.html`: change both together, the day a store opens.
- `herding-cats/c/card.css`: the look (the game page's colours and fonts).
- `herding-cats/c/<card>/index.html` for every series card a friend can print and every box card, `herding-cats/c/index.html` for any other card (`404.html` sends an unknown one there with its `?c=` and `#`), `herding-cats/gift/<series>/` and `herding-cats/gift/` the same for gifts. The pages are `noindex` and not in the sitemap.
- `herding-cats/c/img/<card>.webp` (the export’s own size, at most 600 px wide, never enlarged) and `<card>-og.jpg` (the link preview, 1200 × 630), `herding-cats/gift/img/<series>.*` the same for a box.

The pages and pictures are written by `tools/card-pages/make.py` from the game's card data and the PC export of the cards' fronts:

    python3 tools/card-pages/make.py --cards <game>/game/data/cards.json --fronts <dir of <card>.png and box_<series>.png>

Run it again when a card or series is added, and after any change to `card.css` or `card.js` (the pages ask for them with `?v=` and the first eight digits of their SHA-1). A card without a picture yet gets the logo and the game page's preview.

