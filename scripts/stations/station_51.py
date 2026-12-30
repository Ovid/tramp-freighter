"""Station 51, L 143-23: a patchwork drum on an open mast, with a great caged lamp. One unit is 20 m."""

import os, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *

r_ = random.Random(51)
st = Station(
    51,
    name="L 143-23",
    unit_m=20,
    **OUTER,
    pitch=[0.15, 0.17],
    bay=4,
    tile=5,
    glow=3.0,
    fillLight=1.6,
    breathe=[8, 0.35],
    mats=dict(hull=dict(double=True), grow=dict(emit=2.0, tileMix=0), steel=dict(double=True)),
    nocast=["cage", "bay"],
    star=STARS["M"],
    sun=[44, 4],
    pools=[dict(at=[0, 6.5, 0], color="#ffbe66", power=8, reach=16)],
    view=dict(
        desktop=dict(hang=98, lean=50, roll=0, fill=0.78, cy=0.48),
        phone=dict(hang=96, lean=32, roll=0, fill=0.50, cy=0.48),
    ),
)
W = "drum"
st.group(W, 1.5)
SAL = [
    hexc(c)
    for c in (
        "#6f7048",
        "#9a5a38",
        "#ab8748",
        "#7b7a70",
        "#8a8468",
        "#7d4c36",
        "#626b5e",
        "#93907f",
    )
]
TAN = math.tan(math.radians(15))
core = st.part("core", texel=2.4)  # a dark twelve-sided drum under the modules
K = 1 / math.cos(math.radians(15))
core.lathe(
    [
        (1.0, -1.1, STEEL),
        (9.7 * K, -1.1, NEAR_BLACK),
        (9.7 * K, 1.1, NEAR_BLACK),
        (1.0, 1.1, STEEL),
    ],
    12,
    -15,
    345,
)
st.put("core", Matrix(), W)
box = st.part("module", texel=1.4)  # a welded cargo module, with a door frame on its outer face
box.plain = "scaled"  # or the first one's shadows would show on every copy
box.box((0, 0, 0), (1, 1, 1), MID)
q = [(-0.30, -0.34, 0.502), (0.30, -0.34, 0.502), (0.30, 0.34, 0.502), (-0.30, 0.34, 0.502)]
box.face(q, tuple(v * 0.74 for v in MID))
wins = 0
for i in range(12):
    m = RZ(30 * i)
    for f, face in enumerate((Matrix(), RX(180))):
        for k in range(6):  # rows of modules, in rings, on both flat faces
            r = 2.75 + 1.33 * k
            half = (r - 0.1) * TAN
            n = (1, 1, 2, 2, 3, 3)[k]
            wd = 2 * half / n
            for j in range(n):
                h = r_.uniform(0.20, 0.42)
                y = -half + wd * (j + 0.5)
                c = vary(r_.choice(SAL), 0.14, r_)
                lit = (1.25 - 0.05 * k) if f == 0 else 1.0  # the lamp lights the near face
                st.put(
                    "module",
                    m @ face @ T(r, y, 1.1 + h / 2) @ S(1.26, wd - 0.07, h),
                    W,
                    to(c, k=lit),
                )
                if n > 1 and r_.random() < 0.20:
                    s = 1 if f == 0 else -1
                    at = m @ face @ T(r + 0.2, y, 1.1 + h + 0.008)
                    up = at.to_3x3() @ Vector((-1, 0, 0))
                    st.strip(
                        at @ Matrix(((0, 0, -1, 0), (0, 1, 0, 0), (1, 0, 0, 0), (0, 0, 0, 1))),
                        min(1.0, wd * 0.6),
                        0.17,
                        W,
                    )
                    wins += 1
    for z in (-0.95, 0, 0.95):  # the outermost ring is the floor, and it is blank
        w0 = 2 * 9.85 * TAN
        for j in range(3):
            t = r_.uniform(0.25, 0.42)
            st.put(
                "module",
                m
                @ T(9.72 + t / 2, w0 * (j - 1) / 3 * 0.99, z)
                @ RY(90)
                @ S(0.90, w0 / 3 - 0.08, t),
                W,
                to(vary(r_.choice(SAL), 0.14, r_)),
            )
    block(st, m @ RZ(15) @ T(9.95 * K, 0, 0), (0.24, 0.28, 2.9), STEEL, W)
