"""Station 33, L 725-32: half a dead freighter, still lived in, held in a horseshoe of steel. One unit is 21 m. The cut faces -Y."""

import os, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *

r_ = random.Random(33)
st = Station(
    33,
    name="L 725-32",
    unit_m=21,
    **ERIDANI,
    pitch=[0.17, 0.2],
    bay=5,
    tile=5,
    glow=2.8,
    fillLight=1.7,
    breathe=[6, 0.55],
    mats=dict(
        hull=dict(relief=0.04, double=True),
        grow=dict(emit=0.6, tileMix=0.15),
        steel=dict(double=True),
    ),
    nocast=["bundle a", "bundle b", "limb", "knuckle", "bay"],
    star=STARS["M"],
    sun=[46, 4],
    view=dict(
        desktop=dict(hang=0, lean=0, roll=24, fill=0.75, cy=0.49),
        phone=dict(hang=0, lean=0, roll=20, fill=0.61, cy=0.50),
    ),
)
P = ERIDANI_PAINT
# The horseshoe: lattice bent round in flat bays, open on the right, where the missing half would be
R = 8.7
A0, A1, N = 42, 318, 15
at = lambda a, r=R, y=0.0: Vector((r * math.cos(math.radians(a)), y, r * math.sin(math.radians(a))))
D = 1.05
for y in (-D, D):
    for i in range(N):
        a, b = [A0 + (A1 - A0) * (i + e) / N for e in (0, 1)]
        truss(st, at(a, R, y), at(b, R, y), 0.72, 1, (1.0, 1.0, 0.98), t=0.13)
for i in range(N + 1):
    a = A0 + (A1 - A0) * i / N
    rod(st, at(a, R - 0.3, -D), at(a, R - 0.3, D), 0.10, STEEL)
    rod(st, at(a, R + 0.3, -D), at(a, R + 0.3, D), 0.10, STEEL)
    if i < N:
        b = A0 + (A1 - A0) * (i + 1) / N
        rod(st, at(a, R, -D), at(b, R, D), 0.07, STEEL, small=True)
hz = st.part("hazard band", texel=1.0)
sq = lambda w, z: [(-w, -w, z), (w, -w, z), (w, w, z), (-w, w, z)]
hz.loft(
    [sq(0.475, (i - 3) * 0.2) for i in range(7)], lambda i, j: (HAZARD, HAZARD_DARK)[min(i, 5) % 2]
)
for a in (A0 + 4, 112, 180, 248, A1 - 4):
    for y in (-D, D):
        m = facing(at(a, R, y), at(a + 90, 1))
        st.put("hazard band", m)
for a in (A0, A1):
    block(st, facing(at(a), at(a + 90, 1)), (1.1, 3.0, 0.25), P[2])
# Half of an old freighter, tilted 40 degrees against the frame. Its axis is Y, and the cut is at y = -3
HULL = RY(-40)
W2, H2, CUT = 3.95, 3.45, -3.2
OL, GY = hexc("#75754f"), hexc("#7b7c74")
hs = st.part("hull shell", texel=2.6)
sec = lambda y, w, h, k: [(x, y, z) for x, z, _ in chamfer(2 * w, 2 * h, 0, k / 2)]
RINGS = [
    (CUT + 0.05, W2, H2, 0.42),
    (-0.6, W2, H2, 0.42),
    (1.8, W2, H2, 0.42),
    (4.2, W2 * 0.93, H2 * 0.95, 0.42),
    (6.6, W2 * 0.70, H2 * 0.74, 0.40),
    (8.5, W2 * 0.34, H2 * 0.36, 0.36),
    (9.1, W2 * 0.14, H2 * 0.16, 0.3),
]
PAL = [
    [vary(r_.choice((OL, OL, GY, hexc("#6a6b4a"), hexc("#85826a"))), 0.12, r_) for _ in range(8)]
    for _ in RINGS
]
hs.loft([sec(*q) for q in RINGS], lambda i, j: PAL[i][j], caps=(False, True))
st.put("hull shell", HULL)
fr = st.part("hull frame", texel=0.8)
fr.loft(
    [
        sec(y, W2 * k, H2 * k, 0.42)  # the sides reach into the hull
        for y, k in ((-0.09, 0.97), (-0.09, 1.03), (0.09, 1.03), (0.09, 0.97))
    ],
    tuple(v * 0.8 for v in GY),
    caps=(False, False),
)
for y, k in ((-1.9, 1), (-0.6, 1), (0.6, 1), (1.8, 1), (4.2, 0.945)):
    st.put("hull frame", HULL @ T(0, y, 0) @ S(k, 1, k))
