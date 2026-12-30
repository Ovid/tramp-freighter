"""Station 36, Kapteyn's Star: four drums like a wedding cake on its side, and three shut airlock doors. One unit is 20 m."""

import os, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *

r_ = random.Random(36)
st = Station(
    36,
    name="Kapteyn's Star",
    unit_m=20,
    **SIRIUS,
    pitch=[0.14, 0.17],
    bay=6,
    tile=5,
    glow=3.0,
    fillLight=2.2,
    mats=dict(
        hull=dict(relief=0.035, double=True),
        dark=dict(relief=0.02, double=True),
        brass=dict(double=True),
    ),
    nocast=["brass hoop", "rib"],
    star=STARS["M"],
    sun=[44, 4],
    view=dict(
        desktop=dict(hang=72, lean=44, roll=0, fill=0.74, cy=0.48),
        phone=dict(hang=74, lean=20, roll=0, fill=0.55, cy=0.48),
    ),
)
W = "drums"
st.group(W, 1.6)
SIZE = [(10.0, -6.25, -2.0), (8.0, -2.0, 1.1), (6.0, 1.1, 3.8), (4.0, 3.8, 6.25)]
LIGHT = hexc("#6b6a62")
# One 30-degree section of a drum, a unit in radius and a unit deep. The front ring holds the windows
p = st.part("section", texel=0.36)
p.plain = "scaled"  # or the first one's shadows would show on every copy
p.lathe(
    [
        (0.60, 0.0, LIGHT),
        (0.97, 0.0, STEEL),
        (1.0, 0.04, LIGHT),
        (1.0, 0.30, STEEL),
        (1.012, 0.32, STEEL),
        (1.012, 0.40, STEEL),
        (1.0, 0.42, LIGHT),
        (1.0, 0.92, STEEL),
        (0.985, 0.985, LIGHT),
        (0.955, 1.0, STEEL),
        (0.945, 0.975, SOOT),
        (0.865, 0.975, STEEL),
        (0.855, 1.0, LIGHT),
        (0.60, 1.0, LIGHT),
    ],
    3,
    -15,
    15,
)
p.box((0.90, 0, 0.985), (0.095, 0.018, 0.03), STEEL, RZ(15))
AGE = [(0.80, 0.82, 0.84), (0.72, 0.70, 0.66), (0.78, 0.68, 0.56), (0.98, 0.80, 0.60)]
hp = st.part("brass hoop", "brass", texel=0.5)
hp.lathe(
    [(1.0, -0.5, BRASS), (1.012, -0.5, BRASS), (1.012, 0.5, BRASS), (1.0, 0.5, BRASS)], 3, -15, 15
)
rb = st.part("rib", "dark", texel=0.4)
rb.box((0, 0, 0), (0.16, 0.20, 1), LIGHT)
for k, (R, z0, z1) in enumerate(SIZE):
    dz = z1 - z0
    for i in range(12):
        t = AGE[k]
        if k > 1 and (i * (k + 2)) % 7 == 3:
            t = tuple(v * f for v, f in zip(t, (0.82, 0.70, 0.60)))
        st.put("section", RZ(30 * i) @ T(0, 0, z0) @ S(R, R, dz), W, t)
        for z, w_ in ((z1 - 0.14, 0.16), (z0 + 0.14, 0.12)):
            st.put(
                "brass hoop",
                RZ(30 * i) @ T(0, 0, z) @ S(R + 0.01, R + 0.01, w_),
                W,
                ((1.25, 1.25, 1.2), (1.05, 1.0, 0.95), (0.9, 0.86, 0.8), (0.95, 0.85, 0.72))[k],
            )
        st.put("rib", RZ(30 * i + 5) @ T(R + 0.02, 0, z0 + dz * 0.64) @ S(1, 1, dz * 0.48), W, t)
        for j in range(3):
            warm = k == 3 and i == 1 and j == 1
            m = (
                RZ(30 * i - 10 + 10 * j)
                @ T(0.905 * R * math.cos(math.radians(5)), 0, z1 - 0.018 * dz)
                @ RY(-90)
            )
            st.strip(
                m, 0.157 * R * 0.90, 0.062 * R, W, tint=(1.9, 1.35, 0.8) if warm else (1, 1, 1)
            )
    # a second row, further in, on the wider steps
    if k < 3:
        inner = SIZE[k + 1][0]
        for i in range(24):
            r0 = inner + 0.42
            st.strip(
                RZ(15 * i) @ T(r0, 0, z1 + 0.012) @ RY(-90),
                r0 * 0.262 * 0.7,
                0.22,
                W,
                tint=(0.8, 0.8, 0.8),
            )
    for _ in range((2, 7, 12, 14)[k]):  # the older, the more patched
        c = r_.choice((GRAY, hexc("#6d5a44"), STEEL, hexc("#8a7348"), hexc("#5a4c3e")))
        a = 10 * r_.randrange(36)
        block(
            st,
            RZ(a) @ T(R * math.cos(math.radians(5)) + 0.01, 0, r_.uniform(z0 + 0.7, z1 - 0.6)),
            (0.07, min(R * 0.15, r_.uniform(0.5, 1.2)), r_.uniform(0.4, 1.0)),
            vary(c, 0.1, r_),
            W,
            k == 0,
        )
