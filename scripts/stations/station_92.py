"""Station 92, L 668-21: five frosted fuel pods in a line behind an open dock ring. One unit is 25 m, and the train lies along X, ring at +X."""

import os, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *

r_ = random.Random(92)
st = Station(
    92,
    name="L 668-21",
    unit_m=25,
    **{**OUTER, "dark": 0.5},
    pitch=[0.15, 0.18],
    bay=5,
    tile=5,
    glow=2.6,
    fillLight=1.6,
    breathe=[9, 0.8],
    mats=dict(
        hull=dict(relief=0.035, double=True),
        tank=dict(tileMix=0.4),
        grow=dict(emit=2.4, tileMix=0),
        steel=dict(double=True),
    ),
    nocast=["bay", "hose a", "hose b"],
    star=STARS["M"],
    companion=[[60, 0.3, "#c0486c", 14], [60.9, 0.0, "#a03c70", 12]],
    sun=[50, 0.5],
    view=dict(
        desktop=dict(hang=0, lean=0, roll=-46, el=9, fill=0.86, cy=0.48),
        phone=dict(hang=0, lean=0, roll=-40, el=7, fill=0.86, cy=0.49),
    ),
)
FROST, WHITE, CLAMP = hexc("#cdd5d6"), hexc("#e8ecec"), hexc("#8c4f34")
OL, CR, RU = hexc("#74764f"), hexc("#c4b694"), hexc("#94542f")
# Five pods, each a different shape
kinds = dict(
    ball=[
        (0.001, -1),
        (0.45, -0.89),
        (0.80, -0.58),
        (0.98, -0.18),
        (0.98, 0.18),
        (0.80, 0.58),
        (0.45, 0.89),
        (0.001, 1),
    ],
    long=[
        (0.001, -1),
        (0.55, -0.94),
        (0.90, -0.80),
        (1.0, -0.62),
        (1.0, 0.62),
        (0.90, 0.80),
        (0.55, 0.94),
        (0.001, 1),
    ],
    drum=[
        (0.001, -1),
        (0.80, -0.97),
        (0.97, -0.88),
        (1.0, -0.78),
        (1.0, 0.78),
        (0.97, 0.88),
        (0.80, 0.97),
        (0.001, 1),
    ],
    waist=[
        (0.001, -1),
        (0.62, -0.88),
        (0.98, -0.58),
        (0.98, -0.34),
        (0.72, -0.08),
        (0.72, 0.08),
        (0.98, 0.34),
        (0.98, 0.58),
        (0.62, 0.88),
        (0.001, 1),
    ],
    cone=[
        (0.001, -1),
        (0.45, -0.92),
        (0.66, -0.74),
        (0.98, 0.42),
        (0.95, 0.72),
        (0.60, 0.94),
        (0.001, 1),
    ],
)
for n, prof in kinds.items():
    p = st.part("pod " + n, "tank", texel=1.7)
    p.lathe([(r, z, (FROST, WHITE)[i % 2]) for i, (r, z) in enumerate(prof)], 18)
    p.plain = True
hp = st.part("clamp", texel=1.0)
hp.lathe(
    [(0.995, -0.10, CLAMP), (1.07, -0.10, CLAMP), (1.07, 0.10, CLAMP), (0.995, 0.10, CLAMP)], 20
)
for a in range(0, 360, 90):
    hp.box((1.10, 0, 0), (0.14, 0.24, 0.32), tuple(v * 0.7 for v in CLAMP), RZ(a + 45))
