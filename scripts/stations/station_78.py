"""Station 78, L 722-22: one small, dented dome under a huge arch of rock. One unit is 4 m. The cave runs back along +Y, and its floor is z = 0."""

import os, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *

r_ = random.Random(78)
from mathutils import noise

st = Station(
    78,
    name="L 722-22",
    unit_m=4,
    ground=True,
    **{**OUTER, "dark": 0.55},
    pitch=[0.20, 0.32],
    bay=30,
    tile=5,
    glow=2.8,
    shadowR=40,
    fillLight=1.7,
    swing=80,
    breathe=[11, 0.9],
    nofit=[
        "ground",
        "rock",
        "lamp",
        "rod",
        "lander",
        "strip",
        "cliff",
        "limb",
        "knuckle",
        "block",
        "turret",
        "aerial",
    ],
    nocast=["ground", "rod"],
    mats=dict(
        dust=dict(scale=1.5, relief=0.06, tileMix=0.6),
        rock=dict(scale=3.0, relief=0.06, tileMix=0.7),
        hull=dict(relief=0.04, double=True),
        grow=dict(emit=2.0, tileMix=0),
    ),
    star=STARS["M"],
    companion=[-72, 9, "#ff8a3a", 16],
    sun=[-92, 5],
    pools=[
        dict(at=[-2.5, 2.4, -1.0], color="#ffa550", power=9, reach=11, keep=True),
        dict(at=[7.5, 2.2, -5.0], color="#ffa550", power=6, reach=9),
    ],
    view=dict(
        desktop=dict(hang=0, lean=0, roll=0, el=5, target=[0, 9.5, 0], fill=0.85, cy=0.47),
        phone=dict(hang=0, lean=0, roll=0, el=4, target=[0, 6.6, 0], fill=1.16, cy=0.45),
    ),
)
DK, DK2, EDGE = hexc("#4d4843"), hexc("#3c3834"), hexc("#625a50")
LIP = -4.5
base = plain(61.0, 16, 3.0)


def height(x, y):
    """The cave floor is level as far as its lip, and the country outside lies lower."""
    lip = LIP + 1.4 * noise.noise(Vector((x * 0.16, 3, 1)))
    t = min(1, max(0, (lip - y) / 2.4))
    return (1 - t) * 0.06 * noise.noise(Vector((x, y, 1)) * 0.3) + t * (base(x, y) - 2.6)


g = st.part("ground", "dust", texel=0.3)
ground(g, height, 0, 0, 30, 0, hexc("#5e574e"), radii=[3, 5, 7, 9.5, 13, 18, 26, 42, 80, 130, 190])
st.put("ground")
# The arch. The mouth opens into a wider chamber, and the hill it is cut from rises behind it
N = 20
MX, MZ = 19.5, 20.0


def ring(y, kx, kz, rough, seed, up=0.0):
    out = []
    for i in range(N + 1):
        a = math.pi * i / N
        k = 1 + rough * noise.noise(Vector((math.cos(a) * 2.2, math.sin(a) * 2.2, seed)))
        x = MX * kx * math.cos(a) * k
        z = MZ * kz * max(0, math.sin(a)) ** 0.82 * k
        out.append(
            (
                x,
                y + 2.2 * rough * noise.noise(Vector((a * 3, seed, 4))) * 4,
                z - 3.2 if i in (0, N) else z + up,
            )
        )
    return out


cl = st.part("arch", "rock", texel=0.30)
inside = [
    ring(0.0, 1.0, 1.0, 0.22, 1.0),
    ring(5.0, 1.10, 0.97, 0.20, 2.0),
    ring(12.0, 1.16, 0.90, 0.22, 3.0),
    ring(20.0, 1.0, 0.72, 0.25, 4.0),
    ring(26.0, 0.62, 0.42, 0.25, 5.0),
]


