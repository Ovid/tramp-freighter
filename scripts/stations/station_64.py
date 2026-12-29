"""Station 64, DENIS 0255-47: a tiny drum held before a bowl of mirrors three kilometers wide. One unit is 100 m."""

import os, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *

r_ = random.Random(64)
st = Station(
    64,
    name="DENIS 0255-47",
    unit_m=100,
    **{**OUTER, "dark": 0.4},
    pitch=[0.06, 0.07],
    bay=4,
    tile=6,
    glow=3.6,
    fillLight=1.1,
    mats=dict(
        hull=dict(relief=0.03, double=True),
        mirror=dict(double=True),
        grow=dict(emit=0.55, tileMix=0.3),
    ),
    nocast=["bay", "mirrors a", "mirrors b", "mirrors c", "back rib"],
    star=dict(**STARS["brown"]) | dict(power=0.42, light="#c4444c"),
    sun=[40, 4],
    view=dict(
        desktop=dict(hang=74, lean=38, roll=20, fill=0.75, cy=0.48),
        phone=dict(hang=66, lean=34, roll=20, fill=0.50, cy=0.48),
    ),
)
F = 13.0
bowl = lambda r: r * r / (4 * F) - 4.2
RINGS = [
    (1.2, 3.6, 1),
    (3.6, 6.2, 1),
    (6.2, 8.8, 1),
    (8.8, 11.4, 2),
    (11.4, 14.0, 2),
    (14.0, 16.5, 2),
]
GR = [hexc(c) for c in ("#8d9092", "#a3a5a4", "#74777a", "#b4b4b0", "#83807c", "#666a6e")]
HP = [hexc(c) for c in ("#5f5646", "#6d4c39", "#4f534a")]
# Dull red light gathers in the middle of the bowl
WARM = lambda c, r: tuple(
    v * k for v, k in zip(c, (1.12 - 0.012 * r, 0.62 + 0.025 * r, 0.62 + 0.025 * r))
)
for n, skip in (("a", ()), ("b", ((4, 1),)), ("c", ((2, 0), (5, 0)))):
    p = st.part("mirrors " + n, "mirror", texel=2.2)
    cols = GR + (HP[:1] if n == "a" else HP if n == "c" else [])
    for k, ring in enumerate(RINGS):
        sk = [(0, i) for kk, i in skip if kk == k]
        disc_wedge(
            p,
            [ring],
            15,
            [WARM(c, ring[0]) for c in cols],
            0.10,
            0.045,
            bowl,
            tip=1.1,
            back=[hexc("#3b3a38"), hexc("#46413a")],
            r=r_,
            skip=sk,
        )
for i in range(24):
    n = "acabbacababcaabacbabacab"[i]
    st.put("mirrors " + n, RZ(15 * i), tint=(0.92 + 0.05 * (i % 4),) * 3)
rb = st.part("back rib", texel=0.8)
rs = [1.2, 6.2, 11.4, 16.6]
for a, b in zip(rs, rs[1:]):
    rb.box(
        (0, 0, 0.5),
        (0.30, 0.22, 1),
        hexc("#55534c"),
        aim((a, 0, bowl(a) - 0.35), (b, 0, bowl(b) - 0.35)),
        bottom=False,
    )
for i in range(12):
    st.put("back rib", RZ(30 * i + 7.5))
for k, r in enumerate((6.2, 11.4, 16.55)):
    for i in range(24):
        a, b = [RZ(15 * (i + e) + 7.5) @ Vector((r, 0, bowl(r) - 0.30)) for e in (0, 1)]
        rod(st, a, b, 0.10, hexc("#55534c"), small=k == 0)
