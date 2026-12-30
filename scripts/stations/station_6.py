"""Station 6, Lalande 21185: a pretty town of domes under three ugly recycler stacks. One unit is 5 m. Up is Z, and the ground is z = 0."""

import os, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *

r_ = random.Random(6)
st = Station(
    6,
    name="Lalande 21185",
    unit_m=5,
    ground=True,
    **SIRIUS,
    pitch=[0.17, 0.30],
    bay=30,
    tile=5,
    glow=2.2,
    shadowR=17,
    fillLight=0.9,
    nofit=[
        "ground",
        "rock",
        "bank",
        "pad",
        "lamp",
        "rod",
        "pennant",
        "tunnel",
        "lander",
        "jet",
        "strip",
    ],
    nocast=["ground", "pad", "bank", "pennant", "jet"],
    mats=dict(
        dust=dict(scale=1.5, relief=0.06, tileMix=0.55),
        dark=dict(relief=0.03),
        fabric=dict(double=True),
        hull=dict(double=True),
    ),
    star=STARS["M"],
    sun=[58, 4],
    view=dict(
        desktop=dict(hang=0, lean=0, roll=0, el=5, target=[0, 4.0, 0], fill=0.90, cy=0.49),
        phone=dict(hang=0, lean=0, roll=0, el=5, target=[0, 4.2, 0], fill=0.62, cy=0.50),
    ),
)
height = plain(8.0, 13, 4.5)
ground(st.part("ground", "dust", texel=0.2), height, 6, 190, 30, 7, hexc("#6d6250"))
st.put("ground")
# The three stacks: old, fat, patched, and wrapped in ducts. Each is a different height
sk = st.part("stack", texel=2.0)
sk.plain = "scaled"  # or the first one's shadows would show on every copy
CRM, OLD, PAT = hexc("#b9a988"), hexc("#7d7566"), hexc("#94603f")
cols = lambda i, j: vary((OLD, OLD, CRM, OLD, PAT, OLD, CRM)[(i * 5 + j * 3) % 7], 0.14, r_)
N = 12
ring = lambda r, z: [
    (r * math.cos(math.tau * i / N), r * math.sin(math.tau * i / N), z) for i in range(N)
]
sk.loft(
    [
        ring(1.62, 0),
        ring(1.62, 0.05),
        ring(1.5, 0.07),
        ring(1.5, 0.28),
        ring(1.5, 0.50),
        ring(1.5, 0.72),
        ring(1.5, 0.90),
    ],
    cols,
    caps=(False, False),
)
for z in (0.28, 0.50, 0.72, 0.90):
    sk.lathe(
        [
            (1.5, z - 0.012, STEEL),
            (1.60, z - 0.010, STEEL),
            (1.60, z + 0.010, STEEL),
            (1.5, z + 0.012, STEEL),
        ],
        N,
    )
