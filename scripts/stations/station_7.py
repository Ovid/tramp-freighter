"""Station 7, Sirius: a linked pair of O'Neill cylinders. One unit is 2 km, and the near, sunlit ends are at +Z."""

import os, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *

st = Station(
    7,
    name="Sirius",
    unit_m=2000,
    lamp="#f2b34a",
    dark=0.12,
    pitch=[0.05, 0.05],
    bay=8,
    tile=3.2,
    glow=3,
    nofit=["lamp", "beacon"],
    nocast=["hoop", "mullion", "brass", "block", "stay", "lid"],
    # double: the walls, hoops, and mirrors are open skins, and we see their inner sides through the glass
    mats=dict(
        dark=dict(relief=0.02, double=True),
        steel=dict(double=True),
        brass=dict(double=True),
        mirror=dict(double=True),
    ),
    star=dict(disc="#cad7ff", light="#a9c4ff", power=1.2, size=0.9),
    companion=[30, 6.2],
    sun=[26, 4],
    axis=dict(color="#fff0cc", power=1.25),
    view=dict(
        desktop=dict(hang=100, lean=50, roll=52, fill=0.85, cy=0.47),
        phone=dict(hang=97, lean=58, roll=52, fill=0.92, cy=0.47),
    ),
)
R, L, GAP, LAND, GLASS = 2.0, 8.0, 4.0, (0, 120, 240), (60, 180, 300)
PH = float(os.environ.get("PH", 30))
pic, _ = landscape(1024, 128, 3, fields=1, town=1)
st.paint_strip(pic)
st.group("left", 0.473, (-GAP, 0, 0), phase=PH)
st.group("right", -0.473, (GAP, 0, 0), phase=-PH)
PAIR = ("left", "right")

shell = st.part("shell", "dark", texel=1.4)
arc_strip(shell, R, -L, L, 60, 6, DARK)
for s in (-1, 1):  # the cut edges of the hull, beside the glass
    m = RZ(30 * s)
    f = [(R, 0, -L), (R, 0, L), (R - 0.09, 0, L), (R - 0.09, 0, -L)]
    shell.face(f[::-s], STEEL, m)
    shell.box((R + 0.015, -s * 0.06, 0), (0.05, 0.09, 2 * L), STEEL, m)
for a in (-10, 10):
    shell.box((R + 0.01, 0, 0), (0.05, 0.07, 2 * L - 0.6), NEAR_BLACK, RZ(a))
arc_strip(st.part("land", "land"), R - 0.09, -L, L, 60, 6, inward=True, painted=(0, 1))
arc_strip(st.part("glass", "glass"), R - 0.03, -L, L, 60, 6)
bar = st.part("mullion", "steel", texel=0.4)
bar.box((R - 0.02, 0, 0), (0.05, 0.035, 2 * L), STEEL)
hoop = st.part("hoop", "steel", texel=0.6)
hoop.plain = "scaled"  # or the first one's shadows would show on every copy
band(hoop, R - 0.03, 0.05, 0.055, 6, STEEL, 0, 90)
brass = st.part("brass", "brass", texel=0.7)
brass.plain = "scaled"  # or the first one's shadows would show on every copy
band(brass, R + 0.01, 0.16, 0.05, 6, BRASS, 0, 90)
cap = st.part("cap", "dark", texel=1.5)  # an end wall: heavy rim, shallow cone, bearing
cap.lathe(
    [
        (R + 0.07, -0.45, STEEL),
        (R + 0.07, 0, DARK),
        (R - 0.06, 0.10, STEEL),
        (R - 0.16, 0.10, STEEL),
        (R - 0.20, 0.06, NEAR_BLACK),
        (1.25, 0.20, DARK),
        (1.22, 0.25, STEEL),
        (0.72, 0.32, DARK),
        (0.70, 0.40, STEEL),
        (0.40, 0.42, NEAR_BLACK),
    ],
    3,
    -15,
    15,
)
cap.box((1.52, 0, 0.165), (0.62, 0.05, 0.05), STEEL, T(1.5, 0, 0.15) @ RY(9.5) @ T(-1.5, 0, -0.15))
lid = st.part("lid", "dark", texel=0.6)  # closes the hole that the cap leaves round the axle
lid.face(
    [
        (0.42 * math.cos(a), 0.42 * math.sin(a), 0.40)
        for a in (math.tau * i / 12 for i in range(12))
    ],
    NEAR_BLACK,
)
mir = st.part("mirror", "mirror", texel=0.8)
n = 9
ML, MW = 12.4, 1.86  # hinged at the far end, one flat after another, each turned a hair
for i in range(n):
    for s in (-1, 1):
        t = (
            T(0.06, s * MW / 4, ML * (i + 0.5) / n)
            @ RX(random.uniform(-1.2, 1.2))
            @ RY(random.uniform(-1.6, 1.6))
        )
        mir.box(
            (0, 0, 0), (0.03, MW / 2 - 0.05, ML / n - 0.06), vary(MIRROR, 0.07), t, bottom=False
        )
for y in (-0.55, 0.55):
    mir.box((0.13, y, ML / 2), (0.09, 0.05, ML), NEAR_BLACK)
