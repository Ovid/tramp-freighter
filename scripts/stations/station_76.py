"""Station 76, G9-38: little cabins whirling on cables in the gap between two netted rocks. One unit is 25 m."""

import os, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *

r_ = random.Random(76)
st = Station(
    76,
    name="G9-38",
    unit_m=25,
    **{**OUTER, "dark": 0.15},
    pitch=[0.13, 0.15],
    bay=3,
    tile=5,
    glow=4.2,
    fillLight=1.8,
    mats=dict(steel=dict(double=True), hull=dict(double=True)),
    nocast=["net", "bay"],
    star=STARS["M"],
    companion=[66, 1.5, "#ffa860", 17],
    sun=[44, 4],
    view=dict(
        desktop=dict(hang=80, lean=-55, roll=30, fill=0.85, cy=0.48),
        phone=dict(hang=86, lean=-62, roll=30, fill=0.84, cy=0.48),
    ),
)
W = "propeller"
st.group(W, 1.8)
# One rock, turned two ways. The axle passes through its flat end
rad, back, front = egg(8.6, 7.6, 1.3, 7, random.Random(5), seed=3.0)
from mathutils import noise

smooth = rad


def rad(z, a):
    """The same rock, but broken: heaped rubble, and not a potato."""
    r = smooth(z, a)
    p = Vector((r * math.cos(a), r * math.sin(a), z))
    lump = 0.9 * noise.noise(p * 0.45 + Vector((9, 2, 4))) + 0.55 * abs(noise.noise(p * 0.95))
    return max(0, r + lump * min(1, r / 2.0))


rock = st.part("rock", "rock", texel=2.6)
rock_skin(rock, rad, back, front, 0.5, 640, hexc("#756a5a"))
nt = st.part("net", "steel", texel=0.5)
net(nt, rad, -back, front, lines=7, hoops=5, w=0.13, lift=0.16, c=hexc("#8e8a7e"), steps=12)
mid = (back + front) / 2
A = T(0, 0, 10.0) @ T(0, 0, -mid)
B = RZ(130) @ RX(180) @ T(0, 0, 10.0 - mid)
for m, t in ((A, (1, 1, 1)), (B, (0.92, 0.92, 0.95))):
    st.put("rock", m, tint=t)
    st.put("net", m)
truss(st, (0, 0, -5.9), (0, 0, 5.9), 0.72, 10, (0.95, 0.88, 0.78), t=0.12)
truss(st, (0, 0, 13.6), (0, 0, 15.4), 0.72, 2, (0.95, 0.88, 0.78))
truss(st, (0, 0, -15.0), (0, 0, -13.6), 0.72, 1, (0.95, 0.88, 0.78))
cuff = st.part(
    "cuff", texel=0.9
)  # where the axle goes into a rock, it is shored up with old hatches
cuff.plain = "scaled"  # or the first one's shadows would show on every copy
cuff.lathe(
    [
        (0.45, -0.5, STEEL),
        (1.25, -0.45, GRAY),
        (1.35, 0.1, STEEL),
        (0.95, 0.42, RUST),
        (0.55, 0.5, STEEL),
    ],
    9,
    down=True,
)
for z, f in ((5.95, 180), (-5.95, 0), (13.85, 0), (-13.85, 180)):
    st.put("cuff", T(0, 0, z) @ RX(f))
for i in range(12):  # sheds and plates bolted to the axle
    z = r_.choice((-1, 1)) * r_.uniform(1.8, 5.2)
    block(
        st,
        T(0, 0, z) @ RZ(90 * r_.randrange(4)) @ T(0.45, 0, 0),
        (0.22, 0.5, r_.uniform(0.4, 1.0)),
        r_.choice(SALVAGE),
        small=True,
    )
