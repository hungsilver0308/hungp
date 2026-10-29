"""Many small paths between the large walkable areas of a window (woods <-> roads).

Where the barrier line between two large areas is thin (a few blocked cells between free cells on both sides),
a short path 3 cells wide is opened, one every `spacing` cells along the line. Paths are straight segments from the
nearest free cell of one area to the nearest free cell of the other, so they run through the gaps of the line and
not along it. Everything else keeps the original barriers.
"""
import numpy as np
from scipy import ndimage

def open_paths(G, min_cells=8000, max_len=7, spacing=20, width=5):
    lab, n = ndimage.label(G, structure=np.ones((3, 3))); sz = np.bincount(lab.ravel()); sz[0] = 0
    big = [k for k in range(1, n + 1) if sz[k] >= min_cells]
    # distance (in cells) from each big area, and the nearest cell of it
    near = {}
    for k in big:
        d, idx = ndimage.distance_transform_edt(lab != k, return_indices=True)
        near[k] = (d, idx)
    # tree trunks: small separate blocked blobs; paths never open them
    bl, bn = ndimage.label(~G, structure=np.ones((3, 3))); bsz = np.bincount(bl.ravel()); trunk = (bsz[bl] < 160) & ~G
    G2 = G.copy(); paths = []
    for a in range(len(big)):
        for b in range(a + 1, len(big)):
            A, B = big[a], big[b]; dA, iA = near[A]; dB, iB = near[B]
            # blocked cells between both areas: the barrier line, thin where dA + dB is small
            cand = (~G) & (dA <= max_len) & (dB <= max_len) & (dA + dB <= max_len + 1)
            ys, xs = np.nonzero(cand)
            if not len(ys): continue
            order = np.argsort(dA[ys, xs] + dB[ys, xs])
            taken = []
            for o in order:
                y, x = int(ys[o]), int(xs[o])
                if any((y - ty) ** 2 + (x - tx) ** 2 < spacing ** 2 for ty, tx in taken): continue
                taken.append((y, x))
                pa = (int(iA[0][y, x]), int(iA[1][y, x])); pb = (int(iB[0][y, x]), int(iB[1][y, x]))
                L = max(abs(pa[0] - pb[0]), abs(pa[1] - pb[1]), 1)
                cut = np.zeros(G.shape, bool)
                for t in np.linspace(0, 1, L * 2 + 1):
                    cy = int(round(pa[0] + (pb[0] - pa[0]) * t)); cx = int(round(pa[1] + (pb[1] - pa[1]) * t)); cut[cy, cx] = True
                cut = ndimage.binary_dilation(cut, np.ones((width, width))) & ~trunk
                G2 |= cut; paths.append(dict(a=int(A), b=int(B), at=[x * 8 + 4, y * 8 + 4], cells=int((cut & ~G).sum())))
    return G2, paths
