"""Station 45, Wolf 1061: seven glowing greenhouses that step down a crater wall. One unit is 6 m. The plain is z = 0, and the wall is at +Y."""

import os, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *

r_ = random.Random(45)
from mathutils import noise

st = Station(
    45,
    name="Wolf 1061",
    unit_m=6,
    ground=True,
    **CENTAURI,
    pitch=[0.15, 0.26],
    bay=30,
    tile=5,
    glow=2.0,
    shadowR=34,
    fillLight=1.2,
    polar=[50, 78],
    near=1,  # at the lowest tilt, a tall window shows ground nearer than the usual 3
    swing=110,
    breathe=[60, 0.25],
    nofit=[
        "ground",
        "rock",
        "bank",
        "pad",
        "lamp",
        "rod",
        "hut",
        "lander",
        "strip",
        "bench",
        "shaft",
        "block",
    ],
    nocast=["ground", "pad", "bench", "rib", "pane", "rod", "rock"],
    mats=dict(
        rock=dict(scale=3.2, relief=0.05, tileMix=0.7),
        grow=dict(emit=0.11, tileMix=0.45),
        hull=dict(relief=0.03, double=True),
        steel=dict(double=True),
    ),
    star=STARS["M"],
    sun=[-62, 4],
    pools=[
        dict(at=[x, z, -y], color="#b6d84a", power=3.4, reach=12, swell=True)
        for x, y, z in ((-5, 19.5, -2.0), (4, 16.5, -6.2), (-4, 13.0, -10.6), (3, 9.0, -14.5))
    ],
    view=dict(
        desktop=dict(hang=0, lean=0, roll=0, el=23, target=[0, -7.5, -14], fill=0.66, cy=0.52),
        phone=dict(hang=0, lean=0, roll=0, el=30, target=[0, -7.5, -14], fill=0.50, cy=0.51),
    ),
)
R0, R1, DEEP = 9.5, 27.0, 17.0


def height(x, y):
    """A bowl with a raised rim. The plain outside is level, and the horizon is near."""
    r = math.hypot(x, y)
    a = Vector((x, y, 7.0))
    r += 1.6 * noise.noise(a * 0.11) * min(1, r / 14)
    if r < R1:
        t = max(0, (r - R0) / (R1 - R0))
        return (
            -DEEP * (1 - t)
            + 0.9 * noise.noise(a * 0.27) * min(1, 3 * t * (1 - t) + 0.12)
            + 1.1 * t**6
        )
    out = max(0, r - R1)
    return (
        1.1 * math.exp(-out / 4.5)
        + 0.25 * noise.noise(a * 0.12)
        + min(1, out / 100) * 3.0 * max(0, noise.noise(a * 0.02) + 0.2)
    )


OCR, SHADE = hexc("#8a6a42"), hexc("#6a5038")
g = st.part("ground", "rock", texel=0.35)
ground(
    g, height, 0, 0, 40, 0, OCR, radii=[4, 9, 12.5, 16, 19.5, 23, 26, 28.5, 33, 44, 70, 115, 190]
)
g.c = [vary(SHADE if min(g.v[i][2] for i in f) < -3 else OCR, 0.10, r_) for f in g.f]
st.put("ground")
drawn = as_drawn(st)
# One bay of greenhouse, a unit long on X: frosted panes, thick ochre ribs, and a low wall
RAD = 1.25
A_ = [math.radians(a) for a in (0, 36, 72, 108, 144, 180)]
arc = lambda r, x: [(x, -r * math.cos(a), r * math.sin(a)) for a in A_]
pane = st.part("pane", "grow", texel=1.1)
pane.plain = "scaled"  # or the first one's shadows would show on every copy
GRN = [hexc(c) for c in ("#a9c83c", "#bcd64e", "#8fb236", "#c6d960")]
pane.loft(
    [arc(RAD, 0), arc(RAD, 0.5), arc(RAD, 1.0)],
    lambda i, j: vary(GRN[(3 * i + j) % 4], 0.10, r_),
    closed=False,
    caps=(False, False),
)
rib = st.part("rib", texel=1.0)
rib.plain = "scaled"  # or the first one's shadows would show on every copy
OX = hexc("#a87d3c")
q = lambda x, w: [arc(RAD + 0.09, x - w), arc(RAD + 0.09, x + w)]
rib.loft(q(0.0, 0.055), OX, closed=False, caps=(False, False))
rib.loft(q(0.5, 0.030), OX, closed=False, caps=(False, False))
for a in A_[1:-1]:
    rib.box((0.5, -(RAD + 0.05) * math.cos(a), (RAD + 0.05) * math.sin(a)), (1.0, 0.07, 0.07), OX)
for s in (-1, 1):
    rib.box((0.5, s * (RAD + 0.04), 0.0), (1.0, 0.20, 0.36), hexc("#7f6a48"))
