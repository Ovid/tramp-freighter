"""Station 13, Epsilon Eridani: a cogwheel with twelve great square teeth. One unit is 25 m."""

import os, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *

st = Station(
    13,
    name="Epsilon Eridani",
    unit_m=25,
    **ERIDANI,
    pitch=[0.13, 0.17],
    bay=7,
    tile=6,
    glow=2.6,
    mats=dict(hull=dict(relief=0.035, double=True), steel=dict(relief=0.04)),
    nocast=["ring keel", "berth"],
    star=STARS["K"],
    belt=dict(pole=[0.25, 0.93, -0.28], color="#c9a877", power=0.028, width=0.035),
    sun=[48, 4],
    view=dict(
        desktop=dict(hang=40, lean=0, roll=12, fill=0.85, cy=0.47),
        phone=dict(hang=20, lean=0, roll=12, fill=0.86, cy=0.47),
    ),
)
W = "cog"
st.group(W, 1.85)
P = ERIDANI_PAINT
FADED = hexc("#b5aa90")  # cream, where it was once painted
rim(
    st,
    "ring",
    W,
    8.35,
    1.45,
    2.0,
    n=24,
    chords=2,
    paint=P,
    tint=lambda i: (1.12, 1.08, 0.98) if i % 7 == 2 else (0.94 + 0.05 * (i % 3),) * 3,
    window=(0.25, 0.62),
    keels=0,
    flange=False,
    texel=1.4,
)
# A tooth: a tower that hangs outward, with its lowest floor at the tip
t = st.part("tooth", texel=2.4)
X0, X1, WY, DZ = 8.2, 10.85, 1.38, 1.18
sec = lambda x, w, d, k: [
    (x, a * (w - (k if q else 0)), b * (d - (0 if q else k)))
    for a, b, ks in ((-1, -1, (0, 1)), (1, -1, (1, 0)), (1, 1, (0, 1)), (-1, 1, (1, 0)))
    for q in ks
]
t.loft(
    [
        sec(X0, WY * 0.93, DZ * 0.93, 0.18),
        sec(X0 + 0.35, WY, DZ, 0.18),
        sec(X1 - 0.16, WY, DZ, 0.18),
        sec(X1, WY - 0.14, DZ - 0.14, 0.18),
    ],
    lambda i, j: (P[2], P[0], P[1])[min(i, 2)] if j % 2 else P[2],
)
for y in (-0.92, 0.92):  # ribs up both flat sides, and across the tip
    for s in (-1, 1):
        t.box((X0 + 1.33, y, s * (DZ + 0.03)), (2.3, 0.14, 0.10), P[2])
    t.box((X1 + 0.03, y, 0), (0.10, 0.14, 2.1), P[2])
for x in (X0 + 0.62, X0 + 1.30, X0 + 1.98):  # the sunken bands
    for s in (-1, 1):
        t.box((x, 0, s * (DZ + 0.005)), (0.36, 1.62, 0.03), P[3])
t.box((X1 + 0.03, 0, 0), (0.10, 0.9, 0.9), P[3])
for y in (-1, 1):
    t.box((X0 + 1.4, y * (WY + 0.03), 0), (1.5, 0.08, 0.9), P[1])
worn = [(1, 1, 1), (0.90, 0.90, 0.92), (1.06, 1.05, 1.02), (0.96, 0.94, 0.90)]
for i in range(12):
    m = RZ(30 * i)
    st.put("tooth", m, W, (1.30, 1.22, 1.02) if i in (3, 8) else worn[(i * 5) % 4])
    for j, x in enumerate((X0 + 0.62, X0 + 1.30, X0 + 1.98)):
        for s in (1, -1):
            st.strip(m @ T(x, 0, s * (DZ + 0.025)) @ RY(-90 * s) @ RX(90 - 90 * s), 1.52, 0.26, W)
    # a work lamp on a bracket between the teeth
    g = m @ RZ(15)
    block(st, g @ T(8.62, 0, 0), (0.42, 0.16, 0.5), P[2], W, True)
    for s in (-1, 1):
        st.lamp(g @ T(8.72, 0, s * 0.62) @ S(0.20, 0.30, 0.12), W, (1.95, 0.78, 0.18), True)