cp = st.part("stack head", texel=1.4)
cp.plain = "scaled"  # or the first one's shadows would show on every copy
cp.lathe(
    [
        (1.5, 0, OLD),
        (1.34, 0.42, OLD),
        (0.86, 0.78, CRM),
        (0.62, 0.82, STEEL),
        (0.62, 1.45, STEEL),
        (0.74, 1.47, NEAR_BLACK),
        (0.74, 1.62, NEAR_BLACK),
        (0.52, 1.62, SOOT),
        (0, 1.5, SOOT),
    ],
    N,
)
valve = st.part("valve", "tank", texel=0.8)
valve.plain = "scaled"  # or the first one's shadows would show on every copy
valve.lathe([(0, -0.30, PALE), (0.30, -0.18, PALE), (0.30, 0.18, PALE), (0, 0.30, PALE)], 8)
valve.box((0, 0, 0.36), (0.12, 0.12, 0.2), STEEL)
STACKS = [(-4.1, 5.8, 8.2, 20), (0.5, 7.4, 10.4, 80), (4.9, 5.9, 6.9, 150)]
for n, (x, y, h, a) in enumerate(STACKS):
    m = T(x, y, -0.05) @ RZ(a)
    z1 = h * 0.90
    t = (1.1, 0.96, 1.2)[n]
    st.put("stack", m @ S(1, 1, h), tint=(t, t, t * 0.96))
    st.put("stack head", m @ T(0, 0, z1), tint=(t, t, t * 0.96))
    p = st.part(f"duct {n}", texel=0.8)  # ducts that climb round the stack
    turns, k = (0.8, 1.1, 0.7)[n], (1, -1, 1)[n]
    a0 = (200, 330, 250)[n]
    q = [
        (
            1.80 * math.cos(math.radians(a0 + k * 360 * turns * t_)),
            1.80 * math.sin(math.radians(a0 + k * 360 * turns * t_)),
            h * (0.10 + 0.72 * t_),
        )
        for t_ in [i / 9 for i in range(10)]
    ]
    q = [(q[0][0] * 1.05, q[0][1] * 1.05, 0)] + q + [(q[-1][0] * 0.5, q[-1][1] * 0.5, z1 + 0.65)]
    arc_tube(p, q, 0.27, 5, hexc(("#8a7a5c", "#75776c", "#9a6a44")[n]))
    st.put(f"duct {n}", T(x, y, 0))
    for e in (215, 262, 318):  # straight pipes and frosted valves on the side toward the town
        u = Vector((math.cos(math.radians(e)), math.sin(math.radians(e)), 0))
        c = Vector((x, y, 0)) + u * 1.72
        rod(
            st,
            c,
            c + Vector((0, 0, h * r_.uniform(0.55, 0.85))),
            0.11,
            r_.choice((RUST, STEEL, OLIVE)),
            small=True,
        )
        st.put(
            "valve",
            Matrix.Translation(c + u * 0.14 + Vector((0, 0, h * r_.uniform(0.18, 0.5)))),
            small=True,  # with the pipe that it is on
        )
    for i in range(5):  # cream repairs
        m2 = T(x, y, h * r_.uniform(0.12, 0.82)) @ RZ(r_.uniform(200, 345)) @ T(1.51, 0, 0)
        block(
            st,
            m2,
            (0.10, r_.uniform(0.5, 0.9), r_.uniform(0.5, 1.1)),
            vary(r_.choice((CREAM, CREAM, RUST)), 0.1, r_),
            small=i > 2,
        )
    st.lamp(T(x + 0.72, y - 0.2, z1 + 1.72) @ S(0.16), tint=RED_LAMP)
for (x0, y0, h0, _), (x1, y1, h1, _) in zip(STACKS, STACKS[1:]):
    z = min(h0, h1) * 0.72
    truss(st, (x0 + 1.4, y0 + 0.3, z), (x1 - 1.4, y1 - 0.2, z), 0.7, 4, (0.95, 0.9, 0.85))
# One thin, straight jet leaks from the middle stack, in slow pulses
jet = st.part("jet", "frost")
jet.cyl(0.03, 0.11, 0, 2.6, 5, (0.9, 0.9, 0.86), caps=(False, False))
x, y, h, _ = STACKS[1]
for i in range(3):
    st.group(
        f"drift jet {i}",
        0,
        (x + 0.9, y - 0.9, h * 0.84),
        slide=[1.6, -0.9, 2.2],
        period=7,
        start=i / 3,
    )
    st.put(
        "jet",
        facing((0, 0, 0), (1.6, -0.9, 2.2)) @ S(1, 1, 0.42),
        f"drift jet {i}",
        tint=(1.9, 1.9, 1.85),
    )
# The town: smooth dark domes, trimmed with brass, with gold windows
dm = st.part("dome", "dark", texel=1.8)
dome(dm, 1.0, 16, DARK, BRASS)
for a in range(0, 360, 45):
    dm.cyl(
        0.02,
        0.02,
        0,
        1,
        3,
        BRASS,
        aim(
            (1.0 * math.cos(math.radians(a)), math.sin(math.radians(a)), 0.16),
            (0.42 * math.cos(math.radians(a)), 0.42 * math.sin(math.radians(a)), 0.87),
        ),
        caps=(False, False),
    )
