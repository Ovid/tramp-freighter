"""Station 1, Alpha Centauri: three wheels on one axle, turning against each other. One unit is 50 m."""

import os, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *

st = Station(
    1,
    name="Alpha Centauri",
    unit_m=50,
    **{**CENTAURI, "dark": 0},
    pitch=[0.10, 0.12],
    bay=8,
    tile=7,
    glow=2.6,
    mats=dict(hull=dict(relief=0.025, double=True), grow=dict(emit=0.35)),
    nocast=[
        "big keel",
        "berth",
        "big frame",
        "small frame",
        "big roof",
        "small roof",
        "tug",
        "barge",
        "boat",
    ],
    star=STARS["G"],
    companion=[-150, 13, "#ffcf87", 15],
    sun=[44, 4],
    view=dict(
        desktop=dict(hang=68, lean=-60, roll=8, fill=0.82, cy=0.47),
        phone=dict(hang=74, lean=-68, roll=8, fill=0.57, cy=0.49),
    ),
)
st.group("big", 1.4)
st.group("near", -1.7, (0, 0, 3.7))
st.group("far", -1.7, (0, 0, -3.7))
P = CENTAURI_PAINT
GREEN = [(0.55, 0.85, 0.32), (0.75, 0.90, 0.34), (0.45, 0.70, 0.30), (0.85, 0.85, 0.40)]
shade = lambda i: (
    (lambda k: (k, k, k))(0.92 + 0.13 * ((i * 5) % 7) / 6) if i % 9 else (0.92, 0.98, 1.12)
)
rim(
    st,
    "big",
    "big",
    9.15,
    1.25,
    1.6,
    n=24,
    chords=2,
    paint=P,
    tint=shade,
    roof=0.62,
    roof_mat="grow",
    roof_tint=lambda i: GREEN[(i * 3) % 4],
    keels=1,
)
for g in ("near", "far"):
    if g == "near":
        rim(
            st,
            "small",
            g,
            6.1,
            0.95,
            1.15,
            n=15,
            chords=2,
            paint=(P[1], P[0], STEEL, NEAR_BLACK),
            tint=shade,
            roof=0.62,
            roof_mat="grow",
            roof_tint=lambda i: GREEN[(i * 3 + 1) % 4],
            keels=0,
        )
for n in ("small", "small frame", "small roof"):
    st.rows[n] += [(m, "far", t, s) for m, _, t, s in st.rows[n]]
st.rows["strip"] += [(m, "far", t, s) for m, g, t, s in st.rows["strip"] if g == "near"]

a = st.part("spoke", texel=1.6)
spoke(a, 1.55, 8.0, 0.62, 0.72, c=P[1], trim=P[0], rings=4, lane=PALE)
b = st.part("short spoke", texel=1.2)
spoke(b, 1.05, 5.2, 0.52, 0.56, c=P[0], trim=STEEL, rings=3)
for i in range(8):
    st.put("spoke", RZ(45 * i), "big")
    spoke_windows(st, RZ(45 * i), 2.6, 7.0, 0.62, 0.72, 5, "big")
for g in ("near", "far"):
    for i in range(5):
        st.put("short spoke", RZ(72 * i), g)
        spoke_windows(st, RZ(72 * i), 1.8, 4.5, 0.52, 0.56, 3, g)
hub(st, "hub", "big", 1.75, 1.05, n=8, paint=P, sides=3)
n = len(st.rows["strip"])
hub(
    st,
    "small hub",
    "near",
    1.2,
    0.75,
    n=6,
    paint=(P[1], P[0], STEEL, NEAR_BLACK),
    sides=3,
    bore=0.42,
)
for k in ("small hub", "big roof", "small roof"):
    st.parts[k].plain = True  # or the first one's shadows would show on every copy
for k, first in (("small hub", 0), ("strip", n)):
    st.rows[k] += [(m, "far", t, s) for m, _, t, s in st.rows[k][first:]]

# Still: the axle, seen between the wheels, and the busiest dock in the game
axle = st.part("axle", texel=1.2)
for s in (-1, 1):
    axle.lathe(
        [
            (0.50, 1.0, STEEL),
            (0.62, 1.1, STEEL),
            (0.62, 1.35, NEAR_BLACK),
            (0.50, 1.4, STEEL),
            (0.50, 2.6, P[1]),
            (0.62, 2.65, STEEL),
            (0.62, 2.9, NEAR_BLACK),
            (0.45, 3.0, STEEL),
        ],
        12,
        m=RX(90 - 90 * s),
    )
st.put("axle")
d = st.part("dock", texel=1.5)
d.lathe(
    [
        (0.50, 3.9, STEEL),
        (0.50, 4.7, P[1]),
        (0.95, 4.95, STEEL),
        (1.75, 5.05, P[0]),
        (1.85, 5.15, PALE),
        (1.85, 5.65, P[0]),
        (1.72, 5.78, STEEL),
        (1.2, 5.78, P[1]),
        (1.1, 5.70, NEAR_BLACK),
        (0.62, 5.70, STEEL),
        (0.62, 5.95, PALE),
        (0, 5.95, SOOT),
    ],
    24,
)
st.put("dock", T(0, 0, 0.45))
cap = st.part("dock end", texel=1.0)
round_dock(cap, 0.9, 0.7, 16, PALE, P[0])
st.put("dock end", RX(180) @ T(0, 0, 4.35))
berth = st.part("berth", texel=0.8)
berth.cyl(0.15, 0.15, 0, 0.20, 8, STEEL)
berth.cyl(0.10, 0.10, 0.20, 0.23, 8, SOOT)
for s in (-1, 1):
    berth.box((s * 0.21, 0, 0.18), (0.06, 0.12, 0.36), ORANGE)
tug(st.part("tug", texel=0.8), OLIVE)
barge(st.part("barge", texel=0.8))
boat(st.part("boat", texel=0.8), CREAM, OCHRE)
ships = {
    0: ("barge", 1.15),
    3: ("tug", 0.85),
    5: ("boat", 0.8),
    8: ("barge", 1.0),
    10: ("tug", 0.8),
}
for i in range(12):
    m = RZ(30 * i + 8) @ T(1.47, 0, 6.21)
    st.put("berth", m)
    st.lamp(RZ(30 * i + 23) @ T(1.80, 0, 6.19) @ S(0.055), tint=(1.8, 1.45, 0.85))
    if i in ships:
        st.put(ships[i][0], m @ T(0, 0, 0.22 + ships[i][1] / 2) @ S(ships[i][1]), small=i > 5)
# A tug that creeps toward an empty clamp
m = RZ(188) @ T(1.47, 0, 6.21)
at = m.translation
st.group("ship 0", 0, (at.x, at.y, at.z + 4.0), slide=[0, 0, -3.2], period=140, start=0.45)
st.put("tug", S(0.8), "ship 0", small=True)
st.lamp(T(0, 0, 6.43) @ S(0.16), tint=(1.8, 1.5, 0.9))
for i in range(8):
    st.lamp(RZ(45 * i + 22.5) @ T(1.55, 0, 0.72) @ S(0.07), "big", RED_LAMP, beacon=True)
st.bake(ao=0.5, wear=0.3, grime=0.25, quality=40).save()
