"""Candidate 7x7 windows of Điểm Thương sơn (167) whose regions all exist with ground (image fully renderable)."""
import json, numpy as np
from scipy import ndimage
from regions import region, expand
from scene import ground, objects
def content(r):
    t, c = ground(r['raw'])
    return sum(1 for n, *_ in t if b'RegionTileDefault' not in n) + len(c) + 4 * len(objects(r['raw']))
info = json.load(open('info.json')); import sys; MID = sys.argv[1]; m = info[MID]; L, T, R, B = m['rect']
W, H = R - L + 1, B - T + 1
has = np.zeros((H, W), bool); bar = {}
for y in range(H):
    for x in range(W):
        r = region(m['path'], L + x, T + y)
        if r is not None and content(r) >= 40:
            has[y, x] = True
            bar[(x, y)] = expand(r['barrier'] if r['barrier'] is not None else np.zeros((32, 16), np.uint8))
print('regions with ground', int(has.sum()), 'of', W * H)
cands = []
for oy in range(H - 6):
    for ox in range(W - 6):
        # the window and a one-region ring (objects reaching in) must exist
        if not has[oy:oy + 7, ox:ox + 7].all(): continue
        ring = has[max(0, oy - 1):oy + 8, max(0, ox - 1):ox + 8].mean()
        G = np.zeros((448, 448), bool)
        for j in range(7):
            for i in range(7):
                G[j * 64:(j + 1) * 64, i * 64:(i + 1) * 64] = bar[(ox + i, oy + j)]
        lab, n = ndimage.label(G, structure=np.ones((3, 3))); sz = np.bincount(lab.ravel()); sz[0] = 0
        big = sz.max() / G.size; rest = (sz.sum() - sz.max()) / G.size
        cands.append(dict(ox=ox, oy=oy, walk=round(float(big), 3), cutoff=round(float(rest), 3), free=round(float(G.mean()), 3), ring=round(float(ring), 2)))
cands.sort(key=lambda c: -(c['walk'] - 2 * c['cutoff']))
json.dump(cands, open('cand%s.json' % MID, 'w'))
for c in cands[:15]: print(c)
off = json.load(open('offsets.json')).get(MID) or (info[MID].get('off')); print('current', off, [c for c in cands if off and c['ox'] == off[0] // 512 and c['oy'] == off[1] // 512])