arm = st.part("stay", "steel", texel=0.4)
arm.cyl(0.022, 0.022, 0, 1, 4, STEEL, caps=(False, False))
SPLAY = 15
for g in PAIR:
    k = 0 if g == "left" else 1
    for i, a in enumerate(LAND):
        st.put("shell", RZ(a), g, (1.3, 1.3, 1.28) if i != k else (1.5, 1.46, 1.38))
        st.put(
            "land",
            RZ(a) @ (RX(180) if (i + k) % 2 else Matrix()),
            g,
            ((1, 1, 1), (1.08, 1.0, 0.86), (0.90, 0.98, 0.92))[(i + k) % 3],
        )
    for i, a in enumerate(GLASS):
        st.put("glass", RZ(a), g)
        [st.put("mullion", RZ(a + d), g) for d in (-15, 0, 15)]
        m = RZ(a) @ T(R + 0.10, 0, -L + 0.35) @ RY(SPLAY)
        st.put("mirror", m, g)
        for y in (-0.6, 0.6):
            st.put("stay", aim(RZ(a) @ Vector((R, y, -L + 6)), m @ Vector((0.1, y, 6.4))), g)
    for i in range(15):
        [st.put("hoop", T(0, 0, -7 + i) @ RZ(90 * k), g, small=i % 2 == 1) for k in range(4)]
    for z in (-7.55, -7.2, 7.2, 7.55):
        [st.put("brass", T(0, 0, z) @ RZ(90 * k), g, small=abs(z) < 7.5) for k in range(4)]
    for z in (-3.5, 3.5):
        [st.put("brass", T(0, 0, z) @ RZ(90 * k) @ S(1, 1, 0.5), g, small=True) for k in range(4)]
    st.put("lid", T(0, 0, L), g)
    st.put("lid", RX(180) @ T(0, 0, L), g)
    for i in range(12):
        st.put("cap", T(0, 0, L) @ RZ(30 * i), g)
        st.put("cap", RX(180) @ T(0, 0, L) @ RZ(30 * i), g)
    for i in range(24):
        st.strip(RZ(15 * i + 7.5) @ T(0.98, 0, L + 0.295) @ RY(-81), 0.17, 0.06, g)
shut = st.part("shutter", "dark")
arc_strip(shut, R - 0.06, -1, 1, 60, 6, SOOT)
st.put("shutter", RZ(300) @ T(0, 0, 3), "right")
st.put("shutter", RZ(300) @ T(0, 0, 1.02), "right")
town = st.part("block", "garden", texel=0.3)
town.box((0, 0, 0.5), (1, 1, 1), hexc("#c4b48c"), bottom=False)  # towns: roofs point at the axle
for g in PAIR:
    for a in LAND:
        for c in range(3):
            z, b = random.uniform(-6.5, 6.5), random.uniform(-15, 15)
            for i in range(6):
                s = random.uniform(0.03, 0.07)
                st.put(
                    "block",
                    stand(a + b + random.gauss(0, 4), R - 0.092, z + random.gauss(0, 0.3))
                    @ RZ(random.uniform(0, 90))
                    @ S(s, s * random.uniform(0.6, 1.6), random.uniform(0.03, 0.11)),
                    g,
                    random.choice(((1, 1, 1), (0.85, 0.8, 0.75), (1.1, 0.95, 0.7))),
                    True,
                )

# The frames are still, and hold both axles
bay = st.part("bay", "steel", texel=0.8)
bay.plain = "scaled"  # or the first one's shadows would show on every copy
girder_bay(bay, 0.62, 0.075, STEEL)
port = st.part("port", "brass", texel=1.2)
round_dock(port, 0.40, 0.42, 14, BRASS, STEEL)
band(port, 0.40, 0.07, 0.05, 14, BRASS)
for end in (1, -1):
    for i in range(8):
        st.put("bay", T(-GAP + i, 0, end * (L + 1.05)) @ RY(90) @ S(1, 1.5, 1))
    for x in (-GAP, GAP):
        st.put(
            "port",
            (T(x, 0, L + 0.42 + 0.55) if end > 0 else T(x, 0, -L - 0.97) @ RX(180)) @ S(1.25),
        )
        st.put("bay", T(x, 0, end * (L + 0.30) - (0.72 if end < 0 else 0)) @ S(0.9, 0.9, 0.72))
for x in (-GAP, GAP):
    for i in range(8):
        st.lamp(T(x, 0, L + 1.32) @ RZ(45 * i) @ T(0.50, 0, 0) @ S(0.045), tint=(1.9, 1.15, 0.36))
# Visiting ships, each on its own path and at its own speed. Evenly spaced points in a straight line looked like lamps on a mast.
# axle, how far off it the ship starts (x, y, z), seconds to reach the port, share of the way there at the start, size, brightness
for i, (x, off, period, start, size, glow) in enumerate(
    (
        (-GAP, (-0.9, 0.5, 6.6), 97, 0.68, 0.045, 1.0),
        (-GAP, (0.7, -0.4, 5.2), 131, 0.27, 0.034, 0.7),
        (-GAP, (-0.3, -1.1, 6.0), 113, 0.12, 0.040, 0.85),
        (GAP, (0.8, 0.9, 6.4), 109, 0.45, 0.043, 0.95),
        (GAP, (-0.5, -0.7, 5.6), 149, 0.80, 0.032, 0.65),
    )
):
    away = dict(at=(x + off[0], off[1], L + 1.5 + off[2]), period=period, start=start)
    away["slide"] = [-v for v in off]
    st.group(f"ship {i}", 0, **away)
    st.group(f"ship {i} beacon", 0, **away)
    st.lamp(S(size), f"ship {i}", tuple(glow * c for c in (1.0, 0.96, 0.86)), True)
    st.lamp(T(0.05, 0, 0.03) @ S(0.022), f"ship {i} beacon", (1.9, 0.16, 0.1), True, True)
st.bake(ao=0.5, wear=0.35, wear_col=(0.32, 0.31, 0.28), grime=0.3).save()
