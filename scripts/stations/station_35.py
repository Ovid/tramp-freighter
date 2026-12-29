"""Station 35, SO 0253+1652: a rail that climbs over the edge of a moon, on lattice legs. One unit is 5 m. Up is Z, and the ground is z = 0."""

import os, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *

r_ = random.Random(35)
st = Station(
    35,
    name="SO 0253+1652",
    unit_m=5,
    ground=True,
    **ERIDANI,
    pitch=[0.17, 0.26],
    bay=30,
    tile=5,
    glow=2.6,
    shadowR=30,
    fillLight=1.3,
    swing=150,  # further round, the camera would pass through the rail
    nofit=[
        "ground",
        "rock",
        "bank",
        "pad",
        "lamp",
        "rod",
        "bay",
        "rail",
        "leg",
        "strip",
        "pod",
    ],
    nocast=["ground", "pad", "bank", "rock", "bay", "rod"],
    mats=dict(
        dust=dict(scale=1.5, relief=0.06, tileMix=0.55),
        hull=dict(relief=0.04, double=True),
        steel=dict(double=True),
    ),
    star=STARS["late"],
    sun=[-52, 4],
    view=dict(
        desktop=dict(hang=0, lean=0, roll=31, el=5, target=[1, 5.0, 0], fill=0.86, cy=0.56),
        phone=dict(hang=0, lean=0, roll=24, el=4, target=[2, 4.6, 0], fill=0.68, cy=0.60),
    ),
)
P = ERIDANI_PAINT
height = plain(33.0, 16, 1.6)
ground(st.part("ground", "dust", texel=0.2), height, 6, 190, 30, 7, hexc("#77756d"))
st.put("ground")
# The rail: one straight line, eight degrees up, that climbs past the horizon
P0 = Vector((-10.5, -5.5, 1.9))
AZ, UP = 40, 8
D = Vector(
    (
        math.cos(math.radians(AZ)) * math.cos(math.radians(UP)),
        math.sin(math.radians(AZ)) * math.cos(math.radians(UP)),
        math.sin(math.radians(UP)),
    )
)
SIDE = Vector((-math.sin(math.radians(AZ)), math.cos(math.radians(AZ)), 0))
BAY, N = 2.6, 58
girder_bay(st.part("bay", "steel", texel=0.8), 1.0, 0.11, STEEL)
RM = facing((0, 0, 0), D)
AX = (
    Matrix((-SIDE, SIDE.cross(D), D)).transposed().to_4x4()
)  # X across the rail, Y down through it, Z along it
for i in range(N):
    st.put(
        "bay", Matrix.Translation(P0 + D * BAY * i) @ AX @ S(1.35, 1.0, BAY), tint=(1.15, 1.15, 1.1)
    )
ra = st.part("rail", texel=0.6)
ra.plain = "scaled"  # or the first one's shadows would show on every copy
for s in (-1, 1):
    ra.box((s * 0.46, -0.62, 0.5), (0.16, 0.22, 1), PALE, bottom=False)
ra.box((0, -0.54, 0.5), (0.5, 0.05, 1), NEAR_BLACK, bottom=False)
for i in range(N):
    st.put("rail", Matrix.Translation(P0 + D * BAY * i) @ AX @ S(1, 1, BAY))
    q = P0 + D * BAY * (i + 0.5)
    st.lamp(
        Matrix.Translation(q - SIDE * 0.80 + Vector((0, 0, 0.42))) @ S(0.24 + 0.004 * i),
        tint=(1.95, 0.80, 0.16),
    )
hz = st.part("hazard frame", texel=1.0)
f = lambda a, r, z: (
    r * math.cos(a),
    -r * math.sin(a) * 1.75,  # a pod on its sled stands 1.62 high
    z,
)  # striped hoops at the loading end
hz.loft(
    [
        [f(a, 1.25, -0.12), f(a, 1.25, 0.12), f(a, 1.02, 0.12), f(a, 1.02, -0.12)]
        for a in [math.pi * i / 8 for i in range(9)]
    ],
    lambda i, j: (HAZARD, HAZARD_DARK)[i % 2],
)
for t in (0.05, 2.6, 5.2):  # each over a cross frame of the girder
    m = Matrix.Translation(P0 + D * t) @ AX
    st.put("hazard frame", m)
    block(st, m, (2.5, 0.16, 0.2), STEEL)  # the crossbar it stands on
