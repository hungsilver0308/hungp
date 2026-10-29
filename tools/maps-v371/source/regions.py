"""Original Region_C data (play.htz.vn) for the hungp map windows.

region(path, rx, ry) -> dict(barrier=uint8[32 rows,16 cols] shape (0 free,1 full,2-5 half) or None,
                             ground=int tile count, raw=bytes) or None when the region file does not exist.
Cells are stored column-major (x*32+y); the barrier shape is the high nibble of the first byte.
"""
import json, struct, numpy as np, os
ROOT = os.path.dirname(os.path.abspath(__file__))
IDX = json.load(open(os.path.join(ROOT, 'res/index.json')))

def key(path, rx, ry):
    return ('\\maps\\' + path + '\\v_%03d\\%03d_Region_C.dat' % (ry, rx)).encode('gbk').decode('latin1')

def raw(path, rx, ry):
    f = IDX.get(key(path, rx, ry))
    return open(os.path.join(ROOT, 'res', f), 'rb').read() if f else None

def region(path, rx, ry):
    d = raw(path, rx, ry)
    if d is None or len(d) < 52:
        return None
    h = struct.unpack_from('<13I', d, 0)
    barrier = None
    if h[2] == 2048:
        cells = np.frombuffer(d, np.uint32, 512, 52 + h[1])
        barrier = ((cells & 0xff) >> 4).astype(np.uint8).reshape(16, 32).T  # [y][x]
    goff = 52 + h[9]; glen = h[10]
    ground = 0
    if glen >= 12:
        ground = struct.unpack_from('<I', d, goff)[0]
    return dict(barrier=barrier, ground=ground, h=h, raw=d)

def expand(s):
    """32x16 px cells -> 8x8 px grid (4 x 2 sub cells), half cells by their diagonal."""
    H, W = s.shape
    g = np.zeros((H * 2, W * 4), bool)
    for sy in range(2):
        for sx in range(4):
            A = sx * 8 + 4; B = sy * 16 + 8; v = (s == 0)
            for c, hit in {2: A + B <= 32, 3: A >= B, 4: A <= B, 5: A + B >= 32}.items():
                if not hit:
                    v |= (s == c)
            g[sy::2, sx::4] = v
    return g
