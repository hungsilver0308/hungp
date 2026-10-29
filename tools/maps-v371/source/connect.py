"""Join the large walkable areas of a map window that the original scene connects outside the window.

The game keeps only the largest connected area of a grid. In a 3584 px window the roads and woods of a field map
can be separate areas (they meet outside the window), so a player could stand in one of them with no way out.
connect(G, min_cells) opens the narrowest crossing (fewest blocked cells, 3 cells wide) from the largest area to
every other area of at least min_cells, largest first. Original barriers are kept everywhere else.
"""
import numpy as np, heapq
from scipy import ndimage

def connect(G, min_cells=8000):
    G = G.copy(); opened = 0; joined = []
    while True:
        lab, n = ndimage.label(G, structure=np.ones((3, 3))); sz = np.bincount(lab.ravel()); sz[0] = 0
        main = sz.argmax()
        others = [k for k in np.argsort(-sz) if k != main and sz[k] >= min_cells]
        if not others: break
        H, W = G.shape
        # 0-1 Dijkstra from the main area: entering a blocked cell costs 1, a free cell 0
        dist = np.full(G.shape, 1 << 30, np.int32); prev = np.full(G.shape, -1, np.int64)
        dq = []
        ys, xs = np.nonzero(lab == main)
        for y, x in zip(ys, xs): dist[y, x] = 0; heapq.heappush(dq, (0, int(y), int(x)))
        target = None; tset = set(others)
        while dq:
            d, y, x = heapq.heappop(dq)
            if d > dist[y, x]: continue
            if lab[y, x] in tset: target = (y, x); break
            for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                ny, nx = y + dy, x + dx
                if 0 <= ny < H and 0 <= nx < W:
                    nd = d + (0 if G[ny, nx] else 1)
                    if nd < dist[ny, nx]: dist[ny, nx] = nd; prev[ny, nx] = y * W + x; heapq.heappush(dq, (nd, ny, nx))
        if target is None: break
        path = []; y, x = target
        while prev[y, x] >= 0:
            path.append((y, x)); p = prev[y, x]; y, x = divmod(int(p), W)
        cut = np.zeros(G.shape, bool)
        for (y, x) in path:
            if not G[y, x]: cut[y, x] = True
        cut = ndimage.binary_dilation(cut, np.ones((3, 3)))
        newly = cut & ~G; G |= cut; opened += int(newly.sum()); joined.append(int(sz[lab[target]]))
    return G, opened, joined
