"""Station 46, Wolf 424: ten old cargo hulls joined nose to tail in a ring. One unit is 20 m."""

import os, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *

r_ = random.Random(46)
st = Station(
    46,
    name="Wolf 424",
    unit_m=20,
    lamp="#f0b64e",
    dark=0.12,
    pitch=[0.15, 0.17],
    bay=5,
    tile=5,
    glow=2.4,
    mats=dict(hull=dict(relief=0.04, double=True), steel=dict(double=True)),
    nocast=["wire"],
    star=STARS["M"],
    companion=[52, 2.5, "#ff9a4a", 13],
    sun=[44, 4],
    view=dict(
        desktop=dict(hang=42, lean=0, roll=0, fill=0.82, cy=0.47),
        phone=dict(hang=28, lean=0, roll=0, fill=0.80, cy=0.48),
    ),
)
W = "ring"
st.group(W, 1.9)
OX, RB, CR, OL = hexc("#a8854c"), hexc("#8a5238"), hexc("#b3a78c"), hexc("#74734f")
ALONG = RX(-90) @ RZ(
    15
)  # turns a lathe so that it lies along Y, with a flat side toward each end of the axle
BASE = (0.42, 0.42, 0.42)  # hulls are painted gray here, and each copy has its own colour
D1, D2 = (0.30, 0.30, 0.30), (0.52, 0.52, 0.50)
hulls = {}
a = st.part("hull a", texel=1.9)  # a round freighter with hoops, and a capped engine end
a.lathe(
    [
        (0, -2.42, D1),
        (0.52, -2.42, D1),
        (0.58, -2.20, D1),
        (0.86, -1.95, BASE),
        (0.88, -0.6, BASE),
        (0.88, 0.75, D2),
        (0.88, 1.35, BASE),
        (0.70, 1.95, BASE),
        (0.40, 2.38, D2),
        (0, 2.38, D1),
    ],
    12,
    m=ALONG,
)
for y in (-1.75, -0.6, 0.75):
    band(a, 0.88, 0.14, 0.07, 12, D1)
    n = 12 * 3
    a.v[-n * 4 :] = [tuple(ALONG @ T(0, 0, y) @ Vector(v)) for v in a.v[-n * 4 :]]
a.box((-0.90, 0.2, 0), (0.18, 1.6, 0.5), D1)
hulls["hull a"] = 0.862
b_ = st.part("hull b", texel=1.9)  # a boxy bulk carrier, sawn off square at the nose
b_.loft(
    [
        chamfer(1.25, 1.25, -2.40),
        chamfer(1.70, 1.62, -2.05),
        chamfer(1.70, 1.62, 1.75),
        chamfer(1.45, 1.40, 2.35),
    ],
    lambda i, j: (D1, BASE, D2)[min(i, 2)] if (i, j) != (1, 1) else D2,
    RX(-90),
)
for y in (-1.2, 0, 1.2):
    b_.loft([chamfer(1.78, 1.70, y - 0.07), chamfer(1.78, 1.70, y + 0.07)], D1, RX(-90))
for y in (-0.6, 0.6):
    b_.box((-0.88, y, 0), (0.10, 0.8, 0.9), D2)
hulls["hull b"] = 0.815
c_ = st.part("hull c", texel=1.9)  # a tanker with a fat middle, and a plate over its old cockpit
c_.lathe(
    [
        (0, -2.40, D1),
        (0.62, -2.40, D1),
        (0.66, -1.75, D2),
        (0.96, -1.35, BASE),
        (0.98, 0.35, BASE),
        (0.74, 0.80, D1),
        (0.74, 1.55, BASE),
        (0.60, 2.15, D2),
        (0.34, 2.40, BASE),
        (0, 2.40, D1),
    ],
    12,
    m=ALONG,
)
c_.box((-0.66, 1.72, 0), (0.12, 0.55, 0.62), D2, T(0, 0, 0))
c_.box((-0.98, -0.5, 0), (0.12, 1.1, 0.4), D1)
hulls["hull c"] = 0.948
for n in hulls:
    st.parts[n].plain = True  # or the first one's shadows would show on every copy
MIDR = 7.75
order = [
    ("hull a", OX),
    ("hull b", RB),
    ("hull c", CR),
    ("hull a", OL),
    ("hull b", OX),
    ("hull c", RB),
    ("hull a", CR),
    ("hull b", OL),
    ("hull c", OX),
    ("hull a", RB),
]
for i, (kind, col) in enumerate(order):
    flip = RX(180) if i in (2, 5, 6, 9) else Matrix()
    m = RZ(36 * i) @ T(MIDR, 0, 0) @ flip
    st.put(kind, m, W, to(vary(col, 0.06, r_), BASE))
    rz = hulls[kind]
    for s in (1, -1):  # the market street has side windows, on both flat sides
        l, y = {"hull a": (2.5, -0.35), "hull b": (3.2, 0.0), "hull c": (1.55, -0.5)}[kind]
        y *= -1 if i in (2, 5, 6, 9) else 1
        base = RZ(36 * i) @ T(MIDR, y, s * (rz + 0.012)) @ RY(-90 * s) @ RX(90 - 90 * s)
        st.strip(base @ T(0, 0, 0.12), l, 0.17, W)
        if kind != "hull c":
            st.strip(base @ T(0, 0, -0.14), l * 0.7, 0.17, W)
    for _ in range(3):  # patches
        s = r_.choice((-1, 1))
        block(
            st,
            RZ(36 * i) @ T(MIDR + r_.choice((-0.42, 0.40)), r_.uniform(-1.3, 1.3), s * (rz * 0.90)),
            (0.32, r_.uniform(0.3, 0.7), 0.16),
            vary(r_.choice((STEEL, OX, CR, RB)), 0.1, r_),
            W,
            True,
        )
