"""Station 12, Ross 248: a great ball with a steel belt, and a ruff of mirrors at each pole. One unit is 25 m."""

import os, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *

r_ = random.Random(12)
st = Station(
    12,
    name="Ross 248",
    unit_m=25,
    **SOL,
    pitch=[0.14, 0.16],
    bay=5,
    tile=4,
    glow=2.6,
    mats=dict(hull=dict(relief=0.03, double=True), mirror=dict(double=True), grow=dict(emit=0.75)),
    nocast=["gore", "seam", "mirror frame"],
    star=dict(**STARS["late"]) | dict(light="#ff9048", power=0.8),
    sun=[42, 4],
    view=dict(
        desktop=dict(hang=66, lean=-40, roll=10, fill=0.66, cy=0.48),
        phone=dict(hang=62, lean=-34, roll=10, fill=0.50, cy=0.47),
    ),
)
W = "ball"
st.group(W, 1.9)
R = 9.6
CR = hexc("#c4b89f")
# A 30-degree gore of the ball, in small plates. It keeps the true slope of a ball, so that a few plates look round
PLATES = [hexc(c) for c in ("#c4b89f", "#b8ab91", "#cec4ad", "#a89c84", "#bcb09a", "#c9bb9d")]
g = st.part("gore", texel=3.0)
g.n = []
LAT = [0, 7, 14, 21, 28, 35, 42, 49, 56, 62, 67.5]
P = lambda lat, a, r=R: Vector(
    (
        r * math.cos(math.radians(lat)) * math.cos(math.radians(a)),
        r * math.cos(math.radians(lat)) * math.sin(math.radians(a)),
        r * math.sin(math.radians(lat)),
    )
)
for s in (1, -1):
    for i, (l0, l1) in enumerate(zip(LAT, LAT[1:])):
        n = 5 if i < 5 else 4 if i < 8 else 3
        for j in range(n):
            a0, a1 = [-15 + 30 * (j + k) / n for k in (0, 1)]
            q = [P(s * l0, a0), P(s * l0, a1), P(s * l1, a1), P(s * l1, a0)][::s]
            g.face(q, vary(r_.choice(PLATES), 0.10, r_))
            g.n += [v.normalized() for v in q]
for i in range(12):
    st.put("gore", RZ(30 * i), W, (0.97 + 0.03 * (i % 3),) * 3)
# Clear seams, which show the turning
sm = st.part("seam", texel=0.8)
for s in (1, -1):
    for l0, l1 in zip(LAT[1::2], LAT[2::2] + [67.5]):
        a, b = P(s * l0, 0, R + 0.02), P(s * l1, 0, R + 0.02)
        t = Vector((0, 0.09, 0))
        o = Vector((0, 0, 0)) + (a + b).normalized() * 0.07
        sm.loft(
            [[a - t, a + t, a + t + o, a - t + o], [b - t, b + t, b + t + o, b - t + o]],
            STEEL,
            caps=(False, False),
        )
for i in range(12):
    st.put("seam", RZ(30 * i + 15), W)
hoops = st.part("hoop", texel=0.8)
for lat in (28, 49):
    for s in (1, -1):
        c = R * math.cos(math.radians(lat))
        hoops.lathe(
            [
                (c - 0.02, s * R * math.sin(math.radians(lat)) - 0.10, STEEL),
                (c + 0.09, s * R * math.sin(math.radians(lat)) - 0.08, STEEL),
                (c + 0.03, s * R * math.sin(math.radians(lat)) + 0.10, STEEL),
            ],
            6,
            -30,
            30,
        )
for i in range(6):
    st.put("hoop", RZ(60 * i), W)
# One large area is a flat gray replacement
gp = st.part("gray patch", texel=2.0)
gp.n = []
for i in range(4):
    for j in range(5):
        if (i, j) in ((3, 0), (0, 4), (3, 4)):
            continue
        q = [
            P(15 + 7 * i + a, 8 * j + b, R + 0.05)
            for a, b in ((0.2, 0.2), (0.2, 7.8), (6.8, 7.8), (6.8, 0.2))
        ]
        gp.face(q, vary(GRAY, 0.05, r_))
        gp.n += [v.normalized() for v in q]
st.put("gray patch", RZ(-120), W, (0.78, 0.92, 1.10))
# The heavy belt round the equator
belt = st.part("belt", texel=2.2)
rim_section(
    belt,
    [
        (R + 0.78, -0.95),
        (R + 0.78, 0.95),
        (R + 0.52, 1.30),
        (R + 0.10, 1.42),
        (R - 0.35, 1.45),
        (R - 0.35, -1.45),
        (R + 0.10, -1.42),
        (R + 0.52, -1.30),
    ],
    30,
    5,
    [STEEL, GRAY, STEEL, NEAR_BLACK, STEEL, NEAR_BLACK, STEEL, GRAY],
)
for a in (-10, 0, 10):
    belt.box((R + 0.80, 0, 0), (0.18, 0.26, 2.0), hexc("#7d7f79"), RZ(a))
for a in (-5, 5):
    belt.box((R + 0.80, 0, 0), (0.08, 1.0, 1.1), hexc("#6e706b"), RZ(a))
for i in range(12):
    st.put("belt", RZ(30 * i), W, (0.94 + 0.05 * (i % 3),) * 3)
for _ in range(16):
    block(
        st,
        RZ(r_.uniform(0, 360)) @ T(R + 0.86, 0, r_.uniform(-0.6, 0.6)),
        (0.22, r_.uniform(0.3, 0.9), r_.uniform(0.3, 0.7)),
        r_.choice((STEEL, GRAY, RUST)),
        W,
        True,
    )
