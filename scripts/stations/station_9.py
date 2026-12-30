"""Station 9, L 726-8: a five-armed starfish with cargo pods riding on its arms. One unit is 20 m."""

import os, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *

r_ = random.Random(9)
st = Station(
    9,
    name="L 726-8",
    unit_m=20,
    **ERIDANI,
    pitch=[0.14, 0.17],
    bay=6,
    tile=5,
    glow=2.7,
    mats=dict(hull=dict(relief=0.035, double=True)),
    nocast=["pod", "clamp"],
    star=dict(**STARS["M"], flare="steady"),
    companion=[64, 1.5, "#ffb070", 17],
    sun=[44, 4],
    view=dict(
        desktop=dict(hang=38, lean=0, roll=17, fill=0.85, cy=0.47),
        phone=dict(hang=24, lean=0, roll=32, fill=0.80, cy=0.47),
    ),
)
W = "arms"
st.group(W, 1.8)
P = ERIDANI_PAINT
BARE = hexc("#8b8d88")
# A block of cabins, crosswise on the end of an arm. Its farthest face is the bottom floor
X0, X1, WY, DZ = 7.55, 10.05, 2.55, 1.42
t = st.part("block of cabins", texel=2.2)
sec = lambda x, k: [(x, y, z) for _, y, z in chamfer_ring(2 * (WY - k), 2 * (DZ - k), 0.16)]
for i in range(4):
    a = X0 + 0.02 + i * 0.63
    t.loft(
        [sec(a, 0.05), sec(a + 0.06, 0), sec(a + 0.50, 0), sec(a + 0.56, 0.05)],
        lambda i, j: P[1] if j % 2 else P[0],
        caps=(i == 0, i == 3),
    )
    if i < 3:
        t.loft([sec(a + 0.54, 0.14), sec(a + 0.65, 0.14)], P[3], caps=(False, False))
for y in (-1.7, 0, 1.7):
    for s in (-1, 1):
        t.box((X0 + 1.27, y, s * (DZ + 0.02)), (2.4, 0.13, 0.09), P[2])
    t.box((X1 + 0.02, y, 0), (0.09, 0.13, 2.5), P[2])
for s in (-1, 1):
    t.box((X0 - 0.12, s * 1.55, 0), (0.3, 0.9, 1.4), P[2])
# The joints are painted in hazard stripes, and the arm between them is bare girder
j = st.part("joint", texel=1.6)
beam(j, 1.75, 2.2, 2.0, 1.7, 0.2, P[2], w1=1.45, h1=1.30, caps=False)
hazard_beam(j, 2.2, 3.0, 1.45, 1.30, 6)
hazard_beam(j, 6.45, 7.2, 1.45, 1.30, 6)
beam(j, 7.2, 7.6, 1.45, 1.30, 0.2, P[2], w1=2.5, h1=1.9, caps=False)
beam(j, 2.98, 3.04, 1.45, 1.30, 0.2, P[3])
beam(j, 6.41, 6.47, 1.45, 1.30, 0.2, P[3])
pod = st.part("pod", texel=1.0)  # a cargo pod a unit long, lying along the arm
pod.loft(
    [
        chamfer(0.62, 0.62, z, 0.3) if k else chamfer(0.44, 0.44, z, 0.3)
        for z, k in ((-0.5, 0), (-0.40, 1), (0.40, 1), (0.5, 0))
    ],
    MID,
    RY(90),
)
clamp = st.part("clamp", texel=0.5)
for x in (-0.24, 0.24):
    clamp.loft(
        [[(x + e, y, z) for y, z, _ in chamfer(0.95, 0.95, 0, 0.3)] for e in (-0.045, 0.045)], P[3]
    )
