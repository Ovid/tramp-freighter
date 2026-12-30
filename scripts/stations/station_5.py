"""Station 5, Wolf 359: a heap of modules on a moon. One unit is 5 m. Up is Z, the ground is z = 0, and the camera starts on the -Y side."""

import os, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
from mathutils import noise

G_, AM, PK = (0.04, 0.72, 0.20), (1.05, 0.42, 0.03), (1.0, 0.10, 0.30)
z0, STOREYS = (
    2.62,
    (0, 1.76, 3.54, 5.28, 7.06, 8.66, 10.22),
)  # the hangar roof, and each storey's floor above it


def slide(z):
    u = max((f for f in STOREYS if f <= z - z0 + 0.03), default=0)
    return Vector((-0.105 * u**1.45, -0.028 * u**1.45, 0))  # the lean


SIGNS = [
    ((-6.4, -4.3, 7.0), 3.3, 2.2, G_, 10),
    ((0.95, -4.3, 9.3), 1.55, 3.1, AM, -5),
    ((4.9, -3.9, 5.75), 3.0, 1.6, PK, -12),
]
SIGNS = [(tuple(Vector(p) + slide(p[2])), *rest) for p, *rest in SIGNS]
st = Station(
    5,
    name="Wolf 359",
    unit_m=5,
    ground=True,
    sway=True,
    lamp="#f2b34a",
    dark=0.14,
    pitch=[0.17, 0.30],
    bay=30,
    tile=5,
    glow=1.9,
    shadowR=19,
    nofit=[
        "ground",
        "rock",
        "dome",
        "pad",
        "berm",
        "pipe",
        "lamp",
        "aerial",
        "crate",
        "strip",
        "tank",
        "catwalk",
        "bay",
    ],
    fillLight=0.7,
    nocast=["ground", "bay", "crate"],
    mats=dict(dust=dict(scale=1.5, relief=0.06, tileMix=0.55), dark=dict(relief=0.03)),
    star=dict(disc="#ffa050", light="#ff9650", power=0.8, spots=1),
    sun=[-52, 4],
    pools=[
        dict(
            at=[x, z, -y + 1.0],
            color="#%02x%02x%02x" % tuple(int(255 * min(1, v) ** 0.6) for v in c),
            power=5,
            reach=6.5,
        )
        for (x, y, z), w, h, c, a in SIGNS
    ],
    view=dict(
        desktop=dict(hang=0, lean=0, roll=0, el=5, target=[0, 1, 0], fill=0.78, cy=0.47),
        phone=dict(hang=0, lean=0, roll=0, el=5, target=[0, 1, 0], fill=0.66, cy=0.50),
    ),
)


# Ground out to a near horizon, with hills that stay below the sun
def height(x, y):
    r = math.hypot(x, y)
    far = min(1, max(0, (r - 26) / 90))
    p = Vector((x, y, 3.0)) * 0.021
    return (
        -0.05 + 0.22 * noise.noise(Vector((x, y, 0)) * 0.14) * min(1, max(0, (r - 12) / 10))
    ) + far * (1.2 + 5.6 * max(0, noise.fractal(p, 1.0, 2.0, 4) + 0.22)) * (r / 120) ** 0.5


ground(st.part("ground", "dust", texel=0.2), height, 6, 190, 36, 8, hexc("#5d5447"))
st.put("ground")
pad = st.part("pad", "dust", texel=1.6)
pad.lathe(
    [
        (6.6, -0.15, ROCK),
        (6.2, 0.03, hexc("#8f8570")),
        (4.4, 0.04, hexc("#857b68")),
        (0, 0.04, hexc("#7d7362")),
    ],
    24,
)
for x, y, r in ((-2.5, 1.0, 1.3), (2.7, -1.2, 1.25), (0.5, 3.3, 1.1), (-1.6, -3.4, 1.0)):
    pad.lathe(
        [(r, 0.05, SOOT), (r * 0.55, 0.055, hexc("#4a4238")), (0, 0.055, hexc("#5f5648"))],
        9,
        m=T(x, y, 0),
    )
