"""Walk grids of the hungp maps from the original Region_C barriers of play.htz.vn.

Each hungp map shows a 3584 x 3584 px window (7 x 7 regions) of the original scene at `off`.
Grid: 448 x 448 cells of 8 px. A cell is walkable when the original barrier is free there and the
region exists and has ground (regions without ground or without a file are outside the scene).
Writes out/nav.json {id: {..., ok: rle}} and out/report.json (difference to the current grid).
"""
import json, base64, sys, os, numpy as np, subprocess
from scipy import ndimage
from regions import region, expand

info = json.load(open('info.json'))
cur = json.loads(subprocess.check_output(['node', '-e', "global.window={};require('/home/claude/full/js/nav-v278.js');console.log(JSON.stringify(window.JMO_V278))"]))
extra = json.load(open('offsets.json')) if os.path.exists('offsets.json') else {}

def rle(a):
    a = a.ravel().astype(np.uint8); edges = np.r_[0, np.flatnonzero(a[1:] != a[:-1]) + 1, len(a)]; b = bytearray()
    for i, j in zip(edges[:-1], edges[1:]):
        b.append(int(a[i])); v = int(j - i)
        while v >= 128:
            b.append((v & 127) | 128); v >>= 7
        b.append(v)
    return base64.b64encode(bytes(b)).decode()

def unrle(t, n):
    b = base64.b64decode(t); out = np.zeros(n, np.uint8); i = 0; p = 0
    while i < len(b):
        v = b[i]; i += 1; cnt = 0; sh = 0
        while True:
            c = b[i]; i += 1; cnt |= (c & 127) << sh; sh += 7
            if c < 128: break
        out[p:p + cnt] = v; p += cnt
    return out

def build(mid):
    m = info[mid]; off = (cur.get(mid) or {}).get('off') or extra.get(mid)
    if not off: return None
    L, T, R, B = m['rect']; ox, oy = off[0] // 512, off[1] // 512
    G = np.zeros((448, 448), bool); stats = dict(missing=0, nobarrier=0, noground=0)
    for j in range(7):
        for i in range(7):
            rx, ry = L + ox + i, T + oy + j
            r = region(m['path'], rx, ry) if (L <= rx <= R and T <= ry <= B) else None
            if r is None: stats['missing'] += 1; continue
            if r['barrier'] is None: stats['nobarrier'] += 1; s = np.zeros((32, 16), np.uint8)
            else: s = r['barrier']
            G[j * 64:(j + 1) * 64, i * 64:(i + 1) * 64] = expand(s)
    return G, off, stats

if __name__ == '__main__':
    ids = sys.argv[1:] or list(info)
    out = {}; rep = {}
    os.makedirs('out', exist_ok=True)
    for mid in ids:
        res = build(mid)
        if res is None: rep[mid] = 'no offset'; print(mid, 'no offset'); continue
        G, off, st = res
        lab, n = ndimage.label(G, structure=np.ones((3, 3))); sz = np.bincount(lab.ravel()); sz[0] = 0
        main = lab == sz.argmax()
        r = dict(st, walk=round(float(main.mean()), 3), comps=int(n))
        if mid in cur:
            c = cur[mid]; old = unrle(c['ok'], c['gw'] * c['gh']).reshape(c['gh'], c['gw']).astype(bool)
            r.update(old=round(float(old.mean()), 3), gained=round(float((G & ~old).mean()), 4), lost=round(float((old & ~G).mean()), 4))
        rep[mid] = r; print(mid, r, flush=True)
        o = dict(w=3584, h=3584, gw=448, gh=448, cw=8, ch=8, native=1, ok=rle(G), off=off)
        if mid in cur and cur[mid].get('occ'): o['occ'] = cur[mid]['occ']
        out[mid] = o
    json.dump(out, open('out/nav.json', 'w'), separators=(',', ':'))
    json.dump(rep, open('out/report.json', 'w'), indent=1)
