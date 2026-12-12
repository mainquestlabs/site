"""Generates assets/topo.svg: a topographic map of the terrain the logo's M climbs.

The two summits sit exactly under the M's two peaks (the right one, with the flag,
is the higher), the M's valley is a saddle between them, and soft noise hills fill
the rest of the sheet. Contours come from a marching-squares pass, then get
smoothed and simplified so the file stays small.

    python tools/topo.py          (needs numpy only)

The page lays the route, flag and markers over this in the same 1400 x 1000 space;
see hero-map in index.html. Change SEED for a different landscape.
"""
import math
import numpy as np

W, H = 1400, 1000          # canvas, in SVG units
STEP = 3                   # heightfield resolution
SEED = 7
LEVELS = 34                # number of contour lines
INDEX_EVERY = 5            # every 5th line is an "index contour", drawn heavier

# the logo M (1024 grid) placed so its middle sits at the canvas centre
M_SCALE = 1.18
M_ORIGIN = (498.0, 540.0)  # point of the M that lands on the canvas centre
def m(x, y):
    return ((x - M_ORIGIN[0]) * M_SCALE + W / 2, (y - M_ORIGIN[1]) * M_SCALE + H / 2)

PEAK_L = m(392.4, 446.5)
PEAK_R = m(619.4, 377.8)
SADDLE = m(498.0, 606.6)

rng = np.random.default_rng(SEED)
xs = np.arange(0, W + STEP, STEP, dtype=float)
ys = np.arange(0, H + STEP, STEP, dtype=float)
X, Y = np.meshgrid(xs, ys)


def value_noise(freq, seed):
    """Smooth value noise sampled on the canvas grid."""
    r = np.random.default_rng(seed)
    gw, gh = int(W * freq) + 3, int(H * freq) + 3
    grid = r.random((gh, gw))
    fx, fy = X * freq, Y * freq
    x0, y0 = np.floor(fx).astype(int), np.floor(fy).astype(int)
    tx, ty = fx - x0, fy - y0
    sx, sy = tx * tx * (3 - 2 * tx), ty * ty * (3 - 2 * ty)
    a, b = grid[y0, x0], grid[y0, x0 + 1]
    c, d = grid[y0 + 1, x0], grid[y0 + 1, x0 + 1]
    return (a + (b - a) * sx) * (1 - sy) + (c + (d - c) * sx) * sy


def fbm(base_freq, octaves, seed):
    total, amp, norm = 0.0, 1.0, 0.0
    for o in range(octaves):
        total = total + amp * value_noise(base_freq * (2 ** o), seed + o * 13)
        norm += amp
        amp *= 0.5
    return total / norm


# domain warp so the hills look eroded rather than round
warp_x = (fbm(1 / 380, 3, SEED + 100) - 0.5) * 90
warp_y = (fbm(1 / 380, 3, SEED + 200) - 0.5) * 90
WX, WY = X + warp_x, Y + warp_y


def blob(cx, cy, sx, sy, h, angle=0.0, sharp=2.0):
    """A hill; sharp < 2 gives a steeper, more mountain-like summit."""
    ca, sa = math.cos(angle), math.sin(angle)
    dx, dy = WX - cx, WY - cy
    u = dx * ca + dy * sa
    v = -dx * sa + dy * ca
    r = np.sqrt((u / sx) ** 2 + (v / sy) ** 2)
    return h * np.exp(-(r ** sharp) / 2)


ridge_angle = math.atan2(PEAK_R[1] - PEAK_L[1], PEAK_R[0] - PEAK_L[0])
Z = (
    blob(*PEAK_R, 120, 135, 1.00, sharp=1.25)
    + blob(*PEAK_L, 100, 115, 0.74, sharp=1.25)
    + blob(*SADDLE, 150, 55, 0.20, ridge_angle)                    # the col between them
    + blob(W / 2 + 40, H / 2 + 260, 520, 170, 0.22)                 # foothills below
    + blob(170, 180, 210, 160, 0.42) + blob(1230, 820, 240, 170, 0.40)  # distant hills
    + blob(1250, 170, 170, 150, 0.30) + blob(210, 860, 190, 150, 0.28)
    + (fbm(1 / 260, 4, SEED) - 0.5) * 0.30
)


