"""Render original map regions (ground tiles, ground covers, objects) from play.htz.vn sprites.

render(mid, i0, j0, i1, j1) -> RGB image of window regions [i0,i1) x [j0,j1) (512 px each), drawn with
margins so objects that reach in from neighbour regions are included.
Sprites come from sprites/index.json (resLoad results); call need(mid, ...) to list missing sprite paths.
"""
import json, os, sys, math, numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import sprsafe
from regions import raw
from scene import ground, objects

ROOT = os.path.dirname(os.path.abspath(__file__))
INFO = json.load(open(os.path.join(ROOT, 'info.json')))
_spr_idx = None
FILL_MISSING = False
_spr_cache = {}

def spr_index():
    global _spr_idx
    p = os.path.join(ROOT, 'sprites/index.json')
    _spr_idx = json.load(open(p)) if os.path.exists(p) else {}
    return _spr_idx

def sprite(name):
    if name in _spr_cache: return _spr_cache[name]
    idx = _spr_idx if _spr_idx is not None else spr_index()
    f = idx.get(name.decode('latin1'))
    s = sprsafe.frames(open(os.path.join(ROOT, 'sprites', f), 'rb').read()) if f else None
    _spr_cache[name] = s
    return s

def records(mid, i0, j0, i1, j1, margin=1):
    m = INFO[mid]; L, T, R, B = m['rect']; off = m.get('off') or json.load(open(os.path.join(ROOT, 'offsets.json'))).get(mid)
    ox, oy = off[0] // 512, off[1] // 512
    tiles = []; covers = []; objs = []
    for j in range(j0 - margin, j1 + margin):
        for i in range(i0 - margin, i1 + margin):
            rx, ry = L + ox + i, T + oy + j
            if not (L <= rx <= R and T <= ry <= B): continue
            d = raw(m['path'], rx, ry)
            if d is None:
                # region without a file inside the window (pits of caves): ground borrowed from the neighbours
                if i0 <= i < i1 and j0 <= j < j1 and FILL_MISSING:
                    for y in range(0, 512, 64):
                        for x in range(0, 512, 64):
                            rep = _neighbour_tile(m['path'], rx, ry, x, y)
                            if rep: tiles.append((rep[0], rep[1], (i - i0) * 512 + x, (j - j0) * 512 + y))
                continue
            t, c = ground(d)
            if i0 <= i < i1 and j0 <= j < j1:
                seen = set()
                for (n, f, x, y) in t:
                    if b'RegionTileDefault' in n:  # empty ground of the original: borrow the tile of a neighbour region
                        rep = _neighbour_tile(m['path'], rx, ry, x, y)
                        if rep: n, f = rep
                    seen.add((x, y))
                    tiles.append((n, f, (i - i0) * 512 + x, (j - j0) * 512 + y))
                if FILL_MISSING:  # positions without any ground tile
                    for y in range(0, 512, 64):
                        for x in range(0, 512, 64):
                            if (x, y) in seen: continue
                            rep = _neighbour_tile(m['path'], rx, ry, x, y)
                            if rep: tiles.append((rep[0], rep[1], (i - i0) * 512 + x, (j - j0) * 512 + y))
            ax = (L + ox + i0) * 512 + (m.get('shift') or [0, 0])[0]; ay = (T + oy + j0) * 512 + (m.get('shift') or [0, 0])[1]
            for (n, f, x, y, *ly) in c: covers.append((n, f, x - ax, y - ay, ly[0] if ly else 0))
            for o in objects(d):
                objs.append(dict(o, ax=ax, ay=ay))
    return tiles, covers, objs

def _neighbour_tile(path, rx, ry, x, y):
    for r in range(1, 6):
        for dx, dy in [(-r, 0), (0, -r), (r, 0), (0, r), (-r, -r), (r, -r), (-r, r), (r, r)]:
            d = raw(path, rx + dx, ry + dy)
            if d is None: continue
            for (n, f, tx, ty) in ground(d)[0]:
                if tx == x and ty == y and b'RegionTileDefault' not in n: return n, f
    return None

def need(mid, i0, j0, i1, j1):
    tiles, covers, objs = records(mid, i0, j0, i1, j1)
    names = {n for n, *_ in tiles} | {n for n, *_ in covers} | {o['name'] for o in objs}
    idx = spr_index()
    return sorted(n.decode('latin1') for n in names if n.decode('latin1') not in idx)

def paste(canvas, img, x, y):
    H, W = canvas.shape[:2]; h, w = img.shape[:2]
    x0, y0 = max(0, x), max(0, y); x1, y1 = min(W, x + w), min(H, y + h)
    if x1 <= x0 or y1 <= y0: return
    src = img[y0 - y:y1 - y, x0 - x:x1 - x].astype(np.float32); a = src[:, :, 3:4] / 255.0
    dst = canvas[y0:y1, x0:x1]
    dst[:] = dst * (1 - a) + src[:, :, :3] * a

S3 = math.sqrt(3) / 2

def render(mid, i0, j0, i1, j1, layers=('ground', 'covers', 'objects'), obj_mode=0):
    tiles, covers, objs = records(mid, i0, j0, i1, j1)
    W, H = (i1 - i0) * 512, (j1 - j0) * 512
    canvas = np.zeros((H, W, 3), np.float32)
    if 'ground' in layers:
        for n, f, x, y in tiles:
            s = sprite(n)
            if not s or f >= len(s['frames']) or s['frames'][f]['img'] is None: continue
            fr = s['frames'][f]; paste(canvas, fr['img'], int(x + fr['x']), int(y + fr['y']))
    if 'covers' in layers:
        for n, f, x, y, *_ in sorted(covers, key=lambda c: c[4]):  # v770: the original draws covers by layer
            s = sprite(n)
            if not s or f >= len(s['frames']) or s['frames'][f]['img'] is None: continue
            fr = s['frames'][f]; paste(canvas, fr['img'], int(round(x - s['cx'] + fr['x'])), int(round(y - s['cy'] + fr['y'])))
    if 'objects' in layers:
        for o in sorted(objs, key=lambda o: o['anchor'][1]):
            s = sprite(o['name'])
            if not s or o['frame'] >= len(s['frames']) or s['frames'][o['frame']]['img'] is None: continue
            fr = s['frames'][o['frame']]
            xs = [p[0] - o['ax'] for p in o['points']]; ys = [p[1] / 2 - p[2] * S3 - o['ay'] for p in o['points']]
            if obj_mode == 0:  # sprite placed at the authored rectangle's top-left
                paste(canvas, fr['img'], int(round(min(xs))), int(round(min(ys))))
            else:  # sprite centre on the anchor
                ax = o['anchor'][0] - o['ax']; ay = o['anchor'][1] / 2 - o['anchor'][2] * S3 - o['ay']
                paste(canvas, fr['img'], int(round(ax - s['cx'] + fr['x'])), int(round(ay - s['cy'] + fr['y'])))
    return Image.fromarray(np.clip(canvas, 0, 255).astype(np.uint8))
