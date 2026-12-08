"""Builds carnival-paint.woff2, the hand-painted title font that matches the
Spring Carnival sign on the homepage (js/carnival-scene-2d.js).

Each letter is a brush stroke: centre lines in a 100-unit-tall box (y goes
down) plus a width. To add or fix a character, edit GLYPHS and run:
    pip install fonttools shapely brotli
    python3 fonts/build-carnival-paint.py
Lowercase letters use the capital shapes.
"""
import math, os, random, re
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
from shapely.geometry import LineString
from shapely.ops import unary_union

STROKE, GAP, SCALE, BASE = 28, 7, 6.1, 108.5
GLYPHS = {
    'A': (64, 'M3 95L32 6L61 95M15 69L49 69'),
    'B': (56, 'M4 95L4 5C62 -2 62 48 8 48M8 48C70 46 70 100 4 95'),
    'C': (56, 'M54 18C40 -4 3 4 3 50C3 98 40 104 56 81'),
    'D': (60, 'M4 95L4 5C76 -2 76 102 4 95'),
    'E': (46, 'M44 5L4 5L4 95L45 95M4 50L38 50'),
    'F': (44, 'M44 5L4 5L4 95M4 52L37 52'),
    'G': (64, 'M58 18C42 -4 3 4 3 50C3 100 62 104 62 57L40 57'),
    'H': (56, 'M3 5L3 95M53 5L53 95M3 50L53 50'),
    'I': (2, 'M1 5L1 95'),
    'J': (46, 'M42 5L42 66C42 104 8 104 3 78'),
    'K': (54, 'M4 5L4 95M50 5L8 52L53 95'),
    'L': (44, 'M3 5L3 95L43 95'),
    'M': (78, 'M3 95L8 5L39 64L70 5L75 95'),
    'N': (56, 'M3 95L3 5L53 95L53 5'),
    'O': (66, 'M33 4C-7 4 -7 96 33 96C73 96 73 4 33 4'),
    'P': (52, 'M4 95L4 7C68 0 68 60 4 57'),
    'Q': (66, 'M33 4C-7 4 -7 96 33 96C73 96 73 4 33 4M44 74L64 99'),
    'R': (56, 'M4 95L4 7C66 0 66 56 4 55M28 56L55 95'),
    'S': (56, 'M54 20C44 2 8 2 8 28C8 52 56 46 56 72C56 98 14 100 3 80'),
    'T': (56, 'M3 5L53 5M28 5L28 95'),
    'U': (56, 'M3 5L3 62C3 106 53 106 53 62L53 5'),
    'V': (64, 'M3 5L32 94L61 5'),
    'W': (92, 'M3 5L21 94L46 30L71 94L89 5'),
    'X': (56, 'M3 5L53 95M53 5L3 95'),
    'Y': (58, 'M3 5L29 50L55 5M29 50L29 95'),
    'Z': (54, 'M4 5L50 5L4 95L51 95'),
    '0': (60, 'M30 4C-6 4 -6 96 30 96C66 96 66 4 30 4'),
    '1': (22, 'M3 20L20 5L20 95'),
    '2': (52, 'M4 24C8 -4 50 -2 48 30C46 52 16 70 4 95L50 95'),
    '3': (52, 'M4 13C22 -4 52 4 47 28C44 44 32 48 24 48C40 48 54 54 51 72C46 101 14 100 3 85'),
    '4': (58, 'M42 95L42 5L3 68L56 68'),
    '5': (52, 'M46 5L9 5L6 45C30 32 51 46 51 66C51 99 14 102 3 85'),
    '6': (56, 'M44 6C16 12 3 40 3 66C3 106 54 106 54 70C54 38 12 38 4 62'),
    '7': (50, 'M4 5L48 5L20 95'),
    '8': (56, 'M28 48C-6 44 0 4 28 4C56 4 62 44 28 48C-11 52 -7 96 28 96C63 96 67 52 28 48'),
    '9': (56, 'M12 94C40 88 53 60 53 34C53 -6 2 -6 2 30C2 62 44 62 52 38'),
    '.': (2, 'M1 94L1 95'), ',': (4, 'M4 93L-1 108'), ':': (2, 'M1 38L1 39M1 94L1 95'),
    "'": (2, 'M1 5L0 24'), '"': (30, 'M1 5L0 24M30 5L29 24'),
    '!': (2, 'M1 5L1 56M1 94L1 95'),
    '?': (46, 'M3 22C8 -4 48 0 44 30C42 46 23 44 23 60M23 94L23 95'),
    '&': (64, 'M62 95L14 32C4 6 44 -4 42 20C40 40 4 48 4 72C4 102 48 100 60 60'),
    '-': (24, 'M1 54L23 54'), '–': (40, 'M1 54L39 54'), '—': (66, 'M1 54L65 54'),
    '·': (2, 'M1 50L1 51'), '/': (36, 'M34 3L2 97'), '+': (44, 'M1 54L43 54M22 33L22 75'),
    '(': (20, 'M20 1C-4 28 -4 72 20 99'), ')': (20, 'M0 1C24 28 24 72 0 99'),
    '#': (62, 'M22 5L14 95M48 5L40 95M3 34L60 34M1 67L58 67'),
}
THIN = {'#': 14, '(': 22, ')': 22, '/': 22, '+': 22, '"': 22, "'": 24, ',': 24, '&': 24, '8': 25, 'B': 25}
MARKS = {'acute': 'M{a} -23L{b} -32', 'tilde': 'M{l} -24C{l} -38 {c} -20 {r} -32', 'cedilla': 'M{c} 104L{l2} 122', 'dots': 'M{l} -27L{l} -26M{r} -27L{r} -26'}
ACCENTED = {'Á': 'A acute', 'É': 'E acute', 'Í': 'I acute', 'Ó': 'O acute', 'Ú': 'U acute', 'Ñ': 'N tilde', 'Ç': 'C cedilla', 'Ü': 'U dots', 'Ö': 'O dots'}


