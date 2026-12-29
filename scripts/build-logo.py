"""Build the Amihan logo files as SVG. The brand kit came as one flat picture, so the mark and the two wordmarks are
traced from the crops of it in scripts/brand/; the line under the name is set in Noto Serif SemiBold. Run from
the project root (needs potracer, fonttools, pillow, numpy):

    python scripts/build-logo.py <static Noto Serif SemiBold .ttf>

To change the line under the name, change LINE and run this again. When the original logo files arrive, use those."""
import sys
from pathlib import Path

import numpy as np
import potrace
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont
from PIL import Image, ImageDraw, ImageFilter

FONT = TTFont(sys.argv[1])
SRC, OUT = Path('scripts/brand'), Path('public/assets/brand')
NAME, LINE = 'Amihan', 'STAYS AND RESORTS'
NAVY, WHITE = '#013160', '#ffffff'
RIDGE = [(139, 144), (149, 138.6), (156, 135.2), (161, 136.2), (166.3, 139.2), (173, 138.8), (178, 142), (183.5, 146), (188, 144.8), (195, 147.8), (206, 152.2)]
UP = 8  # trace at 8x, so the curves come from the picture's soft edges and not its pixels


def trace(name):
    """a white-on-colour crop as (path d, width, height), cropped to the drawing, in the crop's own pixels"""
    im = Image.open(SRC / f'{name}.png')
    im = im.resize((im.width * UP, im.height * UP), Image.LANCZOS).filter(ImageFilter.GaussianBlur(UP * 0.45))
    lo, hi = np.percentile(np.asarray(im), 5), np.percentile(np.asarray(im), 99)
    im = im.point(lambda v: 255 if v > (lo + hi) / 2 else 0)
    if name == 'mark':  # the island's ridge across the sun is thinner than the picture's pixels, so it is drawn here
        ImageDraw.Draw(im).line([(x * UP, y * UP) for x, y in RIDGE], fill=0, width=round(1.3 * UP), joint='curve')
    curves = potrace.Bitmap(np.asarray(im) == 0).trace(turdsize=UP * UP * 4, alphamax=1.1, opttolerance=2.5)
    pts = [p for c in curves for s in c.segments for p in ((s.c, s.end_point) if s.is_corner else (s.c1, s.c2, s.end_point))]
    x0, y0 = min(p.x for p in pts), min(p.y for p in pts)
    x1, y1 = max(p.x for p in pts), max(p.y for p in pts)
    f = lambda p: f'{(p.x - x0) / UP:.2f} {(p.y - y0) / UP:.2f}'
    d = ''
    for c in curves:
        d += f'M{f(c.start_point)}'
        for s in c.segments:
            d += f'L{f(s.c)}L{f(s.end_point)}' if s.is_corner else f'C{f(s.c1)} {f(s.c2)} {f(s.end_point)}'
        d += 'Z'
    return d, (x1 - x0) / UP, (y1 - y0) / UP


def line(width, tracking):
    """LINE as an outline `width` wide with its baseline at 0; returns (path d, cap height)"""
    glyphs, cmap, hmtx = FONT.getGlyphSet(), FONT.getBestCmap(), FONT['hmtx']
    upm = FONT['head'].unitsPerEm
    advance = sum(hmtx[cmap[ord(c)]][0] for c in LINE) + tracking * upm * (len(LINE) - 1)
    s, x, pen = width / advance, 0, SVGPathPen(glyphs, ntos=lambda v: f'{v:.2f}')
    for c in LINE:
        g = cmap[ord(c)]
        glyphs[g].draw(TransformPen(pen, (s, 0, 0, -s, x * s, 0)))
        x += hmtx[g][0] + tracking * upm
    return pen.getCommands(), FONT['OS/2'].sCapHeight * s


def put(d, x, y, scale=1.0):
    return f'<path fill-rule="evenodd" transform="translate({x:.2f} {y:.2f}) scale({scale:.4f})" d="{d}"/>'


def save(name, w, h, body, fill, label):
    (OUT / name).write_text(
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w:.1f} {h:.1f}" width="{w:.0f}" height="{h:.0f}" '
        f'role="img" aria-label="{label}"><g fill="{fill}">{body}</g></svg>\n', encoding='utf-8')
    print(f'{name}  {w:.0f} x {h:.0f}')


mark, mw, mh = trace('mark')
upper, uw, uh = trace('wordmark')
lower, lw, lh = trace('wordmark-lower')
full = f'{NAME} {LINE.title().replace("And", "and")}'

# the brand mark alone
for name, fill in (('amihan-emblem.svg', NAVY), ('amihan-emblem-white.svg', WHITE)):
    save(name, mw, mh, put(mark, 0, 0), fill, NAME)

# the primary logo: the mark above the name, the line between two rules
W = uw
text_w = W * 0.66
d, cap = line(text_w, 0.06)
top = mh + 18
base = top + uh + 11 + cap
rule = (W - text_w) / 2 - 10
body = (put(mark, (W - mw) / 2 - 4, 0) + put(upper, 0, top) + put(d, (W - text_w) / 2, base)
        + ''.join(f'<rect x="{x:.2f}" y="{base - cap / 2 - .5:.2f}" width="{rule:.2f}" height="1"/>' for x in (0, W - rule)))
save('amihan-logo.svg', W, base + 1, body, NAVY, full)
save('amihan-logo-white.svg', W, base + 1, body, WHITE, full)

# the secondary logo: the mark beside the name. The line runs the name's full width, without the kit's two rules, so
# it can still be read at the header's size
s = 132 / mh
d, cap = line(lw, 0.05)
x = mw * s + 10
h = lh + 13 + cap
y = (132 - h) / 2 + 8
for name, fill in (('amihan-lockup.svg', NAVY), ('amihan-lockup-white.svg', WHITE)):
    save(name, x + lw, 132, put(mark, 0, 0, s) + put(lower, x, y) + put(d, x, y + h), fill, full)

# the favicon: the mark in white on a navy rounded square
s = 52 / mw
(OUT / 'amihan-favicon.svg').write_text(
    f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64"><rect width="64" height="64" rx="14" '
    f'fill="{NAVY}"/><g fill="{WHITE}">{put(mark, 6, (64 - mh * s) / 2, s)}</g></svg>\n', encoding='utf-8')
