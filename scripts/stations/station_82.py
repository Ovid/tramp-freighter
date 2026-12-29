"""Station 82, Lalande 25372: a pale-blue tunnel in an ice cliff, behind a forest of leaning blades. One unit is 4 m. The cliff is at +Y."""

import os, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *

r_ = random.Random(82)
from mathutils import noise

st = Station(
    82,
    name="Lalande 25372",
    unit_m=4,
    ground=True,
    **{**OUTER, "dark": 0.5},
    pitch=[0.20, 0.32],
    bay=30,
    tile=5,
    glow=2.6,
    shadowR=38,
    fillLight=1.5,
    swing=78,
    breathe=[24, 0.28],
    nofit=[
        "ground",
        "pad",
        "lamp",
        "rod",
        "lander",
        "strip",
        "block",
        "turret",
        "blade",
        "floe",
        "tunnel glow",
        "tunnel ring",
        "cabin",
        "drill",
    ],
    nocast=["ground", "pad", "rod", "floe"],
    mats=dict(
        ice=dict(scale=2.4, relief=0.04, double=True),
        hull=dict(relief=0.04, double=True),
        grow=dict(emit=0.5, tileMix=0.2, double=True),
    ),
    star=STARS["M"],
    sun=[93, 5],
    pools=[
        dict(at=[1.5, 4.2, -4.5], color="#8fd0f0", power=3.5, reach=18),
        dict(at=[1.5, 2.2, 2.0], color="#8fd0f0", power=2.5, reach=12),
    ],
    view=dict(
        desktop=dict(hang=0, lean=0, roll=0, el=5, target=[0, 9.0, 0], fill=0.85, cy=0.47),
        phone=dict(hang=0, lean=0, roll=0, el=5, target=[0, 7.6, 0], fill=0.84, cy=0.47),
    ),
)
ICE, ICE2, DIRT = hexc("#93999a"), hexc("#7c8385"), hexc("#686a66")
base = plain(12.0, 20, 3.0)
height = lambda x, y: base(x, y) + 0.3 * noise.noise(Vector((x, y, 3)) * 0.2)
g = st.part("ground", "ice", texel=0.25)
ground(g, height, 0, 0, 30, 0, hexc("#787c7b"), radii=[4, 7, 11, 16, 24, 40, 75, 125, 190])
st.put("ground")
# The cliff: tall, broken faces of dirty ice, with a jagged top
NX, NZ = 22, 6
WX = 27.0


def C(i, j):
    x = -WX + 2 * WX * i / NX
    t = j / NZ
    top = (
        21.5
        + 5.0 * noise.noise(Vector((x * 0.13, 1, 1)))
        + 3.6 * noise.noise(Vector((x * 0.5, 2, 6)))
        - 0.012 * x * x
    )
    y = (
        13.5
        + 2.6 * noise.noise(Vector((x * 0.16, t * 2.4, 5)))
        + 3.6 * noise.noise(Vector((x * 0.45, t * 1.3, 8)))
        + 3.4 * t
        + 0.010 * x * x
    )
    return (
        x + 1.5 * noise.noise(Vector((x, j * 1.7, 2)) * 0.6) * (0 < i < NX),
        y,
        -0.6 + (top + 0.6) * t,
    )


cl = st.part("cliff", "ice", texel=0.42)
for i in range(NX):
    for j in range(NZ):
        a, b, c, d = C(i, j), C(i + 1, j), C(i + 1, j + 1), C(i, j + 1)
        col = (DIRT, ICE2, ICE, ICE2, ICE, ICE)[j]
        for f in ((a, b, c), (a, c, d)) if (i + j) % 2 else ((a, b, d), (b, c, d)):
            cl.face(f, vary(col, 0.13, r_))
    a, b = Vector(C(i, NZ)), Vector(C(i + 1, NZ))
    cl.face([a, b, b + Vector((0, 9, -2.5)), a + Vector((0, 9, -2.5))], vary(ICE, 0.1, r_))
for i, s in ((0, -1), (NX, 1)):  # the ends turn back into the hill
    for j in range(NZ):
        a, d = Vector(C(i, j)), Vector(C(i, j + 1))
        q = [a, a + Vector((7 * s, 22, 0)), Vector((d.x + 7 * s, d.y + 22, d.z * 0.8)), d]
        cl.face(q[::-1] if s < 0 else q[::-1][::-1], vary(ICE2, 0.1, r_))
