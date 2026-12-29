"""Station 0, Sol: one plain wheel with six spokes. One unit is 100 m."""

import os, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *

st = Station(
    0,
    name="Sol",
    unit_m=100,
    lamp="#ffe2b0",
    dark=0,
    pitch=[0.075, 0.100],
    bay=6,
    tile=7,
    glow=3.2,
    # double: the roof plant, the ribs, and the rim's bands each have an open side that shows from some angle
    mats=dict(hull=dict(relief=0.022, double=True)),
    star=dict(disc="#fff1d8", light="#ffe9c4", power=1.0),
    sun=[54, 4],
    view=dict(
        desktop=dict(hang=34, lean=0, roll=14, fill=0.85, cy=0.47),
        phone=dict(hang=20, lean=0, roll=14, fill=0.90, cy=0.475),
    ),
)
st.group("wheel", 1)
W = "wheel"

# The rim: floor on the outside at 970 m, a sunken window band in each flat side wall, and a roof that faces the hub
half = [
    (9.52, 0.73),
    (9.30, 0.73),
    (9.27, 0.64),
    (8.72, 0.64),
    (8.69, 0.73),
    (8.52, 0.73),
    (8.34, 0.52),
]
prof = [(9.70, -0.52), (9.70, 0.52)] + half + [(r, -z) for r, z in half[::-1]]
C2 = vary(CREAM, 0.05)
col = [
    CREAM,
    CREAM,
    PALE,
    STEEL,
    NEAR_BLACK,
    STEEL,
    PALE,
    CREAM,
    C2,
    CREAM,
    PALE,
    STEEL,
    NEAR_BLACK,
    STEEL,
    PALE,
    CREAM,
]
seg = st.part("rim", texel=1.5)
rim_section(seg, prof, 10, 3, col)
rib = st.part("flange", texel=1.2)
g = [(r + (0.022 if r > 9 else -0.022), z * 1.03) for r, z in prof if not 0.6 < abs(z) < 0.7]
rim_section(rib, g, 0.7, 1, [PALE])
for i in range(36):
    new = i in (4, 5, 17, 29)
    k = random.uniform(0.90, 1.03)
    t = (1.10, 1.10, 1.09) if new else (k, k, k * 0.985)
    st.put("rim", RZ(10 * i), W, t)
    st.put("flange", RZ(10 * i + 5), W, (0.92, 0.91, 0.88) if i % 3 else (1.06, 1.06, 1.04))
st.part("keel", texel=0.8).box(
    (9.715, 0, 0), (0.05, 0.07, 0.98), STEEL, bottom=False
)  # ribs under the floor
for i in range(144):
    if i % 4 != 2:
        st.put("keel", RZ(2.5 * i), W, small=True)
sky = st.part("skylight", "frost", texel=0.7)
sky.box((8.325, 0, 0), (0.05, 0.98, 0.56), FROST, RZ(0))
for i in range(36):
    if i % 6 != 3:
        st.put("skylight", RZ(10 * i), W, (0.62, 0.60, 0.50))
for i in range(108):  # window bands: three decks, all lit
    for s in (1, -1):
        st.strip(
            RZ(10 / 3 * i) @ T(8.995, 0, s * 0.652) @ RY(-90 * s) @ RX(90 - 90 * s), 0.514, 0.30, W
        )
box = st.part("clutter", texel=0.6)
box.box((0, 0, 0), (1, 1, 1), STEEL, bottom=False)  # plant on the roof, standing toward the hub
for i in range(54):
    a = random.uniform(0, 360)
    if abs((a % 60) - 30) > 5:
        h = random.uniform(0.05, 0.13)
        st.put(
            "clutter",
            RZ(a)
            @ T(8.34 - h / 2, 0, random.choice((-1, 1)) * random.uniform(0.34, 0.42))
            @ S(h, random.uniform(0.10, 0.34), random.uniform(0.07, 0.14)),
            W,
            random.choice(((1, 1, 1), (1.3, 1.2, 1), (0.6, 0.6, 0.6))),
            True,
        )

# Spokes: a lift shaft with a painted lane line, and flared feet
sp = st.part("spoke", texel=1.6)
lane = lambda i, j: PALE if j in (1, 5) else CREAM
beam(sp, 2.15, 2.9, 1.15, 0.92, 0.12, STEEL, w1=0.66, h1=0.60, caps=False)
beam(sp, 2.9, 7.55, 0.66, 0.60, 0.12, lane, caps=False)
beam(sp, 7.55, 8.42, 0.66, 0.60, 0.12, STEEL, w1=1.35, h1=0.98, caps=False)
for x in (3.7, 4.55, 5.4, 6.25, 7.1):
    beam(sp, x - 0.04, x + 0.04, 0.73, 0.67, 0.12, STEEL)