sp = st.part("spoke", texel=2.0)
beam(sp, 1.95, 2.5, 1.95, 1.55, 0.22, P[2], w1=1.35, h1=1.20, caps=False)
hazard_beam(sp, 2.5, 3.5, 1.35, 1.20, 7)
beam(sp, 3.5, 5.3, 1.35, 1.20, 0.22, lambda i, j: P[1] if j % 2 else P[0], caps=False)
hazard_beam(sp, 5.3, 6.1, 1.35, 1.20, 6)
beam(sp, 6.1, 6.95, 1.35, 1.20, 0.22, P[2], w1=2.1, h1=1.7, caps=False)
for x in (3.5, 4.4, 5.3):
    beam(sp, x - 0.05, x + 0.05, 1.46, 1.31, 0.22, P[2])
for i in range(4):
    st.put("spoke", RZ(90 * i + 15), W)
    spoke_windows(st, RZ(90 * i + 15), 3.6, 5.2, 1.35, 1.20, 2, W, tall=0.15)
hub(st, "hub", W, 2.75, 1.45, n=8, paint=P, sides=3, bore=0.48)
r_ = random.Random(13)
patches(st, W, 7.0, 8.2, 1.01, 10, (P[1], FADED, hexc("#6f4a35")), r=r_, size=(0.3, 0.8))
for i in range(16):
    block(
        st,
        stand(r_.uniform(0, 360), 6.88, r_.uniform(-0.5, 0.5)),
        (r_.uniform(0.2, 0.5), r_.uniform(0.3, 0.8), 0.24),
        r_.choice(P),
        W,
        True,
    )

# Still: the round dock, well clear of the spokes, with four ships and one more creeping in
d = st.part("dock", texel=1.5)
d.lathe(
    [
        (1.30, 1.20, P[2]),
        (1.30, 1.62, P[1]),
        (0.95, 1.72, P[2]),
        (0.95, 2.7, P[0]),
        (1.35, 2.9, P[2]),
        (1.65, 2.95, HAZARD),
        (1.65, 3.15, HAZARD_DARK),
        (1.65, 3.45, P[1]),
        (1.50, 3.6, P[2]),
        (0.55, 3.6, P[0]),
        (0.50, 3.45, SOOT),
        (0, 3.45, SOOT),
    ],
    20,
)
st.put("dock")
b = st.part("dock back", texel=0.7)
round_dock(b, 0.95, 0.7, 14, P[1], P[0])
st.put("dock back", RX(180) @ T(0, 0, 1.4))
berth = st.part("berth", texel=0.6)
berth.cyl(0.20, 0.20, 0, 0.24, 8, P[2])
berth.cyl(0.14, 0.14, 0.24, 0.28, 8, SOOT)
tug(st.part("tug", texel=0.9), OLIVE)
barge(st.part("barge", texel=0.9))
for i in range(4):
    m = RZ(90 * i + 30) @ T(1.03, 0, 3.6)
    st.put("berth", m)
    kind, k = (("tug", 1.35), ("barge", 1.8), ("tug", 1.2), ("barge", 1.6))[i]
    st.put(kind, m @ T(0, 0, 0.26 + k / 2) @ S(k))
    st.lamp(RZ(90 * i + 75) @ T(1.42, 0, 3.62) @ S(0.12), tint=(1.95, 0.85, 0.22))
st.group("ship 0", 0, (0, 0, 9.0), slide=[0, -4.2, 0], period=120, start=0.35)
st.put("tug", S(1.2), "ship 0", (1.1, 0.8, 0.6), small=True)
for i in range(4):
    st.lamp(RZ(90 * i + 60) @ T(2.5, 0, 1.12) @ S(0.12), W, RED_LAMP)
st.bake(ao=0.5, wear=0.45, wear_col=(0.50, 0.50, 0.47), grime=0.45).save()