st.put("cliff")
# The tunnel: round, at the cliff's foot, and lit from within through clear ice
TX, TR, TY = 1.5, 3.9, 7.6
TM = T(TX, TY, TR - 0.35) @ RX(90)  # Z runs out of the cliff, toward us
rg = st.part("tunnel ring", "ice", texel=0.8)
n = 18
ring = lambda r, z, k=0.0: [
    (
        (r + k * noise.noise(Vector((math.cos(a) * 2, math.sin(a) * 2, r)))) * math.cos(a),
        (r + k * noise.noise(Vector((math.cos(a) * 2, math.sin(a) * 2, r)))) * math.sin(a),
        z,
    )
    for a in [math.tau * i / n for i in range(n)]
]
rg.loft(
    [
        ring(TR * 1.75, -6.0, 1.6),
        ring(TR * 1.42, -0.6, 1.3),
        ring(TR * 1.12, 0.35, 0.5),
        ring(TR, 0.0),
    ],
    lambda i, j: vary((ICE2, ICE, hexc("#b3bfc3"))[i if i < 3 else 2], 0.1, r_),
    caps=(False, False),
)
st.put("tunnel ring", TM)
gw = st.part("tunnel glow", "grow", texel=0.6)
B1, B2, B3 = hexc("#2a6f9a"), hexc("#3d8ab2"), hexc("#6db4d2")
gw.lathe(
    [
        (TR, 0.0, hexc("#5f93b0")),
        (TR * 0.95, -1.0, B1),
        (TR * 0.86, -2.2, B2),
        (TR * 0.66, -3.2, B2),
        (TR * 0.40, -3.4, B3),
        (0, -3.5, B3),
    ],
    n,
)
gw.plain = True  # its own ring would bake it dark
st.put("tunnel glow", TM)
rb = st.part("tunnel rib", texel=0.8)
rb.lathe(
    [
        (TR * 0.97, -0.14, STEEL),
        (TR * 0.90, -0.14, STEEL),
        (TR * 0.90, 0.14, STEEL),
        (TR * 0.97, 0.14, STEEL),
    ],
    n,
    down=True,
)
for z in (-0.7, -1.8):
    st.put("tunnel rib", TM @ T(0, 0, z) @ S(0.98 + z * 0.012), tint=to(SOOT))
fl = st.part("floe", "ice", texel=0.6)
fl.box((0, 0, 0), (3.4, 8.0, 0.3), ICE2)
st.put("floe", T(TX, 5.6, 0.12))
# The forest: one tall, thin, sharp blade, placed many times, always leaning toward the star
bl = st.part("blade", "ice", texel=1.0)
sec = lambda w, d, z, s=0.0: [(-w, 0, z), (s, -d, z), (w, 0, z), (s, d, z)]
bl.loft(
    [
        sec(0.062, 0.030, -0.06),
        sec(0.055, 0.026, 0.35, 0.008),
        sec(0.034, 0.016, 0.75, 0.008),
        sec(0.001, 0.001, 1.0),
    ],
    lambda i, j: (ICE, hexc("#a5b0b3"), hexc("#c3d2d6"))[min(i, 2)],
    caps=(True, False),
)
bl.plain = True
LEAN = RY(17)
path = lambda x, y: abs(x - (TX + 0.9 * math.sin(y * 0.22))) < 2.7
busy = [(-9.5, 5.2, 4.6), (10.6, 5.0, 4.6), (6.6, 1.0, 3.4), (-6.4, -1.0, 0), (13.6, -1.5, 2.6)]
spots = []
while len(spots) < 92:
    x, y = r_.uniform(-23, 23), r_.uniform(-17, 8.5)
    if path(x, y) or any(math.hypot(x - a, y - b) < c for a, b, c in busy):
        continue
    if any(math.hypot(x - a, y - b) < 1.5 for a, b in spots) or (
        abs(x - TX) < 6 and y < -4 and r_.random() < 0.6
    ):
        continue
    spots.append((x, y))
    side = min(1, abs(x - TX) / 13)
    h = r_.uniform(3.4, 6.2) + 7.5 * side * r_.random()
    st.put(
        "blade",
        T(x, y, height(x, y) - 0.2)
        @ LEAN
        @ RZ(r_.uniform(-24, 24))
        @ S(h * r_.uniform(0.9, 1.35), h * r_.uniform(1.0, 1.6), h),
        tint=(r_.uniform(0.85, 1.12),) * 3,
    )
