"""Station 27, G51-15: an enormous gold wafer turning under four still arms. One unit is 25 m."""

import os, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *

r_ = random.Random(27)
st = Station(
    27,
    name="G51-15",
    unit_m=25,
    **SIRIUS,
    pitch=[0.12, 0.14],
    bay=7,
    tile=6,
    glow=3.2,
    fillLight=2.0,
    mats=dict(
        hull=dict(relief=0.02, double=True),
        dark=dict(relief=0.015, double=True),
        brass=dict(double=True, tileMix=0.12),
    ),
    nocast=["rim keel", "limb", "knuckle", "face"],
    star=STARS["late"],
    sun=[34, 4],
    view=dict(
        desktop=dict(hang=52, lean=8, roll=20, fill=0.80, cy=0.48),
        phone=dict(hang=40, lean=6, roll=20, fill=0.76, cy=0.48),
    ),
)
W = "wafer"
st.group(W, 1.5)
RIM = (DARK, hexc("#55564f"), STEEL, SOOT)
rim(
    st,
    "rim",
    W,
    10.0,
    1.05,
    1.6,
    n=36,
    chords=1,
    paint=RIM,
    window=(0.34, 0.66),
    keels=1,
    flange=False,
    mat="dark",
)
bb = st.part("brass band", "brass", texel=1.0)
for z in (-0.52, 0.52):
    rim_section(
        bb,
        [(10.10, z - 0.10), (10.10, z + 0.10), (10.0, z + 0.10), (10.0, z - 0.10)],
        30,
        3,
        [BRASS],
    )
rim_section(bb, [(9.02, 0.70), (9.02, 0.84), (8.86, 0.84), (8.86, 0.70)], 30, 3, [BRASS])
for i in range(12):
    st.put("brass band", RZ(30 * i), W)
# The gold face: a plain grid of squares, stored as one quarter. Each square leans by a hair, so that they catch the light one after another
GOLDS = [hexc(c) for c in ("#c79a45", "#d3a650", "#bb8c3a", "#cda14c", "#b38339")]
f = st.part("face", "brass", texel=0.7)
C, ZF = 0.86, 0.72
f.plain = True  # spotless: the arms must not leave their shade on it
f.n = []
for i in range(11):
    for j in range(11):
        x, y = i * C, j * C
        if math.hypot(x + C, y + C) > 9.12 or math.hypot(x, y) < 1.1:
            continue
        g = 0.035
        q = [
            (x + g, y + g, ZF),
            (x + C - g, y + g, ZF),
            (x + C - g, y + C - g, ZF),
            (x + g, y + C - g, ZF),
        ]
        f.face(q, vary(r_.choice(GOLDS), 0.06, r_))
        n = Vector((r_.gauss(0, 0.10), r_.gauss(0, 0.10), 1)).normalized()
        f.n += [n] * 4
for i in range(4):
    st.put("face", RZ(90 * i), W, (0.97 + 0.02 * i,) * 3)
pl = st.part(
    "plate", "dark", texel=2.4
)  # the dark disc that the squares are laid on, and the ribbed back
pl.lathe(
    [
        (0, -0.62, DARK),
        (3.0, -0.62, STEEL),
        (3.0, -0.52, STEEL),
        (6.0, -0.52, DARK),
        (6.0, -0.62, STEEL),
        (6.3, -0.62, STEEL),
        (6.3, -0.52, STEEL),
        (9.1, -0.52, DARK),
    ],
    24,
    down=False,
)
pl.lathe([(9.1, 0.66, hexc("#4a3a20")), (0, 0.66, hexc("#4a3a20"))], 24)
st.put("plate", Matrix(), W)
for i in range(12):
    block(
        st, RZ(30 * i + 15) @ T(6.0, 0, -0.62), (5.8, 0.22, 0.24), hexc("#55564f"), W, False, "dark"
    )
for i in range(8):
    block(
        st,
        RZ(r_.uniform(0, 360)) @ T(r_.uniform(3.6, 8.2), 0, -0.66),
        (r_.uniform(0.5, 1.2), r_.uniform(0.5, 1.2), 0.3),
        r_.choice((STEEL, hexc("#55564f"), GRAY)),
        W,
        True,
    )
