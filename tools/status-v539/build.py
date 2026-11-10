# Builds the original JX stun-over-head effect (\spr\skill\补充\mag_spe_眩晕.spr,
# 状态图形对照表 Status50 "眩晕效果": Head, Loop) into a lossless webp strip.
import struct, json, os
from PIL import Image
D = os.path.dirname(os.path.abspath(__file__))
b = open(os.path.join(D, 'mag_spe_stun.spr'), 'rb').read()
assert b[:4] == b'SPR\0'
cw, ch, cx, cy, count, colors, dirs, interval = struct.unpack_from('<8H', b, 4)
table = 32 + colors * 3; start = table + count * 8
frames = []
for i in range(count):
    off, size = struct.unpack_from('<II', b, table + i * 8)
    pos = start + off; end = pos + size
    w, h, x, y = struct.unpack_from('<4h', b, pos); pos += 8
    px = bytearray(w * h * 4); p = 0
    while pos < end and p < w * h:
        ln, a = b[pos], b[pos + 1]; pos += 2
        for _ in range(ln):
            if a:
                c = 32 + b[pos] * 3; pos += 1
                px[p*4:p*4+4] = bytes((b[c], b[c+1], b[c+2], a))
            p += 1
    frames.append((w, h, x, y, Image.frombytes('RGBA', (w, h), bytes(px))))
left = min(f[2] for f in frames); top = min(f[3] for f in frames)
right = max(f[2] + f[0] for f in frames); bottom = max(f[3] + f[1] for f in frames)
W, H = right - left, bottom - top
strip = Image.new('RGBA', (W * count, H))
for i, (w, h, x, y, im) in enumerate(frames):
    strip.paste(im, (i * W + x - left, y - top))
out = os.path.join(D, '..', '..', 'fx', 'status-v539', 'stun.webp')
strip.save(out, 'WEBP', lossless=True)
meta = dict(n=count, w=W, h=H, ax=cx - left, ay=cy - top, canvas=[cw, ch], interval=interval, dirs=dirs)
json.dump(meta, open(os.path.join(D, 'meta.json'), 'w')); print(meta)
