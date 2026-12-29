"""Station 55, L 145-141: a coal-black spindle of rock with a narrow ring round its waist. One unit is 50 m."""

import os, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *

r_ = random.Random(55)
st = Station(
    55,
    name="L 145-141",
    unit_m=50,
    **{**OUTER, "dark": 0.55},
    pitch=[0.065, 0.075],
    bay=4,
    tile=4,
    glow=3.4,
    fillLight=1.5,
    mats=dict(hull=dict(relief=0.03, double=True), rock=dict(tileMix=0.35, relief=0.03)),
    nocast=["ring keel", "ring frame", "scrap"],
    star=STARS["white"],
    sun=[62, 4],
    view=dict(
        desktop=dict(hang=66, lean=-58, roll=25, fill=0.85, cy=0.48),
        phone=dict(hang=78, lean=-58, roll=25, fill=0.84, cy=0.48),
    ),
)
W = "ring"
st.group(W, 1.5)
# The rock never turns. It is a spindle of broad, flat facets, so black that the light along its edges does the drawing
pts = []
for z, r in (
    (-11.2, 0.12),
    (-9.4, 0.85),
    (-7.0, 1.55),
    (-4.2, 2.05),
    (-1.6, 2.35),
    (1.4, 2.30),
    (4.2, 2.10),
    (6.9, 1.55),
    (9.2, 0.98),
    (10.3, 0.72),
):
    n = 1 if r < 0.2 else 6
    turn = r_.uniform(0, 60)
    for i in range(n):
        a = math.radians(turn + 360 / n * i + r_.uniform(-14, 14))
        k = r * r_.uniform(0.84, 1.14)
        pts.append(
            (k * math.cos(a), k * 0.88 * math.sin(a), z + (r_.uniform(-0.8, 0.8) if 0.8 < r else 0))
        )
rock = st.part("rock", "rock", texel=1.6)
crag(rock, pts, hexc("#131417"), hexc("#9ba1a8"), 0.042, r_, sharp=17)
rock.plain = True
st.put("rock")
# A steel collar bolted to the waist, and the ring's bearing
co = st.part("collar", texel=1.2)
co.lathe(
    [
        (2.0, -0.42, STEEL),
        (2.52, -0.38, STEEL),
        (2.62, -0.30, GRAY),
        (2.62, -0.16, NEAR_BLACK),
        (2.56, -0.14, NEAR_BLACK),
        (2.56, 0.14, NEAR_BLACK),
        (2.62, 0.16, STEEL),
        (2.62, 0.30, GRAY),
        (2.52, 0.38, STEEL),
        (2.0, 0.42, STEEL),
    ],
    28,
)
st.put("collar")
for i in range(12):
    block(st, RZ(30 * i) @ T(2.45, 0, 0.42), (0.42, 0.22, 0.22), STEEL, small=i % 2 == 1)
    block(st, RZ(30 * i) @ T(2.45, 0, -0.42), (0.42, 0.22, 0.22), STEEL, small=True)
MIS = [hexc(c) for c in ("#8b8d86", "#9a5a3c", "#c0b498", "#77756c", "#b3a88c", "#7f5a44")]
rim(
    st,
    "ring",
    W,
    3.60,
    0.42,
    0.52,
    n=24,
    chords=2,
    paint=(MID, tuple(v * 1.15 for v in MID), STEEL, NEAR_BLACK),
    window=(0.26, 0.70),
    keels=1,
    tint=lambda i: to(vary(MIS[(i * 7 + i // 5) % 6], 0.12, r_), k=1.1),
)
be = st.part("bearing", texel=0.8)
be.lathe(
    [
        (2.68, -0.12, STEEL),
        (2.80, -0.12, GRAY),
        (2.80, 0.12, STEEL),
        (2.68, 0.12, STEEL),
        (2.68, -0.12, STEEL),
    ],
    30,
)
st.put("bearing", Matrix(), W)
sp = st.part("strut", texel=1.0)
beam(sp, 2.76, 3.24, 0.24, 0.24, 0.05, STEEL, w1=0.17, h1=0.17, caps=False)
for i in range(6):
    st.put("strut", RZ(60 * i + 8), W, r_.choice(((1, 1, 1), (1.1, 0.9, 0.75))))
    rod(
        st,
        RZ(60 * i + 8) @ Vector((2.78, 0.0, 0.10)),
        RZ(60 * i + 20) @ Vector((3.2, 0, 0.10)),
        0.035,
        STEEL,
        W,
    )
# At the near tip: a round mouth ringed with scrap, one blue lamp, two turrets, and one tug
mo = st.part("dock", texel=1.1)
mo.lathe(
    [
        (0.70, 9.7, STEEL),
        (0.86, 9.8, GRAY),
        (0.90, 10.45, hexc("#8a7a5c")),
        (0.80, 10.6, STEEL),
        (0.52, 10.6, NEAR_BLACK),
        (0.46, 10.35, SOOT),
        (0, 10.35, SOOT),
    ],
    18,
)
st.put("dock")
sc = st.part("scrap", texel=0.8)
sc.box((0, 0, 0), (0.50, 0.42, 0.06), MID)
sc.box((0.05, 0, 0.05), (0.30, 0.12, 0.06), tuple(v * 0.7 for v in MID))
for i in range(17):
    a = 360 / 17 * i + r_.uniform(-6, 6)
    m = (
        RZ(a)
        @ T(r_.uniform(0.90, 1.05), 0, r_.uniform(9.9, 10.5))
        @ RY(r_.uniform(40, 80))
        @ RZ(r_.uniform(-25, 25))
        @ S(r_.uniform(0.8, 1.5), r_.uniform(0.7, 1.3), 1)
    )
    st.put("scrap", m, tint=to(vary(r_.choice(SALVAGE), 0.15, r_)), small=i % 3 == 2)
tug(st.part("tug", texel=0.8), OLIVE)
shuttle(st, T(0, 0, 10.55), "tug", 1.15)
turret(st.part("turret", texel=0.7))
for a in (75, 255):
    st.put("turret", RZ(a) @ T(1.02, 0, 9.45) @ RY(90) @ RZ(90) @ S(0.62))
st.lamp(RZ(160) @ T(0.70, 0, 10.63) @ S(0.17), tint=BLUE_LAMP)
st.bake(ao=0.35, wear=0.5, grime=0.5).save()