end = st.part("end wall", texel=1.0)
end.face([(0, y, z) for _, y, z in arc(RAD + 0.09, 0)], hexc("#8f7a50"))
end.box((0.06, 0, 0.42), (0.12, 0.6, 0.84), hexc("#5f5240"))
weld = st.part("welded plate", texel=0.8)
weld.plain = "scaled"  # or the first one's shadows would show on every copy
weld.loft(
    [arc(RAD + 0.05, 0.04)[1:4], arc(RAD + 0.05, 0.96)[1:4]], MID, closed=False, caps=(False, False)
)
bn = st.part("bench", "rock", texel=0.6)
bn.loft(
    [[(x, -1.9, -2.9), (x, -1.65, -0.05), (x, 4.6, -0.05), (x, 4.6, -2.9)] for x in (-0.5, 0.5)],
    (SHADE, OCR, SHADE, SHADE)[1],
)
BAY = 2.45
lo, hi = Vector((7.4, 8.2, -15.6)), Vector((12.0, 24.4, 2.4))  # the two ends of the lift shaft
for k in range(7):
    z = -1.9 - 2.18 * k
    y = R0 + (R1 - R0) * (1 + z / DEEP) - 0.6
    n = (8, 8, 7, 7, 6, 5, 4)[k]
    L = n * BAY
    x0 = -L / 2 + (0.0, -1.0, -0.4, -1.1, -0.5, -0.9, -0.5)[k]
    st.put("bench", T(x0 + L / 2, y, z) @ S(L + 1.6, 1, 1))
    dim = (1.0, 0.86, 1.05, 0.62, 1.0, 0.92, 1.08)[k]  # one is having its night
    for i in range(n):
        m = T(x0 + BAY * i, y, z) @ S(BAY, 1, 1)
        t = dim * r_.uniform(0.92, 1.08)
        st.put("pane", m, tint=(t, t, t * 0.95))
        st.put("rib", m)
        if r_.random() < 0.16:
            st.put("welded plate", m, tint=to(vary(r_.choice((RUST, STONE, GRAY)), 0.1, r_)))
    st.put("end wall", T(x0 + L + 0.04, y, z))
    st.put("end wall", T(x0 - 0.04, y, z) @ RZ(180))
    # A covered way from each step to the lift
    a = Vector((x0 + L, y - 0.3, z + 0.42))
    d = lo.lerp(hi, (a.z - lo.z) / (hi.z - lo.z)) - a
    if d.x > 0.3:
        turn = RZ(math.degrees(math.atan2(d.y, d.x)))
        block(st, Matrix.Translation(a + d / 2) @ turn, (d.length, 0.75, 0.85), hexc("#8f7a50"))
    lx, ly = x0 + L + 0.35, y - 0.3
    lz = max(
        z + 0.92, drawn(lx, ly)[0].z + 0.08
    )  # at some steps the crater wall stands higher than the lamp
    st.lamp(T(lx, ly, lz) @ S(0.16), tint=(1.8, 1.3, 0.5))
# The enclosed lift shaft climbs beside them, to the rim
sh = st.part("shaft", texel=1.2)
sh.loft([chamfer(1.05, 1.05, z, 0.2) for z in (0, 1)], lambda i, j: (hexc("#a08552"), STEEL)[j % 2])
sh.loft([chamfer(1.25, 1.25, z, 0.2) for z in (0.0, 0.08)], OX, caps=(True, True))
for i in range(9):
    st.put(
        "shaft",
        aim(lo.lerp(hi, i / 9), lo.lerp(hi, (i + 1) / 9)),
        tint=(r_.uniform(0.9, 1.15),) * 3,
    )
u = (hi - lo).normalized()
nrm = Vector((0, -u.z, u.y)).normalized()
st.group(
    "drift lift",
    0,
    tuple(lo + nrm * 0.62),
    slide=list((hi - lo) * 0.97),
    period=90,
    start=0.22,
    back=True,
)
st.lamp(S(0.42, 0.42, 0.30), "drift lift", (1.95, 1.45, 0.6))
# On the rim: the top of the lift, a round pad, a boxy lander, and a few huts
flat = lambda x, y: height(x, y) + 0.05
block(st, T(12.1, 25.6, 1.2), (2.0, 2.2, 3.3), hexc("#a08552"))
PX, PY = 16.6, R1 + 3.4
landing_pad(st, PX, PY, 1.0, 2.6, (1.8, 1.3, 0.5), 8)
bk = st.part("bank", "dust", texel=0.8)
bk.lathe([(1.45, -1.4, MID), (1.10, -0.02, MID), (0, -0.02, MID)], 14)
st.put("bank", T(PX, PY, 1.0) @ S(2.8, 2.8, 1), tint=to(OCR))
lander(st.part("lander", texel=1.4), hexc("#b39a68"), GRAY)
st.put("lander", T(PX, PY, 1.04) @ RZ(40) @ S(1.25))
hu = st.part("hut", texel=1.1)
dome(hu, 1.0, 12, hexc("#a8803f"), STEEL)
for x, y, s in ((7.6, 29.6, 1.5), (4.2, 30.6, 1.1), (1.4, 29.8, 1.25), (-3.6, 31.2, 1.0)):
    z = flat(x, y) - 0.15
    st.put("hut", T(x, y, z) @ S(s), small=True)
    st.strip(
        T(x, y, z + 0.36 * s) @ RZ(-90) @ T(0.955 * s, 0, 0) @ RY(-25),
        0.5 * s,
        0.24 * s,
        small=True,
    )
boulders(
    st,
    60,
    3,
    44,
    lambda x, y: (
        not (abs(x) < 13.5 and y > 5)
        and not (abs(x - PX) < 5 and abs(y - PY) < 5)
        and abs(math.hypot(x, y - 14) - 48) > 4.5  # where the camera passes, low over the plain
    ),
    r_,
    0.9,
    every=1,
)
st.bake(ao=1.2, wear=0.4, wear_col=(0.46, 0.40, 0.30), grime=0.4, quality=74).save()
