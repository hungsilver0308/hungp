"""v492: walk grid with relaxed blocking, from the original barrier (out/K/nav_orig0.json, or nav.json of make_map).
Blocked stays blocked only where the original barrier blocks AND a large solid sprite is drawn there (houses, walls, gates,
big rocks, fallen trunks, stone piles: any non-tree sprite of at least SMALL opaque pixels, from objects and ground covers),
or where deep water lies (water areas of at least WATER cells). Grass, flowers, small stones, shallow puddles and other small
details are passable. Trees, bushes and bamboo block only a small ellipse at the root. Isolated blocked specks are removed.
Writes out/K/nav_orig.json for connect_new.py (which joins every area to the main one)."""
import json, sys, os, numpy as np
from PIL import Image
from scipy import ndimage as nd
import render
from render import records, sprite, S3
from build_nav import unrle, rle
G_ = lambda *w: [t.encode('gbk') for t in w]
TREE = G_('树', '森林', '松', '竹', '灌木'); DECO = G_('草', '花'); SOLID = G_('房屋', '民居', '建筑', '墙', '门', '牌坊', '桥', '栏', '围', 'house', 'House', 'HOUSE')
SMALL = 2500; WATER = 150
def run(k):
    info = json.load(open('info.json')); render.INFO[k] = info[k]
    src = 'out/%s/nav_orig0.json' % k
    if not os.path.exists(src): import shutil; shutil.copy('out/%s/nav.json' % k, src)  # fresh make_map output
    nav = json.load(open(src)); G0 = unrle(nav['ok'], 448 * 448).reshape(448, 448).astype(bool)
    _, covers, objs = records(k, 0, 0, 7, 7)
    items = []
    for o in objs:
        s = sprite(o['name'])
        if not s or o['frame'] >= len(s['frames']) or s['frames'][o['frame']]['img'] is None: continue
        xs = [p[0] - o['ax'] for p in o['points']]; ys = [p[1] / 2 - p[2] * S3 - o['ay'] for p in o['points']]
        items.append((o['name'], s['frames'][o['frame']]['img'], int(round(min(xs))), int(round(min(ys)))))
    for n, f, x, y in covers:
        s = sprite(n)
        if not s or f >= len(s['frames']) or s['frames'][f]['img'] is None: continue
        fr = s['frames'][f]; items.append((n, fr['img'], int(round(x - s['cx'] + fr['x'])), int(round(y - s['cy'] + fr['y']))))
    C = np.zeros((3584, 3584), bool); roots = []
    for n, img, x, y in items:
        A = img[:, :, 3] > 40; h, w = A.shape
        tree = any(t in n for t in TREE) and '树桩'.encode('gbk') not in n
        if tree:
            cols = A[:, w // 3:2 * w // 3]; rows = np.nonzero(cols.any(1))[0]
            if len(rows) and h > 40:
                ry = y + rows.max(); cx = np.nonzero(cols[rows.max()])[0]; roots.append((x + w // 3 + int(cx.mean()), ry))
            continue
        if any(t in n for t in DECO): continue
        if A.sum() < SMALL and not any(t in n for t in SOLID): continue
        x0, y0 = max(0, x), max(0, y); x1, y1 = min(3584, x + w), min(3584, y + h)
        if x1 > x0 and y1 > y0: C[y0:y1, x0:x1] |= A[y0 - y:y1 - y, x0 - x:x1 - x]
    big = nd.binary_dilation(C.reshape(448, 8, 448, 8).mean((1, 3)) > .2, iterations=1)
    rgb = np.asarray(Image.open('out/%s/bg.jpg' % k).convert('RGB').resize((448, 448), Image.BOX)).astype(float)
    R_, Gc, B_ = rgb[..., 0], rgb[..., 1], rgb[..., 2]; void = rgb.mean(2) < 10
    water = (Gc - R_ >= 14) & (B_ - R_ >= 6) & (Gc - B_ >= 3) & (Gc - B_ <= 28) & (Gc > 70)
    water = nd.binary_closing(nd.binary_opening(water, np.ones((2, 2))), np.ones((3, 3)))
    lw, nw = nd.label(water); sw = np.bincount(lw.ravel()); sw[0] = 0
    deep = np.isin(lw, np.flatnonzero(sw >= WATER))
    block = (~G0 & (big | void)) | deep
    lb, nb = nd.label(block); sb = np.bincount(lb.ravel()); sb[0] = 0
    block &= ~np.isin(lb, np.flatnonzero(sb < 6))  # specks
    yy, xx = np.mgrid[0:448, 0:448] * 8 + 4; Rm = np.zeros_like(block)
    for rx, ry in roots:
        if 0 <= rx < 3584 and 0 <= ry < 3584:
            y0, y1 = max(0, (ry - 10) // 8), min(448, (ry + 10) // 8 + 1); x0, x1 = max(0, (rx - 16) // 8), min(448, (rx + 16) // 8 + 1)
            sl = (slice(y0, y1), slice(x0, x1)); Rm[sl] |= ((xx[sl] - rx) / 14.0) ** 2 + ((yy[sl] - ry + 2) / 7.0) ** 2 <= 1
    G = ~(block | Rm)
    nav['ok'] = rle(G); json.dump(nav, open('out/%s/nav_orig.json' % k, 'w'), separators=(',', ':'))
    return dict(map=k, orig=round(float(G0.mean()), 3), walk=round(float(G.mean()), 3), roots=len(roots), deep=int(deep.sum()))
if __name__ == '__main__':
    for k in sys.argv[1:]: print(json.dumps(run(k)))
