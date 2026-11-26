"""Build a hungp map window from the original scene (play.htz.vn data):
background jpg (3584 px), map preview webp (768 px), occlusion masks (objects in front of actors) and the walk grid.

usage: python3 make_map.py MAPID OX OY OCCID   (OX, OY in regions from the map rect's top-left)
"""
import sys, json, math, os, numpy as np
from PIL import Image
from scipy import ndimage
import render
from render import records, sprite, S3
from regions import region, expand
from build_nav import rle

mid, ox, oy, occid = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4]
SX, SY = int(sys.argv[5]), int(sys.argv[6])  # extra pixel shift (<512) inside an 8x8 render
OUT = 'out/' + mid; os.makedirs(OUT, exist_ok=True)
info = json.load(open('info.json')); m = info[mid]; L, T, R, B = m['rect']
render.INFO[mid] = dict(m, off=[ox * 512, oy * 512])
render.FILL_MISSING = os.environ.get('FILL') == '1'

# 1. background
img = render.render(mid, 0, 0, 8, 8).crop((SX, SY, SX + 3584, SY + 3584))
img.save(OUT + '/bg.jpg', quality=90, optimize=True)
img.resize((768, 768), Image.LANCZOS).save(OUT + '/preview.webp', quality=82, method=6)

# 2. walk grid from the original barriers
G = np.zeros((512, 512), bool)
for j in range(8):
    for i in range(8):
        r = region(m['path'], L + ox + i, T + oy + j)
        s = r['barrier'] if r and r['barrier'] is not None else np.zeros((32, 16), np.uint8)
        G[j * 64:(j + 1) * 64, i * 64:(i + 1) * 64] = expand(s) if r else render.FILL_MISSING
G = G[SY // 8:SY // 8 + 448, SX // 8:SX // 8 + 448]
# nothing drawn there (void of the original scene): not walkable
lum = np.asarray(img.convert('L'), np.float32).reshape(448, 8, 448, 8).mean((1, 3))
G &= lum >= 6
nav = dict(w=3584, h=3584, gw=448, gh=448, cw=8, ch=8, native=1, ok=rle(G), off=[ox * 512 + SX, oy * 512 + SY], occ=occid)

# 3. occlusion: every standing object (sprite rising above its ground line) masks actors behind its ground line
_, _, objs = records(mid, 0, 0, 8, 8)
for o in objs: o['ax'] += SX; o['ay'] += SY
pieces = {}; rows = []
for o in objs:
    s = sprite(o['name'])
    if not s or o['frame'] >= len(s['frames']) or s['frames'][o['frame']]['img'] is None: continue
    A = s['frames'][o['frame']]['img'][:, :, 3]
    xs = [p[0] - o['ax'] for p in o['points']]; ys = [p[1] / 2 - p[2] * S3 - o['ay'] for p in o['points']]
    gy = [p[1] / 2 - o['ay'] for p in o['points']]; gx = xs
    x0, y0 = int(round(min(xs))), int(round(min(ys)))
    h, w = A.shape
    # ground line: through the authored ground points (one point: horizontal)
    if len(gx) >= 2 and abs(gx[1] - gx[0]) > 1:
        pa = (gy[1] - gy[0]) / (gx[1] - gx[0]); pc = gy[0] - pa * gx[0]
    else:
        pa = 0.0; pc = max(gy)
    dep = max(gy)
    if dep - y0 < 24: continue  # flat decoration, nothing stands up
    # clip to the window
    cx0, cy0, cx1, cy1 = max(0, x0), max(0, y0), min(3584, x0 + w), min(3584, y0 + h)
    if cx1 <= cx0 or cy1 <= cy0: continue
    sub = A[cy0 - y0:cy1 - y0, cx0 - x0:cx1 - x0]
    yy, xx = np.nonzero(sub > 0)
    if not len(yy): continue
    sub = sub[yy.min():yy.max() + 1, xx.min():xx.max() + 1]; cx0 += int(xx.min()); cy0 += int(yy.min())
    key = sub.tobytes() + bytes(str(sub.shape), 'ascii')
    pid = pieces.setdefault(key, [len(pieces), sub])[0]
    rows.append([pid, cx0, cy0, round(dep, 1), round(pa, 6), 0.0, round(pc, 3)])
items = sorted(pieces.values(), key=lambda p: -p[1].shape[0])
PW = 2048; place = {}; cx = cy = rowh = 0; page = 0
for pid, A in items:
    h, w = A.shape
    if cx + w > PW: cx = 0; cy += rowh; rowh = 0
    if cy + h > 4096: page += 1; cx = cy = rowh = 0
    place[pid] = (page, cx, cy, w, h); cx += w + 1; rowh = max(rowh, h + 1)
npg = page + 1; heights = [1] * npg
for pid, (pg, x, y, w, h) in place.items(): heights[pg] = max(heights[pg], y + h)
pages = [np.zeros((heights[p], PW), np.uint8) for p in range(npg)]
for pid, A in items:
    pg, x, y, w, h = place[pid]; pages[pg][y:y + h, x:x + w] = A
out_rows = []
for r in rows:
    pg, ax, ay, w, h = place[r[0]]
    # runtime row: [page, sx, sy, w, h, x, y, depth, a, b, c]; behind when a*px+b*py+c >= actor.y (and y < depth)
    out_rows.append([int(v) if isinstance(v,(np.integer,)) else (float(v) if isinstance(v,np.floating) else v) for v in [pg, ax, ay, w, h, r[1], r[2], r[3], r[4], r[5], r[6]]])
for p in range(npg):
    rgba = np.zeros((heights[p], PW, 4), np.uint8); rgba[:, :, 3] = pages[p]
    Image.fromarray(rgba, 'RGBA').save(OUT + '/%s-%d.webp' % (occid, p), lossless=True, quality=100, method=6)
json.dump({'id': int(mid), 'version': 278, 'pages': npg, 'objects': out_rows}, open(OUT + '/%s.json' % occid, 'w'), separators=(',', ':'))
json.dump(nav, open(OUT + '/nav.json', 'w'), separators=(',', ':'))
lab, n = ndimage.label(G, structure=np.ones((3, 3))); sz = np.bincount(lab.ravel()); sz[0] = 0
print(json.dumps(dict(map=mid, off=nav['off'], walk=round(float(sz.max() / G.size), 3), occluders=len(out_rows), pieces=len(pieces), pages=npg)))
