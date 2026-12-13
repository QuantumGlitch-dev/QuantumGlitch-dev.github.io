#!/usr/bin/env python3
"""Card pages of Herding Cats (D-781): /herding-cats/c/<card>/ and /herding-cats/gift/<series>/.

A card the player shares from the game links to its page with the share's kind and the code after "#"
(herding-cats/c/card.js reads both). This writes, from the game's card data and the PC export of the cards'
fronts:

  herding-cats/c/<card>/index.html          every series card a friend can print and every box card
  herding-cats/c/index.html                 any other card (404.html sends an unknown card here)
  herding-cats/gift/<series>/index.html     a series' box given to one friend
  herding-cats/gift/index.html              any other gift
  herding-cats/c/img/<card>.webp, <card>-og.jpg            the card (its own size, at most 600 px wide) and its preview (1200x630)
  herding-cats/gift/img/<series>.webp, <series>-og.jpg     the box, the same way

  python3 tools/card-pages/make.py --cards <game>/game/data/cards.json --fronts <dir>

--fronts holds the PC export: <card>.png (the front as the album shows it, transparent around it) and
box_<series>.png (the box as the Shop shows it). Without --fronts only the pages are written, and a page whose
picture is missing is reported. The pages ask for card.css and card.js with ?v= and the first eight digits of
their SHA-1 (see the README), so run this again after either changes.
"""
import argparse
import hashlib
import html
import json
import os
import sys

ROOT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
SITE = "https://quantumglitch.eu"
APPLE_ID = "6838739323"
CREAM = (249, 241, 218)
INK = (37, 15, 9)
SOFT = (91, 58, 48)
FONT = os.path.join(ROOT, "assets", "fonts", "Fredoka-SemiBold.ttf")
LOGO = os.path.join(ROOT, "assets", "img", "herding-cats-logo-640.png")

STUDIO_MARK = ('<svg viewBox="121.938 115.906 753.125 753.125" aria-hidden="true"><defs><clipPath id="sm-cut"><path '
               'd="M-500 -500H1500V470H-500Z M-500 500H1500V1500H-500Z"/></clipPath></defs><g clip-path="url(#sm-cut)">'
               '<path d="M200 500a300 300 0 1 0 600 0a300 300 0 1 0 -600 0ZM312.8 500a187.2 187.2 0 1 0 374.4 0a187.2 '
               '187.2 0 1 0 -374.4 0Z" fill-rule="evenodd"/><path d="M510.5 595.9L719.3 799L793.1 723L584.3 519.9Z"/>'
               '</g><rect x="312.8" y="470" width="374.4" height="30"/><rect x="770" y="440" width="84" height="30"/>'
               '<rect x="143" y="500" width="87" height="30"/></svg>')