for i in range(16):  # plates, hatches, and old fittings
    s, y = r_.choice((-1, 1)), r_.uniform(-2.6, 3.0)
    if i % 2:
        m = HULL @ T(s * (W2 + 0.03), y, r_.uniform(-1.3, 1.3))
        sz = (0.08, r_.uniform(0.5, 1.1), r_.uniform(0.4, 1.0))
    else:
        m = HULL @ T(r_.uniform(-1.4, 1.4), y, s * (H2 + 0.03))
        sz = (r_.uniform(0.5, 1.1), r_.uniform(0.5, 1.1), 0.08)
    block(st, m, sz, vary(r_.choice((GRAY, RUST, OL, STEEL)), 0.12, r_), small=i % 3 == 0)
block(st, HULL @ T(0, 4.9, H2 * 0.92), (1.9, 1.3, 0.6), GY)
st.strip(HULL @ T(0, 4.24, H2 * 0.94) @ RZ(-90), 1.5, 0.2)
# The open face: one deck slice, placed five times, like the floors of a doll's house
DK = 2 * H2 * 0.93 / 5
ds = st.part("deck", texel=1.8)
ds.plain = "scaled"  # or the first one's shadows would show on every copy
w_ = W2 * 0.95
FLOOR_, WALL_ = hexc("#6d6a5e"), hexc("#8d8772")
ds.box((0, 1.0, 0.04), (2 * w_, 2.2, 0.10), FLOOR_)
ds.box((0, 2.05, DK / 2), (2 * w_, 0.08, DK), WALL_)
ds.box((0, -0.12, 0.04), (2 * w_, 0.10, 0.16), hexc("#4a4640"))
XC = [-w_, -w_ * 0.52, -w_ * 0.08, w_ * 0.42, w_]
for x in XC:
    ds.box((x, 1.0, DK / 2), (0.08, 2.1, DK), WALL_)
fu = st.part("furniture", texel=0.8)  # a bunk, a table, and a locker, to give the rooms their scale
fu.box((-0.35, 0.8, 0.22), (0.55, 0.9, 0.20), hexc("#7a4b38"))
fu.box((0.32, 0.6, 0.24), (0.36, 0.36, 0.06), hexc("#8b7650"))
fu.box((0.32, 0.6, 0.13), (0.08, 0.08, 0.2), STEEL)
fu.box((0.42, 1.55, 0.40), (0.30, 0.32, 0.66), hexc("#59605a"))
glow = st.part("room light", "lamp")
glow.box((0, 0, 0), (1, 0.03, 1), (1.0, 0.52, 0.20))
room = 0
LIT = {(0, 1), (1, 2), (1, 0), (2, 1), (2, 2), (3, 3), (3, 1), (4, 2)}
for f in range(5):
    m = (
        HULL @ T(0, CUT + 0.05, -H2 * 0.93 + DK * f) @ S(1, 0.42, 1)
    )  # shallow, so that the lit back walls show from the side
    k = 0.80 if f in (0, 4) else 1.0
    st.put("deck", m @ S(k, 1, 1))
    for j in range(4):
        x0, x1 = XC[j] * k, XC[j + 1] * k
        q = m @ T((x0 + x1) / 2, 0, 0)
        if (
            f,
            j,
        ) in LIT:  # lit from the back wall and the ceiling, so that the furniture stands out dark
            t = r_.uniform(0.55, 0.85)
            st.put(
                "room light",
                q @ T(0, 2.0, DK * 0.52) @ S((x1 - x0) * 0.90, 1, DK * 0.84),
                tint=(t * 1.15, t * r_.uniform(0.55, 0.72), t * r_.uniform(0.16, 0.34)),
            )
            st.lamp(q @ T(0, 0.9, DK - 0.10) @ S(0.55, 0.16, 0.05), tint=(1.6, 1.0, 0.45))
            st.put("furniture", q, small=True)
        elif r_.random() < 0.6:
            block(
                st,
                q @ T(r_.uniform(-0.3, 0.3), 1.2, 0.3),
                (0.5, 0.6, 0.45),
                r_.choice((RUST, GRAY, OL)),
                small=True,
            )
# The cut glows, brighter and dimmer
cu = st.part("cut", "grow", texel=0.6)
a_, b_ = sec(CUT, W2 * 1.005, H2 * 1.005, 0.42), sec(CUT, W2 * 0.955, H2 * 0.955, 0.42)
for i in range(8):
    j = (i + 1) % 8
    cu.face([a_[i], a_[j], b_[j], b_[i]], vary((1.0, 0.30, 0.05), 0.2, r_))
    cu.face(
        [
            a_[j],
            a_[i],
            tuple(Vector(a_[i]) + Vector((0, 0.16, 0))),
            tuple(Vector(a_[j]) + Vector((0, 0.16, 0))),
        ],
        (0.8, 0.16, 0.03),
    )