# The propeller: a dented drum on bearings, two sets of cables, and a cluster of cabins on each end
hb = st.part("bearing", texel=1.1)
hb.lathe(
    [
        (0.60, 0.85, STEEL),
        (0.98, 0.80, GRAY),
        (1.08, 0.55, hexc("#8a7a5c")),
        (1.08, 0.1, RUST),
        (1.18, 0.08, STEEL),
        (1.18, -0.08, STEEL),
        (1.08, -0.1, OLIVE),
        (1.08, -0.55, STEEL),
        (0.98, -0.80, GRAY),
        (0.60, -0.85, STEEL),
    ],
    16,
    down=True,
)
st.put("bearing", Matrix(), W)
tank = st.part("cabin", texel=1.3)  # a salvaged tank, standing with its floor outward, along X
tank.lathe(
    [
        (0, 4.72, MID),
        (0.30, 4.76, MID),
        (0.44, 4.90, MID),
        (0.44, 5.86, MID),
        (0.40, 5.98, MID),
        (0, 5.98, MID),
    ],
    10,
    m=RY(90),
)
for x in (4.94, 5.40, 5.84):
    tank.lathe(
        [
            (0.44, x - 0.03, STEEL),
            (0.49, x - 0.03, STEEL),
            (0.49, x + 0.03, STEEL),
            (0.44, x + 0.03, STEEL),
        ],
        10,
        m=RY(90),
    )
for s in (0, 180):
    m = RZ(s)
    for k, (y, z, c, f) in enumerate(
        ((0, 0.66, OCHRE, 1.0), (0.64, -0.40, RUST, 0.97), (-0.64, -0.40, hexc("#8f9488"), 1.0))
    ):
        q = m @ T(0, y, z)
        st.put("cabin", q @ S(f, 1.35, 1.35), W, to(vary(c, 0.1, r_), k=1.1))
        for x in (5.17, 5.62):
            for a in range(5):
                at = q @ T(x * f, 0, 0) @ RX(72 * a + 36 * k + 18) @ T(0, 0, 0.60) @ RY(-90)
                st.strip(at, 0.40, 0.24, W, tint=(1.5, 1.5, 1.5))
        st.lamp(q @ T(4.72, 0, 0) @ S(0.20), W, (1.95, 0.95, 0.28))
    for y, z in ((0.5, 0.25), (-0.5, 0.25), (0, -0.55), (0, 0.6)):
        rod(
            st,
            m @ Vector((1.0, y * 0.9, z * 0.9)),
            m @ Vector((4.85, y, z)),
            0.05,
            hexc("#b0aa9a"),
            W,
        )
    for x in (2.3, 3.6):
        st.lamp(m @ T(x, 0.56, 0) @ S(0.12), W, (1.95, 0.95, 0.28), True)
        block(st, m @ T(x, 0, 0), (0.10, 1.05, 0.12), STEEL, W, True)
        block(st, m @ T(x, 0, 0.02), (0.10, 0.12, 1.15), STEEL, W, True)
# The strand that snapped: it is flung outward, and turns with the rest
sn = st.part("snapped strand", "steel", texel=0.4)
pts = [
    (1.0, 0.2, 0.3),
    (1.7, 0.9, 0.45),
    (2.5, 1.35, 0.4),
    (3.3, 1.55, 0.6),
    (4.0, 1.95, 0.55),
    (4.7, 2.05, 0.8),
]
arc_tube(sn, pts, 0.05, 4, hexc("#b0aa9a"))
st.put("snapped strand", RZ(62), W)
block(st, RZ(62) @ T(4.75, 2.07, 0.8) @ RZ(30), (0.30, 0.10, 0.10), RUST, W, True)
# Still: a small dock at the axle's near end, and the turret beyond the second rock
d = st.part("dock", texel=1.1)
d.lathe(
    [
        (0.35, 15.3, STEEL),
        (0.62, 15.35, STEEL),
        (0.92, 15.55, GRAY),
        (0.92, 16.0, hexc("#8a7a5c")),
        (0.80, 16.12, STEEL),
        (0.46, 16.12, NEAR_BLACK),
        (0.42, 15.95, SOOT),
        (0, 15.95, SOOT),
    ],
    16,
)
d.lathe([(0.35, 15.3, STEEL), (0, 15.3, STEEL)], 16, down=True)
st.put("dock")
tug(st.part("tug", texel=0.8), OLIVE)
shuttle(st, T(0, 0, 16.05), "tug", 1.5, small=True)
turret(st.part("turret", texel=0.7))
st.put("turret", RX(180) @ T(0, 0, 15.0) @ RZ(90) @ S(1.4))
st.lamp(RZ(35) @ T(0.84, 0, 16.14) @ S(0.15), tint=BLUE_LAMP)
st.lamp(RZ(215) @ T(0.84, 0, 16.14) @ S(0.11), tint=(1.7, 0.8, 0.25))
st.pits = [
    (A @ Vector(p), r) for p, r in smooth.pits
]  # the paint is made on the first rock, where it stands
st.bake(ao=0.5, wear=0.55, grime=0.5).save()
