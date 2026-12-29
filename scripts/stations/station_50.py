"""Station 50, L 1159-16: a pit mine, and the one road that winds down it. One unit is 40 m. The plain is z = 0."""

import os, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *

r_ = random.Random(50)
from mathutils import noise

st = Station(
    50,
    name="L 1159-16",
    unit_m=40,
    ground=True,
    **ERIDANI,
    pitch=[0.055, 0.075],
    bay=30,
    tile=5,
    glow=2.6,
    shadowR=26,
    fillLight=2.0,
    polar=[40, 62],
    nofit=[
        "ground",
        "rock",
        "pad",
        "lamp",
        "rod",
        "bay",
        "lander",
        "strip",
        "crane",
        "hauler",
        "block",
        "hut",
        "tank",
    ],
    nocast=["pad", "rock", "rod", "bay"],
    mats=dict(
        rock=dict(scale=1.2, relief=0.05, tileMix=0.7, double=True),
        dust=dict(scale=1.2, relief=0.05, tileMix=0.6),
        hull=dict(relief=0.03, double=True),
        steel=dict(double=True),
    ),
    star=STARS["late"],
    sun=[-58, 4],
    pools=[
        dict(at=[0.4, -8.4, 1.0], color="#ff9a3c", power=11, reach=11, keep=True),
        dict(at=[-3.0, -8.8, -1.6], color="#ff9a3c", power=6, reach=8, keep=True),
        dict(at=[3.2, -8.8, -1.2], color="#ff9a3c", power=6, reach=8, keep=True),
    ],
    view=dict(
        desktop=dict(hang=0, lean=0, roll=0, el=35, target=[0, -3.0, 0], fill=0.85, cy=0.47),
        phone=dict(hang=0, lean=0, roll=0, el=44, target=[0, -3.0, 0], fill=0.80, cy=0.50),
    ),
)
# One spiral, from the rim to the floor: the road, and the wall that rises from its inner edge to the turn above
R, TURNS, SEG = 19.0, 5, 28
ROAD, WALL, DROP = 1.55, 1.0, 1.95
W = ROAD + WALL
turn_of = lambda n: n / SEG
edge = lambda n: R - W * turn_of(n)  # the foot of the wall on the road's outer side
zed = lambda n: -DROP * turn_of(n)
pt = lambda n, r, z: (
    r * math.cos(math.tau * n / SEG + 0.7),
    r * math.sin(math.tau * n / SEG + 0.7),
    z,
)
wob = lambda n, k: 0.14 * noise.noise(Vector((n * 0.9, k * 3.1, 1.0)))
PALE_R, PALE_D = hexc("#b8956c"), hexc("#94785a")
BANDS = [hexc(c) for c in ("#7a4a30", "#5f3a2a", "#8a5638", "#6b4231", "#533428")]
road = st.part("road", "dust", texel=0.8)
pit = st.part("pit wall", "rock", texel=0.8)
END = TURNS * SEG
for n in range(END):
    a, b = n, n + 1
    ra, rb, za, zb = edge(a), edge(b), zed(a), zed(b)
    inner = lambda n: edge(n) - ROAD + wob(n, 1)
    road.face(
        [pt(a, inner(a), za), pt(a, ra, za), pt(b, rb, zb), pt(b, inner(b), zb)],
        vary(PALE_R, 0.08, r_),
    )
    # down from the inner edge to the next turn, or to the floor
    fa, fb = [
        (edge(m + SEG), zed(m + SEG)) if m + SEG <= END else (edge(END), -DROP * TURNS)
        for m in (a, b)
    ]
    mid = lambda m, f: (
        inner(m) + (f[0] - inner(m)) * 0.42 + wob(m, 2),
        zed(m) + (f[1] - zed(m)) * 0.55,
    )
    ma, mb = mid(a, fa), mid(b, fb)
    c = BANDS[(n // SEG) % 5]
    pit.face(
        [pt(a, ma[0], ma[1]), pt(a, inner(a), za), pt(b, inner(b), zb), pt(b, mb[0], mb[1])],
        vary(c, 0.10, r_),
    )
    pit.face(
        [pt(a, fa[0], fa[1]), pt(a, ma[0], ma[1]), pt(b, mb[0], mb[1]), pt(b, fb[0], fb[1])],
        vary(BANDS[(n // SEG + 1) % 5], 0.10, r_),
    )
FL = -DROP * TURNS
fr = edge(END)
for n in range(SEG):  # the floor, and the first wall, which grows from nothing in one turn
    pit.face([pt(n, 0, FL), pt(n, fr, FL), pt(n + 1, fr, FL)], vary(PALE_D, 0.08, r_))
    if n:
        pit.face(
            [
                pt(n, edge(n), zed(n)),
                pt(n, edge(n) + 0.05, 0.0),
                pt(n + 1, edge(n + 1) + 0.05, 0.0),
                pt(n + 1, edge(n + 1), zed(n + 1)),
            ],
            vary(BANDS[4], 0.1, r_),
        )
    else:
        pit.face([pt(0, edge(0), 0), pt(1, edge(1) + 0.05, 0.0), pt(1, edge(1), zed(1))], BANDS[4])
# The upright gap beside the road's first step, where the plain on one side meets the drop on the other
foot = (edge(SEG), zed(SEG))
pit.face(
    [pt(0, edge(SEG) + 0.05, 0), pt(0, inner(0), 0), pt(0, *mid(0, foot)), pt(0, *foot)], BANDS[4]
)
st.put("road")
st.put("pit wall")
# The plain, whose inner edge follows the first turn of the road
hgt = lambda x, y: (
    0.0
    if math.hypot(x, y) < 21  # past the first ring, so that both edges of the seam are level
    else 0.35 * noise.noise(Vector((x, y, 5)) * 0.09)
    + min(1, (math.hypot(x, y) - 20) / 90)
    * (0.8 + 4.0 * max(0, noise.noise(Vector((x, y, 9)) * 0.018) + 0.15))
)
gr = st.part("ground", "dust", texel=0.25)
RAD = [20.5, 24, 31, 46, 80, 130, 190]
GC = hexc("#75563f")
for n in range(SEG):
    ring = lambda m: (
        [pt(m, edge(m) + (0.05 if m else 0), 0.0)]
        + [(lambda p: (p[0], p[1], hgt(p[0], p[1])))(pt(m, r, 0)) for r in RAD]
    )
    p, q = ring(n), ring(n + 1)
    for i in range(len(RAD)):
        gr.face([p[i], p[i + 1], q[i + 1]], vary(GC, 0.06, r_))
        gr.face([p[i], q[i + 1], q[i]], vary(GC, 0.06, r_))
st.put("ground")
# At the bottom: a round, lit pad, and a small cluster of steel buildings
landing_pad(st, 1.4, -1.6, FL + 0.03, 1.5, (1.95, 0.85, 0.2), 8)
lander(st.part("lander", texel=1.0), hexc("#8b8d86"), OCHRE)
st.put("lander", T(1.4, -1.6, FL + 0.06) @ RZ(25) @ S(0.52))
hu = st.part("hut", texel=1.0)
dome(hu, 1.0, 12, GRAY, STEEL)
capsule(st.part("tank", texel=0.8), 0.34, 1.5, 8, STONE)
for x, y, s in ((-1.6, 1.0, 0.85), (-3.0, -0.4, 0.6), (0.3, 2.4, 0.55)):
    st.put("hut", T(x, y, FL) @ S(s))
    st.strip(T(x, y, FL + 0.36 * s) @ RZ(-80) @ T(0.955 * s, 0, 0) @ RY(-25), 0.6 * s, 0.24 * s)
for x, y, a, l, w, h in (
    (-1.4, -1.6, 12, 1.5, 0.8, 0.6),
    (-2.6, 1.9, -30, 1.3, 0.7, 0.5),
    (2.2, 1.4, 70, 1.8, 0.9, 0.8),
    (0.4, 0.5, 5, 1.0, 0.7, 1.1),
    (3.4, 0.0, 95, 1.1, 0.6, 0.5),
):
    m = T(x, y, FL + h / 2) @ RZ(a)
    block(st, m, (l, w, h), vary(r_.choice((GRAY, STEEL, RUST)), 0.1, r_))
    block(st, m @ T(l * 0.2, 0, h / 2 + 0.06), (l * 0.3, w * 0.5, 0.12), STEEL, small=True)
    st.strip(m @ T(0, -w / 2 - 0.01, 0.04) @ RZ(-90), l * 0.7, 0.13)
for i in range(3):
    st.put("tank", T(-1.6 + 0.1 * i, -3.95 + 0.7 * i, FL + 0.36) @ RZ(8), tint=(1.0, 0.95, 0.85))
for i in range(9):
    a = math.tau * i / 9 + 0.3
    x, y = 4.6 * math.cos(a), 4.6 * math.sin(a)
    rod(st, (x, y, FL), (x, y, FL + 0.9), 0.04, STEEL)
    st.lamp(T(x, y, FL + 0.95) @ S(0.24), tint=(1.95, 0.85, 0.2))
for n in range(3, END, 5):  # small lamps mark the road all the way down
    st.lamp(
        Matrix.Translation(pt(n, edge(n) - 0.12, zed(n) + 0.07)) @ S(0.11 + 0.03 * n / END),
        tint=(1.95, 0.85, 0.2),
        small=n % 2 == 0,
    )
# Three six-wheeled haulers creep along the road
hl = st.part("hauler", texel=1.0)
hl.loft([chamfer(0.34, 0.95, 0.14, 0.15), chamfer(0.46, 1.0, 0.42, 0.15)], OCHRE)
hl.box((0, -0.40, 0.48), (0.36, 0.22, 0.20), STEEL)
hl.box((0, 0.12, 0.45), (0.38, 0.66, 0.10), hexc("#6b6259"))
for y in (-0.32, 0.04, 0.36):
    for s in (-1, 1):
        hl.cyl(0.13, 0.13, -0.05, 0.05, 5, NEAR_BLACK, T(s * 0.23, y, 0.13) @ RY(90))
for i, n in enumerate((SEG * 1.62, SEG * 2.38, SEG * 3.55)):
    p, q = [Vector(pt(m, edge(m) - ROAD * 0.5, zed(m))) for m in (n, n + 1.6)]
    st.group(
        f"drift hauler {i}",
        0,
        tuple(p),
        slide=list(q - p),
        period=110,
        start=0.1 + 0.27 * i,
        back=True,
    )
    m = RZ(math.degrees(math.atan2((q - p).y, (q - p).x)) + 90) @ S(0.95)
    st.put("hauler", m, f"drift hauler {i}")
    for s in (-0.13, 0.13):
        st.lamp(m @ T(s, -0.54, 0.40) @ S(0.12), f"drift hauler {i}", (1.95, 1.5, 0.8))
# The crane leans over the edge
CA = math.radians(38)
cu = Vector((math.cos(CA), math.sin(CA), 0))
foot, tip = cu * 21.4, cu * 14.6 + Vector((0, 0, 7.6))
truss(st, foot, tip, 0.62, 10, (1.1, 1.05, 1.0), t=0.13)
back = cu * 25.0
truss(st, back, back + Vector((0, 0, 3.4)), 0.5, 4)
rod(st, back + Vector((0, 0, 3.4)), tip, 0.05, STEEL)
rod(st, back + Vector((0, 0, 3.4)), foot.lerp(tip, 0.5), 0.05, STEEL)
hz = st.part("crane", texel=1.0)
hz.plain = "scaled"  # or the first one's shadows would show on every copy
sq = lambda w, z: [(-w, -w, z), (w, -w, z), (w, w, z), (-w, w, z)]
hz.loft([sq(0.42, i * 0.22) for i in range(8)], lambda i, j: (HAZARD, HAZARD_DARK)[min(i, 6) % 2])
st.put("crane", facing(foot.lerp(tip, 0.02), tip - foot))
st.put("crane", facing(foot.lerp(tip, 0.82), tip - foot))
block(st, Matrix.Translation(foot + Vector((0, 0, 0.3))) @ RZ(38), (2.0, 1.8, 0.8), STEEL)
block(st, Matrix.Translation(cu * 22.8 + Vector((0, 0, 0.5))) @ RZ(38), (1.4, 1.2, 1.0), OCHRE)
st.lamp(Matrix.Translation(tip + Vector((0, 0, 0.18))) @ S(0.30), tint=RED_LAMP)
rod(st, tip, tip - Vector((0, 0, 6.0)), 0.035, STEEL)
st.group(
    "drift hook",
    0,
    tuple(tip - Vector((0, 0, 3.2))),
    slide=[0, 0, -2.4],
    period=80,
    start=0.15,
    back=True,
)
block(st, Matrix(), (0.42, 0.42, 0.55), HAZARD, "drift hook")
for i, (a, r, s) in enumerate(
    ((52, 22.6, 0.8), (58, 23.6, 0.6), (47, 25.2, 0.7), (214, 22.4, 0.7))
):
    t = math.radians(a)
    st.put("hut", T(r * math.cos(t), r * math.sin(t), 0) @ S(s), small=i > 1)
    st.strip(
        T(r * math.cos(t), r * math.sin(t), 0.36 * s) @ RZ(-90) @ T(0.955 * s, 0, 0) @ RY(-25),
        0.6 * s,
        0.24 * s,
        small=i > 1,
    )
boulders(st, 50, 21.5, 60, lambda x, y: True, r_, 0.55, every=1)
st.bake(ao=1.4, wear=0.35, wear_col=(0.46, 0.40, 0.32), grime=0.35, quality=74).save()
