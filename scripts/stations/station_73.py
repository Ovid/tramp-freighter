"""Station 73, 70 Ophiuchi: a dented, split dome on a hill, with a crooked homemade telescope. One unit is 4 m. Up is Z, and the plain is z = 0."""

import os, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *

r_ = random.Random(73)
from mathutils import noise

st = Station(
    73,
    name="70 Ophiuchi",
    unit_m=4,
    ground=True,
    sway=True,
    **{**OUTER, "dark": 0.45},
    pitch=[0.20, 0.32],
    bay=30,
    tile=5,
    glow=2.6,
    shadowR=17,
    fillLight=0.9,
    nofit=[
        "ground",
        "rock",
        "bank",
        "pad",
        "lamp",
        "rod",
        "lander",
        "strip",
        "pod",
        "turret",
        "stake",
        "aerial",
    ],
    nocast=["ground", "pad", "bank", "stake"],
    mats=dict(
        dust=dict(scale=1.5, relief=0.06, tileMix=0.6),
        hull=dict(relief=0.04, double=True),
        rock=dict(tileMix=0.7),
    ),
    star=STARS["K"],
    companion=[86, 5.5, "#ff9a4a", 17],
    sun=[54, 4],
    view=dict(
        desktop=dict(hang=0, lean=0, roll=0, el=5, target=[0.5, 5.2, 0], fill=0.47, cy=0.51),
        phone=dict(hang=0, lean=0, roll=0, el=3, target=[0.5, 5.2, 0], fill=0.36, cy=0.50),
    ),
)
HX, HY, TOP = 0.0, 1.0, 4.4
base = plain(47.0, 18, 4.5)

LX, LY = -7.6, -8.2  # the landing pad


def hills(x, y):
    """A low, craggy hill, longer on its right side, so that it leads up to the telescope."""
    dx, dy = x - HX, y - HY
    k = 0.42 if dx > 0 else 0.62
    d = math.hypot(dx * k, dy * 0.60)
    rough = 0.55 * noise.noise(Vector((x, y, 2)) * 0.45) + 0.22 * noise.noise(
        Vector((x, y, 6)) * 1.1
    )
    t = max(0, 1 - max(0, d - 1.9) / 5.2)
    hill = TOP * t * t * (3 - 2 * t)
    return base(x, y) + hill + rough * min(1, max(0, (d - 2.0) / 1.2)) * min(1, 2.2 * t + 0.1)


def height(x, y):
    """The hill, leveled round the landing pad, or the slope would bury its edge."""
    t = min(1, max(0, (math.hypot(x - LX, y - LY) - 4) / 1.5))
    return hills(LX, LY) * (1 - t) + hills(x, y) * t


GC, RC = hexc("#6e6353"), hexc("#574c40")
g = st.part("ground", "dust", texel=0.35)
ground(g, height, 0, 0, 24, 0, GC, radii=[2.6, 4.2, 6, 8, 10.5, 14, 20, 34, 70, 120, 190])
g.c = [
    vary(RC if math.hypot(*[sum(g.v[i][a] for i in f) / 3 for a in (0, 1)]) < 11 else GC, 0.10, r_)
    for f in g.f
]
st.put("ground")
# The dome: mismatched panels, dented, and split open toward the sky
PANELS = [
    hexc(c) for c in ("#b7a98a", "#8b8c84", "#94563a", "#a89a7c", "#74766f", "#9c6446", "#c2b595")
]
R, AZ = 3.15, 157  # the slit and the telescope point up and to the left, away from the star
lb = st.part("dome base", texel=1.6)
lb.lathe(
    [
        (R + 0.22, -1.6, STEEL),
        (R + 0.22, 0.05, hexc("#7d776a")),
        (R + 0.30, 0.08, STEEL),
        (R + 0.30, 0.34, STEEL),
        (R - 0.05, 0.36, NEAR_BLACK),
    ],
    24,
)
lb.box((0, -R - 0.55, 0.0), (1.1, 1.0, 1.3), hexc("#94563a"))
st.put("dome base", T(HX, HY, TOP))
st.group("dish", 0, (HX, HY, TOP + 0.36))
D = "dish"
ds = st.part("dome shell", texel=1.7)
dent = {(4, 1): 0.13, (12, 2): 0.16, (17, 1): 0.12, (9, 3): 0.10, (14, 1): 0.10}
A0, NA = 13, 20
EL = [0, 17, 36, 56, 76, 90]


