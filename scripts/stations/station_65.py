"""Station 65, BD+20 2465: an open wheel sheltering behind a still shield twice as wide. One unit is 20 m. The star is at -Z."""

import os, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *

r_ = random.Random(65)
SUN = [165, 4]
st = Station(
    65,
    name="BD+20 2465",
    unit_m=20,
    **{**OUTER, "dark": 0.6},
    pitch=[0.14, 0.17],
    bay=5,
    tile=6,
    glow=4.0,
    fillLight=2.3,
    mats=dict(hull=dict(relief=0.045, double=True), grow=dict(emit=1.6, double=True)),
    nocast=["wheel frame", "wheel keel", "bay"],
    star=dict(**STARS["M"], flare=True),
    sun=SUN,
    # the axle is in line with the star, or the shield would not shield
    view=dict(
        desktop=dict(hang=94, lean=-15, roll=18, fill=0.80, cy=0.49),
        phone=dict(hang=94, lean=-15, roll=18, fill=0.58, cy=0.50),
    ),
)
W = "wheel"
st.group(W, 1.9)
CR = hexc("#c6bb9f")
F = 5.6  # how far the wheel stands in front of the shield
rim(
    st,
    "wheel",
    W,
    7.5,
    0.85,
    1.5,
    n=24,
    chords=2,
    paint=(CR, PALE, STEEL, NEAR_BLACK),
    tint=lambda i: (
        to(vary(r_.choice(SALVAGE), 0.1, r_), CR) if i % 5 == 2 else (0.92 + 0.05 * (i % 3),) * 3
    ),
    keels=1,
    window=(0.26, 0.66),
)
for n in list(st.rows):
    st.rows[n] = [(T(0, 0, F) @ m, g, t, s) for m, g, t, s in st.rows[n]]
sp = st.part("spoke", texel=1.6)
spoke(sp, 0.95, 6.65, 0.55, 0.52, c=CR, trim=STEEL, rings=4)
for i in range(2):
    m = T(0, 0, F) @ RZ(180 * i + 70)
    st.put("spoke", m, W)
    spoke_windows(st, m, 1.9, 5.6, 0.55, 0.52, 4, W)
n0 = {n: len(r) for n, r in st.rows.items()}
hub(st, "hub", W, 1.15, 0.8, n=6, paint=(CR, PALE, STEEL, NEAR_BLACK), sides=3)
for n in st.rows:
    k = n0.get(n, 0)
    st.rows[n][k:] = [(T(0, 0, F) @ m, g, t, s) for m, g, t, s in st.rows[n][k:]]
r2 = random.Random(7)
for _ in range(9):
    block(
        st,
        T(0, 0, F) @ RZ(r2.uniform(0, 360)) @ T(r2.uniform(6.9, 7.3), 0, 0.765),
        (0.35, r2.uniform(0.3, 0.8), 0.03),
        vary(r2.choice(SALVAGE), 0.1, r2),
        W,
        True,
    )

# The shield: twelve wedges of old ship hulls. Its back is a dark patchwork, and its face is scorched almost white
sh = st.part("shield", texel=2.0)
DARKS = [hexc(c) for c in ("#3f3f30", "#4d3529", "#403f3b", "#35372f", "#4f3f2e", "#45443a")]
WHITE = [hexc(c) for c in ("#c9bfa6", "#c0b59b", "#d0c8b4", "#b3a68a")]
disc_wedge(
    sh,
    [(1.2, 3.6, 3), (3.6, 6.4, 3), (6.4, 9.0, 3), (9.0, 11.6, 3), (11.6, 14.0, 3), (14.0, 15.6, 3)],
    30,
    WHITE,
    0.22,
    -0.01,
    tip=0.5,
    back=DARKS,
    r=r_,
)
for r in (3.6, 9.0, 14.0):  # hoops and beams on the back
    band(sh, r, 0.22, 0.22, 3, NEAR_BLACK, -15, 15, free=True)
    k = 3 * 4 * 4
    sh.v[-k:] = [(x, y, z - 0.34) for x, y, z in sh.v[-k:]]
sh.box((8.4, 0, -0.38), (14.2, 0.26, 0.30), NEAR_BLACK)
for x, y, w, l in (
    (5.0, 0.7, 1.4, 0.9),
    (10.2, -1.4, 1.5, 1.3),
    (12.7, 1.6, 1.2, 1.6),
    (7.6, 1.0, 0.8, 1.2),
):  # hull plates still carrying their old hatches
    sh.box((x, y, -0.30), (w, l, 0.16), r_.choice(DARKS))
    sh.box((x, y, -0.40), (w * 0.4, l * 0.4, 0.08), NEAR_BLACK)
