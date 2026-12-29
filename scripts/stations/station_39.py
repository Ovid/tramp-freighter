"""Station 39, Lacaille 8760: seven grain silos in a row, and a chute down to a lander. One unit is 6 m. Up is Z, and the ground is z = 0."""

import os, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *

r_ = random.Random(39)
st = Station(
    39,
    name="Lacaille 8760",
    unit_m=6,
    ground=True,
    **CENTAURI,
    pitch=[0.15, 0.26],
    bay=30,
    tile=5,
    glow=2.0,
    shadowR=17,
    fillLight=0.9,
    nofit=["ground", "rock", "bank", "pad", "lamp", "rod", "hut", "lander", "strip", "tunnel"],
    nocast=[
        "ground",
        "pad",
        "bank",
        "rod",
        "block",
        "bay",
        "rock",
        "tunnel",
        "hut",
        "silo foot",
        "collar",
    ],
    mats=dict(
        dust=dict(scale=1.5, relief=0.06, tileMix=0.55),
        hull=dict(relief=0.04, double=True),
        steel=dict(double=True),
    ),
    star=STARS["M"],
    sun=[-56, 4],
    view=dict(
        desktop=dict(hang=0, lean=0, roll=-24, el=6, target=[0, 4.2, 0], fill=0.80, cy=0.50),
        phone=dict(hang=0, lean=0, roll=-14, el=6, target=[0, 4.8, 0], fill=0.60, cy=0.50),
    ),
)
height = plain(21.0, 20, 4.0)
ground(st.part("ground", "dust", texel=0.2), height, 6, 190, 30, 7, hexc("#6b665c"))
st.put("ground")
GR, GR2, OC = hexc("#8b8a82"), hexc("#9c998d"), hexc("#b98a3f")
H = [7.6, 10.4, 8.6, 12.4, 9.4, 11.3, 7.0]
R, STEP = 1.46, 3.02
N = 14
sb = st.part("silo", texel=1.9)
sb.plain = "scaled"  # or the first one's shadows would show on every copy
ring = lambda r, z: [
    (r * math.cos(math.tau * i / N), r * math.sin(math.tau * i / N), z) for i in range(N)
]
sb.loft(
    [ring(R, z) for z in (0, 0.2, 0.4, 0.6, 0.8, 1.0)],
    lambda i, j: vary((GR, GR2, GR, GR, hexc("#7c7468"), GR2, GR)[(i * 3 + j * 5) % 7], 0.12, r_),
    caps=(False, False),
)
for z in (0.2, 0.4, 0.6, 0.8):
    sb.lathe(
        [
            (R, z - 0.006, STEEL),
            (R + 0.05, z - 0.004, STEEL),
            (R + 0.05, z + 0.004, STEEL),
            (R, z + 0.006, STEEL),
        ],
        N,
    )
sc = st.part("silo cap", texel=1.4)
sc.lathe(
    [
        (R - 0.05, 0, STEEL),  # inside the silo's top edge, so that it rests on it
        (R + 0.10, 0.18, OC),
        (R * 0.93, 0.50, OC),
        (R * 0.66, 0.92, tuple(v * 1.12 for v in OC)),
        (R * 0.26, 1.15, OC),
        (0.24, 1.18, STEEL),
        (0.24, 1.42, STEEL),
        (0, 1.46, STEEL),
    ],
    N,
)
sf = st.part("silo foot", texel=1.2)
sf.lathe([(R + 0.06, 0.95, STEEL), (R, 0.80, GR), (0.55, 0.12, GR), (0.50, -0.05, STEEL)][::-1], 10)
for i in range(6):
    a = 60 * i + 30
    sf.box((R * 0.94, 0, 0.45), (0.20, 0.24, 1.0), STEEL, RZ(a))
    sf.box((R * 0.94, 0, 0.02), (0.42, 0.42, 0.10), NEAR_BLACK, RZ(a))
X = [STEP * (i - 3) for i in range(7)]
for i, (x, h) in enumerate(zip(X, H)):
    t = r_.uniform(0.92, 1.12)
    st.put("silo", T(x, 0, 0.92) @ RZ(67 * i) @ S(1, 1, h - 0.92), tint=(t, t * 0.99, t * 0.96))
    st.put("silo cap", T(x, 0, h - 0.08), tint=(1.25, 1.15, 1.0))
    st.put("silo foot", T(x, 0, 0))
    bank(st, x, 0, R * 0.96, 0.16, "#756e60")
    # A caged ladder and a pipe on each
    a = r_.choice((-118, -62))
    u = Vector((math.cos(math.radians(a)), math.sin(math.radians(a)), 0))
    s = Vector((-u.y, u.x, 0)) * 0.13
    for k in (-1, 1):
        rod(
            st,
            Vector((x, 0, 0.2)) + u * (R + 0.16) + s * k,
            Vector((x, 0, h + 0.2)) + u * (R + 0.16) + s * k,
            0.03,
            STEEL,
            small=True,
        )
    for k in range(int(h / 0.9)):
        block(
            st,
            Matrix.Translation(Vector((x, 0, 0.8 + 0.9 * k)) + u * (R + 0.18)) @ RZ(a),
            (0.16, 0.36, 0.05),
            STEEL,
            small=True,
        )
    for k in range(2):  # patched seams
        block(
            st,
            T(x, 0, r_.uniform(1.6, h - 1.2)) @ RZ(r_.uniform(-150, -30)) @ T(R + 0.01, 0, 0),
            (0.09, r_.uniform(0.5, 0.9), r_.uniform(0.5, 1.2)),
            vary(r_.choice((RUST, STONE, OC, PALE)), 0.1, r_),
            small=k == 1,
        )