def skin(p, rings, col, flip):
    for i, (a, b) in enumerate(zip(rings, rings[1:])):
        for j in range(N):
            q = [a[j], a[j + 1], b[j + 1], b[j]]
            for f in ((q[0], q[1], q[2]), (q[0], q[2], q[3])):
                p.face(f[::-1] if flip else f, vary(col(i), 0.13, r_))


skin(cl, inside, lambda i: (DK, DK2, DK2, hexc("#2c2926"))[i], False)
cl.face([inside[-1][j] for j in range(N + 1)], hexc("#1f1d1b"))
outer = [inside[0], ring(-1.6, 1.13, 1.12, 0.20, 6.0), ring(1.0, 1.42, 1.38, 0.22, 7.0)]
skin(cl, outer, lambda i: (EDGE, DK)[i], True)
st.put("arch")
hl = st.part("cliff", "rock", texel=0.16)
far = [
    outer[-1],
    ring(8.0, 2.0, 1.62, 0.22, 8.0),
    ring(24.0, 3.0, 1.70, 0.25, 9.0),
    ring(60.0, 4.6, 0.9, 0.2, 10.0),
]
skin(hl, far, lambda i: (DK, DK2, DK2)[i], True)
st.put("cliff")
# The outpost: one dented dome, tucked beneath it all
PANELS = [hexc(c) for c in ("#8b8c84", "#94563a", "#74766f", "#a0988a", "#7f5a44")]
dm = st.part("dome", texel=2.0)
R = 2.05
dent = {(3, 1): 0.16, (8, 2): 0.15, (6, 1): 0.14, (12, 2): 0.10}
EL = (4, 26, 48, 70)
Pd = lambda i, j: tuple(
    R * (1 - dent.get((i % 14, j), 0)) * v
    for v in (
        math.cos(math.radians(EL[j])) * math.cos(math.tau * i / 14),
        math.cos(math.radians(EL[j])) * math.sin(math.tau * i / 14),
        math.sin(math.radians(EL[j])),
    )
)
for i in range(14):
    for j in range(3):
        dm.face(
            [Pd(i, j), Pd(i + 1, j), Pd(i + 1, j + 1), Pd(i, j + 1)],
            vary(PANELS[(i * 2 + j * 3) % 5], 0.12, r_),
        )
dm.lathe([(R * 1.08, -0.1, STEEL), (R * 1.08, 0.22, STEEL), (R * 0.98, 0.26, STEEL)], 14)
dm.lathe([(R * 0.36, 1.90, STEEL), (R * 0.30, 2.12, STEEL), (0, 2.16, STEEL)], 8)
DX, DY = -3.0, 3.2
st.put("dome", T(DX, DY, 0))
for i in (9, 11, 12):  # flat on the panels that face us, high in the lowest row
    a, b, c, d = [Vector(Pd(*q)) for q in ((i, 0), (i + 1, 0), (i + 1, 1), (i, 1))]
    u = (b - a).normalized()
    n = u.cross(d - a).normalized()
    m = Matrix((n, u, n.cross(u))).transposed().to_4x4()
    m.translation = Vector((DX, DY, 0)) + (a + b).lerp(c + d, 0.70) / 2 + n * 0.012
    st.strip(m, 0.72, 0.34)
st.lamp(T(DX, DY - 1.12, 1.68) @ S(0.24), tint=(1.9, 1.1, 0.4))
# A narrow hangar mouth beside it, with a little light inside
h = st.part("hangar", texel=1.5)
sec = [(-2.3, 0), (-2.3, 1.9), (-1.6, 2.6), (1.6, 2.6), (2.3, 1.9), (2.3, 0)]
sin_ = [(-1.7, 0), (-1.7, 1.6), (-1.25, 2.05), (1.25, 2.05), (1.7, 1.6), (1.7, 0)]
f = lambda q, y: [(x, y, z) for x, z in q]
h.loft(
    [f(sec, 5.0), f(sec, 0)],
    lambda i, j: vary(PANELS[(i + j) % 5], 0.1, r_),
    closed=False,
    caps=(False, False),
)
for j in range(5):
    a, b = f(sec, 0), f(sin_, 0)
    h.face([a[j], a[j + 1], b[j + 1], b[j]], (HAZARD, STEEL, HAZARD_DARK, STEEL, HAZARD)[j])
