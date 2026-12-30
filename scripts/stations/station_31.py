"""Station 31, Tau Ceti: an exact twelve-sided drum with a clear, empty ball on its front. One unit is 25 m."""

import os, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *

r_ = random.Random(31)
st = Station(
    31,
    name="Tau Ceti",
    unit_m=25,
    **ERIDANI,
    pitch=[0.14, 0.17],
    bay=6,
    tile=5,
    glow=2.4,
    mats=dict(
        hull=dict(relief=0.03, double=True),
        grow=dict(emit=0.18, tileMix=0.1),
        steel=dict(double=True),
    ),
    nocast=["court ring", "hazard"],
    star=STARS["G"],
    sun=[44, 4],
    view=dict(
        desktop=dict(hang=66, lean=-58, roll=0, fill=0.76, cy=0.48),
        phone=dict(hang=68, lean=-30, roll=0, fill=0.52, cy=0.48),
    ),
)
W = "drum"
st.group(W, 1.9)
P = (hexc("#8f928c"), hexc("#a3a69f"), hexc("#6f726e"), hexc("#3f413f"))
# One of twelve flat sides. R is measured to the middle of the flat, and the corners stand further out
R, H = 10.0, 5.2
K = 1 / math.cos(math.radians(15))
sd = st.part("side", texel=3.2)
q = lambda r, z: (r * K, z)
prof = [
    (*q(8.9, -H + 0.35), P[2]),
    (*q(9.25, -H), P[2]),
    (*q(9.9, -H), P[1]),
    (*q(R, -H + 0.12), P[2]),
    (*q(R, -H + 1.05), P[1]),
    (*q(R - 0.06, -H + 1.10), P[3]),
    (*q(R - 0.06, -H + 1.25), P[3]),
    (*q(R, -H + 1.30), P[0]),
]
prof += [
    (*q(R, -0.75), P[0]),
    (*q(R - 0.06, -0.70), P[3]),
    (*q(R - 0.06, 0.70), P[2]),
    (*q(R, 0.75), P[3]),
    (*q(R, H - 1.30), P[0]),
    (*q(R - 0.06, H - 1.25), P[3]),
    (*q(R - 0.06, H - 1.10), P[3]),
    (*q(R, H - 1.05), P[1]),
    (*q(R, H - 0.12), P[1]),
    (*q(9.9, H), P[2]),
    (*q(9.25, H), P[1]),
    (*q(8.9, H - 0.35), P[2]),
]
sd.lathe(prof, 1, -15, 15)
FLAT = 2 * R * math.tan(math.radians(15))
for s in (-1, 1):  # square panels in exact rows, and straight ribs
    for y in (-1.75, 0, 1.75):
        sd.box((R + 0.02, y, s * 2.45), (0.10, 1.45, 2.55), P[1])
        sd.box((R + 0.07, y, s * 2.45), (0.06, 0.9, 0.5), P[2])
for y in (-1.6, 0, 1.6):
    sd.box((R, y, 0), (0.12, 1.1, 0.9), P[2])
corner = st.part("corner", texel=1.0)
corner.box((R * K - 0.03, 0, 0), (0.30, 0.42, 2 * H - 0.24), P[2])
hz = st.part("hazard", texel=1.0)  # precise stripes, just inside both edges
n = 12
for s in (-1, 1):
    for i in range(n):
        y0, y1 = [-FLAT / 2 * 0.94 + FLAT * 0.94 * (i + k) / n for k in (0, 1)]
        z0, z1 = s * (H - 0.42), s * (H - 0.82)
        d = 0.22
        f = [
            (R + 0.035, y0, z0),
            (R + 0.035, y1, z0),
            (R + 0.035, y1 + d, z1),
            (R + 0.035, y0 + d, z1),
        ]
        hz.face(f[::-s], (HAZARD, HAZARD_DARK)[i % 2])
for i in range(12):
    st.put("side", RZ(30 * i), W, ((1, 1, 1), (0.96, 0.97, 0.98), (1.03, 1.03, 1.02))[(i * 5) % 3])
    st.put("corner", RZ(30 * i + 15), W)
    st.put("hazard", RZ(30 * i), W)