# Lattice legs, straight up and down, and taller toward the far end
lg = st.part("leg", "steel", texel=0.8)
lg.box((0, 0, 0.5), (0.16, 0.16, 1), STEEL, bottom=False)
drawn = as_drawn(st)
for i in range(1, 17):
    q = P0 + D * (8.0 * i - 3)
    g = drawn(q.x, q.y)[0].z - 0.1
    top = q.z - 0.5
    w0 = 0.55 + 0.09 * (top - g)
    feet = []
    for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1)):
        foot = (
            Vector((q.x, q.y, 0))
            + SIDE * a * w0
            + Vector((D.x, D.y, 0)).normalized() * b * w0 * 0.55
        )
        foot.z = drawn(foot.x, foot.y)[0].z - 0.1
        head = Vector((q.x, q.y, top)) + SIDE * a * 0.5 + D * b * 0.3
        st.put("leg", aim(foot, head), tint=(1.1, 1.1, 1.06))
        feet.append((foot, head))
    n = max(1, round((top - g) / 3.2))
    for k in range(n):
        for j in range(4):
            a, b = feet[j], feet[(j + 1) % 4]
            rod(
                st,
                a[0].lerp(a[1], k / n),
                b[0].lerp(b[1], (k + 1) / n),
                0.05,
                STEEL,
                small=i > 9 or k % 2 == 1,
            )
            rod(
                st,
                a[0].lerp(a[1], (k + 1) / n),
                b[0].lerp(b[1], (k + 1) / n),
                0.05,
                STEEL,
                small=i > 9,
            )
# One pod waits on its sled, and another leaves every 20 seconds
pd = st.part("pod", texel=1.0)
capsule(pd, 0.42, 1.9, 10, STONE)
pd.box((0, 0, -0.42), (1.5, 0.95, 0.12), HAZARD)
sled = lambda: AX @ T(0, -1.18, 0) @ RY(90) @ RX(90)
st.put("pod", Matrix.Translation(P0 + D * 1.6) @ sled())
st.group("ship pod", 0, tuple(P0 + D * 4.4), slide=list(D * 420), period=20, start=0.0)
st.put("pod", sled(), "ship pod", small=True)
# The bunker: thick, squat, and banked with dust
bk = st.part("bunker", texel=1.8)
bk.loft(
    [chamfer(6.4, 4.6, 0, 0.12), chamfer(6.2, 4.4, 1.5, 0.12), chamfer(5.0, 3.4, 2.15, 0.12)],
    lambda i, j: vary(P[0] if i == 0 else P[2], 0.08, r_),
)
bk.box((0, -2.24, 0.95), (4.3, 0.14, 0.55), NEAR_BLACK)
bk.box((1.6, 0.4, 2.3), (1.5, 1.3, 0.45), P[2])
bk.box((-1.4, -0.3, 2.3), (0.9, 0.9, 0.35), P[3])
bk.box((3.2, -0.4, 0.75), (0.7, 1.5, 1.5), P[2])
BM = T(-11.6, 1.2, 0) @ RZ(-14)
st.put("bunker", BM)
for x in (-1.45, 0.0, 1.45):
    st.strip(BM @ T(x, -2.32, 0.95) @ RZ(-90), 1.25, 0.36)
