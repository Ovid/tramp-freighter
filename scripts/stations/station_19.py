"""Station 19, Procyon: a still bell like a brass horn, with a turning drum behind it. One unit is 12 m."""

import os, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *

r_ = random.Random(19)
st = Station(
    19,
    name="Procyon",
    unit_m=12,
    **SOL,
    pitch=[0.20, 0.24],
    bay=6,
    tile=6,
    glow=2.6,
    fillLight=1.6,
    mats=dict(hull=dict(relief=0.03, double=True), brass=dict(double=True)),
    nofit=["tug"],
    nocast=["rib", "limb", "knuckle"],
    star=dict(**STARS["F"]) | dict(size=0.8, power=0.95),
    companion=[50, 2.5, "#ffffff", 11],
    sun=[42, 4],
    view=dict(
        desktop=dict(hang=78, lean=38, roll=0, fill=0.76, cy=0.48),
        phone=dict(hang=80, lean=30, roll=0, fill=0.56, cy=0.48),
    ),
)
CR = hexc("#c0b397")
# The bell: twelve gores of a flared horn, with an outer skin and a pale lining. It stands still
bell = lambda t: 4.6 + 7.9 * t**2.4  # its radius, from the throat to the lip
L = 9.6
b = st.part("bell", texel=3.0)
ts = [0, 0.2, 0.4, 0.56, 0.7, 0.82, 0.92, 1.0]
outer = [(bell(t) + 0.32, L * t, c) for t, c in zip(ts, (STEEL, CR, CR, PALE, CR, CR, PALE, CR))]
b.lathe(
    outer
    + [
        (bell(1) + 0.52, L + 0.02, STEEL),
        (bell(1) + 0.52, L + 0.30, STEEL),
        (bell(1) + 0.05, L + 0.34, STEEL),
        (bell(1) - 0.10, L + 0.06, NEAR_BLACK),
    ],
    3,
    -15,
    15,
)
LINE = [hexc(c) for c in ("#cfc8b6", "#c2bba8", "#d6cfbd", "#b3ac9b")]
for i, (t0, t1) in enumerate(zip(ts, ts[1:])):
    for j in range(2):
        g = 0.05
        a0, a1 = -15 + 15 * j, 15 * j
        lip = 0.10 if i == 6 else 0
        q = lambda t, a: (
            (bell(t) - lip * (t == 1)) * math.cos(math.radians(a)),
            (bell(t) - lip * (t == 1)) * math.sin(math.radians(a)),
            L * t,
        )
        ta, tb = t0 + 0.006, t1 - 0.006
        b.face(
            [q(ta, a1 - 0.35), q(ta, a0 + 0.35), q(tb, a0 + 0.35), q(tb, a1 - 0.35)],
            vary(r_.choice(LINE), 0.08, r_),
        )
    # behind the panels, the dark gaps between them
for t0, t1 in zip(ts, ts[1:]):
    b.lathe(
        [(bell(t1) + 0.05, L * t1 - 0.01, SOOT), (bell(t0) + 0.05, L * t0 - 0.01, SOOT)], 2, -15, 15
    )
rb = st.part("bell rib", texel=0.8)
for t0, t1 in zip(ts, ts[1:]):
    u, v = Vector((bell(t0) + 0.42, 0, L * t0)), Vector((bell(t1) + 0.42, 0, L * t1))
    rb.box((0, 0, 0.5), (0.24, 0.24, 1), STEEL, aim(u, v), bottom=False)
GREASE = [
    (1, 1, 1),
    (0.86, 0.80, 0.70),
    (0.95, 0.92, 0.86),
    (0.78, 0.72, 0.62),
    (1.02, 1.0, 0.96),
    (0.88, 0.84, 0.76),
]
for i in range(12):
    st.put("bell", RZ(30 * i), tint=GREASE[(i * 5) % 6])
    st.put("bell rib", RZ(30 * i + 15))