for i, a in enumerate((1, 4, 6, 9, 10)):  # patches: square, straight, and the right shade of gray
    block(
        st,
        RZ(30 * a) @ T(R + 0.05, 1.75 * (i % 3 - 1), 2.45 * (1 if i % 2 else -1)),
        (0.08, 1.45, 2.55),
        (hexc("#7d807c"), hexc("#8a8d88"))[i % 2],
        W,
        True,
    )
# The glass ends: frosted panels that glow an even, pale white, set in a grid of bars
fp = st.part("glass panel", "grow", texel=1.0)
A = lambda r, a: (r * K * math.cos(math.radians(a)), r * K * math.sin(math.radians(a)))
RINGS = [(1.9, 4.1), (4.2, 6.5), (6.6, 8.86)]
PALEW = (0.93, 0.95, 0.90)
flat = lambda r, t: (r, r * math.tan(math.radians(15)) * t)  # t runs from -1 to 1 along the flat
for k, (r0, r1) in enumerate(RINGS):
    m = k + 1
    for j in range(m):
        t0, t1 = [-0.97 + 1.94 * (j + e) / m for e in (0.02, 0.98)]
        f = [flat(r0, t0), flat(r1, t0), flat(r1, t1), flat(r0, t1)]
        fp.face(
            [(*p, H - 0.32) for p in f], tuple(v * (1 + 0.04 * ((j + k) % 3 - 1)) for v in PALEW)
        )
bars = st.part("glass bars", texel=0.8)
bars.box((5.4 * K, 0, H - 0.28), (7.1 * K, 0.16, 0.22), P[1], RZ(15))
for r in (1.85, 4.15, 6.55):
    bars.box((r, 0, H - 0.28), (0.12, 2 * r * math.tan(math.radians(15)), 0.18), P[1])
bars.box((5.35, 0, H - 0.29), (2.3, 0.09, 0.12), P[2])
for y in (-0.62, 0.62):
    bars.box((7.7, y * 1.1, H - 0.29), (2.2, 0.09, 0.12), P[2])
bk = st.part("back wall", texel=2.0)  # behind the panels, so that nothing shows through
bk.face([(*A(9.0, -15), H - 0.38), (*A(9.0, 15), H - 0.38), (0, 0, H - 0.38)], P[3])
for i in range(12):
    for f in (Matrix(), RX(180)):
        st.put("glass panel", f @ RZ(30 * i), W)
        st.put("glass bars", f @ RZ(30 * i), W)
        st.put("back wall", f @ RZ(30 * i), W)
cl = st.part("collar", texel=1.3)
cl.lathe(
    [
        (1.95, H - 0.36, P[2]),
        (1.95, H + 0.02, P[1]),
        (1.62, H + 0.12, P[2]),
        (1.62, H + 0.30, HAZARD),
        (1.28, H + 0.34, P[1]),
        (1.28, H + 0.10, P[3]),
        (0.6, H + 0.10, P[3]),
    ],
    24,
)
for f in (Matrix(), RX(180)):
    st.put("collar", f, W)
# Still: the handball court. A clear ball in a light frame, and one ring inside it
BALL = 2.75
ZB = H + 3.3 + BALL
ax = st.part("axle", texel=1.0)
ax.lathe(
    [
        (0.62, H - 0.1, P[1]),
        (0.62, ZB - BALL - 0.35, P[1]),
        (1.15, ZB - BALL - 0.1, P[2]),
        (1.32, ZB - BALL + 0.14, P[1]),
        (1.22, ZB - BALL + 0.30, P[2]),
        (0, ZB - BALL + 0.16, hexc("#c2b9a0")),
    ],
    20,
)
st.put("axle")
gl = st.part("court glass", "glass")
prof = [
    (BALL * math.cos(t), BALL * math.sin(t), (1, 1, 1))
    for t in [math.radians(v) for v in range(-62, 91, 14)]
] + [(0, BALL, (1, 1, 1))]
gl.lathe(prof, 20)
st.put("court glass", T(0, 0, ZB))
hoop = st.part("court ring", "steel", texel=0.5)
N = 32
for i in range(N):
    a0, a1 = [math.tau * (i + k) / N for k in (0, 1)]
    u = lambda r, a, z: (r * math.cos(a), r * math.sin(a), z)
    hoop.face([u(1, a0, -0.026), u(1, a1, -0.026), u(1, a1, 0.026), u(1, a0, 0.026)], PALE)
    hoop.face([u(1, a0, 0.026), u(1, a1, 0.026), u(0.96, a1, 0.026), u(0.96, a0, 0.026)], PALE)