h.loft([f(sin_, 0), f(sin_, 4.2)], SOOT, closed=False, caps=(False, False))
h.face(f(sin_, 4.2), NEAR_BLACK)
HM = T(4.2, 2.4, 0) @ RZ(-10)
st.put("hangar", HM)
st.lamp(HM @ T(0, 1.2, 1.95) @ S(1.1, 0.2, 0.08), tint=(1.7, 0.95, 0.35))
cabin(st.part("cabin", texel=1.4), 2.6, 1.5, 1.35, hexc("#85806f"), r_)
for x, y, a in ((0.4, 4.6, 8), (-6.6, 4.2, -30), (8.4, 4.4, 24)):
    m = T(x, y, 0) @ RZ(a)
    st.put("cabin", m)
    st.strip(m @ T(0.3, -0.755, 0.8) @ RZ(-90), 1.2, 0.30)
tunnel(st, (DX, DY), (0.4, 4.6), 0.6, STONE)
tunnel(st, (DX, DY), (-6.6, 4.2), 0.6, STONE)
# One jointed arm reaches out over the lip, and holds a lander to the ledge
rootp = Vector((1.6, -1.4, 0.5))
hold = Vector((7.2, -5.4, 2.6))
block(st, T(1.6, -1.4, 0.25), (1.7, 1.7, 0.5), STEEL)
elbow = Vector((6.2, -4.7, 4.5))
st.group("drift hand", 0, tuple(elbow), drift=7)
machine_arm(st, [rootp, Vector((3.0, -2.6, 3.7)), elbow, hold], 0.62, OCHRE, hand="drift hand")
lander(st.part("lander", texel=1.5), hexc("#a0988a"), hexc("#94563a"))
LZ = height(7.4, -6.0)
st.put("lander", T(7.4, -5.9, LZ + 1.25) @ RZ(24) @ S(1.35))
block(st, T(7.4, -5.9, LZ - 0.125), (4.2, 4.0, 2.7), hexc("#5a544b"))
for x, y in ((5.6, -4.3), (9.2, -4.3), (9.3, -7.6), (5.5, -7.6)):
    rod(
        st,
        (x, y, LZ + 1.25),
        Vector((7.4, -5.9, LZ + 2.7)).lerp(Vector((x, y, LZ + 2.7)), 0.42),
        0.04,
        STEEL,
    )
    st.lamp(T(x, y, LZ + 1.4) @ S(0.16), tint=(1.8, 1.0, 0.35))
turret(st.part("turret", texel=0.8))
for x, y, a in ((-9.6, -2.4, -100), (11.8, -1.6, -75)):
    block(st, T(x, y, 0.3), (1.3, 1.3, 0.7), STEEL)
    st.put("turret", T(x, y, 0.62) @ RZ(a) @ S(1.5))
v = st.part("fading lamp", "grow", texel=0.4)
v.box((0, 0, 0), (0.42, 0.42, 0.42), (1.0, 0.62, 0.22))
rod(st, (-6.2, -1.2, 0), (-6.2, -1.2, 2.6), 0.06, STEEL, small=True)
st.put("fading lamp", T(-6.2, -1.2, 2.75), small=True)
beacon_mast(st.part("aerial", "steel", texel=0.3), 1.6)
st.put("aerial", T(DX + 0.4, DY, 2.0) @ S(1.4, 1.4, 1.7), small=True)
st.put("aerial", T(8.4, 4.6, 1.3) @ S(1.2, 1.2, 1.4), small=True)
free = lambda x, y: (
    not (-9.5 < x < 11.5 and -8.5 < y < 8) and not (y > 3 and abs(x) > 17) and y < 18
)
boulders(st, 70, 8, 40, free, r_, 1.0, every=1)
st.bake(ao=1.2, wear=0.35, wear_col=(0.42, 0.38, 0.32), grime=0.5, quality=74).save()
