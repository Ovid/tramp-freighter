"""Station 11, Ross 154: three rings, one inside another, on four spokes that run through them all. One unit is 25 m."""

import os, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *

st = Station(
    11,
    name="Ross 154",
    unit_m=25,
    lamp="#ddd09a",
    dark=0.12,
    pitch=[0.12, 0.16],
    bay=7,
    tile=6,
    glow=2.4,
    mats=dict(hull=dict(relief=0.025, double=True), grow=dict(emit=1.7)),
    nocast=["outer keel", "inner frame", "middle frame"],
    star=STARS["M"],
    sun=[46, 4],
    view=dict(
        desktop=dict(hang=36, lean=6, roll=0, fill=0.82, cy=0.47),
        phone=dict(hang=24, lean=6, roll=0, fill=0.86, cy=0.49),
    ),
)
W = "rings"
st.group(W, 2)
WARD = (hexc("#c6b48c"), hexc("#d2c8ad"), STEEL, hexc("#565750"))
clean = lambda i: (
    (0.90, 0.92, 0.96) if i % 11 == 4 else (lambda k: (k, k, k * 0.99))(0.96 + 0.05 * ((i * 5) % 4))
)
GREEN_AT = 62  # where the park is
rim(
    st,
    "outer",
    W,
    9.0,
    0.95,
    1.6,
    n=30,
    chords=2,
    paint=WARD,
    tint=clean,
    roof=0.6,
    roof_tint=lambda i: None if abs(12 * i - GREEN_AT) < 9 or i % 5 == 2 else (0.52, 0.50, 0.42),
    keels=2,
)
rim(
    st,
    "middle",
    W,
    6.0,
    0.80,
    1.35,
    n=20,
    chords=2,
    paint=(WARD[1], WARD[0], STEEL, WARD[3]),
    tint=clean,
    roof=0.6,
    roof_tint=lambda i: (0.52, 0.50, 0.42) if i % 5 != 3 else None,
    keels=0,
)
rim(st, "inner", W, 3.0, 0.68, 1.10, n=12, chords=2, paint=WARD, tint=clean, keels=0)
for n in ("outer", "middle", "inner frame"):
    st.parts[n].plain = True  # or the first one's shadows would show on every copy
st.rows["strip"] = [
    (m, g, t, (m.translation.to_2d().length < 3)) for m, g, t, _ in st.rows["strip"]
]
sp = st.part("spoke", texel=1.5)
spoke(sp, 5.95, 8.15, 0.60, 0.66, foot=1.5, c=WARD[1], trim=WARD[0], rings=3, lane=PALE)
for i in range(4):
    m = RZ(90 * i + 20)
    st.put("spoke", m, W)
    st.put("spoke", m @ T(-3.0, 0, 0), W, (1.03, 1.03, 1.0))
    st.put("spoke", m @ T(1.0, 0, 0) @ S(0.62, 1, 1) @ T(-5.95, 0, 0), W)
    spoke_windows(st, m, 6.4, 7.8, 0.60, 0.66, 3, W)
    spoke_windows(st, m, 3.5, 4.8, 0.60, 0.66, 3, W)
hub(st, "hub", W, 1.45, 0.95, n=6, paint=WARD, sides=4)

# The park: one round skylight in the outer ring's roof, a lawn under it, and the only tree. All of it stands toward the hub
park = st.part("park", "steel", texel=1.0)
park.lathe([(0.78, -0.10, STEEL), (0.80, 0.10, PALE), (0.68, 0.14, STEEL), (0.64, 0.02, STEEL)], 18)
lawn = st.part("lawn", "grow", texel=1.0)
lawn.lathe(
    [
        (0.66, 0.03, (0.32, 0.62, 0.13)),
        (0.34, 0.05, (0.42, 0.78, 0.18)),
        (0, 0.06, (0.55, 0.92, 0.26)),
    ],
    14,
)
tr = st.part("tree", "garden", texel=1.0)
tr.cyl(0.045, 0.035, 0.05, 0.34, 6, SOOT, caps=(False, False))
tr.lathe(
    [
        (0.06, 0.24, (0.02, 0.05, 0.012)),
        (0.30, 0.34, (0.02, 0.05, 0.012)),
        (0.34, 0.50, (0.03, 0.08, 0.018)),
        (0.22, 0.68, (0.05, 0.12, 0.028)),
        (0, 0.78, (0.06, 0.14, 0.03)),
    ],
    8,
)
gl = st.part("bubble", "glass")
gl.lathe([(0.66, 0.12, FROST), (0.60, 0.44, FROST), (0.40, 0.72, FROST), (0, 0.86, FROST)], 14)
rib = st.part("bubble rib", "steel", texel=0.4)
for i in range(3):
    pts = [(0.67 * math.cos(t), 0.88 * math.sin(t) + 0.08) for t in (0, 0.5, 1.05, math.pi / 2)]
    for s in (0, 180):
        rib.loft(
            [
                [(x + 0.012, -0.015, z), (x + 0.012, 0.015, z), (x - 0.02, 0.0, z - 0.02)]
                for x, z in pts
            ],
            STEEL,
            RZ(60 * i + s),
            (False, False),
        )
