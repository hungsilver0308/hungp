"""v483: open blocked cells that show only flat ground (ground tiles, grass/flower decals, roads) in the
background and carry no object, stone, tree, wall or house art. Opened pieces under 150 cells are ignored;
the result keeps only the largest connected area. Usage: python3 open_flat.py MAP"""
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
nav = json.load(open('out/%s/nav.json' % k)); n = build_nav.unrle(nav['ok'], 448 * 448).reshape(448, 448)
cand = (n == 0) & ~ndimage.binary_dilation(cov > 0.08, iterations=1)
lab, m = ndimage.label(cand); sz = ndimage.sum(cand, lab, range(1, m + 1))
new = (n == 1) | np.isin(lab, 1 + np.where(sz >= 150)[0])
L, K = ndimage.label(new); s = ndimage.sum(new, L, range(1, K + 1)); ok = (L == 1 + np.argmax(s)).astype(np.uint8)
nav['ok'] = build_nav.rle(ok.reshape(-1)); json.dump(nav, open('out/%s/nav.json' % k, 'w'))
print(json.dumps({'map': k, 'opened': int(ok.sum() - (n & ok).sum()), 'walk': round(float(ok.mean()), 3)}))