X = 6.2  # the pods run back from here
pods = [
    ("drum", 2.05, 1.55),
    ("ball", 2.35, 2.2),
    ("cone", 1.85, 1.95),
    ("long", 1.70, 2.65),
    ("waist", 2.0, 2.15),
]
GAP = 0.75
ends = []
for i, (n, r, h) in enumerate(pods):
    c = X - h
    m = T(c, 0, 0) @ RY(90)
    st.put("pod " + n, m @ RZ(r_.uniform(0, 20)) @ S(r, r, h), tint=(r_.uniform(0.93, 1.05),) * 3)
    big = max(q for q, _ in kinds[n])
    spots = dict(
        drum=(-0.45, 0.45), ball=(0.0,), cone=(0.40,), long=(-0.5, 0.0, 0.5), waist=(-0.46, 0.46)
    )[n]
    for z in spots:
        st.put(
            "clamp",
            T(c + z * h, 0, 0) @ RY(90) @ S(r * big, r * big, 1.3),
            tint=(r_.uniform(0.8, 1.2),) * 3,
        )
    for a in range(4):  # rails from clamp to clamp, and on to the next pod
        u = Vector((0, math.cos(math.radians(90 * a + 45)), math.sin(math.radians(90 * a + 45))))
        zs = [c + z * h for z in spots]
        for z0, z1 in zip(zs, zs[1:]):
            rod(
                st,
                Vector((z0, 0, 0)) + u * r * 1.10,
                Vector((z1, 0, 0)) + u * r * 1.10,
                0.08,
                CLAMP,
            )
        ends.append((i, a, c + spots[0] * h, c + spots[-1] * h, u, r * 1.10))
    X -= 2 * h
    if i < 4:  # a coupling, with a blue lamp on every side
        truss(st, (X + 0.35, 0, 0), (X - GAP - 0.35, 0, 0), 1.0, 2, (0.95, 0.72, 0.58), t=0.14)
        for a in range(4):
            u = RX(90 * a) @ Vector((0, 0, 1))
            st.lamp(
                facing(Vector((X - GAP / 2, 0, 0)) + u * 0.62, u) @ S(0.26), tint=(0.6, 1.25, 1.95)
            )
        X -= GAP
for i in range(4):
    for a in range(4):
        p, q = ends[4 * i + a], ends[4 * i + 4 + a]
        rod(st, Vector((p[2], 0, 0)) + p[4] * p[5], Vector((q[3], 0, 0)) + q[4] * q[5], 0.09, CLAMP)
TAIL = X
# Two small cabins behind the ring
CABIN = hexc("#8a8370")
cabin(st.part("cabin", texel=1.3), 2.0, 1.0, 0.95, CABIN, r_)
for s, c in ((1, OL), (-1, CR)):
    m = T(7.5, 0, 0) @ RX(90 - 90 * s + 20) @ T(0, 0, 0.55)
    st.put("cabin", m, tint=to(c, CABIN, 1.05))
    for e in (-1, 1):
        st.strip(m @ T(0, e * 0.505, 0.55) @ RZ(90 * e), 1.4, 0.2)
truss(st, (6.0, 0, 0), (8.9, 0, 0), 1.0, 3, (0.95, 0.72, 0.58), t=0.14)
# The open ring, patched in olive, cream, and rust
RX0, RR = 9.6, 2.4
rg = st.part("ring", texel=1.4)
rg.lathe(
    [
        (RR, -0.75, MID),
        (RR, 0.62, tuple(v * 1.15 for v in MID)),
        (RR - 0.12, 0.75, STEEL),
        (RR - 0.42, 0.75, STEEL),
        (RR - 0.46, 0.62, NEAR_BLACK),
        (RR - 0.46, -0.62, NEAR_BLACK),
        (RR - 0.35, -0.75, STEEL),
        (RR, -0.75, STEEL),
    ],
    2,
    0,
    30,
)
rg.box(
    (RR * math.cos(math.radians(15)) + 0.05, 0, -0.05),
    (0.10, 0.62, 0.72),
    tuple(v * 0.85 for v in MID),
    RZ(15),
)
RM = T(RX0, 0, 0) @ RY(90)
for i in range(12):
    st.put(
        "ring",
        RM @ RZ(30 * i),
        tint=to(vary((OL, CR, RU, OL, RU, CR, OL, CR, CR, RU, OL, RU)[i], 0.1, r_), k=1.15),
    )