for a in (0, 60, 120):
    st.put("court ring", T(0, 0, ZB) @ RZ(a) @ RX(90) @ S(BALL * 1.004))
for lat in (-32, 0, 32):
    c = math.cos(math.radians(lat))
    st.put(
        "court ring",
        T(0, 0, ZB + BALL * math.sin(math.radians(lat)))
        @ S(BALL * c * 1.006, BALL * c * 1.006, BALL),
    )
for s in (-1, 1):  # the two goals
    st.put(
        "court ring",
        T(s * (BALL - 0.45), 0, ZB) @ RY(90) @ S(0.62, 0.62, 3.6),
        tint=to(HAZARD, PALE),
    )
    st.lamp(T(0, s * (BALL - 0.25), ZB) @ S(0.4, 0.06, 0.06), tint=(1.6, 1.6, 1.5))
    # Nothing falls here, but a loose goal would drift off at the first hit
    for y, z in ((0, 0.62), (0, -0.62), (0.62, 0), (-0.62, 0)):
        rod(st, (s * (BALL - 0.45), y, ZB + z), (s * (BALL - 0.05), y, ZB + z), 0.03, PALE)
    for x in (-0.12, 0.12):
        rod(st, (x, s * (BALL - 0.25), ZB), (x, s * (BALL + 0.012), ZB), 0.02, PALE)
st.group("drift ball", 0, (-1.7, -0.4, ZB - 0.7), slide=[3.2, 0.5, 1.7], period=34, start=0.35)
ball = st.part("handball", texel=0.5)
ball.lathe(
    [
        (0, -0.17, ORANGE),
        (0.12, -0.12, ORANGE),
        (0.17, 0, ORANGE),
        (0.12, 0.12, ORANGE),
        (0, 0.17, ORANGE),
    ],
    8,
)
st.put("handball", Matrix(), "drift ball", (1.5, 1.2, 1.0), True)
# At the back: a square, still dock, and one freighter exactly in line
d = st.part("dock", texel=1.6)
sq = lambda w, z: [(-w, -w, z), (w, -w, z), (w, w, z), (-w, w, z)]
d.lathe([(0.9, 5.0, P[1]), (0.9, 6.3, P[2])], 16)
for w0, z0, w1, z1, c in (
    (1.0, 6.2, 1.9, 6.5, P[2]),
    (1.9, 6.5, 1.9, 7.7, P[0]),
    (1.9, 7.7, 1.72, 7.86, HAZARD),
    (1.72, 7.86, 0.95, 7.86, P[1]),
    (0.95, 7.86, 0.82, 7.4, SOOT),
):
    a, b = sq(w0, z0), sq(w1, z1)
    for i in range(4):
        d.face([a[i], a[(i + 1) % 4], b[(i + 1) % 4], b[i]], c)
d.face(sq(0.82, 7.4), SOOT)
d.face(sq(1.0, 6.2)[::-1], P[2])
for a in range(4):
    d.box((1.91, 0, 7.1), (0.10, 2.2, 0.5), P[2], RZ(90 * a))
    d.box((1.35, 1.35, 7.9), (0.34, 0.34, 0.12), HAZARD_DARK, RZ(90 * a))
st.put("dock", RX(180))
barge(st.part("barge", texel=1.0))
st.put("barge", RX(180) @ T(0, 0, 9.3) @ S(2.4), small=True)
for i in range(4):
    st.lamp(RX(180) @ RZ(90 * i + 45) @ T(2.2, 0, 7.88) @ S(0.14), tint=(1.95, 0.85, 0.22))
    st.strip(RX(180) @ RZ(90 * i) @ T(1.905, 0, 6.72), 1.5, 0.17)
st.bake(ao=0.45, wear=0.2, wear_col=(0.55, 0.56, 0.54), grime=0.12).save()