for i in range(6):  # welded straps across the quilt
    for f in (1, -1):
        block(
            st, RZ(60 * i + 15) @ T(6.0, 0, f * 1.46), (7.6, 0.16, 0.10), hexc("#5a5a54"), W, True
        )
hb = st.part("collar", texel=1.2)
hb.lathe(
    [
        (0.75, -1.9, STEEL),
        (1.55, -1.85, GRAY),
        (1.9, -1.5, STEEL),
        (2.05, -1.1, RUST),
        (2.05, 1.1, STEEL),
        (1.9, 1.5, STEEL),
        (1.55, 1.85, GRAY),
        (0.75, 1.9, STEEL),
    ],
    16,
)
st.put("collar", Matrix(), W)
# Still: the open mast through the middle
truss(st, (0, 0, 1.9), (0, 0, 8.6), 1.0, 6, (0.95, 0.88, 0.78), t=0.12)
truss(st, (0, 0, -7.2), (0, 0, -1.9), 1.0, 5, (0.95, 0.88, 0.78))
# The great lamp in its cage. It swells and fades, and never flashes
ZL, RL = 11.0, 1.75
lp = st.part("great lamp", "grow", texel=1.0)
prof = [
    (RL * math.cos(math.radians(v)), RL * math.sin(math.radians(v)), (1.0, 0.74, 0.40))
    for v in range(-90, 91, 20)
]
prof[0], prof[-1] = (0, -RL, (1.0, 0.74, 0.40)), (0, RL, (1.0, 0.74, 0.40))
lp.lathe(prof, 16)
st.put("great lamp", T(0, 0, ZL))
ca = st.part("cage", "steel", texel=0.6)
RC = 2.35
P = lambda v: Vector((RC * math.cos(math.radians(v)), 0, RC * math.sin(math.radians(v))))
for v in range(-75, 75, 25):
    ca.box((0, 0, 0.5), (0.13, 0.13, 1), hexc("#4c4b46"), aim(P(v), P(v + 25)), bottom=False)
for i in range(8):
    st.put("cage", T(0, 0, ZL) @ RZ(45 * i))
for v in (-50, 0, 50):
    c = RC * math.cos(math.radians(v))
    for i in range(16):
        a, b = [
            RZ(22.5 * (i + e)) @ Vector((c, 0, ZL + RC * math.sin(math.radians(v)))) for e in (0, 1)
        ]
        rod(st, a, b, 0.07, hexc("#4c4b46"))
ft = st.part("lamp foot", texel=1.0)
ft.lathe(
    [
        (0.55, 8.2, STEEL),
        (1.25, 8.4, GRAY),
        (1.35, 8.75, RUST),
        (0.95, 8.95, STEEL),
        (0.5, 9.3, STEEL),
        (0, 9.3, STEEL),
    ],
    14,
)
ft.lathe([(0.55, 8.2, STEEL), (0, 8.2, STEEL)], 14, down=True)
st.put("lamp foot")
st.put("lamp foot", T(0, 0, 2 * ZL) @ RX(180) @ T(0, 0, -0.23) @ S(0.55) @ T(0, 0, 7.4))
# The dock, at the far end, away from the light, with a turret beside it
d = st.part("dock", texel=1.1)
d.lathe(
    [
        (0.55, 7.0, STEEL),
        (0.95, 7.1, STEEL),
        (1.05, 7.3, GRAY),
        (1.05, 7.9, hexc("#8a7a5c")),
        (0.92, 8.05, STEEL),
        (0.52, 8.05, NEAR_BLACK),
        (0.47, 7.85, SOOT),
        (0, 7.85, SOOT),
    ],
    16,
)
d.lathe([(0.55, 7.0, STEEL), (0, 7.0, STEEL)], 16, down=True)
st.put("dock", RX(180))
tug(st.part("tug", texel=0.8), OLIVE)
shuttle(st, RX(180) @ T(0, 0, 8.0), "tug", 1.7, small=True)
turret(st.part("turret", texel=0.7))
st.put("turret", RX(180) @ RZ(30) @ T(1.0, 0, 7.6) @ RY(90) @ RZ(180) @ S(1.1))
st.lamp(RX(180) @ RZ(120) @ T(0.98, 0, 8.07) @ S(0.15), tint=BLUE_LAMP)
st.lamp(RX(180) @ RZ(240) @ T(0.98, 0, 8.07) @ S(0.11), tint=(1.7, 0.8, 0.25))
st.bake(ao=0.5, wear=0.6, grime=0.6).save()