DOMES = [
    (0.4, -0.2, 2.35),
    (-4.3, 0.4, 1.55),
    (5.0, 0.6, 1.65),
    (-2.8, -3.6, 1.35),
    (3.3, -4.0, 1.25),
    (-7.6, 1.9, 1.25),
    (8.4, 2.4, 1.3),
    (0.2, -6.0, 0.95),
    (6.9, -2.6, 0.95),
    (-6.4, -2.0, 0.9),
]
for n, (x, y, r) in enumerate(DOMES):
    far = n in (5, 6)
    st.put("dome", T(x, y, 0) @ RZ(17 * n) @ S(r), tint=(1.7, 1.65, 1.6), small=far)
    bank(st, x, y, r, 0.14 * r, small=far)
    for a in (-160, -128, -96, -64, -32, 0) if r > 1.2 else (-140, -95, -50):
        st.strip(
            T(x, y, 0.36 * r) @ RZ(a + 5 * n) @ T(0.955 * r, 0, 0) @ RY(-25),
            0.36 * r,
            0.15 * r + 0.05,
            small=far,
        )
    st.lamp(T(x, y, 0.985 * r) @ S(0.10), tint=(1.8, 1.25, 0.5), small=far)
for a, b in ((0, 1), (0, 2), (0, 3), (0, 4), (1, 5), (2, 6), (3, 7), (4, 8), (3, 9)):
    tunnel(st, DOMES[a][:2], DOMES[b][:2], 0.40, DARK, small=b in (5, 6))
# Strings of founding-day pennants, dead still
pn = st.part("pennant", "fabric", texel=0.6)
pn.plain = "scaled"  # or the first one's shadows would show on every copy
pn.face([(-0.17, 0, 0), (0.17, 0, 0), (0, 0, -0.46)], (1, 1, 1))
for a, b in (
    ((-3.4, 4.3, 5.2), (0.4, -0.2, 2.35)),
    ((1.0, 5.8, 5.6), (5.0, 0.6, 1.65)),
    ((-4.3, 4.3, 3.6), (-4.3, 0.4, 1.55)),
    ((0.4, -0.2, 2.35), (3.3, -4.0, 1.25)),
    ((0.4, -0.2, 2.35), (-2.8, -3.6, 1.35)),
):
    a, b = Vector(a), Vector(b)
    q = [a.lerp(b, i / 9) - Vector((0, 0, 0.9 * math.sin(math.pi * i / 9))) for i in range(10)]
    for i in range(9):
        rod(st, q[i], q[i + 1], 0.018, BRASS, small=True)
        c = (hexc("#b04a30"), hexc("#d8b050"), hexc("#d8cba8"))[i % 3]
        st.put(
            "pennant",
            Matrix.Translation(q[i].lerp(q[i + 1], 0.5)) @ RZ(r_.uniform(-25, 25)),
            tint=to(c, k=1.2),
            small=True,
        )
# Two pads at the edge of town, one of them empty, and the tunnel to them
for x, y in ((-11.8, -3.2), (-13.2, 2.6)):
    landing_pad(st, x, y, 0.02, 2.0)
st.parts["pad"].plain = "scaled"  # or the empty one would wear the shade of the lander on the other
tunnel(st, (-6.4, -2.0), (-9.8, -2.7), 0.40, DARK)
block(st, T(-9.8, -2.7, 0.35) @ RZ(12), (0.5, 0.9, 0.9), BRASS)
lander(st.part("lander", texel=1.4))
st.put("lander", T(-11.8, -3.2, 0.05) @ RZ(35) @ S(0.95), small=True)
boulders(st, 46, 10, 38, lambda x, y: abs(x) > 15.5 or abs(y) > 10, r_)
for i in range(7):
    q = (-9.0 + 3.1 * i, -7.4 + 0.8 * math.sin(i))
    rod(st, (*q, -0.1), (*q, 0.7), 0.04, BRASS)
    st.lamp(T(*q, 0.75) @ S(0.13), tint=(1.8, 1.1, 0.4))
st.bake(ao=0.9, wear=0.4, wear_col=(0.40, 0.36, 0.28), grime=0.45, quality=74).save()