def P(i, j):
    a = math.radians(
        A0 + (180 - 2 * A0) * (i % 10 if i < 10 else i - 10) / 9 + (0 if i < 10 else 180)
    ) + math.radians(AZ)
    e = math.radians(EL[j])
    r = R * (1 - dent.get((i, j), 0))
    # the two halves stand apart, so that the slit keeps its width up to the crown
    off = (
        Vector((-math.sin(math.radians(AZ)), math.cos(math.radians(AZ)), 0))
        * (0.34 * (1 if i < 10 else -1))
        * math.sin(e)
    )
    return tuple(
        Vector(
            (r * math.cos(e) * math.cos(a), r * math.cos(e) * math.sin(a), 0.94 * r * math.sin(e))
        )
        + off
    )


for h in (0, 10):
    for i in range(h, h + 9):
        for j in range(len(EL) - 1):
            f = [P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1)]
            if j == len(EL) - 2:
                f = f[:3]
            ds.face(f, vary(PANELS[(i * 3 + j * 5 + (i * j) % 3) % 7], 0.12, r_))
st.put("dome shell", None, D)
for i, j in ((0, 0), (9, 0), (10, 0), (19, 0)):  # the slit's edges
    for k in range(3):
        rod(st, P(i, k), P(i, k + 1), 0.08, STEEL, D)
fl = st.part("dome floor", texel=0.6)
fl.lathe([(R - 0.1, 0.02, SOOT), (0, 0.03, SOOT)], 14)
fl.cyl(0.55, 0.42, 0, 1.0, 8, STEEL)
st.put("dome floor", None, D)
st.lamp(RZ(AZ + 90) @ T(1.6, 0, 0.5) @ S(0.4, 0.12, 0.2), D, (1.6, 0.9, 0.35))
# The telescope: two tubes that don't quite line up, with a smudge on the glass
UPA = 40
a = Vector(
    (
        math.cos(math.radians(AZ)) * math.cos(math.radians(UPA)),
        math.sin(math.radians(AZ)) * math.cos(math.radians(UPA)),
        math.sin(math.radians(UPA)),
    )
)
piv = Vector((0, 0, 1.25))
t1 = st.part("telescope back", texel=1.3)
t1.lathe(
    [
        (0, -2.0, NEAR_BLACK),
        (0.42, -2.0, STEEL),
        (0.50, -1.6, STEEL),
        (0.86, -1.5, hexc("#8a8c84")),
        (0.86, 2.7, hexc("#a08c6c")),
        (0.96, 2.72, STEEL),
        (0.96, 3.0, STEEL),
        (0.86, 3.02, STEEL),
    ],
    14,
)
for z in (-0.6, 0.6, 1.7):
    t1.lathe(
        [
            (0.86, z - 0.07, STEEL),
            (0.94, z - 0.06, STEEL),
            (0.94, z + 0.06, STEEL),
            (0.86, z + 0.07, STEEL),
        ],
        14,
    )
st.put("telescope back", facing(piv, a), D)
t2 = st.part("telescope front", texel=1.3)
t2.lathe(
    [
        (0.70, 0, hexc("#94563a")),
        (0.70, 1.5, hexc("#b7a98a")),
        (0.70, 3.0, hexc("#94563a")),
        (0.82, 3.02, STEEL),
        (0.82, 3.7, hexc("#b7a98a")),
        (0.70, 3.72, STEEL),
        (0.68, 3.45, NEAR_BLACK),
    ],
    14,
)
t2.box((0, 0.80, 1.4), (0.22, 0.18, 1.3), STEEL)
q = piv + a * 2.95
b2 = (a + Vector((0, 0, -0.095)) + Vector((-a.y, a.x, 0)) * 0.05).normalized()
M2 = facing(q, b2)
st.put("telescope front", M2, D)
gl = st.part("lens", "mirror", texel=1.0)
gl.lathe([(0.70, 3.46, hexc("#8fa6b4")), (0, 3.52, hexc("#b8cad2"))], 14)
gl.lathe([(0.15, 3.56, hexc("#3c3428")), (0, 3.57, hexc("#3c3428"))], 6, m=T(0.22, 0.16, 0))
st.put("lens", M2, D)
for s in (-1, 1):  # props and a tape-and-wire repair where the tubes meet
    rod(
        st,
        piv + a * 1.8 + Vector((-a.y, a.x, 0)).normalized() * 0.8 * s,
        Vector((0, 0, 0.1)) + Vector((-a.y, a.x, 0)).normalized() * 1.1 * s,
        0.07,
        STEEL,
        D,
    )
