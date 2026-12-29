"""Station 42, DENIS 1048-39: six glass rings side by side, glowing pink with grow lamps. One unit is 10 m."""

import os, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *

r_ = random.Random(42)
st = Station(
    42,
    name="DENIS 1048-39",
    unit_m=10,
    **CENTAURI,
    pitch=[0.2, 0.2],
    bay=5,
    tile=5,
    glow=2.4,
    fillLight=1.0,
    mats=dict(grow=dict(emit=0.40, tileMix=0.35), hull=dict(relief=0.03, double=True)),
    nocast=["tube", "clamp", "rod", "metal tube"],
    star=dict(**STARS["late"]) | dict(size=0.6, power=0.7),
    sun=[40, 4],
    view=dict(
        desktop=dict(hang=66, lean=-46, roll=0, fill=0.74, cy=0.48),
        phone=dict(hang=76, lean=-62, roll=0, fill=0.49, cy=0.48),
    ),
)
W = "rings"
st.group(W, 1.5)
RR, r0, N = 11.4, 0.98, 6
GAP = 2.75
OC = hexc("#b9975a")
PINK, DEEP = (0.98, 0.36, 0.52), (0.66, 0.18, 0.40)


def tube(p, col, sides=8, chords=4, k=1.0, deg=30.0):
    """A length of a ring's round tube."""
    rows = []
    for i in range(chords + 1):
        a = math.radians(deg * (i / chords - 0.5))
        rows.append(
            [
                (
                    (RR + r0 * k * math.cos(b)) * math.cos(a),
                    (RR + r0 * k * math.cos(b)) * math.sin(a),
                    r0 * k * math.sin(b),
                )
                for b in (math.tau * (j + 0.5) / sides for j in range(sides))
            ]
        )
    p.loft(rows, col, caps=(False, False))


tb = st.part("tube", "grow", texel=1.6)
tube(tb, lambda i, j: DEEP if j in (0, 7) else PINK if j in (3, 4) else (0.88, 0.28, 0.46))
mt = st.part("metal tube", texel=1.6)
tube(mt, lambda i, j: vary(hexc("#8b8a80"), 0.08, r_), k=1.03, deg=29)
cl = st.part("clamp", texel=0.9)  # the ochre frame: a hoop round the tube, and rails along it
for e, w_ in ((0, 0.10),):
    a0, a1 = [math.radians(v) for v in (-0.9, 0.9)]
    ring = lambda a, k: [
        (
            (RR + r0 * k * math.cos(b)) * math.cos(a),
            (RR + r0 * k * math.cos(b)) * math.sin(a),
            r0 * k * math.sin(b),
        )
        for b in (math.tau * (j + 0.5) / 8 for j in range(8))
    ]
    cl.loft([ring(a0, 1.0), ring(a0, 1.12), ring(a1, 1.12), ring(a1, 1.0)], OC, caps=(False, False))
for b in (0, 90, 180, 270):
    c = (RR + r0 * 0.98 * math.cos(math.radians(b)), r0 * 0.98 * math.sin(math.radians(b)))
    q = lambda a, dr, dz: ((c[0] + dr) * math.cos(a), (c[0] + dr) * math.sin(a), c[1] + dz)
    for i in range(3):
        a0, a1 = [math.radians(30 * (i + e) / 3) for e in (0, 1)]
        e = 0.075
        cl.loft(
            [[q(a, -e, -e), q(a, e, -e), q(a, e, e), q(a, -e, e)] for a in (a0, a1)],
            OC,
            caps=(False, False),
        )
cl.box((RR + r0 * 1.12, 0, 0), (0.24, 0.9, 0.55), hexc("#8d7340"))
METAL = {(0, 3), (1, 8), (2, 0), (3, 5), (4, 10), (5, 2), (5, 7), (1, 2)}
ZS = [(k - (N - 1) / 2) * GAP for k in range(N)]
for k, z in enumerate(ZS):
    for i in range(12):
        m = T(0, 0, z) @ RZ(30 * i + 5 * (k % 2))
        if (k, i) in METAL:
            st.put("metal tube", m, W)
        else:
            f = 0.80 + 0.26 * r_.random()
            st.put("tube", m, W, (f, f, f * 1.04))
        st.put("clamp", m @ RZ(-15), W, ((1, 1, 1), (0.86, 0.84, 0.80))[(i + k) % 4 == 1])
    for i in range(6):  # wire spokes, in pairs that splay
        a = RZ(60 * i + 5 * (k % 2) + 15)
        for s in (-1, 1):
            rod(
                st,
                T(0, 0, z) @ a @ Vector((0.95, 0, s * 0.35)),
                T(0, 0, z) @ a @ Vector((RR - r0, 0, s * 0.1)),
                0.045,
                hexc("#b5b0a2"),
                W,
                small=0 < k < N - 1 and s > 0,
            )
hb = st.part("hub ring", texel=0.9)
hb.lathe(
    [
        (0.70, -0.5, STEEL),
        (1.0, -0.5, OC),
        (1.08, -0.38, OC),
        (1.08, 0.38, OC),
        (1.0, 0.5, STEEL),
        (0.70, 0.5, STEEL),
    ],
    14,
)
for z in ZS:
    st.put("hub ring", T(0, 0, z), W)
truss(st, (0, 0, ZS[0] - 0.6), (0, 0, ZS[-1] + 0.6), 0.95, 8, (1.05, 0.98, 0.84), W, t=0.13)
# Still, at the near end: a small round collar with one boxy grain tug
d = st.part("dock", texel=1.1)
d.lathe(
    [
        (0.50, 7.3, STEEL),
        (0.72, 7.4, STEEL),
        (0.72, 9.0, OC),
        (1.15, 9.2, STEEL),
        (1.15, 9.75, hexc("#cdbb92")),
        (1.0, 9.9, STEEL),
        (0.56, 9.9, BRASS),
        (0.50, 9.7, SOOT),
        (0, 9.7, SOOT),
    ],
    18,
)
d.lathe([(0.50, 7.3, STEEL), (0, 7.3, STEEL)], 18, down=True)
st.put("dock")
c = st.part("dock back", texel=0.7)
round_dock(c, 0.8, 0.7, 14, OC)
st.put("dock back", RX(180) @ T(0, 0, 7.5))
boat(st.part("boat", texel=1.0), hexc("#c0a878"), OC)
shuttle(st, T(0, 0, 9.85), "boat", 2.2)
for i in range(4):
    st.lamp(RZ(90 * i + 45) @ T(1.07, 0, 9.92) @ S(0.15), tint=(1.6, 1.75, 1.0))
st.bake(ao=0.3, wear=0.4, grime=0.3).save()