for y in (-0.13, 0.13):
    sp.box((5.2, y, 0.315), (4.5, 0.05, 0.03), NEAR_BLACK)
    sp.box((5.2, y, -0.315), (4.5, 0.05, 0.03), NEAR_BLACK)
for i in range(6):
    st.put("spoke", RZ(60 * i + 30), W)
    for k in range(5):  # decks stack along a spoke, so its windows run across
        for s in (1, -1):
            if k:
                st.strip(
                    RZ(60 * i + 30)
                    @ T(2.95 + 0.85 * k + 0.20, s * 0.333, 0)
                    @ RZ(90 * s)
                    @ RX(-90 * s),
                    0.30,
                    0.10,
                    W,
                )

hub = st.part("hub", texel=1.3)
hub.lathe(
    [
        (1.02, 0.98, STEEL),
        (1.30, 0.98, STEEL),
        (1.34, 0.90, STEEL),
        (1.62, 0.86, CREAM),
        (1.66, 0.74, STEEL),
        (2.02, 0.70, PALE),
        (2.22, 0.52, CREAM),
        (2.26, 0.22, CREAM),
        (2.18, 0.20, NEAR_BLACK),
        (2.18, -0.20, NEAR_BLACK),
        (2.26, -0.22, NEAR_BLACK),
        (2.22, -0.52, CREAM),
        (2.02, -0.70, CREAM),
        (1.66, -0.74, PALE),
        (1.62, -0.86, STEEL),
        (1.34, -0.90, CREAM),
        (1.02, -0.98, STEEL),
    ],
    6,
    -30,
    30,
    down=True,
)
for a in (-15, 15):
    hub.box((1.84, 0, 0.74), (0.26, 0.34, 0.09), STEEL, RZ(a))
    hub.box((1.84, 0, -0.74), (0.26, 0.34, 0.09), STEEL, RZ(a))
for i in range(6):
    st.put("hub", RZ(60 * i), W)
    for a in (-20, 0, 20):
        for s in (1, -1):
            st.strip(
                RZ(60 * i + a) @ T(1.47, 0, s * 0.892) @ RY(-90 * s) @ RX(90 - 90 * s),
                0.36,
                0.10,
                W,
            )

# The dock never turns: a collar at each end of the axle, with ships at the near one
d = st.part("dock", texel=1.4)
round_dock(d, 0.98, 0.62, 24, PALE)
band(d, 0.98, 0.10, 0.05, 24, NEAR_BLACK)
st.put("dock", T(0, 0, 0.92))
st.put("dock", RX(180) @ T(0, 0, 0.92))
bay = st.part("berth")
bay.cyl(0.13, 0.13, 0, 0.16, 8, STEEL)
bay.cyl(0.09, 0.09, 0.16, 0.19, 8, SOOT)
bay.box((0.17, 0, 0.10), (0.08, 0.09, 0.2), NEAR_BLACK)
mast = st.part("mast")
mast.cyl(0.20, 0.13, 0, 1.5, 8, STEEL)
[mast.box((0, 0, z), (0.42, 0.42, 0.06), NEAR_BLACK) for z in (0.35, 1.1)]
st.put("mast", RX(180) @ T(0, 0, 1.45))
tug(st.part("tug", texel=0.8))
barge(st.part("barge", texel=0.8))
for i, (a, r, kind) in enumerate(
    (
        (20, 0.66, "tug"),
        (92, 0.66, "barge"),
        (164, 0.66, "tug"),
        (236, 0.66, "barge"),
        (308, 0.66, "tug"),
    )
):
    st.put("berth", RZ(a) @ T(r, 0, 1.50))
    st.put(kind, RZ(a) @ T(r, 0, 1.50 + 0.19 + 0.25) @ RZ(40 * i) @ S(0.5), small=i > 1)
rad = st.part("radiator", texel=0.8)
radiator(rad, 2.6, 0.85)
for k in range(4):
    st.put(
        "radiator",
        T(0, 0, -1.95 - 0.5 * (k // 2))
        @ RZ(180 * (k % 2) + 135)
        @ T(0.1, 0, 0)
        @ RX(90)
        @ S(1 if k < 2 else 0.8, 0.5, 1),
    )
beacon_mast(st.part("stalk"), 0.3)
for i in range(6):
    st.put("stalk", RZ(60 * i + 30) @ T(2.02, 0, 0.70), W)
    st.lamp(RZ(60 * i + 30) @ T(2.02, 0, 1.03) @ S(0.07), W, (1.9, 0.16, 0.1), beacon=True)
st.lamp(RX(180) @ T(0, 0, 3.0) @ S(0.09), tint=(1.9, 0.16, 0.1), beacon=True)
st.bake(ao=0.5, wear=0.3, grime=0.25).save()