for i in range(6):  # a walkway from cap to cap
    z = min(H[i], H[i + 1]) - 0.25
    block(st, T((X[i] + X[i + 1]) / 2, 0.4, z), (0.7, 0.5, 0.08), STEEL)
# The enclosed gallery along the silos, and the long chute down to the lander's roof
ch = st.part("chute", texel=1.1)
ch.loft(
    [chamfer(0.86, 1.0, z, 0.2) for z in (0, 1)],
    lambda i, j: (OC, STEEL, GR2, STEEL)[j // 2 % 4],
    caps=(True, True),
)
for z in (0.05, 0.5, 0.95):
    ch.loft([chamfer(1.0, 1.14, z + d, 0.2) for d in (-0.03, 0.03)], STEEL, caps=(True, True))
G = -R - 0.52
z0 = 6.4
A, B = Vector((X[0] - 0.8, G, z0 + 0.3)), Vector((X[6] + 0.6, G, z0 - 0.5))
for i in range(6):
    st.put("chute", aim(A.lerp(B, i / 6), A.lerp(B, (i + 1) / 6)))
for x in X:
    z = A.lerp(B, (x - A.x) / (B.x - A.x)).z
    st.put("chute", aim((x, -R + 0.25, z + 0.6), (x, G, z)) @ S(0.62, 0.62, 1))
L = Vector((13.0, -7.6, 0))
top = L + Vector((0, 0, 2.2))
for i in range(5):
    st.put("chute", aim(B.lerp(top, i / 5), B.lerp(top, (i + 1) / 5)), tint=(1.05, 1.05, 1.0))
block(st, Matrix.Translation(B), (1.3, 1.3, 1.4), OC)
cu = st.part("collar", texel=0.8)
cu.cyl(0.62, 0.52, 0, 0.75, 12, STEEL)
cu.cyl(0.72, 0.72, 0.16, 0.36, 12, HAZARD)
st.put("collar", Matrix.Translation(top - Vector((0, 0, 0.55))))
for t in (0.28, 0.58):
    p = B.lerp(top, t)
    for s in (-1, 1):
        truss(st, (p.x + 0.9 * s, p.y + 0.5 * s, -0.1), (p.x + 0.25 * s, p.y, p.z - 0.45), 0.34, 4)
for x in (X[1] - STEP / 2, X[3] - STEP / 2, X[5] - STEP / 2):
    truss(st, (x, G - 0.1, -0.1), (x, G - 0.05, z0 - 0.5), 0.4, 5)
landing_pad(st, L.x, L.y, 0.02, 2.3, n=8)
lander(st.part("lander", texel=1.8), hexc("#b39a68"), GR)
st.put("lander", Matrix.Translation(L + Vector((0, 0, 0.05))) @ RZ(30))
for i in range(4):
    a = math.radians(45 + 90 * i + 30)
    st.lamp(
        Matrix.Translation(L + Vector((1.08 * math.cos(a), 1.08 * math.sin(a), 0.62))) @ S(0.16),
        tint=(1.8, 1.2, 0.45),
    )
# Low, rounded huts at the silos' feet
hu = st.part("hut", texel=1.3)
dome(hu, 1.0, 14, hexc("#a8803f"), STEEL)
hu.box((0.92, 0, 0.26), (0.5, 0.52, 0.52), hexc("#7f6a45"))
HUTS = [
    (-8.6, -4.0, 1.25, -80),
    (-5.4, -5.2, 1.0, -70),
    (-10.9, -1.2, 1.0, -120),
    (-2.4, -4.2, 0.9, -95),
    (0.6, -5.4, 1.1, -100),
    (-7.4, -7.2, 0.85, -60),
]
for i, (x, y, r, a) in enumerate(HUTS):
    far = i == 2
    st.put("hut", T(x, y, -0.06) @ RZ(a) @ S(r), tint=(r_.uniform(1.0, 1.25),) * 3, small=far)
    bank(st, x, y, r, 0.16, "#756e60", small=far)
    for e in (-48, 42):
        st.strip(
            T(x, y, 0.36 * r) @ RZ(a + e) @ T(0.955 * r, 0, 0) @ RY(-25),
            0.36 * r,
            0.22 * r,
            small=far,
        )
for i, j in ((0, 1), (1, 3), (3, 4), (1, 5)):
    tunnel(st, HUTS[i][:2], HUTS[j][:2], 0.32, hexc("#8d7750"))
# A small lamp climbs the tallest silo on its lift
u = Vector((0.35, -0.94, 0)).normalized()
for k in (-0.2, 0.2):
    rod(
        st,
        Vector((X[3] + k, 0, z0 + 1)) + u * (R + 0.2),
        Vector((X[3] + k, 0, H[3])) + u * (R + 0.2),
        0.04,
        STEEL,
        small=True,
    )
st.group(
    "drift lift",
    0,
    tuple(Vector((X[3], 0, z0 + 1.0)) + u * (R + 0.3)),
    slide=[0, 0, H[3] - z0 - 1.2],
    period=70,
    start=0.18,
    back=True,
)
block(st, Matrix(), (0.55, 0.4, 0.6), OC, "drift lift", small=True)
st.lamp(T(0, -0.24, 0.1) @ S(0.26, 0.1, 0.26), "drift lift", (1.9, 1.4, 0.6), small=True)
boulders(st, 44, 12, 40, lambda x, y: abs(x) > 14 or y > 5 or y < -15, r_)
st.bake(ao=0.9, wear=0.45, wear_col=(0.46, 0.43, 0.36), grime=0.45, quality=74).save()