st.put("pad", T(0.4, -10.2, 0))
berm = st.part("berm", "dust", texel=1.0)
q = [(-1.5, 0), (-0.75, 0.55), (0, 1.05), (0.55, 0.75), (0.95, 0)]
berm.loft(
    [
        [(x, y * k * (1 + 0.05 * math.sin(3 * x + i)), z * k) for y, z in q]
        for i, (x, k) in enumerate(
            ((-3.2, 0.25), (-2.2, 0.8), (-0.8, 1.0), (0.7, 0.9), (2.1, 1.0), (3.2, 0.25))
        )
    ],
    hexc("#6f6555"),
    closed=False,
    caps=(False, False),
)
for x, y, a, s in (
    (-12.6, -8.5, 12, 0.8),
    (-6.6, -1.3, -28, 1),
    (-7.2, 2.8, -95, 1.1),
    (6.9, 0.2, 24, 1),
    (7.0, 3.6, 95, 1),
    (-2.6, 5.6, 180, 1.25),
    (3.6, 5.5, 176, 1.2),
):
    st.put("berm", T(x, y, -0.09) @ RZ(a) @ S(s))
stone = st.part("rock", "rock", texel=0.4)
r_ = random.Random(3)
boulder(stone, r_)
drawn = as_drawn(st)
for i in range(46):
    a, d = r_.uniform(0, math.tau), 9 + 26 * r_.random() ** 1.3
    s = r_.uniform(0.12, 0.6) * (1 if r_.random() < 0.8 else 1.8)
    x, y = d * math.cos(a), d * math.sin(a)
    if abs(x) > 9 or abs(y + 6) > 12:
        st.put(
            "rock",
            facing(*drawn(x, y))
            @ RZ(r_.uniform(0, 360))
            @ RX(r_.uniform(-14, 14))
            @ S(s, s * r_.uniform(0.6, 1.2), s * r_.uniform(0.6, 1.1)),
            small=i % 2 == 0,
        )

# The hangar: a broad, low mouth with a sloping brow, and lit work inside
h = st.part("hangar", "dark", texel=2.0)
W, F, H = 5.2, -3.6, 2.5
prof = lambda x: [
    (x, 4.2, -0.1),  # the ground lies a little below zero
    (x, 4.2, H),
    (x, F + 0.5, H + 0.15),
    (x, F - 0.55, H - 0.35),
    (x, F - 0.55, H - 0.75),
    (x, F + 0.1, H - 0.75),
    (x, F + 0.1, H - 0.5),
    (x, 3.9, H - 0.3),
    (x, 3.9, -0.1),
]
h.loft(
    [prof(-W), prof(W)],
    lambda i, j: (STEEL, DARK, DARK, STEEL, NEAR_BLACK, NEAR_BLACK, NEAR_BLACK, SOOT, SOOT)[j],
)
for x in (-W, -1.75, 1.75, W):
    h.box(
        (x, F + 0.1, H / 2 - 0.2),
        (0.42 if abs(x) < W else 0.7, 0.55, H + 0.1),
        STEEL if abs(x) < W else DARK,
    )
for s in (-1, 1):
    h.box((s * (W + 0.02), 0.3, H / 2 - 0.05), (0.30, 7.6, H + 0.1), DARK)
st.put("hangar")
for x in (-3.4, 0, 3.4):
    st.lamp(T(x, F - 0.05, H - 0.775) @ S(1.5, 0.16, 0.09), tint=(1.9, 1.2, 0.5))
    st.lamp(T(x, 3.88, 1.35) @ S(0.9, 0.05, 0.5), tint=(0.95, 0.55, 0.2))

