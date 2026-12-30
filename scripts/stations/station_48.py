"""Station 48, CD-37 15492: a soot-black foundry with twelve glowing blades behind it. One unit is 12.5 m."""

import os, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *

r_ = random.Random(48)
st = Station(
    48,
    name="CD-37 15492",
    unit_m=12.5,
    **ERIDANI,
    pitch=[0.2, 0.2],
    bay=5,
    tile=6,
    glow=2.4,
    fillLight=1.8,
    breathe=[10, 0.45],
    mats=dict(hull=dict(relief=0.05, double=True), grow=dict(emit=1.1, tileMix=0.35)),
    nocast=["blade", "slot", "blade frame"],
    star=STARS["M"],
    sun=[42, 4],
    view=dict(
        desktop=dict(hang=80, lean=40, roll=8, fill=0.80, cy=0.48),
        phone=dict(hang=82, lean=26, roll=8, fill=0.56, cy=0.48),
    ),
)
W = "furnace"
st.group(W, 2)
BLACK, CHAR, ASH = hexc("#2d2b28"), hexc("#3a3733"), hexc("#55524c")
BARE = hexc("#74746e")
# Twelve sections of a bell-shaped drum: burned black at the front, and barer toward the back
p = st.part("drum", texel=2.8)
prof = [
    (3.0, -5.2, ASH),
    (9.0, -5.2, BARE),
    (9.9, -4.9, BARE),
    (10.1, -4.3, BARE),
    (10.1, -2.6, BARE),
    (10.25, -2.5, ASH),
    (10.25, -2.1, ASH),
    (10.05, -2.0, ASH),
    (9.75, 0.2, ASH),
    (9.85, 0.3, CHAR),
    (9.80, 0.7, CHAR),
    (9.55, 0.8, CHAR),
    (8.75, 2.9, CHAR),
    (8.85, 3.0, BLACK),
    (8.70, 3.4, BLACK),
    (8.4, 3.5, BLACK),
    (7.3, 5.3, BLACK),
    (7.45, 5.45, CHAR),
    (7.35, 5.9, CHAR),
    (7.05, 6.0, BLACK),
]
prof += [
    (6.6, 6.0, CHAR),
    (6.5, 5.75, BLACK),
    (5.0, 5.75, BLACK),
    (4.9, 6.0, CHAR),
    (3.4, 6.1, BLACK),
    (3.2, 6.5, CHAR),
    (2.1, 6.6, BLACK),
    (1.9, 6.2, SOOT),
]
p.lathe(prof, 3, -15, 15)
p.plain = True  # or the first one's shadows would show on every copy
for a in (-10, 0, 10):  # ribs that follow the bell
    for (r0, z0), (r1, z1) in (
        ((10.12, -4.4), (10.02, -2.0)),
        ((10.0, -1.9), (9.72, 0.3)),
        ((9.6, 0.8), (8.8, 2.9)),
        ((8.45, 3.5), (7.35, 5.3)),
    ):
        p.box(
            (0, 0, 0.5),
            (0.22, 0.30, 1),
            CHAR if z0 > 0 else ASH,
            RZ(a) @ aim((r0, 0, z0), (r1, 0, z1)),
            bottom=False,
        )
for i in range(6):  # hazard stripes, nearly hidden by soot
    a = -15 + 5 * i
    q = [
        (r * math.cos(math.radians(t)), r * math.sin(math.radians(t)), z)
        for r, z, t in (
            (9.9, 0.33, a),
            (9.9, 0.33, a + 5),
            (9.85, 0.67, a + 7),
            (9.85, 0.67, a + 2),
        )
    ]
    p.face(q, (hexc("#6b5528"), hexc("#23221f"))[i % 2])
for i in range(12):
    st.put(
        "drum",
        RZ(30 * i),
        W,
        ((1, 1, 1), (0.82, 0.80, 0.78), (1.12, 1.10, 1.06), (0.92, 0.90, 0.86))[(i * 5) % 4],
    )
s_ = st.part("slot", "grow", texel=0.6)  # narrow slots that show the furnace inside
s_.box((5.75, 0, 5.80), (1.25, 0.42, 0.10), (1.0, 0.26, 0.035))
for i in range(36):
    st.put("slot", RZ(10 * i), W, (1.7, 1.5, 1.3) if i % 5 else (0.9, 0.7, 0.6))