# Step 5 drops the half that is farthest off
for i in sorted(range(len(spots)), key=lambda i: spots[i][1])[len(spots) // 2 :]:
    st.rows["blade"][i] = (*st.rows["blade"][i][:3], True)
# Cabins on long legs, so that they don't melt their way in
DOWN = Vector((0, 0, -0.4))  # the ground dips to -0.24 here, so posts go deeper
cabin(st.part("cabin", texel=1.5), 3.4, 1.9, 1.6, MID, r_)
for x, y, a, z, c in (
    (-8.4, 6.2, 14, 2.2, "#b3a486"),
    (-11.6, 4.0, 26, 2.8, "#8f5638"),
    (11.4, 6.4, -18, 2.4, "#8f5638"),
    (8.6, 7.6, -8, 3.4, "#b3a486"),
):
    m = T(x, y, z) @ RZ(a)
    st.put("cabin", m, tint=to(hexc(c)))
    for d in (-0.75, 0.75):
        st.strip(m @ T(d, -0.955, 0.95) @ RZ(-90), 0.9, 0.34)
    for sx in (-1.3, 1.3):
        for sy in (-0.7, 0.7):
            rod(
                st,
                m @ Vector((sx, sy, 0.05)),
                (m @ Vector((sx * 1.15, sy * 1.5, 0))).to_2d().to_3d() + DOWN,
                0.09,
                STEEL,
            )
        rod(
            st,
            m @ Vector((sx, -0.7, 0.0)),
            (m @ Vector((sx * 1.15, 1.05, 0))).to_2d().to_3d() + Vector((0, 0, 0.5)),
            0.04,
            STEEL,
            small=True,
        )
# The abandoned drill, frozen where it stopped, with its one lamp out
dr = st.part("drill", texel=1.2)
dr.cyl(0.95, 0.95, -2.4, 1.0, 10, hexc("#7d6a4c"))
dr.lathe(
    [
        (1.15, 1.0, STEEL),
        (1.15, 1.35, STEEL),
        (0.80, 1.6, STEEL),
        (0.62, 2.6, hexc("#5a5a55")),
        (0.80, 2.65, STEEL),
        (0.30, 3.5, hexc("#5a5a55")),
        (0.42, 3.55, STEEL),
        (0, 4.4, STEEL),
    ],
    9,
)
dr.box((0, 0.2, -1.4), (2.3, 1.3, 1.5), RUST)
for s in (-1, 1):
    dr.box((s * 1.15, -0.75, -0.8), (0.5, 0.6, 3.6), NEAR_BLACK)
DM = T(13.4, -1.6, 1.75) @ RZ(-34) @ RX(78)
st.put("drill", DM)
for x, y, h, a in (
    (12.4, -2.6, 2.0, 20),
    (14.6, -0.4, 2.6, -30),
    (13.2, 0.2, 1.7, 60),
):  # ice has grown over it
    st.put("blade", T(x, y, 0) @ LEAN @ RZ(a) @ S(h * 3.2, h * 3.2, h))
# A turret on legs, and a small raised pad with one lander
turret(st.part("turret", texel=0.8))
for a in range(3):
    rod(
        st,
        (-4.6, 3.4, 2.5),  # up inside the turret's hollow foot
        (-4.6 + 1.0 * math.cos(2.1 * a), 3.4 + 1.0 * math.sin(2.1 * a), DOWN.z),
        0.09,
        STEEL,
    )
st.put("turret", T(-4.6, 3.4, 2.15) @ RZ(-100) @ S(1.5))
PX, PY = 6.6, 1.2
block(st, T(PX, PY, 0.15), (3.6, 3.6, 1.3), STEEL)
landing_pad(st, PX, PY, 0.82, 1.9, (1.7, 1.0, 0.35), 5)
lander(st.part("lander", texel=1.4), hexc("#b3a486"), hexc("#8f5638"))
st.put("lander", T(PX, PY, 0.86) @ RZ(30) @ S(1.05))
for i in range(6):
    y = -12 + 3.2 * i
    x = TX + 0.9 * math.sin(y * 0.22) - 2.0
    rod(st, (x, y, DOWN.z), (x, y, 0.8), 0.04, STEEL, small=True)
    st.lamp(T(x, y, 0.85) @ S(0.14), tint=(1.7, 0.95, 0.35), small=True)
st.bake(ao=0.9, wear=0.35, wear_col=(0.6, 0.66, 0.68), grime=0.4, quality=74).save()