back = st.part("throat", texel=1.4)  # the bay's end wall
back.lathe(
    [
        (4.7, 0.25, STEEL),
        (3.6, 0.25, hexc("#8f8672")),
        (3.5, 0.45, STEEL),
        (2.1, 0.45, hexc("#7e7765")),
        (2.0, 0.7, STEEL),
        (1.2, 0.7, NEAR_BLACK),
        (1.1, 0.4, SOOT),
        (0, 0.4, SOOT),
    ],
    24,
)
st.put("throat")


def AT(a, t, off=0.0):
    u = Vector((7.9 * 2.4 * max(t, 0.05) ** 1.4, 0, L)).normalized()
    n = Vector((-u.z, 0, u.x))
    m = Matrix((u, n.cross(u), n)).transposed().to_4x4()
    m.translation = Vector((bell(t), 0, L * t)) + n * off
    return RZ(a) @ m


# AT stands things on the lining: Z points into the bay, and X runs toward the lip
for _ in range(26):  # grease, patches, and plant round the bay
    t = r_.uniform(0.15, 0.62)
    a = r_.uniform(0, 360)
    if abs((a - 38 + 180) % 360 - 180) < 16:
        continue
    block(
        st,
        AT(a, t, 0.04),
        (r_.uniform(0.6, 1.3), r_.uniform(0.6, 1.4), 0.10),
        vary(r_.choice((hexc("#6d6454"), hexc("#57503f"), GRAY, hexc("#8a7f69"), RUST)), 0.1, r_),
        small=True,
    )
# The hull in clamps: bare ribs on a keel, and a few plates still on
rib = st.part("rib", texel=0.7)
rib.plain = "scaled"  # or the first one's shadows would show on every copy
pts = [chamfer(2.9, 2.5, z, 0.28) for z in (-0.09, 0.09)]
inn = [chamfer(2.45, 2.05, z, 0.28) for z in (-0.09, 0.09)]
for i in range(8):
    k = (i + 1) % 8
    rib.face([pts[0][i], pts[0][k], pts[1][k], pts[1][i]], RUST)
    rib.face([inn[0][k], inn[0][i], inn[1][i], inn[1][k]], NEAR_BLACK)
    rib.face([pts[1][i], pts[1][k], inn[1][k], inn[1][i]], hexc("#8c6a50"))
    rib.face([pts[0][k], pts[0][i], inn[0][i], inn[0][k]], hexc("#8c6a50"))
for i in range(9):
    k = (0.88, 0.86, 1, 1, 1, 1, 1, 0.95, 0.88)[8 - i]
    st.put("rib", T(0, 0, 2.6 + 0.78 * i) @ S(k, k, 1))
for x, y in ((1.32, 0.3), (-1.32, -0.3), (0.3, 1.12), (-0.3, -1.12)):
    rod(st, (x, y, 2.4), (x, y, 8.9), 0.08, STEEL)
for z, a, w_, c in (
    (3.8, 0, 1.4, OLIVE),
    (4.6, 90, 1.5, STONE),
    (6.1, 180, 1.4, OLIVE),
    (5.4, 270, 1.5, STONE),
    (3.2, 90, 1.2, OLIVE),
):
    d_ = 1.47 if a % 180 == 0 else 1.27
    block(st, T(0, 0, z) @ RZ(a) @ T(d_, 0, 0), (0.07, w_, 1.45), c)
block(st, T(0, 0, 3.2), (1.6, 1.4, 1.6), hexc("#5d5a50"))
for a in (28, 118, 208, 298):  # the clamps reach in from every side
    q = lambda r, z, da=0: RZ(a + da) @ Vector((r, 0, z))
    machine_arm(st, [q(bell(0.5) - 0.1, L * 0.5), q(4.4, 6.6), q(1.95, 5.6)], 0.62, OCHRE)
# Work lamps on jointed arms. One of them moves, slowly
LAMP = (1.98, 1.45, 0.75)
for i, a in enumerate((75, 165, 255, 345)):
    grp = "still"
    if i == 1:
        grp = "drift arm"
        st.group(grp, 0, drift=9)
    q = lambda r, z, da=0: RZ(a + da) @ Vector((r, 0, z))
    pt = [q(bell(0.74) - 0.1, L * 0.74), q(6.3, 9.0, 6), q(3.5, 8.3, 14)]
    machine_arm(st, pt, 0.34, STEEL, grp)
    m = facing(pt[2], Vector((0, 0, 5.4)) - pt[2])
    block(st, m @ T(0, 0, 0.12), (0.95, 0.6, 0.34), NEAR_BLACK, grp)
    st.lamp(m @ T(0, 0, 0.31) @ S(0.80, 0.46, 0.06), grp, LAMP)