def lines(d):
    out, pos = [], None
    for cmd, args in re.findall(r'([MLC])([^MLC]*)', d):
        n = [float(v) for v in re.findall(r'-?\d+(?:\.\d+)?', args)]
        if cmd == 'M':
            pos = (n[0], n[1]); out.append([pos])
        elif cmd == 'L':
            pos = (n[0], n[1]); out[-1].append(pos)
        else:
            p0, p1, p2, p3 = pos, n[0:2], n[2:4], n[4:6]
            for i in range(1, 33):
                t = i / 32; u = 1 - t
                out[-1].append(tuple(u**3 * p0[k] + 3 * u*u*t * p1[k] + 3 * u*t*t * p2[k] + t**3 * p3[k] for k in (0, 1)))
            pos = tuple(p3)
    return out


def shape(d, width):
    return unary_union([LineString(l).buffer(width / 2, 24) for l in lines(d)])


def contours(geom, seed):
    """Even points round each edge, nudged by smooth noise for a painted wobble."""
    rng = random.Random(seed)
    waves = [(rng.uniform(.06, .19), rng.uniform(0, 6.3), rng.uniform(-1, 1), rng.uniform(-1, 1)) for _ in range(7)]
    wob = lambda x, y, k: sum(math.sin(f * (a * x + b * y) * 1.6 + p + k) for f, p, a, b in waves) * .36
    for poly in getattr(geom, 'geoms', [geom]):
        for i, ring in enumerate([poly.exterior, *poly.interiors]):
            if ring.length < 14:
                continue
            n = max(8, round(ring.length / 4))
            pts = [ring.interpolate(k / n, normalized=True) for k in range(n)]
            pts = [(p.x + wob(p.x, p.y, 0), p.y + wob(p.x, p.y, 2)) for p in pts]
            area = sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(pts, pts[1:] + pts[:1]))
            # y flips below, so outer edges end up clockwise as TrueType wants
            if (area < 0) == (i == 0):
                pts.reverse()
            yield pts


def build():
    glyphs, metrics, cmap, order = {}, {}, {}, ['.notdef', 'space']
    empty = TTGlyphPen(None).glyph()
    glyphs['.notdef'] = glyphs['space'] = empty
    metrics['.notdef'] = metrics['space'] = (250, 0)
    cmap[32] = cmap[160] = 'space'

    def add(ch, geom, w, stroke):
        name = 'uni%04X' % ord(ch)
        pen, left = TTGlyphPen(None), stroke / 2 + GAP / 2
        for pts in contours(geom, ord(ch)):
            q = [(round((x + left) * SCALE), round((BASE - y) * SCALE)) for x, y in pts]
            pen.qCurveTo(*q, None); pen.closePath()
        g = pen.glyph(); order.append(name); glyphs[name] = g
        g.recalcBounds({})
        metrics[name] = (round((w + stroke + GAP) * SCALE), g.xMin)
        cmap[ord(ch)] = name
        if ch.lower() != ch:
            cmap[ord(ch.lower())] = name

    for ch, (w, d) in GLYPHS.items():
        s = THIN.get(ch, STROKE)
        add(ch, shape(d, s), w, s)
    for ch, spec in ACCENTED.items():
        base, mark = spec.split(); w, d = GLYPHS[base]; c = w / 2
        m = MARKS[mark].format(a=c - 4, b=c + 8, c=c, l=c - 14, r=c + 14, l2=c - 6)
        add(ch, unary_union([shape(d, STROKE), shape(m, 17)]), w, STROKE)
    cmap[0x2019] = cmap[0x2018] = cmap[ord("'")]
    cmap[0x201C] = cmap[0x201D] = cmap[ord('"')]

    fb = FontBuilder(1000, isTTF=True)
    fb.setupGlyphOrder(order); fb.setupCharacterMap(cmap); fb.setupGlyf(glyphs)
    fb.setupHorizontalMetrics(metrics)
    fb.setupHorizontalHeader(ascent=860, descent=-140)
    fb.setupNameTable({'familyName': 'Carnival Paint', 'styleName': 'Regular'})
    fb.setupOS2(sTypoAscender=860, sTypoDescender=-140, sTypoLineGap=0, usWinAscent=1000, usWinDescent=240, sCapHeight=720, sxHeight=720)
    fb.setupPost()
    fb.font.flavor = 'woff2'
    out = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'carnival-paint.woff2')
    fb.save(out)
    print(out, os.path.getsize(out), 'bytes,', len(order), 'glyphs')


build()
