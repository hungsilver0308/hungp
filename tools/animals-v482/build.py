"""v482: import ani068 (rabbits) and ani069 (deer) from the original NPC resources of play.htz.vn.
Body atlases follow img/a layout (rows = 8 source directions, columns = frames, cell = union crop of the
320x320 canvas, whole atlas packed at display density s~0.6). Standing/attack/hurt/death art already
carries its own shadow; walking uses the model's own *_wlkb.spr, packed like js/animal-shadows-v431.
Usage: python3 build.py RESDIR (RESDIR/index.json maps resLoad paths to files)."""
import sys, os, json, numpy as np
from PIL import Image, ImageFilter
sys.path.insert(0, '/home/claude/work/audit/pack'); import sprsafe
RES = sys.argv[1]; ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..'))
idx = json.load(open(os.path.join(RES, 'index.json')))
def spr(m, a):
    f = idx.get('\\spr\\npcres\\animal\\%s\\%s_%s.spr' % (m, m, a))
    return sprsafe.frames(open(os.path.join(RES, f), 'rb').read())
MS = dict(st=143, run=71, at=62, hurt=83, die=100)
SRC = dict(st='st01', run='wlk', at='at', hurt='bat', die='die')
MODELS = {'ani068': 'Thỏ trắng', 'ani069': 'Tuần Lộc'}
SIZE = {'ani069': .62}  # v490/v529: Tuần Lộc drawn the size of Hươu đốm (ani061), side-view body matched
out = dict(anim={}, shadow={}, files=[])
for m in MODELS:
    st = spr(m, 'st01'); Y = 0
    for f in st['frames']:
        if f['img'] is None: continue
        ys = np.where((f['img'][:, :, 3] == 255).any(1))[0]
        if len(ys): Y = max(Y, f['y'] + ys.max() + 1)
    Y = int(Y) - 4; X = 160; D = .6 * SIZE.get(m, 1)
    states = {}
    for act, a in SRC.items():
        s = spr(m, a); n0 = s['count'] // 8; sel = list(range(n0)) if act == 'st' else list(range(0, n0, 2))
        fr = [[s['frames'][d * n0 + k] for k in sel] for d in range(8)]
        x0 = min(f['x'] for r in fr for f in r if f['img'] is not None); y0 = min(f['y'] for r in fr for f in r if f['img'] is not None)
        x1 = max(f['x'] + f['w'] for r in fr for f in r if f['img'] is not None); y1 = max(f['y'] + f['h'] for r in fr for f in r if f['img'] is not None)
        w, h, n = x1 - x0, y1 - y0, len(sel)
        # v528: every frame is scaled on its own into an integer cell (cw x ch) at the exact place the renderer reads
        # (x = k*round(w*s), y = d*round(h*s)); resizing the whole atlas left fractional cell edges that drifted
        # between frames (jerky walk) and blended neighbouring frames (blur).
        sc = round(w * D) / w; cw, ch = round(w * sc), round(h * sc)
        A = Image.new('RGBA', (cw * n, ch * 8), (0, 0, 0, 0))
        for d in range(8):
            for k, f in enumerate(fr[d]):
                if f['img'] is None: continue
                cell = Image.new('RGBA', (w, h), (0, 0, 0, 0)); cell.alpha_composite(Image.fromarray(f['img']), (f['x'] - x0, f['y'] - y0))
                c2 = cell.resize((cw, ch), Image.LANCZOS)
                if sc < .5:  # strong reductions (Tuần Lộc) get a light unsharp mask on colour, alpha kept as is
                    r_, g_, b_, a_ = c2.split(); rgb = Image.merge('RGB', (r_, g_, b_)).filter(ImageFilter.UnsharpMask(radius=.8, percent=70, threshold=2)); c2 = Image.merge('RGBA', (*rgb.split(), a_))
                A.alpha_composite(c2, (k * cw, d * ch))
        A.save(os.path.join(ROOT, 'img/a/%s_%s.webp' % (m, act)), quality=95, method=6)
        out['files'].append('img/a/%s_%s.webp' % (m, act))
        states[act] = dict(f='%s_%s.webp' % (m, act), n=n, d=8, w=w, h=h, ax=X - x0, ay=Y - y0, ms=MS[act], s=sc, fixed=1)
        if act == 'st':  # icon: first standing frame of direction 0 at display density
            f = fr[0][0]; ic = Image.fromarray(f['img']); ic = ic.resize((max(1, round(ic.width * D)), max(1, round(ic.height * D))), Image.LANCZOS)
            ic.save(os.path.join(ROOT, 'img/m/%s.png' % m)); out['files'].append('img/m/%s.png' % m); out.setdefault('icon', {})[m] = [ic.width, ic.height]
    out['anim'][m] = states
    # shadows: walking from *_wlkb.spr; other actions keep the shadow drawn in their own art (empty cells)
    sb = spr(m, 'wlkb'); n0 = sb['count'] // 8; sel = list(range(0, n0, 2)); sc = D
    cells = []; pics = []
    for d in range(8):
        for k in sel:
            f = sb['frames'][d * n0 + k]
            if f['img'] is None: cells.append(None); continue
            im = Image.fromarray(f['img']); bb = im.getbbox()
            if not bb: cells.append(None); continue
            im = im.crop(bb); im = im.resize((max(1, round(im.width * sc)), max(1, round(im.height * sc))), Image.LANCZOS)
            pics.append((len(cells), im, ((f['x'] + bb[0] - X) * sc, (f['y'] + bb[1] - Y) * sc))); cells.append(0)
    W = 1024; x = y = rowh = 0; pos = {}
    for i, im, o in pics:
        if x + im.width > W: x = 0; y += rowh + 1; rowh = 0
        pos[i] = (x, y); x += im.width + 1; rowh = max(rowh, im.height)
    P = Image.new('RGBA', (W, y + rowh), (0, 0, 0, 0))
    for i, im, o in pics:
        P.alpha_composite(im, pos[i]); cells[i] = [0, pos[i][0], pos[i][1], im.width, im.height, round(o[0], 4), round(o[1], 4)]
    page = 'img/animal-shadows-v482/%s-0.webp' % m; os.makedirs(os.path.join(ROOT, 'img/animal-shadows-v482'), exist_ok=True)
    P.save(os.path.join(ROOT, page), quality=90, method=6); out['files'].append(page)
    sts = {act: dict(n=states[act]['n'], d=8, scale=1, frames=[None] * (states[act]['n'] * 8)) for act in states}
    sts['run']['frames'] = cells
    out['shadow'][m] = dict(pages=[page], states=sts)
out['names'] = MODELS
json.dump(out, open(os.path.join(ROOT, 'tools/animals-v482/data.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
print({m: {a: (v['w'], v['h'], v['n'], v['ax'], v['ay']) for a, v in s.items()} for m, s in out['anim'].items()})