mo = st.part("mold", texel=0.7)
mo.box((9.3, 0, -5.35), (1.1, 1.3, 0.4), ASH)
mo.box((9.3, 0, -5.56), (0.7, 0.9, 0.06), SOOT)
for i in range(18):
    st.put("mold", RZ(20 * i), W, small=i % 2 == 1)
for _ in range(26):  # scale, scorch, and plates
    k = r_.random()
    a = 10 * r_.randrange(36)
    r, z = 10.1 - 0.2 * k, -1.6 + 1.5 * k
    block(
        st,
        RZ(a) @ T(r * math.cos(math.radians(5)) - 0.02, 0, z) @ RY(-8),
        (0.10, r_.uniform(0.6, 1.5), r_.uniform(0.6, 1.2)),
        vary(r_.choice((ASH, BARE, hexc("#5d4a3c"))), 0.1, r_),
        W,
        True,
    )
# The still part of the axle, with twelve blades that cool the furnace. Seen from the star, each is edge-on
ax = st.part("axle", texel=1.4)
ax.lathe(
    [
        (2.4, -5.0, BARE),
        (2.4, -6.0, ASH),
        (2.9, -6.1, BARE),
        (2.9, -10.0, ASH),
        (2.5, -10.2, BARE),
        (1.5, -10.6, ASH),
        (0, -10.6, ASH),
    ],
    24,
    down=True,
)
st.put("axle")
HOT = [
    (1.0, 0.24, 0.05),
    (0.80, 0.15, 0.035),
    (0.52, 0.085, 0.028),
    (0.30, 0.050, 0.024),
    (0.16, 0.034, 0.022),
]
bl = st.part("blade", "grow", texel=2.2)
X = [3.0, 5.4, 7.8, 10.2, 12.6, 15.2]
for i in range(5):
    x0, x1 = X[i] + 0.04, X[i + 1] - 0.04
    for j in range(2):
        z0, z1 = -9.7 + 1.65 * j + 0.04, -9.7 + 1.65 * (j + 1) - 0.04
        c = tuple(v * r_.uniform(0.82, 1.1) for v in HOT[i])
        bl.box(((x0 + x1) / 2, 0, (z0 + z1) / 2), (x1 - x0, 0.14, z1 - z0), c)
fr = st.part("blade frame", texel=0.8)
for z in (-9.78, -8.05, -6.33):
    fr.box((9.1, 0, z), (12.3, 0.24, 0.13), BLACK)
fr.box((15.26, 0, -8.05), (0.14, 0.24, 3.6), BLACK)
fr.cyl(0.12, 0.12, 0, 1, 6, ASH, aim((2.7, 0, -6.2), (8.5, 0, -6.15)), caps=(False, False))
for i in range(12):
    st.put("blade", RZ(30 * i + 7), tint=(1.0 + 0.12 * (i % 3 - 1),) * 3)
    st.put("blade frame", RZ(30 * i + 7))
# In front, as far from the blades as it can be: a still collar with one ore barge
d = st.part("dock", texel=1.3)
d.lathe(
    [
        (2.45, -5.05, ASH),  # a flange that closes the still axle's mouth, and holds the dock
        (1.5, -5.05, ASH),
        (1.5, 7.9, CHAR),
        (1.9, 8.1, BARE),
        (1.9, 8.35, HAZARD),
        (1.9, 8.6, HAZARD_DARK),
        (1.9, 8.9, BARE),
        (1.7, 9.1, ASH),
        (0.95, 9.1, BARE),
        (0.85, 8.8, SOOT),
        (0, 8.8, SOOT),
    ],
    20,
)
st.put("dock")
barge(st.part("barge", texel=1.0))
shuttle(st, T(0, 0, 9.0), "barge", 3.4, small=True)
for i in range(4):
    st.lamp(RZ(90 * i + 45) @ T(1.8, 0, 9.13) @ S(0.22), tint=(1.95, 0.85, 0.22))
    st.strip(RZ(90 * i + 45) @ T(1.505, 0, 7.2), 0.9, 0.22)
st.bake(ao=0.5, wear=0.35, wear_col=(0.34, 0.33, 0.31), grime=0.7).save()
