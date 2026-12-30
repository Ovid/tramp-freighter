"""Station 91, Sigma Draconis: Sol's wheel, long after the money ran out. One unit is 100 m."""

import os, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *

r_ = random.Random(91)
st = Station(
    91,
    name="Sigma Draconis",
    unit_m=100,
    **{
        **OUTER,
        "dark": 0.1,
    },  # the one lit stretch is nearly all lit, and the rest has no strips at all
    pitch=[0.075, 0.100],
    bay=6,
    tile=7,
    glow=3.6,
    mats=dict(hull=dict(relief=0.03, double=True), steel=dict(double=True)),
    star=STARS["K"],
    sun=[50, 4],
    view=dict(
        desktop=dict(hang=34, lean=0, roll=-32, fill=0.85, cy=0.47),
        phone=dict(hang=20, lean=0, roll=-32, fill=0.90, cy=0.475),
    ),
)
W = "wheel"
st.group(W, 0.6)
GONE = {7, 8, 9, 10, 11, 25, 26, 27, 28, 29}
BARE = {3, 6, 14, 15, 20, 24, 30}  # the plates are gone, and the frames show
LIT = {33, 34, 35}
worn = [(0.80, 0.79, 0.76), (0.70, 0.69, 0.66), (0.90, 0.88, 0.83), (0.62, 0.61, 0.58)]
NEW = {33: (0.95, 0.62, 0.40), 34: (1.05, 1.0, 0.9), 35: (0.66, 0.66, 0.44)}
rim(
    st,
    "rim",
    W,
    9.63,
    1.30,
    1.46,
    n=36,
    chords=3,
    window=(0.28, 0.70),
    tint=lambda i: NEW.get(i) or worn[(i * 7) % 4],
    have=lambda i: i not in GONE | BARE,
    lit=lambda i: i in LIT,
    keels=3,
)
# A bay without its plates: three decks like shelves, corner beams, and hoops
bones = st.part("bones", "steel", texel=1.2)
for r, h in ((9.62, 0.08), (9.17, 0.05), (8.76, 0.05)):
    rim_section(
        bones,
        [(r + h, -0.62), (r + h, 0.62), (r, 0.62), (r, -0.62)],
        10,
        2,
        [STEEL, NEAR_BLACK, SOOT, NEAR_BLACK],
    )
for r, z in ((8.38, 0.45), (8.38, -0.45), (9.05, 0.69), (9.05, -0.69)):
    rim_section(
        bones,
        [(r + 0.03, z - 0.03), (r + 0.03, z + 0.03), (r - 0.03, z + 0.03), (r - 0.03, z - 0.03)],
        10,
        2,
        [STEEL],
    )
for i in BARE:
    st.put("bones", RZ(10 * i), W, (0.85, 0.80, 0.72))
    for d in (-1.7, 1.7):
        st.put("rim frame", RZ(10 * i + d), W, (0.62, 0.58, 0.52), True)
    if i % 2 == 0:  # one plate that is still there
        block(st, RZ(10 * i + 2) @ T(9.2, 0, 0.66), (0.7, 0.8, 0.05), CREAM, W, True)
# A torn end, in cross-section: the decks run out at different lengths, and the skin is ragged. Y points into the gap
torn = st.part("torn", texel=1.4)
for r, l in ((9.62, 0.95), (9.17, 0.60), (8.76, 0.75), (8.40, 0.35)):
    ragged(torn, T(r, 0, 0) @ RY(90), 1.25, l, STEEL if r > 9.5 else NEAR_BLACK, r_, 6, 0.05)
for s in (-1, 1):
    ragged(torn, T(9.45, 0, s * 0.72), 0.42, 0.55, CREAM, r_, 3)
    ragged(torn, T(8.55, 0, s * 0.70), 0.32, 0.45, CREAM, r_, 3)
for r, z, l in ((9.05, 0.66, 0.9), (9.4, -0.66, 0.7), (8.45, 0.5, 0.65), (8.45, -0.5, 0.95)):
    torn.box((r, l / 2, z), (0.05, l, 0.05), STEEL, RX(r_.uniform(-3, 3)))
for a, flip in ((65, 0), (115, 1), (245, 0), (295, 1)):
    st.put("torn", RZ(a) @ (RX(180) if flip else Matrix()), W, (0.85, 0.82, 0.76))

sp = st.part("spoke", texel=1.6)
spoke(sp, 2.15, 8.42, 0.66, 0.60, rings=5, lane=PALE)
stub = st.part("stub", texel=1.2)
beam(stub, 2.15, 2.9, 1.12, 1.02, 0.13, STEEL, w1=0.66, h1=0.60, caps=False)
beam(stub, 2.9, 5.2, 0.66, 0.60, 0.13, CREAM, caps=False)
for x in (3.5, 4.4):
    beam(stub, x - 0.04, x + 0.04, 0.73, 0.67, 0.12, STEEL)
for k in range(4):
    ragged(stub, T(5.2, 0, 0) @ RX(90 * k) @ T(0, 0, 0.31) @ RZ(-90), 0.6, 0.9, CREAM, r_, 4)
for y, z, l in ((0.2, 0.2, 1.3), (-0.2, 0.15, 0.8), (0.1, -0.2, 1.7)):
    stub.box((5.2 + l / 2, y, z), (l, 0.06, 0.06), RUST, T(5.2, 0, 0) @ RZ(y * 30) @ T(-5.2, 0, 0))
for i in range(6):
    a = 60 * i + 30
    broken = a in (90, 270)
    st.put(
        "stub" if broken else "spoke", RZ(a) @ (RX(180) if a == 270 else Matrix()), W, worn[i % 4]
    )
hub(st, "hub", W, 2.22, 0.98, window=False)

# Still: the great dock, dark and empty but for one tug, its turret, and what is left of the radiators
round_dock(st.part("dock", texel=1.4), 0.98, 0.62, 24, STEEL, GRAY)
st.put("dock", T(0, 0, 0.92))
st.put("dock", RX(180) @ T(0, 0, 0.92))
tug(st.part("tug", texel=0.8), RUST)
shuttle(st, RZ(200) @ T(0.62, 0, 1.52), "tug", 0.62, small=True)
turret(st.part("turret", texel=0.7))
st.put("turret", RZ(20) @ T(0.80, 0, 1.36) @ S(0.62))
radiator(st.part("radiator", texel=0.8), 2.6, 0.85, GRAY)
rod(st, (0, 0, -1.4), (0, 0, -2.9), 0.13)
s = sun_dir(st)
star = math.degrees(math.atan2(s.y, s.x))  # the panels stay edge-on to it
for a, z, k in ((0, -1.95, 1.0), (180, -1.95, 0.6), (180, -2.5, 0.8)):
    st.put("radiator", T(0, 0, z) @ RZ(star + a) @ RX(90) @ S(k, 0.5, 1))
st.lamp(RZ(200) @ T(0.98, 0, 1.30) @ S(0.07), tint=(1.7, 0.9, 0.3))
st.lamp(RX(180) @ T(0, 0, 2.95) @ S(0.09), tint=RED_LAMP)
# A loose cable at one torn end. Spin flings it outward
line = st.part("cable", "steel", texel=0.3)
arc_tube(
    line,
    [(9.5, 0, 0.4), (9.75, 0.25, 0.42), (10.2, 0.42, 0.36), (10.8, 0.50, 0.42), (11.5, 0.55, 0.38)],
    0.028,
    4,
    SOOT,
)
st.put("cable", RZ(65), W, small=True)
st.bake(ao=0.5, wear=0.5, wear_col=(0.50, 0.45, 0.36), grime=0.6).save()