# Still: the post at the centre, and four arms standing on it like a spider on a coin
po = st.part("post", "dark", texel=1.3)
po.lathe(
    [
        (0, -3.6, STEEL),
        (0.62, -3.6, STEEL),
        (0.62, -0.7, DARK),
        (0.62, 0.9, DARK),
        (1.05, 0.95, BRASS),
        (1.05, 1.15, BRASS),
        (0.92, 1.2, STEEL),
        (0.92, 2.1, DARK),
        (1.12, 2.2, BRASS),
        (1.12, 2.5, DARK),
        (0.85, 2.75, STEEL),
        (0.4, 2.8, DARK),
        (0, 2.8, STEEL),
    ],
    20,
)
st.put("post")
REACH = ((45, 7.0), (135, 5.4), (225, 7.4), (315, 6.0))
for i, (a, r1) in enumerate(REACH):
    g = "still"
    if i == 1:
        g = "drift arm"
        st.group(g, 0, drift=12)
    q = lambda r, z, da=0: RZ(a + da) @ Vector((r, 0, z))
    machine_arm(
        st,
        [q(0.8, 2.0), q(r1 * 0.42, 4.6), q(r1 * 0.86, 3.6), q(r1, 1.55)],
        0.62,
        hexc("#8f9089"),
        g,
        i == 1,
    )
    for r, z in ((r1 * 0.42, 4.6), (r1 * 0.86, 3.6)):
        block(
            st,
            facing(q(r, z), RZ(a) @ Vector((0, 1, 0))),
            (0.36, 0.36, 1.05),
            BRASS,
            g,
            i == 1,
            "brass",
        )
    st.lamp(
        facing(q(r1 * 0.97, 1.95), (0, 0, 1)) @ S(0.24, 0.24, 0.14), g, (1.95, 1.2, 0.4), i == 1
    )
for i in range(12):
    st.lamp(RZ(30 * i) @ T(0.96, 0, 1.17) @ S(0.12, 0.2, 0.06), tint=(1.95, 1.2, 0.4))
# A smaller wafer, parked behind, with a bite broken out of its edge
cr = st.part("cracked wafer", "brass", texel=1.6)
edge = []
for i in range(28):
    a = math.tau * i / 28
    bite = 1 - 0.46 * math.exp(-(((i - 9) / 2.0) ** 2)) - (0.10 if i in (7, 11) else 0)
    edge.append((4.6 * bite * math.cos(a), 4.6 * bite * math.sin(a)))
for i in range(28):
    u, v = edge[i], edge[(i + 1) % 28]
    cr.face([(0, 0, 0.12), (*u, 0.12), (*v, 0.12)], hexc("#4a3a20"))
    cr.face([(0, 0, -0.12), (*v, -0.12), (*u, -0.12)], hexc("#3f3a30"))
    cr.face([(*u, -0.12), (*v, -0.12), (*v, 0.12), (*u, 0.12)], BRASS)


def inside(x, y):
    """Whether a point is on the broken wafer, by counting the edges that lie beyond it."""
    hit = False
    for (x0, y0), (x1, y1) in zip(edge, edge[1:] + edge[:1]):
        if (y0 > y) != (y1 > y) and x < (x1 - x0) * (y - y0) / (y1 - y0) + x0:
            hit = not hit
    return hit


for i in range(-7, 7):
    for j in range(-7, 7):
        x, y = i * 0.72, j * 0.72
        f4 = [
            (x + 0.03, y + 0.03),
            (x + 0.69, y + 0.03),
            (x + 0.69, y + 0.69),
            (x + 0.03, y + 0.69),
        ]
        if all(inside(*p) for p in f4):
            cr.face([(*p, 0.15) for p in f4], vary(r_.choice(GOLDS), 0.12, r_))
PARK = T(-9.0, 6.0, -4.6) @ RX(-10) @ RY(8) @ RZ(48)
st.put("cracked wafer", PARK, small=True)
for a, r in ((235, 3.4), (305, 3.4), (270, 1.2)):
    rod(st, (0, 0, -3.2), PARK @ RZ(a) @ Vector((r, 0, 0.15)), 0.10, STEEL, small=True)
# At the back, away from the clean side: a still collar with one sealed courier
d = st.part("dock", "dark", texel=1.1)
d.lathe(
    [
        (0.62, 2.6, DARK),
        (1.0, 2.75, STEEL),
        (1.15, 2.9, DARK),
        (1.15, 3.5, DARK),
        (1.02, 3.64, BRASS),
        (0.58, 3.64, STEEL),
        (0.52, 3.45, SOOT),
        (0, 3.45, SOOT),
    ],
    20,
)
st.put("dock", RX(180) @ T(0, 0, 0.6))
boat(st.part("boat", texel=0.9), hexc("#8e8f88"), hexc("#4a4a46"))
shuttle(st, RX(180) @ T(0, 0, 4.15), "boat", 1.8)
for i in range(3):
    st.lamp(RX(180) @ RZ(120 * i) @ T(1.08, 0, 4.26) @ S(0.12), tint=(1.95, 1.2, 0.4))
st.bake(ao=0.4, wear=0.25, grime=0.2).save()