# At each pole: a frosted window in wedges, and a ruff of mirrors, each panel turned by a hair
win = st.part("polar window", "grow", texel=1.0)
z0, z1 = R * math.sin(math.radians(67.5)), R * math.sin(math.radians(80))
r0, r1 = R * math.cos(math.radians(67.5)), R * math.cos(math.radians(80))
win.lathe(
    [(r0 - 0.05, z0 + 0.02, (0.95, 0.86, 0.66)), (r1, z1 + 0.05, (0.98, 0.90, 0.72))], 2, -14, 14
)
bar = st.part("window frame", texel=0.8)
bar.lathe(
    [(r0 + 0.25, z0 - 0.15, STEEL), (r0 + 0.25, z0 + 0.12, STEEL), (r0 - 0.12, z0 + 0.18, STEEL)],
    2,
    -15,
    15,
)
bar.lathe(
    [
        (r1 + 0.12, z1 - 0.05, STEEL),
        (r1 + 0.12, z1 + 0.16, CR),
        (1.15, z1 + 0.26, STEEL),
        (1.10, z1 + 0.55, STEEL),
        (0.7, z1 + 0.55, NEAR_BLACK),
    ],
    2,
    -15,
    15,
)
bar.box(
    ((r0 + r1) / 2, 0, (z0 + z1) / 2 + 0.06),
    (math.hypot(r0 - r1, z1 - z0), 0.12, 0.14),
    STEEL,
    RZ(15)
    @ T((r0 + r1) / 2, 0, (z0 + z1) / 2)
    @ RY(math.degrees(math.atan2(z1 - z0, r0 - r1)))
    @ T(-(r0 + r1) / 2, 0, -(z0 + z1) / 2),
)
mi = st.part("mirror", "mirror", texel=0.8)
A, B = Vector((4.25, 0, 8.55)), Vector((7.7, 0, 11.1))
N = 24
for k in range(3):
    a, b = A.lerp(B, k / 3 + 0.012), A.lerp(B, (k + 1) / 3 - 0.012)
    m = T(*((a + b) / 2)) @ RX(r_.uniform(-2, 2)) @ RY(r_.uniform(-2, 2)) @ T(*(-(a + b) / 2))
    wa, wb = [v.x * math.tan(math.pi / N) - 0.05 for v in (a, b)]
    mi.face(
        [(a.x, -wa, a.z), (b.x, -wb, b.z), (b.x, wb, b.z), (a.x, wa, a.z)],
        vary(hexc("#b9bcb2"), 0.06, r_),
        m,
    )
mf = st.part("mirror frame", texel=0.6)
d = (B - A).normalized()
nrm = Vector((d.z, 0, -d.x))
for f in (0.02, 0.98):
    q = A.lerp(B, f) + nrm * 0.08
    mf.box((0, 0, 0), (0.12, 2 * q.x * math.tan(math.pi / N), 0.12), STEEL, T(*q))
u, v = A - d * 0.5 + nrm * 0.12, B + nrm * 0.10
mf.cyl(0.055, 0.055, 0, 1, 4, STEEL, RZ(180 / N) @ aim(u, v), caps=(False, False))
mf.cyl(
    0.04,
    0.04,
    0,
    1,
    4,
    STEEL,
    RZ(180 / N) @ aim(Vector((5.6, 0, 7.75)), A.lerp(B, 0.7) + nrm * 0.1),
    caps=(False, False),
)
for pole in (Matrix(), RX(180)):
    for i in range(12):
        st.put("polar window", pole @ RZ(30 * i), W)
        st.put("window frame", pole @ RZ(30 * i), W)
    for i in range(N):
        st.put(
            "mirror",
            pole @ RZ(360 / N * i),
            W,
            (0.78, 0.74, 0.66) if (i * 7) % 11 == 3 else (0.94 + 0.06 * (i % 3),) * 3,
        )
        st.put("mirror frame", pole @ RZ(360 / N * i), W)
# Still: a short tube through the middle of the mirrors, and one freighter nose in
dk = st.part("dock", texel=1.3)
dk.lathe(
    [
        (0.72, z1 + 0.2, STEEL),
        (0.72, 11.6, CR),
        (1.05, 11.8, STEEL),
        (1.05, 12.3, PALE),
        (0.92, 12.46, STEEL),
        (0.55, 12.46, BRASS),
        (0.50, 12.3, SOOT),
        (0, 12.3, SOOT),
    ],
    18,
)
for z in (10.3, 10.9):
    band(dk, 0.72, 0.10, 0.06, 18, ORANGE)
    dk.v[-18 * 12 :] = [(x, y, h + z) for x, y, h in dk.v[-18 * 12 :]]
st.put("dock")
cap = st.part("dock back", texel=0.7)
round_dock(cap, 0.95, 0.9, 14)
st.put("dock back", RX(180) @ T(0, 0, z1 + 0.4))
barge(st.part("barge", texel=1.0))
shuttle(st, T(0, 0, 12.4), "barge", 2.1)
for i in range(4):
    st.lamp(RZ(90 * i + 45) @ T(0.98, 0, 12.48) @ S(0.12), tint=(1.9, 1.5, 0.9))
for i in range(6):
    st.lamp(RZ(60 * i) @ T(R + 0.92, 0, 0) @ S(0.12, 0.2, 0.2), W, RED_LAMP)
st.bake(ao=0.45, wear=0.4, grime=0.4).save()