# Modules: two lengths, stacked with less and less care, leaning out over the mouth
A = st.part("long", "dark", texel=1.7)
cabin(A, 4.4, 2.3, 1.7, DARK)
A.box((0, 1.17, 0.95), (1.1, 0.08, 0.8), RUST)  # between the two window strips
A.box((-1.2, -0.1, 1.76), (1.2, 1.1, 0.16), STEEL)
A.box((1.1, -0.3, 1.78), (0.5, 0.7, 0.2), NEAR_BLACK, bottom=False)
brass = st.part("brass strip", "dark", texel=1.7)
brass.plain = "scaled"  # or the first one's shadows would show on every copy
brass.cyl(0.09, 0.09, -1.9, 1.9, 6, BRASS, T(0, -1.2, 1.35) @ RY(90))
LOST = (2, 8, 11, 13)  # the long modules, in order, whose brass strip is missing
C = st.part("short", "dark", texel=1.7)
cabin(C, 2.7, 2.1, 1.6, DARK)
C.box((-0.3, -1.07, 0.72), (0.8, 0.08, 0.9), PALE)
C.box((0.2, 0.2, 1.66), (0.9, 0.8, 0.18), STEEL)


def module(kind, x, y, z, a=0, tint=(1, 1, 1), lit="fb", small=False, k=1.0):
    m = T(x, y, z) @ RZ(a) @ S(k)
    st.put(kind, m, tint=tint, small=small)
    if kind == "long" and len(st.rows["long"]) not in LOST:
        st.put("brass strip", m, tint=tint, small=small)
    l, w, hh = (4.4, 2.3, 1.7) if kind == "long" else (2.7, 2.1, 1.6)
    for s, k in ((-1, "f"), (1, "b")):
        if k in lit:
            for d in (-l * 0.31, l * 0.31) if kind == "long" else (l * 0.31,):
                st.strip(m @ T(d, s * (w / 2 + 0.012), hh * 0.60) @ RZ(90 * s), l * 0.23, 0.30)
    if "e" in lit:
        st.strip(m @ T(-l / 2 - 0.06, 0, hh * 0.62) @ RZ(180), w * 0.5, 0.30)


O, D1, R1, C1, B1 = (
    (1.5, 1.42, 1.25),
    (1.15, 1.15, 1.15),
    (1.99, 1.17, 0.74),
    (1.99, 1.79, 1.43),
    (1.9, 1.85, 1.7),
)
for kind, x, y, z, a, t, lit, k in (
    ("long", -3.2, -1.7, z0, 0, B1, "fbe", 1),
    ("short", 0.3, -2.3, z0, 90, O, "fe", 1),
    ("long", 3.5, -1.6, z0, -3, R1, "fb", 1),
    ("long", -2.6, 1.6, z0, 0, D1, "b", 1),
    ("long", 2.4, 1.6, z0, 0, O, "b", 1),
    ("long", -2.6, -2.5, z0 + 1.76, 3, D1, "fbe", 1),
    ("short", 1.0, -2.0, z0 + 1.76, 0, C1, "fb", 1.06),
    ("long", 3.1, 0.2, z0 + 1.76, 90, B1, "fbe", 1),
    ("short", -5.0, 0.3, z0 + 1.76, 90, R1, "fbe", 1),
    ("long", -0.6, 1.3, z0 + 1.76, 0, O, "b", 1),
    ("short", -4.0, -2.2, z0 + 3.54, 84, O, "fbe", 1.05),
    ("long", -0.9, -2.7, z0 + 3.54, -4, B1, "fb", 0.95),
    ("short", 2.4, -1.5, z0 + 3.60, 8, D1, "fb", 1),
    ("long", -1.2, 0.4, z0 + 3.54, 0, D1, "b", 1),
    ("long", -2.9, -3.0, z0 + 5.30, 5, O, "fbe", 1.02),
    ("short", 0.5, -2.0, z0 + 5.28, 90, R1, "fbe", 1),
    ("short", -2.2, -0.6, z0 + 5.30, 0, D1, "b", 1),
    ("short", -4.1, -3.3, z0 + 7.06, 96, C1, "fbe", 0.95),
    ("long", -1.4, -2.7, z0 + 7.06, -9, D1, "fb", 0.9),
    ("long", -2.6, -3.0, z0 + 8.66, 7, B1, "fbe", 0.9),
    ("short", -3.6, -3.1, z0 + 10.22, -6, O, "fbe", 1),
    ("short", -10.6, 1.2, -0.08, 30, O, "fb", 1),
    ("long", 10.2, 1.8, -0.08, -18, D1, "fbe", 1),
):
    module(kind, x, y, z, a, t, lit, k=k)

