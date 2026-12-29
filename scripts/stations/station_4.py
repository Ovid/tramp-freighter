"""Station 4, Barnard's Star: six straight modules in a hexagon round a drill derrick. One unit is 10 m."""

import os, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *

st = Station(
    4,
    name="Barnard's Star",
    unit_m=10,
    **{**SOL, "dark": 0},
    pitch=[0.125, 0.16],
    bay=9,
    tile=5,
    glow=2.1,
    mats=dict(hull=dict(relief=0.03, double=True), grow=dict(emit=1.5)),
    star=STARS["M"],
    sun=[46, 4],
    view=dict(
        desktop=dict(hang=60, lean=-34, roll=0, fill=0.76, cy=0.48),
        phone=dict(hang=62, lean=-22, roll=0, fill=0.62, cy=0.50),
    ),
)
W = "ring"
st.group(W, 2)
OLD = hexc("#b8a988")
PRIMER = hexc("#8a5638")
# One straight module, along Y at its middle. Down is +X. Its decks bow a little, so the floor is a shallow arc
A, L, HT, D = 7.05, 7.75, 1.55, 0.95  # radius at the middle, length, height, half depth
mod = st.part("module", texel=1.7)
sect = lambda y, k=0.0: [
    (x + k * math.copysign(1, x - A), y, z)
    for x, z in [
        (A + 0.80, -0.62),
        (A + 0.80, 0.62),
        (A + 0.50, D),
        (A + 0.36, D),
        (A + 0.33, D - 0.09),
        (A - 0.33, D - 0.09),
        (A - 0.36, D),
        (A - 0.48, D),
        (A - 0.76, 0.6),
        (A - 0.76, -0.6),
        (A - 0.48, -D),
        (A - 0.36, -D),
        (A - 0.33, -D + 0.09),
        (A + 0.33, -D + 0.09),
        (A + 0.36, -D),
        (A + 0.50, -D),
    ]
]
paint = [
    NEAR_BLACK,
    OLD,
    PALE,
    STEEL,
    NEAR_BLACK,
    STEEL,
    PALE,
    OLD,
    OLD,
    OLD,
    PALE,
    STEEL,
    NEAR_BLACK,
    STEEL,
    PALE,
    OLD,
]
mod.loft([sect(-L / 2), sect(L / 2)], lambda i, j: paint[j], caps=(False, False))
for y in (-2.9, -1.0, 1.0, 2.9):  # ring frames, proud of the skin
    f = [
        (A + 0.86, -0.64),
        (A + 0.86, 0.64),
        (A + 0.52, D + 0.05),
        (A - 0.50, D + 0.05),
        (A - 0.81, 0.62),
        (A - 0.81, -0.62),
        (A - 0.50, -D - 0.05),
        (A + 0.52, -D - 0.05),
    ]
    mod.loft([[(x, y + e, z) for x, z in f] for e in (-0.09, 0.09)], STEEL)
for y in (-2.0, 0, 2.0):
    mod.box((A + 0.83, y, 0), (0.09, 0.14, 1.1), STEEL)
mod.box((A - 0.82, 1.9, 0.1), (0.16, 0.9, 0.7), GRAY)
mod.box((A - 0.80, -1.7, -0.2), (0.12, 0.5, 0.5), RUST)
knee = st.part("knee", texel=1.2)  # the joint at each corner, standing proud
R6 = A / math.cos(math.radians(30))
kn = lambda t, g: [
    (R6 - (A - x) * 1.155 + (g if x > A else -g), y_, z * (1 + g * 0.6))
    for x, y_, z in [(q[0], 0, q[2]) for q in sect(0)]
    if True
    for y_ in (t,)
]
f8 = [
    (0.92, -0.66),
    (0.92, 0.66),
    (0.58, D + 0.10),
    (-0.56, D + 0.10),
    (-0.92, 0.62),
    (-0.92, -0.62),
    (-0.56, -D - 0.10),
    (0.58, -D - 0.10),
]
c30 = math.cos(math.radians(30))
knee.loft(
    [
        [(R6 + x / c30 - abs(e) * math.tan(math.radians(30)), e, z) for x, z in f8]
        for e in (-0.62, 0, 0.62)
    ],
    lambda i, j: GRAY,
)
wear6 = [
    (1, 1, 1),
    (0.94, 0.90, 0.84),
    (1.06, 1.05, 1.0),
    (0.98, 0.92, 0.80),
    (1.02, 1.02, 1.02),
    (0.92, 0.92, 0.90),
]
for i in range(6):
    m = RZ(60 * i)
    st.put("module", m, W, wear6[i])
    st.put("knee", m @ RZ(30), W)
    for y in (-2.75, -0.95 * 0, 2.75) if False else (-1.95, 0, 1.95):
        for s in (1, -1):
            st.strip(m @ T(A, y, s * (D - 0.075)) @ RY(-90 * s) @ RX(90 - 90 * s), 1.60, 0.60, W)
    block(
        st, m @ T(A + 0.02, 3.0, D - 0.02), (0.5, 0.42, 0.08), (STEEL, RUST, PALE)[i % 3], W, True
    )
spoke(
    st.part("spoke", texel=1.6),
    1.25,
    6.35,
    0.80,
    0.74,
    foot=1.6,
    c=OLD,
    trim=STEEL,
    rings=4,
    lane=PALE,
)
for i in range(3):
    st.put("spoke", RZ(120 * i), W)
    spoke_windows(st, RZ(120 * i), 2.0, 5.6, 0.80, 0.74, 5, W, tall=0.14)
hub(st, "hub", W, 1.7, 1.15, n=6, paint=(OLD, PALE, STEEL, NEAR_BLACK), sides=3, bore=0.50)