SHADE, BLACK = hexc("#45453f"), hexc("#262622")
bk = st.part("back", "dark", texel=2.2)  # the broad, dark back
bk.plain = True  # one drum section is moved away for the bake, and would leave a pale wedge
bk.lathe(
    [
        (0, -6.45, STEEL),
        (2.2, -6.45, SHADE),
        (2.4, -6.25, DARK),
        (5.6, -6.25, SHADE),
        (5.7, -6.38, LIGHT),
        (6.0, -6.38, LIGHT),
        (6.1, -6.25, DARK),
        (9.6, -6.25, BLACK),
    ],
    24,
)
st.put("back", Matrix(), W)
for i in range(12):
    block(st, RZ(30 * i + 15) @ T(6.0, 0, -6.28), (6.8, 0.26, 0.20), LIGHT, W, False, "dark")
fr = st.part("front", "dark", texel=1.4)
fr.lathe(
    [
        (3.45, 6.20, LIGHT),
        (2.6, 6.20, LIGHT),
        (2.5, 6.45, STEEL),
        (2.05, 6.45, DARK),
        (2.0, 6.2, SOOT),
        (0, 6.2, SOOT),
    ],
    24,
)
st.put("front", Matrix(), W)
# Still: three over-built airlock doors, one behind another, all firmly shut
dr = st.part("door", "brass", texel=0.9)
GOLD, OLD = hexc("#cf9f4a"), hexc("#8f6c34")
dr.lathe(
    [
        (1.0, -0.30, OLD),
        (1.0, 0.02, GOLD),
        (0.94, 0.08, OLD),
        (0.80, 0.08, NEAR_BLACK),
        (0.78, 0.02, NEAR_BLACK),
        (0.74, 0.02, GOLD),
        (0.74, 0.16, OLD),
        (0.66, 0.22, GOLD),
        (0.40, 0.22, OLD),
        (0.36, 0.30, GOLD),
        (0.12, 0.30, STEEL),
        (0.10, 0.44, GOLD),
        (0, 0.44, GOLD),
    ],
    24,
)
for i in range(8):
    dr.box((0.84, 0, 0.11), (0.24, 0.13, 0.13), OLD, RZ(45 * i))
for i in range(4):  # the wheel, which never moves
    dr.box((0.17, 0, 0.42), (0.32, 0.045, 0.045), STEEL, RZ(90 * i + 20))
dr.lathe(
    [
        (0.36, 0.40, STEEL),
        (0.36, 0.45, STEEL),
        (0.31, 0.45, STEEL),
        (0.31, 0.40, STEEL),
        (0.36, 0.40, STEEL),
    ],
    16,
)
fm = st.part("lock", "dark", texel=1.1)  # the short barrel behind each door
fm.lathe(
    [
        (0.90, -1.0, LIGHT),
        (0.90, -0.75, STEEL),
        (1.06, -0.72, LIGHT),
        (1.06, -0.42, STEEL),
        (0.92, -0.38, LIGHT),
        (0.92, -0.26, LIGHT),
    ],
    20,
)
for i in range(6):
    fm.box((0.98, 0, -0.5), (0.20, 0.22, 0.75), STEEL, RZ(60 * i))
DOORS = ((2.95, 7.5, 1.3), (2.0, 8.9, 1.25), (1.25, 10.2, 1.2))
for i, (r, z, dz) in enumerate(DOORS):
    st.put("lock", T(0, 0, z) @ S(r, r, dz))
    st.put(
        "door",
        T(0, 0, z) @ S(r, r, 1.15),
        tint=((0.85, 0.78, 0.66), (1.0, 0.95, 0.86), (1.12, 1.08, 1.0))[i],
    )
    for a in (45, 165, 285):  # brass gauges
        block(
            st,
            T(0, 0, z) @ RZ(a) @ T(r * 1.10, 0, -0.55),
            (0.18, 0.34, 0.34),
            BRASS,
            "still",
            True,
            "brass",
        )
    st.lamp(T(0, 0, z) @ RZ(90) @ T(r * 1.03, 0, -0.05) @ S(0.16, 0.30, 0.16), tint=RED_LAMP)
pt = st.part("dock", texel=1.0)  # the outermost collar, which nobody has opened for some time
pt.lathe(
    [
        (1.18, 10.75, STEEL),
        (1.36, 10.8, BRASS),
        (1.36, 11.05, STEEL),
        (1.18, 11.1, STEEL),
        (1.18, 10.75, STEEL),
    ],
    20,
)
st.put("dock")
for i in range(3):
    rod(
        st,
        RZ(120 * i + 30) @ Vector((1.27, 0, 10.0)),
        RZ(120 * i + 30) @ Vector((1.27, 0, 10.9)),
        0.06,
        BRASS,
    )
    st.lamp(RZ(120 * i + 90) @ T(1.27, 0, 11.14) @ S(0.13), tint=(1.95, 1.2, 0.4))
boat(st.part("boat", texel=0.9), hexc("#a08a5a"), hexc("#5f5e56"))
st.put("boat", T(0.5, 0.6, 12.9) @ S(1.5), small=True)
st.bake(ao=0.5, wear=0.5, grime=0.5).save()