clamp.box((0, -0.52, 0), (0.7, 0.18, 0.16), P[2])
COLORS = [hexc(c) for c in ("#6f7445", "#b0592c", "#77756c", "#9c4a2a", "#7d8450", "#93918a")]
for i in range(5):
    m = RZ(72 * i)
    lit = i != 3
    st.put("block of cabins", m, W, (0.80, 0.80, 0.82) if not lit else (0.96 + 0.05 * (i % 3),) * 3)
    st.put("joint", m, W, (1, 1, 1))
    truss(
        st, m @ Vector((3.0, 0, 0)), m @ Vector((6.45, 0, 0)), 1.18, 3, (1.0, 1.0, 0.98), W, t=0.12
    )
    rod(st, m @ Vector((2.9, 0, 0)), m @ Vector((6.6, 0, 0)), 0.26, GRAY, W)  # the lift shaft
    for k in range(4):
        deck_row(
            st,
            m,
            X0 + 0.30 + k * 0.63,
            2 * WY,
            2 * DZ,
            0.19,
            W,
            lit=lambda q, k=k: lit or (k == 1 and q == 0),
            share=0.80,
        )
    for s in (-1, 1):
        for z in (-0.28, 0.28):
            block(st, m @ T(4.72, s * 0.70, z), (3.6, 0.07, 0.09), P[2], W)
        for k in range(4):  # the heaviest pods stay near the hub
            if (i == 1 and s > 0) or r_.random() < (0.05, 0.12, 0.25, 0.55)[k]:
                continue
            at = m @ T(3.32 + k * 0.92, s * 1.27, 0) @ RX(0 if s > 0 else 180)
            st.put(
                "pod",
                at @ S(0.88, 1.42, 1.42),
                W,
                to(vary(COLORS[(i * 3 + k + (s > 0) * 2) % 6], 0.1, r_)),
                small=k % 2 == 1,
            )
            st.put("clamp", at, W, small=True)
        if lit:
            st.lamp(m @ T(X0 - 0.15, s * 2.15, 0.9) @ S(0.20), W, (1.95, 0.85, 0.2))
            st.lamp(m @ T(X1 + 0.02, s * 2.3, 1.2) @ S(0.16), W, (1.95, 0.85, 0.2), True)
# One pod creeps out along an otherwise empty rail, and home again
st.group(
    "pod on the move",
    1.8,
    slide=[2.7 * math.cos(math.radians(72)), 2.7 * math.sin(math.radians(72)), 0],
    period=260,
    start=0.16,
    back=True,
)
at = RZ(72) @ T(3.36, 1.27, 0)
st.put("pod", at @ S(0.88, 1.42, 1.42), "pod on the move", to(OCHRE), small=True)
st.put("clamp", at, "pod on the move", small=True)
hub(st, "hub", W, 2.3, 1.15, n=5, paint=(P[0], P[1], P[2], P[3]), sides=4, bore=0.42)
patches(st, W, 7.7, 9.9, DZ + 0.01, 0, (GRAY,))
for i in range(12):
    a = r_.choice(range(5))
    block(
        st,
        RZ(72 * a)
        @ T(
            X0 + 0.3 + 0.63 * r_.choice(range(4)),
            r_.uniform(-2.1, 2.1),
            r_.choice((-1, 1)) * (DZ + 0.02),
        ),
        (0.40, r_.uniform(0.3, 0.6), 0.05),
        r_.choice((GRAY, RUST, hexc("#b5aa90"))),
        W,
        True,
    )
# Still: a round collar well in front of the hub, with three small freighters nose in
d = st.part("dock", texel=1.4)
d.lathe(
    [
        (0.80, 1.0, P[2]),
        (0.80, 1.9, P[0]),
        (1.35, 2.1, P[2]),
        (1.60, 2.15, HAZARD),
        (1.60, 2.32, HAZARD_DARK),
        (1.60, 2.55, P[1]),
        (1.45, 2.7, P[2]),
        (0.45, 2.7, P[0]),
        (0.40, 2.55, SOOT),
        (0, 2.55, SOOT),
    ],
    18,
)
st.put("dock")
b = st.part("dock back", texel=0.7)
round_dock(b, 0.9, 0.7, 14, P[1], P[0])
st.put("dock back", RX(180) @ T(0, 0, 1.0))
barge(st.part("barge", texel=0.9))
for i in range(3):
    m = RZ(120 * i + 40) @ T(0.98, 0, 2.7)
    block(st, m @ T(0, 0, 0.04), (0.34, 0.34, 0.14), P[3])
    shuttle(st, m, "barge", (1.9, 1.6, 1.75)[i], 0.08, small=i == 2)
    st.lamp(RZ(120 * i + 100) @ T(1.38, 0, 2.72) @ S(0.12), tint=(1.95, 0.85, 0.22))
st.bake(ao=0.5, wear=0.45, wear_col=(0.50, 0.50, 0.47), grime=0.45).save()
