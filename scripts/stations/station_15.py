"""Station 15, Ross 128: a slender farm ring on twelve cables, under a huge tilted mirror. One unit is 60 m."""

import os, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *

st = Station(
    15,
    name="Ross 128",
    unit_m=60,
    **CENTAURI,
    pitch=[0.10, 0.13],
    bay=8,
    tile=7,
    glow=2.2,
    mats=dict(
        hull=dict(relief=0.025, double=True),
        grow=dict(emit=1.25),
        mirror=dict(tileMix=0.12, rough=0.36),
    ),
    nocast=["ring keel", "ring frame"],
    star=STARS["M"],
    sun=[-34, 4],
    view=dict(
        desktop=dict(hang=40, lean=52, roll=0, fill=0.84, cy=0.47),
        phone=dict(hang=52, lean=62, roll=0, fill=0.52, cy=0.50),
    ),
)
W = "ring"
st.group(W, 1.2)
P = CENTAURI_PAINT
GLASS = [
    (0.60, 0.80, 0.22),
    (0.95, 0.88, 0.28),
    (0.72, 0.86, 0.26),
    (1.05, 0.80, 0.24),
    (0.50, 0.70, 0.22),
    (0.85, 0.92, 0.34),
]
rim(
    st,
    "ring",
    W,
    10.1,
    1.05,
    1.7,
    n=48,
    chords=1,
    paint=P,
    window=(0.2, 0.46),
    roof=1.18,
    roof_mat="grow",
    roof_tint=lambda i: (
        (0.34, 0.33, 0.26)
        if i in (5, 17, 18, 30, 41)
        else tuple(v * (0.85 + 0.3 * ((i * 7) % 5) / 4) for v in GLASS[(i * 5) % 6])
    ),
    tint=lambda i: (1.12, 1.10, 1.04) if i in (3, 4, 22, 35) else (0.94 + 0.03 * (i % 4),) * 3,
    keels=1,
)
st.parts["ring roof"].plain = True  # or the first one's shadows would show on every copy
bar = st.part("mullion", "steel", texel=0.4)  # the glazing bars, across each pane
for z in (-0.35, 0.35):
    bar.box((9.02, 0, z), (0.06, 1.16, 0.05), STEEL)
for i in range(48):
    st.put("mullion", RZ(7.5 * i), W, small=True)
for i in range(12):  # cables, taut and straight, in pairs to both ends of the hub
    for s in (-1, 1):
        rod(
            st,
            RZ(30 * i) @ Vector((1.0, 0, 0.75 * s)),
            RZ(30 * i) @ Vector((9.1, 0, 0.62 * s)),
            0.045,
            PALE,
            W,
        )
    block(st, RZ(30 * i) @ T(9.0, 0, 0), (0.22, 0.42, 1.5), STEEL, W)
hub(st, "hub", W, 1.35, 1.0, n=6, paint=P, sides=4)
# A cone at the hub spreads the mirror's light to the roof
cone = st.part("cone", "mirror", texel=0.8)
cone.lathe(
    [
        (0.98, 1.0, STEEL),
        (1.0, 1.15, MIRROR),
        (0.62, 1.7, MIRROR),
        (0.30, 2.5, MIRROR),
        (0.0, 2.95, MIRROR),
    ],
    12,
)
st.put("cone", None, W, (1.1, 1.1, 1.08))

# Still: the mirror on its own bearing. It is tilted so that starlight goes straight down the axle
s = sun_dir(st)
n = (s - Vector((0, 0, 1))).normalized()
C = Vector((0, 0, 8.6))
M = facing(C, n)
mir = st.part("mirror", "mirror", texel=1.4)
r_ = random.Random(15)
disc_wedge(
    mir,
    [(0.5, 2.6, 1), (2.6, 4.8, 2), (4.8, 6.9, 2), (6.9, 8.9, 3)],
    30,
    [hexc("#cfd8de"), hexc("#8a959c"), hexc("#aab5bb"), hexc("#bcc8cf")],
    0.05,
    0.03,
    r=r_,
    tip=2.4,
)
frame = st.part("frame", "steel", texel=0.8)
for r in (2.6, 5.6, 8.7):
    band(frame, r, 0.12, 0.12, 3, STEEL, -15, 15, free=True)
frame.box((4.6, 0, -0.06), (8.4, 0.12, 0.16), STEEL)
for i in range(12):
    dull = i in (2, 7)
    st.put("mirror", M @ RZ(30 * i), tint=(0.55, 0.53, 0.48) if dull else (1, 1, 1))
    st.put("frame", M @ T(0, 0, -0.16) @ RZ(30 * i + 15), tint=(0.9, 0.85, 0.75))
back = M @ T(0, 0, -0.9)
c = back.translation
for i in range(6):
    rod(st, c, M @ RZ(60 * i) @ Vector((5.6, 0, -0.2)), 0.05, STEEL)
# four long legs from the still bearing to the mirror's frame, passing inside the ring's cables
u = (Vector((0, 0, 1)) - n * n.z).normalized()
side = n.cross(u)
collar = st.part("dock bearing", texel=0.8)
collar.lathe(
    [(1.12, 0.98, STEEL), (1.22, 1.02, STEEL), (1.22, 1.18, PALE), (1.04, 1.22, STEEL)], 18
)
st.put("dock bearing")
for q in ((-5.6, 3.2), (-5.6, -3.2), (1.0, 5.6), (1.0, -5.6)):
    foot = M @ Vector((0, 0, 0)) - Vector((0, 0, 0)) + u * q[0] + side * q[1] - n * 0.2
    f = Vector((foot.x, foot.y, 0)).normalized() * 1.18
    truss(st, Vector((f.x, f.y, 1.12)), foot, 0.22, 7, (0.95, 0.9, 0.8))
d = st.part("dock", texel=1.3)
round_dock(d, 0.85, 0.75, 20, PALE, P[0])
st.put("dock", RX(180) @ T(0, 0, 1.0))
barge(st.part("barge", texel=0.9))
for a in (30, 210):
    shuttle(st, RX(180) @ RZ(a) @ T(0.45, 0, 1.6), "barge", 1.0, small=a == 210)
radiator(st.part("radiator", texel=0.8), 3.0, 0.9, PALE)
rod(st, (0, 0, -1.7), (0, 0, -3.6), 0.10, STEEL)
e = Vector(
    (s.x, s.y, 0)
).normalized()  # flat to the axle's own plane, so that the panels stay edge-on to the star
for k, z in enumerate((-2.5, -3.2)):
    for f in (0, 180):
        a = math.degrees(math.atan2(e.y, e.x)) + f
        st.put("radiator", T(0, 0, z) @ RZ(a) @ RX(90) @ S(1 - 0.2 * k, 0.55, 1))
for i in range(6):
    st.lamp(RZ(60 * i + 15) @ T(1.1, 0, 0.86) @ S(0.07), W, RED_LAMP, beacon=True)
st.lamp(Matrix.Translation(M @ Vector((8.95, 0, 0))) @ S(0.12), tint=RED_LAMP, beacon=True)
st.lamp(Matrix.Translation(M @ Vector((-8.95, 0, 0))) @ S(0.12), tint=RED_LAMP, beacon=True)
st.lamp(RX(180) @ T(0, 0, 3.65) @ S(0.08), tint=(1.8, 1.4, 0.8))
st.bake(ao=0.5, wear=0.3, grime=0.3).save()