rod(st, q - a * 0.9 + Vector((0, 0, 0.9)), q + b2 * 2.2 + Vector((0, 0, 0.72)), 0.035, STEEL, D)
fs = st.part("finder", texel=0.8)
fs.cyl(0.16, 0.16, -0.9, 0.9, 7, OLIVE)
st.put("finder", facing(piv + a * 0.8 + Vector((0, 0, 1.25)), a), D)
# A few rounded cabins huddle beside it, banked with dust
pd = st.part("pod", texel=1.5)
capsule(pd, 0.95, 3.6, 12, MID)
pd.box((-0.3, -0.92, 0.10), (0.6, 0.16, 0.9), STEEL)
pd.box((0.2, 0, 0.98), (0.9, 0.5, 0.18), STEEL)
CABINS = [
    (4.9, 0.2, 8, 1.0, "#a89a7c"),
    (7.2, -1.6, -16, 0.92, "#85877f"),
    (6.6, 2.7, 24, 0.95, "#94563a"),
    (-3.9, -2.2, 62, 0.8, "#b7a98a"),
]
for i, (x, y, an, s, c) in enumerate(CABINS):
    z = height(x, y) + 0.45 * s
    m = T(x, y, z) @ RZ(an) @ S(s)
    st.put("pod", m, tint=to(hexc(c)))
    bk = st.part("bank", "dust", texel=1.0) if i == 0 else None
    if bk:
        bk.plain = "scaled"  # or the first one's shadows would show on every copy
        bk.lathe([(1.33, -2.1, MID), (1.10, 0.0, MID), (0.72, 0.34, MID)], 12)
    st.put("bank", T(x, y, z - 0.25) @ RZ(an) @ S(2.0 * s, 1.15 * s, 1), tint=to(RC))
    if i in (0, 1):
        for d in (-0.95,) if i == 0 else (0.7,):
            st.strip(m @ T(d, -0.962, 0.10) @ RZ(-90), 0.40, 0.26)
st.lamp(T(4.75, -0.95, height(4.9, 0.2) + 1.0) @ S(0.16), tint=(1.8, 1.0, 0.4))
W0 = T(*CABINS[0][:2], height(4.9, 0.2) + 0.45) @ RZ(8)  # the one warm window
st.lamp(W0 @ T(0.85, -0.97, 0.12) @ S(0.44, 0.05, 0.34), tint=(1.95, 1.25, 0.45))
rod(st, (3.3, 0.4, TOP + 0.1), (4.0, 0.3, height(4.6, 0.3) + 0.6), 0.34, STONE, small=True)
turret(st.part("turret", texel=0.8))
q = Vector(
    (-6.2, 0.6, height(-6.2, 0.6))
)  # a footing, because the hill falls away under its far edge
rod(st, q - Vector((0, 0, 0.05)), q - Vector((0, 0, 0.75)), 0.45, NEAR_BLACK)
st.put("turret", T(-6.2, 0.6, height(-6.2, 0.6) - 0.05) @ RZ(190) @ S(1.15))
beacon_mast(st.part("aerial", "steel", texel=0.3), 1.6)
st.put("aerial", T(5.6, 2.9, height(6.6, 2.7) + 1.0) @ S(1, 1, 1.6), small=True)
# A cleared patch below the hill, one little lander, and a path of stakes up to the dome
landing_pad(st, LX, LY, max(0.02, height(LX, LY)) + 0.05, 2.0, (1.8, 1.0, 0.35), 5)
lander(st.part("lander", texel=1.4), hexc("#b7a98a"), hexc("#94563a"))
st.put("lander", T(LX, LY, max(0.02, height(LX, LY)) + 0.09) @ RZ(28) @ S(1.0))
drawn = as_drawn(st)
sk = st.part("stake", texel=0.4)
sk.box((0, 0, 0.35), (0.06, 0.06, 0.7), HAZARD)
for i in range(11):
    t = i / 10
    x, y = -5.4 + 5.2 * t + 0.9 * math.sin(3 * t), -7.4 + 4.6 * t - 0.8 * math.sin(3 * t)
    st.put("stake", T(x, y, drawn(x, y)[0].z - 0.05), small=True)
boulders(
    st,
    60,
    4.6,
    34,
    lambda x, y: (
        math.hypot(x - LX, y - LY) > 3
        and not (2.5 < x < 10 and -2.8 < y < 4.4)
        and math.hypot(x, y - 1) > 4.4
    ),
    r_,
    0.75,
)
st.bake(ao=1.0, wear=0.5, wear_col=(0.46, 0.42, 0.34), grime=0.5, quality=74).save()
