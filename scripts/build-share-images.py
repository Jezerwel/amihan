"""Build each place's share card: its main photograph cropped to 1200 x 630 as a JPEG, for the link previews of
/places/<slug> on Facebook, Messenger and the like. Reads the slugs and photographs from lib/site.ts. Run from the
project root again whenever a place's main photograph changes:

    python scripts/build-share-images.py"""
import re
from pathlib import Path
from PIL import Image

IMG = Path('public/assets/img')
W, H = 1200, 630

site = Path('lib/site.ts').read_text()
# each place: its slug, then the first `photo:` after it, either `img('<id>'` or a photograph named above the places
named = dict(re.findall(r"const (\w+): Photo = \{ id: '([a-z0-9]+)'", site))
places = [(slug, photo or named[name]) for slug, photo, name in
          re.findall(r"slug: '([a-z0-9-]+)'.*?\bphoto: (?:img\('([a-z0-9]+)'|(\w+),)", site, re.S)]
assert len(places) == 7, places

for slug, photo in places:
    # the largest published file: the full size, else the largest width
    files = [IMG / f'photo-{photo}.webp'] + sorted(IMG.glob(f'photo-{photo}-*.webp'),
                                                  key=lambda f: -int(f.stem.rsplit('-', 1)[1]))
    src = next(f for f in files if f.exists())
    im = Image.open(src).convert('RGB')
    # crop the middle to 1200:630, then scale
    if im.width / im.height > W / H:
        w = round(im.height * W / H)
        im = im.crop(((im.width - w) // 2, 0, (im.width - w) // 2 + w, im.height))
    else:
        h = round(im.width * H / W)
        im = im.crop((0, (im.height - h) // 2, im.width, (im.height - h) // 2 + h))
    im = im.resize((W, H), Image.LANCZOS)
    out = IMG / f'share-{slug}.jpg'
    im.save(out, 'JPEG', quality=82, optimize=True, progressive=True)
    print(f'{out}  from {src.name}')