def marching_squares(Z, level):
    """Return line segments (in canvas units) where Z crosses level."""
    segs = []
    b = Z > level
    rows, cols = Z.shape
    case = (b[:-1, :-1].astype(int) * 8 + b[:-1, 1:].astype(int) * 4
            + b[1:, 1:].astype(int) * 2 + b[1:, :-1].astype(int))
    for i, j in zip(*np.nonzero((case > 0) & (case < 15))):
        z_tl, z_tr, z_br, z_bl = Z[i, j], Z[i, j + 1], Z[i + 1, j + 1], Z[i + 1, j]
        x0, y0 = j * STEP, i * STEP

        def lerp(za, zb):
            return (level - za) / (zb - za)
        top = (x0 + STEP * lerp(z_tl, z_tr), y0)
        right = (x0 + STEP, y0 + STEP * lerp(z_tr, z_br))
        bottom = (x0 + STEP * lerp(z_bl, z_br), y0 + STEP)
        left = (x0, y0 + STEP * lerp(z_tl, z_bl))
        c = case[i, j]
        table = {
            1: [(left, bottom)], 2: [(bottom, right)], 3: [(left, right)],
            4: [(top, right)], 6: [(top, bottom)], 7: [(left, top)],
            8: [(left, top)], 9: [(top, bottom)], 11: [(top, right)],
            12: [(left, right)], 13: [(bottom, right)], 14: [(left, bottom)],
            5: [(left, top), (bottom, right)], 10: [(top, right), (left, bottom)],
        }
        segs.extend(table[c])
    return segs


def chain(segs):
    """Join segments into polylines."""
    key = lambda p: (round(p[0], 3), round(p[1], 3))
    ends = {}
    for s in segs:
        for p in s:
            ends.setdefault(key(p), []).append(s)
    used, lines = set(), []
    for s in segs:
        if id(s) in used:
            continue
        used.add(id(s))
        line = [s[0], s[1]]
        for forward in (True, False):
            while True:
                tip = line[-1] if forward else line[0]
                nxt = None
                for cand in ends.get(key(tip), []):
                    if id(cand) not in used:
                        nxt = cand
                        break
                if nxt is None:
                    break
                used.add(id(nxt))
                other = nxt[1] if key(nxt[0]) == key(tip) else nxt[0]
                if forward:
                    line.append(other)
                else:
                    line.insert(0, other)
        lines.append(line)
    return lines


def chaikin(pts, closed, n=2):
    for _ in range(n):
        out = [] if closed else [pts[0]]
        rng_ = range(len(pts)) if closed else range(len(pts) - 1)
        for k in rng_:
            p, q = pts[k], pts[(k + 1) % len(pts)]
            out.append((0.75 * p[0] + 0.25 * q[0], 0.75 * p[1] + 0.25 * q[1]))
            out.append((0.25 * p[0] + 0.75 * q[0], 0.25 * p[1] + 0.75 * q[1]))
        if not closed:
            out.append(pts[-1])
        pts = out
    return pts


def rdp(pts, eps):
    if len(pts) < 3:
        return pts
    ax, ay = pts[0]
    bx, by = pts[-1]
    abx, aby = bx - ax, by - ay
    n = math.hypot(abx, aby)
    if n < 1e-6:   # closed ring: measure from the start point instead
        d = [math.hypot(px - ax, py - ay) for px, py in pts[1:-1]]
    else:
        d = [abs(abx * (py - ay) - aby * (px - ax)) / n for px, py in pts[1:-1]]
    k = int(np.argmax(d)) + 1
    if d[k - 1] > eps:
        return rdp(pts[: k + 1], eps)[:-1] + rdp(pts[k:], eps)
    return [pts[0], pts[-1]]


def to_path(pts, closed):
    f = lambda v: f"{v:.0f}"
    d = f"M{f(pts[0][0])} {f(pts[0][1])}" + "".join(
        f"L{f(x)} {f(y)}" for x, y in pts[1:])
    return d + ("Z" if closed else "")


lo, hi = float(Z.min()), float(Z.max())
levels = np.linspace(lo, hi, LEVELS + 2)[1:-1]
minor, index = [], []
for n, lv in enumerate(levels):
    for line in chain(marching_squares(Z, lv)):
        if len(line) < 6:
            continue
        closed = math.dist(line[0], line[-1]) < STEP * 1.5
        pts = chaikin(line, closed, 3)
        pts = rdp(pts, 0.8)
        if len(pts) < 3:
            continue
        (index if n % INDEX_EVERY == INDEX_EVERY - 1 else minor).append(to_path(pts, closed))

svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" fill="none" stroke-linejoin="round" stroke-linecap="round">
<defs><linearGradient id="t" x1="0" y1="0" x2="{W}" y2="{H}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#7c4dff"/><stop offset=".55" stop-color="#b14bf0"/><stop offset="1" stop-color="#ff4f8f"/></linearGradient></defs>
<g stroke="url(#t)" stroke-width="1" opacity=".34"><path d="{"".join(minor)}"/></g>
<g stroke="url(#t)" stroke-width="1.6" opacity=".62"><path d="{"".join(index)}"/></g>
</svg>
'''
with open("assets/topo.svg", "w", encoding="utf-8") as fh:
    fh.write(svg)

print(f"assets/topo.svg: {len(minor)} minor + {len(index)} index contours, {len(svg) / 1024:.1f} KB")
print("route points:", [tuple(round(v, 1) for v in m(*p)) for p in
      [(251.6, 721), (392.4, 446.5), (498, 606.6), (619.4, 377.8), (744.4, 721)]])
print("flag pole top:", tuple(round(v, 1) for v in m(619.4, 242.3)))