be = st.part("bank", "dust", texel=1.0)
be.plain = "scaled"  # or the first one's shadows would show on every copy
q = [(-1.5, 0), (-0.75, 0.55), (0, 1.05), (0.55, 0.85), (0.95, 0.0)]
be.loft(
    [
        [(x, y * k, z * k) for y, z in q]
        for x, k in ((-3.0, 0.2), (-2.0, 0.85), (0, 1.0), (1.8, 0.9), (3.0, 0.2))
    ],
    MID,
    closed=False,
    caps=(False, False),
)
for x, y, a in ((0, 2.6, 180), (-3.5, 0, 270), (3.4, 1.6, 100), (-5.0, -2.2, 0)):
    st.put("bank", BM @ T(x, y, -0.05) @ RZ(a) @ S(1.0, 1.1, 1.1), tint=to(hexc("#77756d")))
beacon_mast(st.part("aerial", "steel", texel=0.3), 1.8)
st.put("aerial", BM @ T(-1.4, -0.3, 2.45) @ S(1, 1, 1.5), small=True)
# Hoppers of gray ore, and the conveyor to the loading end
hp = st.part("hopper", texel=1.4)
hp.loft(
    [chamfer(0.7, 0.7, 1.0, 0.1), chamfer(2.1, 2.1, 2.3, 0.1), chamfer(2.1, 2.1, 3.2, 0.1)],
    lambda i, j: vary((P[0], P[2])[i % 2], 0.1, r_),
    caps=(True, False),
)
hp.box((0, -1.07, 3.05), (2.2, 0.08, 0.24), HAZARD)
for a in range(4):
    hp.box((0.95, 0.95, 1.2), (0.16, 0.16, 2.4), STEEL, RZ(90 * a))
crag(
    hp,
    [(1.0 * math.cos(t), 1.0 * math.sin(t), 2.9) for t in [math.tau * i / 8 for i in range(8)]]
    + [
        (0.5 * math.cos(t), 0.5 * math.sin(t), 3.6 + 0.2 * math.sin(3 * t))
        for t in [math.tau * i / 5 for i in range(5)]
    ]
    + [(0.1, 0, 3.95)],
    hexc("#6f6e6a"),
    None,
    0,
    r_,
)
for i, (x, y) in enumerate(((-6.6, 1.0), (-4.2, 2.6), (-1.8, 4.2))):
    st.put("hopper", T(x, y, -0.06) @ RZ(33))
truss(
    st,
    (-6.6, 0.6, 1.0),
    tuple(P0 + D * 3.0 + SIDE * 1.0 + Vector((0, 0, 0.2))),
    0.6,
    4,
    (1.1, 1.0, 0.9),
)
# A round pad, well to one side of the line of fire
L = (4.6, -6.6)
landing_pad(st, *L, 0.02, 2.4, (1.95, 0.85, 0.2), 8)
lander(st.part("lander", texel=1.4), hexc("#8b8d86"), OCHRE)
st.put("lander", T(*L, 0.05) @ RZ(28) @ S(1.25))
for i in range(5):
    x, y = -9 + 2.6 * i, -8.6 - 0.3 * i
    rod(st, (x, y, -0.1), (x, y, 0.8), 0.04, STEEL)
    st.lamp(T(x, y, 0.85) @ S(0.15), tint=(1.95, 0.85, 0.2))
cr = st.part("crate", texel=0.6)
cr.box((0, 0, 0.5), (1, 1, 1), STONE, bottom=False)
for x, y, s in ((-6.8, -6.8, 0.8), (-5.8, -6.9, 0.55), (-14.6, -3.4, 0.9), (0.6, -4.6, 0.7)):
    st.put(
        "crate",
        T(x, y, -0.06) @ RZ(17 * x) @ S(s * 1.4, s, s),
        tint=to(vary(r_.choice((RUST, GRAY, OCHRE)), 0.1, r_)),
        small=True,
    )
off = lambda x, y: abs(Vector((x - P0.x, y - P0.y, 0)).dot(SIDE)) > 2.4 or x < P0.x
boulders(
    st,
    60,
    12,
    46,
    lambda x, y: off(x, y) and not (-16 < x < 8 and -10 < y < 6),
    r_,
    every=1,
)
st.bake(ao=0.9, wear=0.45, wear_col=(0.5, 0.5, 0.46), grime=0.45, quality=74).save()
