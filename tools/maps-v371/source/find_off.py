"""Find the window offset of maps whose hungp grid predates the native nav (old JMO 32x16 cells)."""
import json, base64, numpy as np, sys
from regions import region
info = json.load(open('info.json')); old = json.load(open('oldjmo.json')); res = {}
for mid in sys.argv[1:]:
    m = info[mid]; L, T, R, B = m['rect']; o = old[mid]
    bits = np.unpackbits(np.frombuffer(base64.b64decode(o['obs']), np.uint8), bitorder='little')[:o['gw'] * o['gh']]
    ob = bits.reshape(o['gh'], o['gw']).astype(bool)  # True = blocked, 224 rows x 112 cols
    W, H = R - L + 1, B - T + 1
    full = np.ones((H * 32, W * 16), np.int8) * -1
    for y in range(H):
        for x in range(W):
            r = region(m['path'], L + x, T + y)
            if r is None: continue
            s = r['barrier'] if r['barrier'] is not None else np.zeros((32, 16), np.uint8)
            full[y * 32:(y + 1) * 32, x * 16:(x + 1) * 16] = (s != 0)
    best = []
    for oy in range(0, max(1, H - 6)):
        for ox in range(0, max(1, W - 6)):
            c = full[oy * 32:oy * 32 + 224, ox * 16:ox * 16 + 112]
            if c.shape != ob.shape: continue
            known = c >= 0
            if known.sum() < 1000: continue
            agree = ((c == 1) == ob)[known].mean()
            best.append((round(float(agree), 4), ox, oy, round(float(known.mean()), 2)))
    best.sort(reverse=True); print(mid, best[:4]); res[mid] = [best[0][1] * 512, best[0][2] * 512]
json.dump(res, open('offsets.json', 'w'))