for i in range(12):
    st.lamp(AT(30 * i + 8, 0.30, 0.12) @ S(0.36, 0.16, 0.12), tint=LAMP)
# The gilded door of the concert hall, with fresh, pale seals. It is the one elegant thing here
DOOR = 38
m = AT(DOOR, 0.72, 0.02) @ S(1.2)
gd = st.part("gilded frame", "brass", texel=1.0)
GOLD, GOLD2 = hexc("#d9ab4e"), hexc("#b98a35")
w_, h_ = 1.55, 2.5
arch = lambda w, x0, top: (
    [(x0, -w), (x0, w)]
    + [(top + w * math.sin(t), w * math.cos(t)) for t in [math.pi * k / 8 for k in range(0, 9)]]
)
o_, i_ = arch(w_, -h_, 0.9), arch(w_ - 0.34, -h_ + 0.12, 0.9)
n_ = len(o_)
for k in range(n_):
    j = (k + 1) % n_
    gd.face([(*o_[k], 0.34), (*o_[j], 0.34), (*i_[j], 0.44), (*i_[k], 0.44)][::-1], GOLD)
    gd.face([(*o_[k], 0), (*o_[j], 0), (*o_[j], 0.34), (*o_[k], 0.34)][::-1], GOLD2)
    gd.face([(*i_[k], 0.44), (*i_[j], 0.44), (*i_[j], 0.16), (*i_[k], 0.16)][::-1], GOLD2)
for y in (-0.62, 0.62):  # gilt mouldings on the two leaves, a sunburst over them, and handles
    for x in (-1.6, -0.3):
        for s in (-1, 1):
            gd.box((x, y + s * 0.36, 0.20), (1.05, 0.06, 0.06), GOLD)
            gd.box((x + s * 0.50, y, 0.20), (0.06, 0.74, 0.06), GOLD)
    gd.box((-0.95, y * 0.22, 0.26), (0.55, 0.07, 0.14), GOLD)
gd.box((0.62, 0, 0.20), (0.10, 2.3, 0.10), GOLD)
for k in range(1, 6):
    t = math.pi * k / 6
    gd.cyl(
        0.04,
        0.04,
        0,
        1,
        4,
        GOLD,
        aim((0.68, 0, 0.20), (0.75 + 1.1 * math.sin(t), 1.1 * math.cos(t), 0.20)),
        caps=(False, False),
    )
st.put("gilded frame", m)
lf = st.part("door leaves", texel=1.0)
lf.face([(*p, 0.12) for p in i_[::-1]], hexc("#e6dcc2"))
lf.box((-0.95, 0, 0.13), (3.1, 0.07, 0.04), SOOT)
st.put("door leaves", m)
seal = st.part("seal", texel=0.6)
s_ = arch(w_ + 0.30, -h_ - 0.25, 0.9)
for k in range(n_):
    j = (k + 1) % n_
    seal.face(
        [(*s_[k], 0.10), (*s_[j], 0.10), (*o_[j], 0.18), (*o_[k], 0.18)][::-1], hexc("#e9e4d6")
    )
st.put("seal", m)
for y in (-1.95, 1.95):
    st.lamp(m @ T(0.2, y, 0.42) @ S(0.42, 0.20, 0.20), tint=(1.98, 1.35, 0.6))