# No Smart App Banner (apple-itunes-app) here, unlike /herding-cats/: its "View" goes to the App Store without
# the campaign tag and without copying the code first, so a friend who taps it loses the code and the install is
# not counted for the card. The page's own store buttons do both.
PAGE = """<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<script>(function(){{var d=document.documentElement;try{{var t=localStorage.getItem('qg-theme');if(t==='light'||t==='dark')d.dataset.theme=t}}catch(e){{}}}})();</script>
<title>{title}</title>
<meta name="description" content="{desc}">
<meta name="robots" content="noindex">
<link rel="canonical" href="{url}">
<meta name="theme-color" content="#16163A" media="(prefers-color-scheme: dark)">
<meta name="theme-color" content="#F3F1EA" media="(prefers-color-scheme: light)">
<link rel="icon" type="image/png" href="/assets/img/favicon-64.png">
<link rel="apple-touch-icon" href="/assets/img/apple-touch-icon.png">
<meta property="og:type" content="website">
<meta property="og:site_name" content="QuantumGlitch Studio">
<meta property="og:title" content="{og_title}">
<meta property="og:description" content="{desc}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{og_image}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="{og_alt}">
<meta name="twitter:card" content="summary_large_image">
<link rel="preload" href="/assets/home/fonts/fredoka-latin-var.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/herding-cats/c/card.css?v={css_v}">
</head>
<body>
<header class="top">
  <div class="wrap">
    <a class="studio" href="/">{mark}<span>QuantumGlitch Studio</span></a>
    <a class="top-logo" href="/herding-cats/"><img src="/assets/home/img/hc-logo.webp" width="640" height="357" alt="Herding Cats"></a>
  </div>
</header>

<main class="wrap">
  <article class="hc" id="card" data-name="{name_attr}" data-series="{series_attr}" data-kinds="{kinds}">
    <div class="pic">{picture}</div>
    <div class="side">
      <a class="logo" href="/herding-cats/"><img src="/assets/home/img/hc-logo.webp" width="640" height="357" alt="Herding Cats"></a>
      <p class="kick" id="kick">{kick}</p>
      <h1>{h1}</h1>
      <p class="series">{series_line}</p>
      <p class="lead" id="lead">{lead}</p>
      <div class="code" id="code" hidden>
        <p class="code-l" id="codeL">Card code</p>
        <p class="code-v" id="codeV"></p>
        <button class="copy" id="copy" type="button">Copy code</button>
        <p class="copied" id="copied" role="status" aria-live="polite"></p>
      </div>
      <div class="get">
        <a class="store" id="toIos" href="https://apps.apple.com/app/id{apple_id}"><img src="/assets/img/stores/app-store.svg" width="120" height="40" alt="Download Herding Cats on the App Store"></a>
        <a class="store gp" id="toPlay" href="/herding-cats/" hidden><img src="/assets/img/stores/google-play.png" width="646" height="250" alt="Get Herding Cats on Google Play"></a>
        <ul class="plats" id="plats" aria-label="Coming soon"><li>Coming to</li><li id="on-android">Google Play</li><li id="on-pc">Steam</li></ul>
      </div>
      <p class="note" id="note" role="status" hidden></p>
      <ul class="how" id="how">
{how}
      </ul>
    </div>
  </article>
  <p class="more">What is Herding Cats? <a href="/herding-cats/">Meet the cats</a></p>
</main>

<footer class="foot">
  <div class="wrap">
    <p class="foot-row"><span>© 2026 QuantumGlitch Studio</span><a href="/">The studio</a><a href="/herding-cats/privacy/">Privacy policy</a></p>
    <p class="foot-legal">Apple, the Apple logo, iPhone and iPad are trademarks of Apple Inc., registered in the U.S. and other countries and regions. App Store is a service mark of Apple Inc. Google Play and Android are trademarks of Google LLC. Steam is a trademark of Valve Corporation.</p>
  </div>
</footer>
<script src="/herding-cats/c/card.js?v={js_v}" defer></script>
</body>
</html>
"""

# the words a page has before its script runs (and keeps without one): the page's own kind
HOW = {
    "print": ['<li><b>Already playing?</b> Open the Album, tap <b>A friend’s code</b> and paste the code. '
              'The card goes into your album.</li>',
              '<li><b>New to Herding Cats?</b> It’s free to try. The store button copies the code: paste it when '
              'the game asks, or later in the Album.</li>'],
    "box": ['<li>The box waits in the Album’s Shop.</li>'],
    "gift": ['<li>Open Herding Cats on the phone you play on, go to the Album, tap <b>A friend’s code</b> and paste '
             'the code.</li>',
             '<li>The code is made for your album only and opens the box once.</li>'],
}


def sha8(path):
    with open(path, "rb") as f:
        return hashlib.sha1(f.read()).hexdigest()[:8]


def esc(s):
    return html.escape(s, quote=True)


def q(s):
    return "“" + s + "”"


def cards_of(data):
    """(printable, box, series): the series cards a friend can print (film's or envelopes', as CardGifts.printable,
    in the game's own order) and the box cards, each {id, name, series}; series {id: {name, box: [ids]}}."""
    by_id = {c["id"]: c for c in data["cards"]}
    printable, box, series = [], [], {}
    for s in data["series"]:
        b = s.get("box") or {}
        series[s["id"]] = {"name": s["name"], "box": [c["id"] for c in b.get("cards", [])]}
        for cid in s["cards"]:
            c = by_id.get(cid, {})
            src = c.get("from", [])
            rec = {"id": cid, "name": c.get("name", cid), "series": s["id"]}
            if "film" in src or "envelope" in src:
                printable.append(rec)
            elif cid in series[s["id"]]["box"]:
                box.append(rec)
    return printable, box, series


def picture(img, w, h, alt):
    return '<img class="front" src="%s" width="%d" height="%d" alt="%s" fetchpriority="high">' % (img, w, h, esc(alt))


def blank():
    return ('<div class="blank"><img src="/assets/img/herding-cats-logo-640.png" width="603" height="336" '
            'alt="Herding Cats"></div>')


def write(path, text):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "w", encoding="utf-8", newline="\n") as f:
        f.write(text)


def page(rel, *, title, og_title, desc, og_image, og_alt, name, series_name, kinds, pic, kick, h1, series_line, lead,
         how, css_v, js_v):
    url = SITE + "/" + rel
    write(os.path.join(ROOT, rel, "index.html"), PAGE.format(
        title=esc(title), desc=esc(desc), url=url, apple_id=APPLE_ID, og_title=esc(og_title), og_image=og_image,
        og_alt=esc(og_alt), css_v=css_v, js_v=js_v, mark=STUDIO_MARK, name_attr=esc(name), series_attr=esc(series_name),
        kinds=kinds, picture=pic, kick=esc(kick), h1=esc(h1), series_line=esc(series_line), lead=esc(lead),
        how="\n".join("        " + li for li in how)))