st.put("cut", HULL, tint=(1.9, 1.6, 1.4))
sp = random.Random(33)  # its own, so that nothing after it moves
for i in range(9):  # sparks fly straight in a vacuum
    p = HULL @ (Vector(a_[i % 8]).lerp(Vector(a_[(i + 1) % 8]), sp.random()))
    d = HULL.to_3x3() @ Vector((sp.gauss(0, 0.6), -1, sp.gauss(0, 0.6))).normalized()
    spark = aim(p + d * sp.uniform(0.15, 0.6), p + d * sp.uniform(0.9, 1.6))
    st.lamp(spark @ T(0, 0, 0.5) @ S(0.045, 0.045, 1), tint=(1.95, 1.1, 0.35), small=True)
# Clamps on the inside of the horseshoe
for a, y in ((75, 0.4), (128, -0.4), (180, 0.6), (232, -0.4), (285, 0.4)):
    root = at(a, R - 0.4, y * 0.8)
    v = (HULL.inverted() @ at(a, 1.0)).normalized()
    s = min(
        W2 / max(abs(v.x), 1e-6), H2 / max(abs(v.z), 1e-6), (W2 + H2) * 0.80 / (abs(v.x) + abs(v.z))
    )
    hold = at(a, s + 0.12, y)
    machine_arm(st, [root, root.lerp(hold, 0.5) + at(a + 90, 0.55), hold], 0.72, OCHRE)
# One arm draws a hull plate slowly away
root = at(A0 + 30, R - 0.4, -1.0)
elbow, hand = Vector((6.4, -3.6, 5.0)), Vector((4.4, -5.4, 2.6))
st.group("drift plate", 0, tuple(elbow), drift=16)
machine_arm(st, [root, elbow, hand], 0.55, STEEL, hand="drift plate")
block(
    st,
    Matrix.Translation(hand - elbow + Vector((-0.30, -0.05, -0.25))) @ RY(-40) @ RZ(12),
    (0.10, 1.9, 1.7),
    OL,
    "drift plate",
)
# Nets of sorted scrap along the outside
for n, c in (("a", RUST), ("b", GRAY)):
    bundle(st.part("bundle " + n, texel=0.9), r_, c)
for i in range(16):
    a = A0 + 12 + (A1 - A0 - 24) * i / 15
    s = r_.uniform(1.3, 1.9)
    net = at(a, R + 0.25 + s * 0.35, r_.uniform(-0.5, 0.5))
    for y in (-D, D):  # tied to both girders
        rod(st, at(a, R, y), net, 0.05, STEEL, small=i % 2 == 1)
    st.put(
        "bundle " + "ab"[(i // 3) % 2],
        facing(net, at(a, 1), r_.uniform(0, 360)) @ S(s, s * 1.15, s),
        tint=(r_.uniform(0.8, 1.2),) * 3,
        small=i % 2 == 1,
    )
for i in range(12):
    a = A0 + 8 + (A1 - A0 - 16) * i / 11
    st.lamp(facing(at(a, R - 0.52, -D - 0.3), (0, -1, 0)) @ S(0.24), tint=(1.95, 0.85, 0.2))
cabin(st.part("cabin", texel=1.3), 2.0, 0.95, 0.8, hexc("#8f918a"), r_)
for a in (150, 210):
    m = facing(at(a, R, D + 0.4), (0, 1, 0), a)
    st.put("cabin", m)
    for s in (-1, 1):
        st.strip(m @ T(0, s * 0.48, 0.46) @ RZ(90 * s), 1.2, 0.18)
# Two still arms at the tips, well clear of the cutting
d = st.part("dock", texel=1.0)
round_dock(d, 0.62, 1.0, 16, P[1], P[0])
barge(st.part("barge", texel=1.0))
for i, a in enumerate((A0, A1)):
    tip = at(a)
    end = tip + Vector((2.0, 0, 0.5 if i == 0 else -0.5))
    truss(st, tip, end + (end - tip).normalized() * 0.5, 0.5, 2, (1, 1, 0.98))
    m = facing(end, (1, 0, 0.0))
    st.put("dock", m)
    block(st, m @ T(0, 0, 0.06), (0.92, 0.92, 0.1), STEEL)  # joins the girder to the collar
    st.lamp(m @ T(0.52, 0.5, 0.95) @ S(0.18), tint=(1.95, 0.85, 0.2))
    if i:
        shuttle(st, m @ T(0, 0, 0.95), "barge", 2.6)
st.bake(ao=0.5, wear=0.5, grime=0.5).save()