# The derrick runs right through the hub, and turns with the ring. The bit is at the back
bay = st.part("bay", "steel", texel=1.0)
girder_bay(bay, 1.0, 0.10, PRIMER)
for i in range(3):
    st.put("bay", T(0, 0, 1.1 + 1.05 * i) @ S(1.05, 1.05, 1.05), W)
for i in range(4):
    st.put("bay", T(0, 0, -1.1 - 1.05 * (i + 1)) @ S(1.05, 1.05, 1.05), W, (0.8, 0.72, 0.66))
rod(st, (0, 0, -6.2), (0, 0, 4.2), 0.16, NEAR_BLACK, W)
for i in range(4):
    rod(
        st,
        RZ(90 * i) @ Vector((0.53, 0, -3.2)),
        RZ(90 * i) @ Vector((1.35, 0, -1.1)),
        0.05,
        PRIMER,
        W,
        True,
    )
block(st, T(0.75, 0, -4.4), (0.5, 0.9, 1.1), OLIVE, W)
block(st, T(-0.72, 0.1, -3.9), (0.45, 0.7, 0.7), RUST, W)
bit = st.part("bit", "dark", texel=1.4)
bit.lathe(
    [
        (0, -8.3, STEEL),
        (0.30, -8.05, STEEL),
        (0.62, -7.55, NEAR_BLACK),
        (0.95, -7.0, STEEL),
        (1.02, -6.75, NEAR_BLACK),
        (0.80, -6.55, SOOT),
        (0.42, -6.45, STEEL),
        (0.42, -5.3, SOOT),
    ],
    12,
)
for i in range(12):  # three spirals of worn teeth
    for k in range(3):
        r, z = 0.45 + 0.26 * k, -7.95 + 0.42 * k
        if i % 3 == 0:
            bit.box((r, 0, z), (0.26, 0.17, 0.30), PALE, RZ(30 * i + 34 * k) @ T(0, 0, 0))
st.put("bit", None, W, (1.25, 1.1, 0.95))

# Still: a bearing, and the square dock with its three bays side by side
bearing = st.part("dock bearing", texel=0.9)
bearing.lathe(
    [
        (0.55, 4.25, STEEL),
        (0.80, 4.30, STEEL),
        (0.80, 4.62, NEAR_BLACK),
        (0.66, 4.68, STEEL),
        (0.66, 5.0, PALE),
    ],
    16,
)
st.put("dock bearing")
F, B = 7.0, 5.0  # the open front, and the back
dock = st.part("dock", texel=1.9)
X = (-2.55, -0.85, 0.85, 2.55)
dock.box((0, 0, B + 0.12), (5.3, 1.9, 0.24), GRAY)
for y in (-0.88, 0.88):
    dock.box((0, y, (F + B) / 2 + 0.1), (5.3, 0.16, F - B - 0.2), OLD)
    dock.box((0, y * 1.02, F - 0.05), (5.42, 0.22, 0.16), STEEL)
for x in X:
    dock.box((x, 0, (F + B) / 2 + 0.1), (0.16, 1.62, F - B - 0.2), OLD)
    dock.box((x, 0, F - 0.05), (0.22, 1.9, 0.14), STEEL)
for x in X[:3]:
    for e in (-0.42, 0, 0.42):  # painted lane lines lead to the bays
        dock.box((x + 0.85 + e, 0.975, 6.1), (0.07, 0.03, 1.4), PALE if x != X[2] else ORANGE)
for x in (-1.9, 0.2, 1.4):
    dock.box((x, -1.02, 5.9), (0.7, 0.14, 0.7), STEEL)
st.put("dock")
bright = st.part(
    "bay 3", "grow"
)  # its own walls glow, because the lamps in it are what we remember
x0, x1, y0, y1, z0, z1 = 0.945, 2.455, -0.785, 0.785, B + 0.26, F - 0.10
WARM, SIDE = (0.95, 0.80, 0.55), (0.62, 0.50, 0.33)
bright.face([(x0, y0, z0), (x1, y0, z0), (x1, y1, z0), (x0, y1, z0)], WARM)
bright.face([(x0, y0, z0), (x0, y1, z0), (x0, y1, z1), (x0, y0, z1)], SIDE)
bright.face([(x1, y0, z0), (x1, y0, z1), (x1, y1, z1), (x1, y1, z0)], SIDE)
bright.face([(x0, y1, z0), (x1, y1, z0), (x1, y1, z1), (x0, y1, z1)], SIDE)
bright.face([(x0, y0, z0), (x0, y0, z1), (x1, y0, z1), (x1, y0, z0)], SIDE)
st.put("bay 3")
for x in (1.25, 1.70, 2.15):
    st.lamp(T(x, 0.70, 6.45) @ S(0.24, 0.05, 0.5), tint=(1.99, 1.75, 1.25))
for x in (-1.7, 0):
    st.lamp(T(x, 0.74, 6.6) @ S(0.3, 0.04, 0.10), tint=(1.2, 0.95, 0.6))
port = st.part("port", texel=0.6)
port.cyl(0.36, 0.30, 0, 0.35, 10, STEEL)
port.cyl(0.24, 0.24, 0.35, 0.40, 10, SOOT)
for x in (-1.7, 0, 1.7):
    st.put("port", T(x, 0, B + 0.25))
tug(st.part("tug", texel=1.0))
st.put("tug", T(-1.7, 0, B + 0.65 + 0.95) @ RZ(90) @ S(1.9))
for x in (-2.55, 2.55):
    st.lamp(T(x, 0.98, F + 0.02) @ S(0.10), tint=RED_LAMP)
for i in range(6):
    st.lamp(RZ(60 * i + 30) @ T(R6 - 0.3, 0, D + 0.16) @ S(0.10), W, RED_LAMP)
st.bake(ao=0.45, wear=0.45, grime=0.4).save()
