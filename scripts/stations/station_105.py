"""Station 105, CD-40 9712: four vast, tattered solar panels in a cross, with one tiny drum. One unit is 75 m."""

import os, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *

r_ = random.Random(105)
st = Station(
    105,
    name="CD-40 9712",
    unit_m=75,
    **{**OUTER, "dark": 0.2},
    pitch=[0.10, 0.12],
    bay=5,
    tile=6,
    glow=6.0,
    fillLight=1.8,
    mats=dict(
        hull=dict(relief=0.03, double=True),
        dark=dict(relief=0.01, double=True),
        mirror=dict(double=True),
    ),
    nocast=["bay"] + [f"panel {i}" for i in range(6)],
    star=STARS["M"],
    sun=[40, 3.5],
    view=dict(
        desktop=dict(hang=62, lean=30, roll=46, fill=0.78, cy=0.48),
        phone=dict(hang=50, lean=20, roll=46, fill=0.84, cy=0.48),
    ),
)
# One square frame of cells, with six kinds of damage. A cell is missing where its letter is a dot; f is foil, and h is hull plate
KINDS = (
    ("ccccc", "ccccc", "ccccc", "ccccc", "ccccc"),
    ("ccccc", "cc.cc", "ccccc", "cfccc", "ccccc"),
    ("cccc.", "ccc..", "ccccc", "hhccc", "hhccc"),
    ("ccccc", "c...c", "cc..c", "ccccc", "ccfcc"),
    (".cccc", "ccfcc", "cfffc", "cccc.", "ccc.."),
    ("cc..c", "c....", "h..cc", "ccccc", ".cccc"),
)
CELL = [hexc(c) for c in ("#40566c", "#4a6178", "#384c60", "#52636f", "#455560")]
FOIL, HULL = (
    [hexc(c) for c in ("#c2b487", "#a89f86", "#d0c6a0")],
    [hexc(c) for c in ("#8d5a40", "#77775a", "#83817a")],
)
U = 2.45  # the width of a frame
for k, rows in enumerate(KINDS):
    p = st.part(f"panel {k}", "dark", texel=1.5)
    c = U / 5
    for j, row in enumerate(rows):
        for i, ch in enumerate(row):
            if ch == ".":
                continue
            x, y = (i - 2.5) * c, (j - 2.5) * c
            g = 0.035
            pal = CELL if ch == "c" else FOIL if ch == "f" else HULL
            z = 0 if ch == "c" else 0.05
            t = [r_.uniform(-0.03, 0.03) for _ in range(4)] if ch != "c" else [0] * 4
            if ch == "f":
                g = -0.05
            p.face(
                [
                    (x + g, y + g, z + t[0]),
                    (x + c - g, y + g, z + t[1]),
                    (x + c - g, y + c - g, z + t[2]),
                    (x + g, y + c - g, z + t[3]),
                ],
                vary(r_.choice(pal), 0.12, r_),
            )
    for s in (-1, 1):
        p.box((s * (U / 2 - 0.02), 0, -0.02), (0.09, U, 0.10), hexc("#8b887c"))
        p.box((0, s * (U / 2 - 0.02), -0.02), (U, 0.09, 0.10), hexc("#8b887c"))
ARM = 8
seen = 0
for a in range(4):
    m = RZ(90 * a)
    for i in range(ARM):
        for s in (-1, 1):
            if (a, i, s) in ((1, 7, 1), (3, 5, -1), (2, 7, -1)):  # whole frames are gone
                continue
            far = i / (ARM - 1)
            k = r_.choices(range(6), (3 - 2 * far, 2, 1.5, 1 + far, 1.5, 0.4 + 1.6 * far))[0]
            tilt = RX(r_.uniform(-2, 2)) @ RY(r_.uniform(-2, 2))
            if (a, i, s) == (0, 7, -1):
                tilt = RX(16) @ RY(-10)
            st.put(
                f"panel {k}",
                m
                @ T(1.9 + U * 1.02 * (i + 0.5), s * (U / 2 + 0.22), 0)
                @ tilt
                @ RZ(90 * r_.randrange(4)),
                tint=(r_.uniform(0.85, 1.12),) * 3,
            )
    truss(
        st,
        m @ Vector((0.5, 0, -0.18)),
        m @ Vector((1.9 + U * 1.02 * ARM, 0, -0.18)),
        0.34,
        12,
        (1.0, 0.92, 0.82),
        t=0.14,
    )
    for i in range(1, ARM, 2):  # braces behind
        x = 1.9 + U * 1.02 * i
        rod(st, m @ Vector((x, -2.4, -0.14)), m @ Vector((x, 2.4, -0.14)), 0.055, STEEL, small=True)
        rod(
            st,
            m @ Vector((x, 0, -0.45)),
            m @ Vector((x + 1.2, 2.3 * (1 if i % 4 == 1 else -1), -0.12)),
            0.04,
            STEEL,
            small=True,
        )
    st.lamp(m @ T(2.0 + U * 1.02 * ARM, 0, 0) @ S(0.20), tint=RED_LAMP)