at = stand(GREEN_AT, 8.02, 0)
for n in ("park", "lawn", "tree", "bubble", "bubble rib"):
    st.put(n, at, W)
for i in range(6):
    st.lamp(at @ RZ(60 * i + 30) @ T(0.72, 0, 0.16) @ S(0.05), W, (1.0, 1.7, 0.55), True)
# The chapel: one small arched window on the inner ring, lit like a candle
chapel = st.part("chapel", "steel", texel=0.6)
chapel.loft(
    [
        [
            (x, y, 0)
            for x, y in (
                (0.24, -0.17),
                (0.24, 0.17),
                (-0.06, 0.17),
                (-0.20, 0.09),
                (-0.25, 0),
                (-0.20, -0.09),
                (-0.06, -0.17),
            )
        ],
        [
            (x * 0.94, y * 0.94, 0.07)
            for x, y in (
                (0.24, -0.17),
                (0.24, 0.17),
                (-0.06, 0.17),
                (-0.20, 0.09),
                (-0.25, 0),
                (-0.20, -0.09),
                (-0.06, -0.17),
            )
        ],
    ],
    PALE,
)
flame = st.part("chapel window", "lamp")
flame.face(
    [
        (x * 0.72, y * 0.68, 0.075)
        for x, y in (
            (0.24, -0.17),
            (0.24, 0.17),
            (-0.06, 0.17),
            (-0.20, 0.09),
            (-0.25, 0),
            (-0.20, -0.09),
            (-0.06, -0.17),
        )
    ],
    (1, 1, 1),
)
m = RZ(-75) @ T(2.66, 0, 0.50)
st.put("chapel", m, W)
st.put("chapel window", m, W, (1.9, 0.95, 0.22), small=True)
r_ = random.Random(4)
patches(st, W, 8.2, 8.95, 0.80, 9, (PALE, GRAY, OCHRE), r=r_, size=(0.2, 0.5))
patches(st, W, 5.4, 5.95, 0.68, 6, (PALE, GRAY, OCHRE), r=r_, size=(0.2, 0.4))
for i in range(22):  # ducts on the roofs, standing toward the hub
    a = r_.uniform(0, 360)
    if abs(a - GREEN_AT) > 12:
        block(
            st,
            stand(a, 8.02 if i % 2 else 5.18, r_.choice((-0.5, 0.5))),
            (0.16, r_.uniform(0.3, 0.7), 0.22),
            r_.choice((STEEL, PALE, GRAY)),
            W,
            True,
        )

# Still: a wide, padded lock for stretchers, and one hospital launch
d = st.part("dock", texel=1.4)
d.lathe(
    [
        (0.66, 0.85, STEEL),
        (0.70, 1.35, WARD[0]),
        (0.98, 1.45, STEEL),
        (0.98, 1.70, WARD[1]),
        (0.86, 1.82, STEEL),
        (0.84, 1.90, PALE),
        (0.72, 2.00, PALE),
        (0.54, 1.98, PALE),
        (0.46, 1.86, PALE),
        (0.44, 1.60, SOOT),
        (0, 1.60, SOOT),
    ],
    20,
)
st.put("dock")
b = st.part("dock back", texel=0.8)
round_dock(b, 0.70, 0.45, 14, STEEL, WARD[0])
st.put("dock back", RX(180) @ T(0, 0, 0.92))
boat(st.part("launch", texel=1.0), PALE, CREAM)
shuttle(st, T(0, 0, 1.9), "launch", 1.35)
for i in range(6):
    st.lamp(RZ(60 * i) @ T(0.93, 0, 1.76) @ S(0.07), tint=(1.8, 1.5, 0.9))
for i in range(4):
    st.lamp(RZ(90 * i + 65) @ T(8.05, 0, 0.62) @ S(0.09), W, RED_LAMP, beacon=True)
st.bake(ao=0.5, wear=0.3, grime=0.25, quality=68).save()