# Two tools drift on their tethers
for i, (a, z, r0) in enumerate(((150, 9.6, 3.9), (320, 10.2, 4.4))):
    g = f"drift tool {i}"
    st.group(g, 0, RZ(a) @ Vector((r0, 0, z)), drift=25)
    block(st, RX(20) @ RZ(30), (0.95, 0.20, 0.16), (OCHRE, RUST)[i], g, True)
    block(st, RX(20) @ RZ(30) @ T(0.45, 0, 0), (0.26, 0.46, 0.24), STEEL, g, True)
    rod(
        st,
        RZ(a) @ Vector((r0 + 0.2, 0, z)),
        RZ(a + 8) @ Vector((8.6, 0, 8.0)),
        0.025,
        STEEL,
        small=True,
    )
# The drum behind turns, with its people standing on the inside of its wall
W = "drum"
st.group(W, 2)
Z0, Z1 = -12.6, -1.0
dr = st.part("drum", texel=3.0)
prof = [
    (3.2, Z0 - 0.15, STEEL),
    (6.0, Z0 - 0.12, NEAR_BLACK),
    (6.1, Z0, STEEL),
    (8.3, Z0, CR),
    (8.35, Z0 + 0.22, NEAR_BLACK),
    (9.15, Z0 + 0.22, NEAR_BLACK),
    (9.2, Z0, STEEL),
    (9.45, Z0 + 0.15, STEEL),
    (9.55, Z0 + 0.5, STEEL),
]
prof += [
    (9.55, Z0 + 3.6, CR),
    (9.68, Z0 + 3.7, STEEL),
    (9.68, Z0 + 4.0, STEEL),
    (9.55, Z0 + 4.1, STEEL),
    (9.55, Z1 - 4.1, PALE),
    (9.68, Z1 - 4.0, STEEL),
    (9.68, Z1 - 3.7, STEEL),
    (9.55, Z1 - 3.6, STEEL),
    (9.55, Z1 - 0.5, CR),
    (9.45, Z1 - 0.15, STEEL),
    (9.2, Z1, STEEL),
    (9.15, Z1 - 0.22, NEAR_BLACK),
    (8.35, Z1 - 0.22, NEAR_BLACK),
    (8.3, Z1, STEEL),
    (4.4, Z1, CR),
]
drum_gore(dr, prof, 30, 3)
for z in (-10.8, -6.8, -2.8):
    dr.box((9.58, 0, z), (0.12, 0.3, 2.6), STEEL)
for i in range(12):
    st.put(
        "drum",
        RZ(30 * i),
        W,
        ((0.98, 0.98, 0.98), (0.90, 0.88, 0.84), (1.04, 1.02, 0.98), (0.80, 0.82, 0.84))[
            (i * 5) % 4
        ],
    )
    for j in range(3):
        for z, s in ((Z1 - 0.21, 1), (Z0 + 0.21, -1)):
            st.strip(
                RZ(30 * i - 10 + 10 * j) @ T(8.72, 0, z) @ RY(-90 * s) @ RX(90 - 90 * s),
                1.4,
                0.50,
                W,
            )
for _ in range(20):
    block(
        st,
        RZ(10 * r_.randrange(36))
        @ T(9.53, 0, r_.choice((-10.7, -6.8, -2.9)) + r_.uniform(-0.5, 0.5)),
        (0.10, r_.uniform(0.6, 1.4), r_.uniform(0.7, 1.7)),
        vary(r_.choice((GRAY, PALE, hexc("#7d6a55"))), 0.1, r_),
        W,
        True,
    )
ax = st.part("axle", texel=1.2)
ax.lathe(
    [
        (0, -13.7, STEEL),
        (1.4, -13.7, STEEL),
        (1.6, -13.5, CR),
        (1.6, -12.9, STEEL),
        (2.9, -12.8, STEEL),
        (2.9, -12.6, STEEL),
    ],
    18,
)
ax.lathe([(3.6, -1.1, STEEL), (3.6, 0.3, NEAR_BLACK)], 18)
st.put("axle")
tug(st.part("tug", texel=1.0), OCHRE)
st.put("tug", T(0.4, 0.2, 23.0) @ S(2.5), small=True)  # any nearer, and it hides the gilded door
for i in range(6):
    st.lamp(RZ(60 * i + 15) @ T(12.75, 0, L + 0.36) @ S(0.22), tint=RED_LAMP)
st.bake(ao=0.55, wear=0.45, grime=0.6).save()