collar = st.part(
    "collar", "steel", texel=1.0
)  # a join at each corner, with water tanks to even out the weights
collar.plain = "scaled"  # or the first one's shadows would show on every copy
collar.lathe(
    [
        (0.60, -0.42, NEAR_BLACK),
        (0.66, -0.26, STEEL),
        (0.80, -0.20, STEEL),
        (0.80, 0.20, NEAR_BLACK),
        (0.66, 0.26, STEEL),
        (0.60, 0.42, NEAR_BLACK),
    ],
    12,
    m=ALONG,
)
tank = st.part("water tank", "steel", texel=0.6)
tank.plain = "scaled"  # or the first one's shadows would show on every copy
capsule(tank, 0.24, 1.0, 8, GRAY)
RJ = MIDR / math.cos(math.radians(18))
for i in range(10):
    m = RZ(36 * i + 18)
    st.put("collar", m @ T(RJ, 0, 0), W)
    for s in (-1, 1):
        if (i + s) % 3:
            st.put(
                "water tank",
                m @ T(RJ - 0.1, 0, s * 0.92) @ RZ(90),
                W,
                to(r_.choice((GRAY, OL, CR)), GRAY),
            )
# One framed window, larger than the rest, on the side of the olive carrier
m = RZ(36 * 7) @ T(MIDR + 0.24, 1.53, hulls["hull b"])
st.lamp(m @ S(0.30, 0.36, 0.05), W, (1.45, 0.85, 0.28))
for s in (-1, 1):
    block(st, m @ T(0.18 * s, 0, 0), (0.06, 0.48, 0.14), STEEL, W)
    block(st, m @ T(0, 0.21 * s, 0), (0.30, 0.06, 0.13), STEEL, W)
# Six pairs of thin cables, and the market's strings of lamps, tied at both ends to a bar across each pair. Spin bows a slack string outward
wire = st.part("wire", "steel", texel=0.2)
string = lambda t: (lambda a, r: Vector((r * math.cos(a), r * math.sin(a), 0.0)))(
    math.radians(60 * t), 4.35 + 1.75 * (1 - (2 * t - 1) ** 2)
)
arc_tube(wire, [string(i / 8) for i in range(9)], 0.018, 3, NEAR_BLACK)
for i in range(6):
    m = RZ(60 * i)
    for s in (-1, 1):
        rod(st, m @ Vector((0.75, 0, 0.42 * s)), m @ Vector((7.15, 0, 0.12 * s)), 0.035, PALE, W)
    rod(st, m @ Vector((4.35, 0, -0.26)), m @ Vector((4.35, 0, 0.26)), 0.035, PALE, W)
    block(st, m @ T(6.98, 0, 0), (0.30, 0.5, 0.6), STEEL, W)
    st.put("wire", m, W)
    for k in range(1, 14):
        st.lamp(
            m @ Matrix.Translation(string(k / 14)) @ S(0.085), W, (1.95, 1.18, 0.30), k % 2 == 0
        )
    for k in range(5):
        x = 1.7 + 1.05 * k
        up = 0.42 - 0.30 * (x - 0.75) / 6.4  # on the upper cable of the pair
        st.lamp(m @ T(x, 0.05, up) @ S(0.075), W, (1.95, 1.10, 0.26), k % 2 == 1)
hub(st, "hub", W, 0.95, 0.72, n=6, paint=(CR, PALE, STEEL, NEAR_BLACK), sides=3, window=False)
# Still: a small collar with three different market boats
d = st.part("dock", texel=1.2)
d.lathe(
    [
        (0.42, 0.6, STEEL),
        (0.42, 1.0, OX),
        (0.90, 1.15, STEEL),
        (0.90, 1.42, CR),
        (0.80, 1.52, STEEL),
        (0, 1.52, NEAR_BLACK),
    ],
    16,
)
st.put("dock")
boat(st.part("boat", texel=0.8), OX, RB)
tug(st.part("tug", texel=0.8), OL)
barge(st.part("barge", texel=0.8))
for a, kind, k in ((20, "boat", 1.0), (140, "tug", 0.85), (260, "barge", 1.25)):
    m = RZ(a) @ T(0.52, 0, 1.5)
    rod(st, m.translation, m @ Vector((0, 0, 0.14)), 0.14, STEEL)
    st.put(kind, m @ T(0, 0, 0.12 + k / 2) @ S(k), small=kind != "barge")
    st.lamp(RZ(a + 60) @ T(0.80, 0, 1.5) @ S(0.07), tint=(1.9, 1.2, 0.4))
cover = st.part("hub cover", texel=0.5)  # shuts the hub's far end, and holds a lamp
cover.cyl(0.46, 0.46, -0.76, -0.68, 12, STEEL)
st.put("hub cover", None, W)
st.lamp(RX(180) @ T(0, 0, 0.8) @ S(0.10), W, RED_LAMP)
st.bake(ao=0.5, wear=0.55, grime=0.5).save()
