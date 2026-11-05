"""v483: open blocked cells that show only flat ground (ground tiles, grass/flower decals, roads) in the
background and carry no object, stone, tree, wall or house art; away from houses and walls (3 cells) small stones and
bushes covering at most a quarter of a cell are also passable. Opened pieces under 150 cells are ignored;
works on out/MAP/nav_orig.json (after tree_open.py); run connect_new.py afterwards so every area is joined to the main one. Usage: python3 open_flat.py MAP"""
import sys, json, numpy as np, render, build_nav
from PIL import Image
from scipy import ndimage
k = sys.argv[1]; info = json.load(open('info.json')); render.INFO[k] = info[k]; render.FILL_MISSING = True
orig = render.records
def flat(*a, **kw):
    t, c, o = orig(*a, **kw)
    return t, [x for x in c if any(s.encode('gbk') in x[0] for s in ['花花草草', '道路', 'wide_road'])], []
render.records = flat
g = np.array(render.render(k, 0, 0, 7, 7)).astype(int); render.records = orig
f = np.array(Image.open('out/%s/bg.jpg' % k).convert('RGB')).astype(int)
cov = (np.abs(g - f).sum(2) > 40).reshape(448, 8, 448, 8).mean((1, 3))
nav = json.load(open('out/%s/nav_orig.json' % k)); n = build_nav.unrle(nav['ok'], 448 * 448).reshape(448, 448)
import connect_new
def built(*a, **kw):  # cover art of houses, walls and gates
    t, c, o = orig(*a, **kw)
    return [], [x for x in c if any(s.encode('gbk') in x[0] for s in ['墙', '房屋', '牌坊', '门', '建筑', 'house', 'building'])], []
render.records = built
B = np.array(render.render(k, 0, 0, 7, 7, layers=('covers',))).sum(2) > 0; render.records = orig
hw = ndimage.binary_dilation(connect_new.coverage(k) | (B.reshape(448, 8, 448, 8).mean((1, 3)) > 0.2), iterations=3)  # houses, walls, gates (not trees, grass, stones)
cand = (n == 0) & (~ndimage.binary_dilation(cov > 0.08, iterations=1) | ((cov <= 0.25) & ~hw))
lab, m = ndimage.label(cand); sz = ndimage.sum(cand, lab, range(1, m + 1))
new = (n == 1) | np.isin(lab, 1 + np.where(sz >= 150)[0])
# areas the player asked to clear completely (fences, log piles, small stones), map px centre and radius
FORCE = {'59': [((1100, 760), 330), ((280, 2980), 280)]}
yy, xx = np.mgrid[0:448, 0:448] * 8 + 4
for (cx, cy), r in FORCE.get(k, []): new |= (xx - cx) ** 2 + (yy - cy) ** 2 <= r * r
ok = new.astype(np.uint8)
nav['ok'] = build_nav.rle(ok.reshape(-1)); json.dump(nav, open('out/%s/nav_orig.json' % k, 'w'))
print(json.dumps({'map': k, 'opened': int(ok.sum() - (n & ok).sum()), 'walk': round(float(ok.mean()), 3)}))