# ------------------------------------------------------------------ pictures

MAX_W = 600


def front_size(src):
    """The page's size of a front: its own, or 600 px wide when the export is wider (never enlarged)."""
    from PIL import Image
    with Image.open(src) as im:
        w, h = im.size
    return (w, h) if w <= MAX_W else (MAX_W, round(h * MAX_W / w))


def make_front(src, dst):
    """The card as WebP at its own size (at most 600 px wide), with its transparent edges (the painted cards' cats
    pop out of the frame)."""
    from PIL import Image
    im = Image.open(src).convert("RGBA")
    w, h = front_size(src)
    if (w, h) != im.size:
        im = im.resize((w, h), Image.LANCZOS)
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    im.save(dst, "WEBP", quality=88, method=6)
    return w, h


def make_og(src, dst, title, line):
    """The link preview, 1200x630: the card a little turned on the game's cream, the logo, its name and a line."""
    from PIL import Image, ImageDraw, ImageFilter, ImageFont
    W, H = 1200, 630
    og = Image.new("RGBA", (W, H), CREAM + (255,))
    card = Image.open(src).convert("RGBA")
    k = 540 / card.height
    card = card.resize((round(card.width * k), 540), Image.LANCZOS).rotate(4, resample=Image.BICUBIC, expand=True)
    shadow = Image.new("RGBA", card.size, (0, 0, 0, 0))
    shadow.putalpha(card.getchannel("A").point(lambda a: a * 60 // 255))
    shadow = shadow.filter(ImageFilter.GaussianBlur(14))
    cx, cy = 300, H // 2
    x, y = cx - card.width // 2, cy - card.height // 2
    og.alpha_composite(shadow, (x + 6, y + 18))
    og.alpha_composite(card, (x, y))
    logo = Image.open(LOGO).convert("RGBA")
    lk = 400 / logo.width
    logo = logo.resize((400, round(logo.height * lk)), Image.LANCZOS)
    og.alpha_composite(logo, (620, 70))
    d = ImageDraw.Draw(og)
    size = 64
    font = ImageFont.truetype(FONT, size)
    tx = 620
    while d.textlength(title, font=font) > W - tx - 50 and size > 36:
        size -= 2
        font = ImageFont.truetype(FONT, size)
    ty = 70 + logo.height + 40
    d.text((tx, ty), title, font=font, fill=INK)
    small = ImageFont.truetype(FONT, 32)
    words, room = [], W - tx - 50
    for w in line.split():   # a quoted name stays on one line
        if words and words[-1].count("“") > words[-1].count("”"):
            words[-1] += " " + w
        else:
            words.append(w)
    rows = [line]
    if d.textlength(line, font=small) > room:
        # two lines as even as they go (never one short word alone on the second)
        best = None
        for i in range(1, len(words)):
            a, b = " ".join(words[:i]), " ".join(words[i:])
            wa, wb = d.textlength(a, font=small), d.textlength(b, font=small)
            if wa <= room and wb <= room and (best is None or abs(wa - wb) < best[0]):
                best = (abs(wa - wb), [a, b])
        rows = best[1] if best else [line]
    ly = ty + size + 22
    for r in rows:
        d.text((tx, ly), r, font=small, fill=SOFT)
        ly += 44
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    og.convert("RGB").save(dst, "JPEG", quality=86, optimize=True, progressive=True)


# ------------------------------------------------------------------ the pages

def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--cards", required=True, help="the game's game/data/cards.json")
    ap.add_argument("--fronts", help="the PC export: <card>.png and box_<series>.png")
    a = ap.parse_args()
    with open(a.cards, encoding="utf-8") as f:
        data = json.load(f)
    printable, box, series = cards_of(data)
    css_v = sha8(os.path.join(ROOT, "herding-cats", "c", "card.css"))
    js_v = sha8(os.path.join(ROOT, "herding-cats", "c", "card.js"))
    missing = []

    def pic_of(cid, src, img_rel, og_rel, title, line, alt):
        """The page's picture and preview: made from the export when it has the card, else kept from before."""
        img_abs, og_abs = os.path.join(ROOT, img_rel), os.path.join(ROOT, og_rel)
        if src and os.path.exists(src):
            w, h = make_front(src, img_abs)
            make_og(src, og_abs, title, line)
        elif os.path.exists(img_abs) and os.path.exists(og_abs):
            from PIL import Image
            with Image.open(img_abs) as im:
                w, h = im.size
        else:
            missing.append(cid)
            return blank(), SITE + "/herding-cats/img/og-1200x630.jpg"
        return picture("/" + img_rel, w, h, alt), SITE + "/" + og_rel

    def front(name):
        return os.path.join(a.fronts, name) if a.fronts else ""

    for c in printable + box:
        is_box = c in box
        sname = series[c["series"]]["name"]
        line = ("From the bakery’s box in Herding Cats" if is_box else "A card from %s in Herding Cats" % q(sname))
        alt = "The card %s from Herding Cats" % q(c["name"])
        pic, og = pic_of(c["id"], front(c["id"] + ".png"), "herding-cats/c/img/%s.webp" % c["id"],
                         "herding-cats/c/img/%s-og.jpg" % c["id"], c["name"], line, alt)
        page("herding-cats/c/%s/" % c["id"],
             title="%s · Herding Cats" % c["name"], og_title="%s: a Herding Cats card" % q(c["name"]),
             desc=("Croissant, Bun and Baguette come home in the bakery’s box in Herding Cats, and this card comes with them."
                   if is_box else
                   "A card from %s, the bakery’s series in Herding Cats. A friend’s code adds it to your album." % q(sname)),
             og_image=og, og_alt=alt, name=c["name"], series_name=sname,
             kinds="box" if is_box else "print ask thanks", pic=pic,
             kick="From the bakery’s box" if is_box else "A card for you", h1=c["name"],
             series_line=("From the %s box" % q(sname)) if is_box else ("From %s, the bakery’s series" % q(sname)),
             lead=("Croissant, Bun and Baguette come home in the bakery’s box in Herding Cats, and this card comes with them."
                   if is_box else "A friend sends you a copy of %s from their album in Herding Cats." % q(c["name"])),
             how=HOW["box" if is_box else "print"], css_v=css_v, js_v=js_v)

    # any other card: an id this list does not have yet (a later series), a typo
    page("herding-cats/c/", title="A card from Herding Cats", og_title="A card from Herding Cats",
         desc="A friend sends you a card from Herding Cats. A friend’s code adds it to your album.",
         og_image=SITE + "/herding-cats/img/og-1200x630.jpg", og_alt="Herding Cats", name="",
         series_name="Cat or Bread?", kinds="print ask thanks box", pic=blank(), kick="A card for you",
         h1="A card from Herding Cats", series_line="From a friend’s album", lead="A friend sends you a copy of this card from their album in Herding Cats.",
         how=HOW["print"], css_v=css_v, js_v=js_v)

    for sid, s in series.items():
        if not s["box"]:
            continue
        alt = "The %s box of Herding Cats" % q(s["name"])
        pic, og = pic_of("box_" + sid, front("box_%s.png" % sid), "herding-cats/gift/img/%s.webp" % sid,
                         "herding-cats/gift/img/%s-og.jpg" % sid, "A gift for you", "The %s box in Herding Cats" % q(s["name"]), alt)
        page("herding-cats/gift/%s/" % sid, title="A gift: the %s box · Herding Cats" % s["name"],
             og_title="A gift for you: the %s box" % q(s["name"]),
             desc="A friend got you the %s box in Herding Cats: Croissant, Bun and Baguette come home in it." % q(s["name"]),
             og_image=og, og_alt=alt, name="", series_name=s["name"], kinds="gift", pic=pic, kick="A gift for you",
             h1="The bakery’s box", series_line="The %s box" % q(s["name"]),
             lead="A friend got you the bakery’s box in Herding Cats: Croissant, Bun and Baguette come home in it, with the Croissant Hat.",
             how=HOW["gift"], css_v=css_v, js_v=js_v)
    page("herding-cats/gift/", title="A gift from Herding Cats", og_title="A gift for you in Herding Cats",
         desc="A friend got you a gift in Herding Cats.", og_image=SITE + "/herding-cats/img/og-1200x630.jpg",
         og_alt="Herding Cats", name="", series_name="Cat or Bread?", kinds="gift", pic=blank(), kick="A gift for you",
         h1="A gift from a friend", series_line="In Herding Cats", lead="A friend got you a gift in Herding Cats.",
         how=HOW["gift"], css_v=css_v, js_v=js_v)

    print("pages: %d cards (%d to print, %d box cards), %d gift pages, 2 general ones"
          % (len(printable) + len(box), len(printable), len(box), sum(1 for s in series.values() if s["box"])))
    if missing:
        print("no picture yet (the page shows the logo): " + ", ".join(missing), file=sys.stderr)


if __name__ == "__main__":
    main()