bo = st.part("boss", texel=1.2)
bo.lathe(
    [
        (0, -5.2, STEEL),
        (0.9, -5.2, GRAY),
        (1.35, -4.6, STEEL),
        (1.35, -4.05, RUST),
        (1.1, -3.95, STEEL),
        (0, -3.95, NEAR_BLACK),
    ],
    14,
)
st.put("boss")
# The tiny drum, where the light gathers
Z = 8.4
W = "drum"
st.group(W, 2, (0, 0, Z))
dr = st.part("drum", texel=0.7)
c0 = hexc("#8a7a66")
dr.lathe(
    [
        (0.20, -0.32, STEEL),
        (0.44, -0.32, hexc("#b06a5a")),
        (0.46, -0.28, NEAR_BLACK),
        (0.72, -0.28, NEAR_BLACK),
        (0.74, -0.32, hexc("#b06a5a")),
        (0.82, -0.30, hexc("#a8705c")),
        (0.84, -0.12, c0),
        (0.86, -0.10, STEEL),
        (0.86, 0.02, STEEL),
        (0.84, 0.04, RUST),
        (0.82, 0.30, c0),
        (0.74, 0.32, OLIVE),
        (0.72, 0.28, STEEL),
        (0.46, 0.28, NEAR_BLACK),
        (0.44, 0.32, STEEL),
        (0.20, 0.32, STEEL),
    ],
    4,
    -30,
    30,
)
dr.box((0.85, 0, 0.17), (0.05, 0.26, 0.16), GRAY)
for i in range(6):
    st.put("drum", RZ(60 * i), W, ((1.98, 1.75, 1.6), (1.7, 1.55, 1.4))[i % 2])
    for j in range(3):
        for s in (1, -1):
            st.strip(
                RZ(60 * i + 20 * j) @ T(0.59, 0, s * 0.284) @ RY(-90 * s) @ RX(90 - 90 * s),
                0.19,
                0.18,
                W,
                tint=(1.6,) * 3,
            )
for i in range(3):  # three long struts, from the bowl to the drum's bearings
    a = RZ(120 * i + 30)
    foot, top = a @ Vector((11.4, 0, bowl(11.4) + 0.1)), a @ Vector((0.42, 0, Z - 0.75))
    truss(st, foot, top, 0.42, 14, (0.95, 0.85, 0.80), t=0.13)
    block(st, facing(foot, top - foot), (0.9, 0.9, 0.4), STEEL)
    rod(st, a @ Vector((0.42, 0, Z - 0.8)), a @ Vector((0.20, 0, Z - 0.30)), 0.06, STEEL)
be = st.part("bearing", texel=0.7)
be.lathe(
    [
        (0, -0.95, STEEL),
        (0.50, -0.92, GRAY),
        (0.50, -0.70, STEEL),
        (0.19, -0.60, STEEL),
        (0.19, 0.50, STEEL),
        (0.30, 0.55, GRAY),
        (0.30, 0.74, hexc("#8a7a5c")),
        (0.26, 0.79, STEEL),
        (0.15, 0.79, NEAR_BLACK),
        (0.13, 0.73, SOOT),
        (0, 0.73, SOOT),
    ],
    14,
)
st.put("bearing", T(0, 0, Z))
tug(st.part("tug", texel=0.6), OLIVE)
shuttle(st, T(0, 0, Z + 0.76), "tug", 0.55)
turret(st.part("turret", texel=0.6))
st.put("turret", T(0, 0, Z) @ RZ(200) @ T(0.29, 0, 0.62) @ RY(90) @ S(0.34))
st.lamp(T(0, 0, Z) @ RZ(35) @ T(0.27, 0, 0.80) @ S(0.16), tint=BLUE_LAMP)
st.lamp(T(0, 0, Z) @ RZ(150) @ T(0.27, 0, 0.80) @ S(0.13), tint=(1.99, 1.6, 1.0))
for i in range(6):
    st.lamp(
        RZ(60 * i) @ T(16.6, 0, bowl(16.6)) @ S(0.24), tint=RED_LAMP if i % 3 else (1.99, 1.7, 1.2)
    )
st.bake(ao=0.35, wear=0.4, grime=0.5).save()
