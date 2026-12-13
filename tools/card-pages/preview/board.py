"""Preview boards of the card pages for Yury: three phone pages side by side, the computer page, a link preview."""
import os, sys
from PIL import Image, ImageDraw, ImageFont
SH = '/tmp/shots2'
OUT = sys.argv[1]
os.makedirs(OUT, exist_ok=True)
F = ImageFont.truetype('/usr/share/fonts/opentype/inter/Inter-SemiBold.otf', 30)
FS = ImageFont.truetype('/usr/share/fonts/opentype/inter/Inter-Regular.otf', 24)
BG = (236, 232, 222)
INK = (37, 15, 9)

def board(items, w_each, out, title):
    ims = []
    for path, cap, sub in items:
        im = Image.open(path).convert('RGB')
        k = w_each / im.width
        ims.append((im.resize((w_each, round(im.height * k)), Image.LANCZOS), cap, sub))
    gap, top, head = 40, 110, 100
    H = top + head + max(i.height for i, _, _ in ims) + gap
    W = gap + len(ims) * (w_each + gap)
    b = Image.new('RGB', (W, H), BG)
    d = ImageDraw.Draw(b)
    d.text((gap, 34), title, font=F, fill=INK)
    for n, (im, cap, sub) in enumerate(ims):
        x = gap + n * (w_each + gap)
        d.text((x, top), cap, font=F, fill=INK)
        d.text((x, top + 42), sub, font=FS, fill=(91, 58, 48))
        b.paste(im, (x, top + head))
        d.rectangle((x - 1, top + head - 1, x + im.width, top + head + im.height), outline=(180, 170, 155))
    b.save(out, optimize=True)
    print(out, b.size)

board([(SH + '/phone-print-full.png', 'Карточка от друга', 'ссылка «пришли копию»'),
       (SH + '/phone-box-full.png', 'Карточка из коробки', 'золотой Круассан + код визита'),
       (SH + '/phone-gift-full.png', 'Подарок: коробка', 'код подарка другу')],
      560, OUT + '/1-phone-pages.png', 'Страницы карточек на телефоне (iPhone), с кодом из ссылки')
board([(SH + '/desk-print.png', 'На компьютере', 'та же страница: «открой её на телефоне, чтобы получить игру с кодом»')],
      1600, OUT + '/2-computer-page.png', 'Страница карточки на компьютере')
# the link previews (og:image, 1200x630) as a chat shows them under the link
SITE = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..'))
board([(SITE + '/herding-cats/c/img/bread_loaf-og.jpg', 'Карточка от друга', 'превью ссылки в чате'),
       (SITE + '/herding-cats/c/img/bread_croissant-og.jpg', 'Карточка из коробки', 'золотой Круассан'),
       (SITE + '/herding-cats/gift/img/bread-og.jpg', 'Подарок: коробка', 'коробка веером')],
      600, OUT + '/3-link-previews.png', 'Превью ссылок в мессенджере (картинка 1200×630, без кода)')