lip = st.part("lip", texel=1.0)  # the rolled edge
lip.lathe(
    [
        (15.5, -0.36, STEEL),
        (15.95, -0.30, STEEL),
        (16.05, 0.05, hexc("#d0c8b4")),
        (15.5, 0.12, hexc("#d0c8b4")),
        (15.5, -0.36, STEEL),
    ],
    3,
    -15,
    15,
)
glow = st.part(
    "bright rim", "grow", texel=0.5
)  # starlight creeping round the edge. It is what we remember
glow.lathe(
    [
        (15.97, -0.26, (1.0, 0.62, 0.30)),
        (16.10, -0.16, (1.0, 0.62, 0.30)),
        (16.13, 0.02, (1.0, 0.70, 0.38)),
    ],
    3,
    -15,
    15,
)
FACE = RX(180)
tints = [(1, 1, 1), (0.86, 0.90, 0.92), (1.10, 1.0, 0.9), (0.92, 0.92, 0.86), (1.05, 1.06, 1.02)]
for i in range(12):
    st.put("shield", FACE @ RZ(30 * i), tint=tints[(i * 7) % 5])
    st.put("lip", FACE @ RZ(30 * i))
s = sun_dir(st)
# On the side where the star stands, the rim is brightest
camera_side = Vector((math.sin(math.radians(15)), 0.1, 0))
for i in range(12):
    st.put("bright rim", FACE @ RZ(30 * i), tint=(1.0,) * 3)
for i in range(6):
    truss(
        st,
        RZ(60 * i) @ Vector((1.0, 0, 1.6)),
        RZ(60 * i) @ Vector((8.9, 0, 0.45)),
        0.42,
        4,
        (0.8, 0.78, 0.72),
        t=0.11,
    )
axle = st.part("axle", texel=1.0)
axle.lathe(
    [
        (0.0, -0.25, STEEL),
        (1.35, -0.2, STEEL),
        (1.35, 0.5, GRAY),
        (0.85, 0.7, STEEL),
        (0.62, 1.4, GRAY),
        (0.62, F - 1.0, STEEL),
        (0.80, F - 0.95, NEAR_BLACK),
        (0.80, F - 0.75, STEEL),
        (0.5, F - 0.72, STEEL),
    ],
    14,
)
st.put("axle")
# Still: one tiny dock, its pale-blue lamp, a tug, and a turret, all in the shadow
d = st.part("dock", texel=1.1)
d.lathe(
    [
        (0.48, F + 0.7, STEEL),
        (0.48, F + 1.3, GRAY),
        (0.86, F + 1.45, STEEL),
        (0.86, F + 1.75, CR),
        (0.74, F + 1.88, STEEL),
        (0.40, F + 1.88, NEAR_BLACK),
        (0.36, F + 1.7, SOOT),
        (0, F + 1.7, SOOT),
    ],
    16,
)
st.put("dock")
tug(st.part("tug", texel=0.8), RUST)
shuttle(st, T(-0.1, 0, F + 1.75), "tug", 1.3)
turret(st.part("turret", texel=0.7))
st.put("turret", RZ(150) @ T(0.95, 0, F + 1.5) @ RY(90) @ RZ(90) @ S(0.75))
st.lamp(RZ(40) @ T(0.78, 0, F + 1.92) @ S(0.17), tint=BLUE_LAMP)
st.lamp(RZ(250) @ T(0.78, 0, F + 1.92) @ S(0.10), tint=(1.6, 0.85, 0.3))
# Three masts watch for flares past the shield's rim. They also keep its black shape from being a plain disc
for a, l in ((62, 4.2), (81, 2.8), (208, 3.6)):
    m = RZ(a)
    truss(st, m @ Vector((14.6, 0, 0.5)), m @ Vector((16.0 + l, 0, 0.5)), 0.42, 2, (0.8, 0.76, 0.7))
    block(st, m @ T(16.2 + l, 0, 0.5), (0.5, 1.3, 0.9), STEEL)
    st.lamp(m @ T(16.6 + l, 0, 0.5) @ S(0.26), tint=RED_LAMP)
st.bake(ao=0.8, wear=0.45, grime=0.5).save()
