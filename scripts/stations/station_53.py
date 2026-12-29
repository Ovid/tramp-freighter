"""Station 53, BD+68 946: three open hoops on four rails, and a queue of freighters. One unit is 40 m."""

import os, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *

r_ = random.Random(53)
st = Station(
    53,
    name="BD+68 946",
    unit_m=40,
    lamp="#ffdca6",
    dark=0.12,
    pitch=[0.085, 0.10],
    bay=6,
    tile=4,
    glow=2.4,
    mats=dict(hull=dict(relief=0.03, double=True)),
    nofit=["freighter"],
    nocast=["gate frame", "bay", "freighter"],
    star=STARS["M"],
    sun=[40, 4],
    view=dict(
        desktop=dict(hang=88, lean=-50, roll=0, fill=0.85, cy=0.47),
        phone=dict(hang=82, lean=-25, roll=0, fill=0.70, cy=0.47),
    ),
)
W = "gate"
st.group(W, 2)
Z = 9.6
OLD = hexc("#b5a888")
P = (OLD, PALE, STEEL, NEAR_BLACK)
g = rim(
    st,
    "gate",
    W,
    3.05,
    0.62,
    1.15,
    n=24,
    chords=1,
    paint=P,
    window=(0.28, 0.66),
    keels=0,
    tint=lambda i: (0.80, 0.82, 0.84) if i in (4, 11, 18) else (0.95 + 0.04 * (i % 3),) * 3,
)
for n in ("gate", "gate frame"):
    rows = list(st.rows[n])
    for z in (-Z, Z):  # the two outer gates are the same hoop, but they stand still
        st.rows[n] += [(T(0, 0, z) @ m, "still", t, s) for m, _, t, s in rows]
rows = list(st.rows["strip"])
st.rows["strip"] += [(T(0, 0, z) @ m, "still", t, s) for z in (-Z, Z) for m, _, t, s in rows[::2]]
for i in range(24):  # the offices' roof windows look inward at every ship
    m = RZ(15 * i) @ T(g["ri"] - 0.012, 0, 0) @ RY(180)
    st.strip(m, 0.50, 0.30, W)
for i in range(16):
    for z, grp in ((-Z, "still"), (0, W), (Z, "still")):
        for s in (-1, 1):
            st.lamp(
                RZ(22.5 * i + 7.5) @ T(g["ri"] + 0.06, 0, z + s * 0.50) @ S(0.07),
                grp,
                (1.95, 1.55, 0.95),
                i % 2 == 1,
            )
# Four straight rails outside the hoops, with painted lane lines. The middle gate rides on rollers
RR = 3.62
roller = st.part("roller", "steel", texel=0.6)
roller.cyl(0.16, 0.16, -0.14, 0.14, 10, STEEL)
roller.cyl(0.07, 0.07, -0.22, 0.22, 6, NEAR_BLACK)
for i in range(4):
    a = 90 * i
    u = lambda z, r=RR: RZ(a) @ Vector((r, 0, z))
    truss(st, u(-Z - 0.9), u(Z + 0.9), 0.42, 12, (1.05, 0.98, 0.84), t=0.12)
    for s in (-1, 1):
        rod(
            st,
            RZ(a) @ Vector((RR - 0.02, s * 0.235, -Z - 0.9)),
            RZ(a) @ Vector((RR - 0.02, s * 0.235, Z + 0.9)),
            0.035,
            (ORANGE, PALE)[s > 0],
        )
    for z in (-0.32, 0.32):
        for y in (-0.33, 0.33):
            st.put("roller", RZ(a) @ T(3.29, y, z))
        block(st, RZ(a) @ T(3.42, 0, z), (0.14, 0.9, 0.12), OLD)
    for z in (-Z, Z):
        block(st, RZ(a) @ T(3.32, 0, z), (0.36, 0.7, 0.9), OLD)
    for z in (-6.4, -3.2, 3.2, 6.4):  # equipment boxes and gray patches along the rails
        block(
            st,
            RZ(a) @ T(RR + 0.27, 0, z + r_.uniform(-0.6, 0.6)),
            (0.22, 0.34, r_.uniform(0.5, 1.1)),
            r_.choice((GRAY, OLD, STEEL, PALE)),
            small=True,
        )
patches(st, W, 2.62, 2.95, 0.585, 8, (GRAY, STEEL), r=r_, size=(0.14, 0.3), thick=0.02)
# The queue: four small, boxy freighters in a perfectly straight line. A fifth waits out of sight to take the last place
f = st.part("freighter", texel=1.6)
f.loft(
    [chamfer(0.26, 0.22, -0.5), chamfer(0.40, 0.34, -0.40), chamfer(0.40, 0.34, -0.22)],
    lambda i, j: vary(PALE, 0.08),
)
f.box((0, 0, 0.05), (0.12, 0.12, 0.62), NEAR_BLACK)
for i, c in enumerate((RUST, OLIVE)):
    for s in (-1, 1):
        f.box(
            (s * 0.155, 0, -0.06 + 0.27 * i), (0.27, 0.40, 0.24), vary(c if s > 0 else STONE, 0.1)
        )
f.box((0, 0, 0.40), (0.40, 0.34, 0.12), STEEL)
for s in (-1, 1):
    f.cyl(0.06, 0.09, 0.46, 0.54, 6, SOOT, T(s * 0.11, 0, 0))
for i in range(5):
    k = dict(slide=[0, -9.0, 0], period=300, start=((i + 0.55) / 5) % 1, steps=5)
    st.group(f"ship {i}", 0, (0, 0, 10.4), **k)
    st.put("freighter", S(1.5), f"ship {i}")
    st.group(f"ship {i} lamp", 0, (0, 0, 10.4), **k)
    st.lamp(T(0, 0.32, -0.5) @ S(0.08), f"ship {i} lamp", (1.95, 1.7, 1.2))
# Held ships berth at a still, round collar behind the last gate, out of the way of the lane
d = st.part("dock", texel=1.3)
d.lathe(
    [
        (0.20, -0.7, STEEL),
        (0.55, -0.7, OLD),
        (0.85, -0.5, STEEL),
        (0.85, 0.0, PALE),
        (0.74, 0.12, STEEL),
        (0.44, 0.12, NEAR_BLACK),
        (0.40, -0.05, SOOT),
        (0, -0.05, SOOT),
    ],
    18,
)
st.put("dock", T(0, 0, -Z - 1.4))
for i in range(4):
    rod(
        st,
        RZ(90 * i) @ Vector((0.8, 0, -Z - 1.65)),
        RZ(90 * i) @ Vector((RR - 0.1, 0, -Z - 0.85)),
        0.06,
        STEEL,
    )
    st.lamp(RZ(90 * i + 45) @ T(0.80, 0, -Z - 1.3) @ S(0.08), tint=(1.9, 1.5, 0.9))
    st.lamp(RZ(90 * i) @ T(RR, 0, Z + 1.0) @ S(0.11), tint=RED_LAMP)
st.bake(ao=0.4, wear=0.45, grime=0.4).save()