gb = st.part("bay", "steel", texel=0.8)
girder_bay(gb, 0.5, 0.085, STEEL)


def truss(p, q, n):
    m = aim(p, q)
    [st.put("bay", m @ S(1, 1, 1 / n) @ T(0, 0, i)) for i in range(n)]


truss((-6.0, -4.0, -0.1), (-4.6, -3.2, 6.1), 7)
truss((5.7, -3.4, -0.1), (4.4, -2.4, 4.3), 5)
truss((-6.6, 1.0, -0.1), (-5.6, 0.4, 4.3), 5)
truss((6.3, 0.4, -0.1), (5.9, -0.6, 2.6), 3)
for i, ((x, y, z), w, hh, c, a) in enumerate(SIGNS):
    top = z + hh / 2 + 0.3
    # The tower is narrow behind the middle sign, so its arm slants in to reach a module and clear the dish
    root = (-1.6, -3.6, 10.9) if i == 1 else (x * 0.72, y + 1.9, top)
    truss(root, (x, y + 0.1, top), 2)
sign_frame(st.part("frame", "dark", texel=0.9), 2.6, 2.1)
panel(st.part("sign", "sign"))
for i, ((x, y, z), w, hh, c, a) in enumerate(SIGNS):
    m = T(x, y, z) @ RZ(a)
    st.put("frame", m @ S((w + 0.24) / 2.82, 1, (hh + 0.24) / 2.32))
    st.put("sign", m @ T(0, -0.135, 0) @ S(w, 1, hh), tint=c)
cw = st.part("catwalk", "steel", texel=0.6)
cw.plain = "scaled"  # or the first one's shadows would show on every copy
catwalk(cw)
for x, y, z, a in (
    (-3.3, -3.15, z0 + 0.04, 0),
    (3.6, -3.05, z0 + 0.04, -3),
    (-2.6, -3.75, z0 + 1.8, 3),
    (-0.9, -3.90, z0 + 3.58, -4),
    (-2.9, -4.26, z0 + 5.34, 5),
):
    st.put("catwalk", T(x, y, z) @ RZ(a), small=z > 7)
pipe = st.part("pipe", "steel", texel=0.4)
pipe.plain = "scaled"  # or the first one's shadows would show on every copy
pipe.cyl(0.085, 0.085, 0, 1, 7, STEEL, caps=(False, False))


def run(pts, t=(1, 1, 1), k=1.0):
    pts = [Vector(p) + slide(p[2]) for p in pts]
    for a, b in zip(pts, pts[1:]):
        st.put("pipe", aim(a, b) @ S(k, k, 1), tint=t, small=True)


run(
    [(-5.1, -2.9, -0.1), (-5.1, -2.95, 3.6), (-4.2, -3.55, 4.2), (-3.9, -3.6, 6.0)],
    (1.2, 0.8, 0.5),
    1.3,
)
run([(5.5, -2.4, -0.1), (5.5, -2.5, 4.6), (3.7, -2.9, 4.9), (3.6, -3.0, 6.1)])
run([(3.0, -2.6, 4.1), (3.0, -2.6, 6.0), (2.3, -2.3, 6.5)], (1.2, 0.8, 0.5))  # from roof to wall
run([(2.0, 3.1, -0.1), (2.0, 3.2, 6.0), (1.2, 3.3, 6.4)], k=1.5)
run([(-1.8, 2.9, -0.1), (-1.8, 2.9, 4.2)], k=1.5)
tank = st.part("tank", texel=0.8)
tank.plain = "scaled"  # or the first one's shadows would show on every copy
capsule(tank, 0.55, 2.3, 8)
for x, y, z, a, t in (
    (-6.7, -2.2, 0.48, 80, (1, 1, 1)),
    (-6.7, -2.2, 1.58, 80, (1.1, 0.8, 0.6)),
    (7.7, -1.8, 0.48, 96, (0.8, 0.85, 0.6)),
    (1.4, 0.9, z0 + 4.2, 90, (1.2, 1.15, 1)),
):
    st.put("tank", T(x, y, z) @ RZ(a), tint=t)