rod(st, (0, 0, -0.7), (0, 0, -2.2), 0.20, STEEL)  # the mast behind, for the rear wires
block(st, T(0, 0, -2.2), (0.44, 0.44, 0.12))
for a in range(4):  # guy wires hold the arms flat
    for s in (-1, 1):
        rod(
            st,
            RZ(90 * a + 45) @ Vector((0.2, 0, s * 0.9 - 1.2)),
            RZ(90 * a) @ Vector((13.5, 0, -0.2)),
            0.025,
            hexc("#9a978a"),
            small=True,
        )
# A strip of loose foil stirs at one edge
g = RZ(90) @ Vector((1.9 + U * 1.02 * 7.0, 2.65, 0))
st.group("drift foil", 0, g, drift=10)
fo = st.part("foil", "mirror", texel=0.6)
ragged(fo, Matrix(), 0.9, 1.5, hexc("#cfc39a"), r_, teeth=5)
st.put("foil", RZ(80) @ RX(20), "drift foil", small=True)
# The tiny drum in the middle turns, with one short row of windows lit
W = "drum"
st.group(W, 2, (0, 0, 1.0))
dr = st.part("drum", texel=0.9)
c0 = hexc("#97866a")
dr.lathe(
    [
        (0.40, -0.40, STEEL),
        (0.95, -0.40, c0),
        (1.03, -0.34, c0),
        (1.05, -0.10, OLIVE),
        (1.08, -0.08, STEEL),
        (1.08, 0.06, STEEL),
        (1.05, 0.08, RUST),
        (1.03, 0.34, c0),
        (0.95, 0.40, STEEL),
        (0.90, 0.35, NEAR_BLACK),
        (0.62, 0.35, STEEL),
        (0.60, 0.40, GRAY),
        (0.38, 0.40, STEEL),
    ],
    4,
    -30,
    30,
)
dr.box((1.06, 0, 0.21), (0.06, 0.40, 0.20), GRAY)
for i in range(6):
    st.put("drum", RZ(60 * i), W, ((1.6, 1.5, 1.35), (1.3, 1.25, 1.15))[i % 2])
    for j in range(3):
        st.strip(
            RZ(60 * i + 20 * j) @ T(0.75, 0, 0.356) @ RY(-90),
            0.24,
            0.19,
            W,
            tint=(1.95,) * 3 if i in (0, 1, 2) else (0.12,) * 3,
        )
ax = st.part("axle", texel=1.0)  # still
ax.lathe(
    [
        (0, -0.8, STEEL),
        (0.55, -0.75, GRAY),
        (0.62, -0.5, STEEL),
        (0.62, 0.35, STEEL),
        (0.36, 0.45, STEEL),
        (0.36, 1.55, STEEL),
        (0.34, 1.6, STEEL),
        (0.34, 1.9, GRAY),
        (0.50, 1.98, STEEL),
        (0.50, 2.25, hexc("#8a7a5c")),
        (0.44, 2.33, STEEL),
        (0.26, 2.33, NEAR_BLACK),
        (0.23, 2.22, SOOT),
        (0, 2.22, SOOT),
    ],
    14,
)
for a in range(4):
    ax.box((0.9, 0, -0.15), (0.9, 0.5, 0.45), GRAY, RZ(90 * a))
st.put("axle")
tug(st.part("tug", texel=0.6), OLIVE)
shuttle(st, T(0, 0, 2.28), "tug", 0.8, small=True)
turret(st.part("turret", texel=0.6))
st.put("turret", RZ(215) @ T(0.48, 0, 2.1) @ RY(90) @ RZ(180) @ S(0.42))
st.lamp(RZ(35) @ T(0.45, 0, 2.35) @ S(0.13), tint=BLUE_LAMP)
st.bake(ao=0.35, wear=0.45, grime=0.5).save()
