"""Scene records of an original Region_C file (layout as read by jxhungp tools/native-map-source.py).

ground(d) -> (tiles, covers): tiles [(name, frame, x, y)] in region image px (x*32, y*32);
                              covers [(name, frame, x, y)] scene x, image y (scene y / 2), absolute.
objects(d) -> [(name, frame, points, anchor, depth, kind)] scene coordinates, absolute.
"""
import struct, math

def _name(b):
    return b.split(b'\0')[0]

def ground(d):
    h = struct.unpack_from('<13I', d, 0)
    goff = 52 + h[9]; glen = h[10]
    g = d[goff:goff + glen]; tiles = []; covers = []
    if len(g) < 12:
        return tiles, covers
    nt, nc, _ = struct.unpack_from('<3I', g); p = 12
    for _ in range(nt):
        x, y, frame, length = struct.unpack_from('<4H', g, p); name = g[p + 8:p + 8 + length]; p += 8 + length
        tiles.append((_name(name), frame, x * 32, y * 32))
    for i in range(nc):
        r = g[p + i * 146:p + (i + 1) * 146]
        if len(r) < 146: break
        x, y = struct.unpack_from('<2i', r); frame = struct.unpack_from('<H', r, 140)[0]
        covers.append((_name(r[8:136]), frame, x, y / 2, r[143]))  # v770: draw layer (1 floor, 2 raised floor...)
    return tiles, covers

def objects(d):
    h = struct.unpack_from('<13I', d, 0)
    ooff = 52 + h[11]; olen = h[12]
    body = d[ooff:ooff + olen]; out = []
    if len(body) < 16:
        return out
    n = struct.unpack_from('<I', body)[0]
    for i in range(n):
        r = body[16 + i * 228:16 + (i + 1) * 228]
        if len(r) < 228: break
        v = struct.unpack_from('<14i', r)
        points = [v[p:p + 3] for p in [1, 4, 7, 10] if v[p] or v[p + 1]]
        frame = struct.unpack_from('<H', r, 188)[0]
        anchor = struct.unpack_from('<3i', r, 196)
        out.append(dict(name=_name(r[56:184]), frame=frame, points=points, anchor=anchor, kind=v[0], v=v, raw=r))
    return out