dome(st.part("dome", texel=1.3), 2.1, 13)
st.put("dome", T(-11.0, -3.6, -0.08))
st.put("dome", T(9.8, -2.6, -0.08) @ S(0.72), tint=(1.1, 0.95, 0.8))
st.strip(T(-11.0, -3.6, 0.54) @ RZ(-100) @ T(2.02, 0, 0) @ RY(-14), 0.9, 0.26)
lander(st.part("lander", texel=1.6))
for x, y, a, s, t, sm in (
    (-2.4, -9.2, 24, 0.95, (1, 1, 1), False),
    (2.6, -12.0, -38, 0.95, (0.78, 0.84, 0.62), False),
    (5.4, -8.6, 70, 0.85, (1.1, 0.82, 0.62), True),
    (0.6, -0.4, 95, 0.62, (0.9, 0.75, 0.5), False),
):
    st.put("lander", T(x, y, -0.06 if y > -5 else 0.04) @ RZ(a) @ S(s), tint=t, small=sm)
st.group("dish", 0, tuple(Vector((0.6, -1.6, z0 + 9.3)) + slide(z0 + 6.8)))
dish(st.part("dish", texel=1.2), 1.45)
st.put("dish", RZ(28) @ RX(56) @ T(0, 0, 0.35), "dish")
st.put("pipe", Matrix.Translation(slide(z0 + 6.8)) @ T(0.6, -1.6, z0 + 6.8) @ S(1.6, 1.6, 2.5))
beacon_mast(st.part("aerial", "steel", texel=0.3), 1.6)
st.parts["aerial"].plain = "scaled"  # or the first one's shadows would show on every copy
for x, y, z, s in (
    (-3.0, -2.8, z0 + 11.5, 1.5),
    (-3.7, -3.3, z0 + 11.5, 0.9),
    (-5.0, 1.0, z0 + 3.4, 0.9),
    (2.9, -1.4, z0 + 5.3, 1.0),
):
    st.put("aerial", T(x, y, z) @ S(1, 1, s), small=True)
st.lamp(T(-3.0, -2.8, z0 + 13.92) @ S(0.12), tint=(1.9, 0.16, 0.1))
post = [(-4.4, -13.6), (5.4, -14.6), (-6.0, -8.0), (7.6, -11.5)]
for x, y in post:
    st.put("pipe", T(x, y, -0.1) @ S(0.6, 0.6, 0.6))
    st.lamp(T(x, y, 0.54) @ S(0.12), tint=(1.8, 1.0, 0.35))
box = st.part("crate", texel=0.6)
box.box((0, 0, 0.5), (1, 1, 1), STONE, bottom=False)
for x, y, s, t in (
    (-4.4, -5.6, 0.6, (1, 1, 1)),
    (-3.7, -5.4, 0.45, (1.2, 0.7, 0.5)),
    (4.9, -5.4, 0.7, (0.8, 0.85, 0.55)),
    (5.6, -5.7, 0.5, (1.3, 1.25, 1.1)),
    (4.95, -5.45, 0.4, (1.2, 0.7, 0.5)),
    (-7.6, -5.2, 0.7, (0.9, 0.9, 0.9)),
):
    st.put(
        "crate",
        T(x, y, 0.63 if (x, s) == (4.95, 0.4) else -0.06) @ RZ(17 * x) @ S(s * 1.4, s, s),
        tint=t,
        small=True,
    )
# Each storey moves as one piece, with everything on it. The signs are placed on the lean already, and the props stand on the ground
for part, rows in st.rows.items():
    if part not in ("ground", "pad", "berm", "rock", "hangar", "frame", "sign", "bay", "pipe"):
        st.rows[part] = [
            (Matrix.Translation(slide(m.translation.z)) @ m if g == "still" else m, g, *rest)
            for m, g, *rest in rows
        ]
st.bake(ao=1.3, wear=0.4, wear_col=(0.34, 0.31, 0.25), grime=0.45, quality=70).save()