for i in range(6):
    u = RM @ RZ(60 * i) @ Vector((RR - 0.3, 0, -0.6))
    truss(st, Vector((8.5, 0, 0)) + Vector((0, u.y, u.z)) * 0.20, u, 0.34, 3, (0.95, 0.72, 0.58))
for i in range(6):  # catches inside the mouth
    block(
        st,
        RM @ RZ(60 * i + 30) @ T(RR - 0.62, 0, 0.35),
        (0.42, 0.30, 0.30),
        HAZARD if i % 2 else STEEL,
        small=i % 2 == 0,
    )
st.lamp(RM @ RZ(205) @ T(RR - 0.05, 0, 0.85) @ S(0.32), tint=(1.95, 0.95, 0.25))
turret(st.part("turret", texel=0.7))
st.put("turret", RM @ RZ(180) @ T(RR, 0, 0) @ RY(90) @ RZ(180) @ S(1.25))
tp = st.part("tarpaulin", "fabric", texel=0.9)  # the spare turret, strapped down
tp.loft(
    [chamfer(1.3, 1.0, 0, 0.3), chamfer(1.2, 0.95, 0.3, 0.3), chamfer(0.6, 0.55, 0.68, 0.3)],
    lambda i, j: vary(hexc("#6a6a4c"), 0.12, r_),
    caps=(False, True),
)
tm = RM @ RZ(110) @ T(RR - 0.05, 0, 0) @ RY(90)
st.put("tarpaulin", tm, small=True)
for s in (-0.3, 0.3):
    q = [
        tm @ Vector((s, y, z))
        for y, z in ((-0.62, -0.05), (-0.52, 0.32), (0.52, 0.32), (0.62, -0.05))
    ]
    for a, b in zip(q, q[1:]):
        rod(st, a, b, 0.04, HAZARD, small=True)
# Hoses float in loose loops on every side, and drift a little
st.group("drift hoses", 0, (0, 0, 0), slide=[0.0, 0.10, 0.12], period=40, start=0.1, back=True)


def hose(n, span, out):
    p = st.part(n, "steel", texel=0.4)
    arc_tube(
        p,
        [
            (
                span * (t - 0.5) + 0.35 * span * math.sin(math.tau * t) * 0.5,
                0.35 * math.sin(math.tau * t * 1.5),
                out * math.sin(math.pi * t) ** 0.8,
            )
            for t in [i / 14 for i in range(15)]
        ],
        0.085,
        5,
        SOOT,
    )


hose("hose a", 3.4, 1.5)
hose("hose b", 2.4, 2.1)
for i, (x, a) in enumerate(
    (
        (3.0, 20),
        (3.2, 200),
        (-1.6, 110),
        (-1.2, 290),
        (-6.4, 40),
        (-6.2, 170),
        (-12.2, 80),
        (-12.0, 250),
        (5.6, 300),
    )
):
    st.put(
        "hose " + "ab"[i % 2],
        T(x, 0, 0) @ RX(a) @ T(0, 0, 1.75) @ RZ(r_.uniform(-25, 25)),
        "drift hoses",
        tint=(r_.uniform(1.0, 1.6), r_.uniform(0.9, 1.1), 0.8),
        small=i % 3 == 2,
    )
# One tug holds the front pod by the nose, ready to pull. Its lamp fades slowly
boat(st.part("tug", texel=1.0), OCHRE)
m = T(TAIL - 0.05, 0, 0) @ RY(-90)
d = st.part("nose clamp", texel=0.8)
d.cyl(0.62, 0.50, -0.25, 0.40, 10, CLAMP)
st.put("nose clamp", m)
shuttle(st, m @ T(0, 0, 0.35), "tug", 2.6, small=True)
g = st.part("tug lamp", "grow", texel=0.4)
g.box((0, 0, 0), (0.24, 0.24, 0.24), (1.0, 0.72, 0.30))
st.put("tug lamp", m @ T(0.0, -0.62, 1.5), small=True)
st.bake(ao=0.45, wear=0.6, grime=0.5).save()
