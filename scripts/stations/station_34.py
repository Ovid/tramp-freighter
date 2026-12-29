"""Station 34, Luyten's Star: a bow tie of cargo containers with a brass vault door at its knot. One unit is 25 m."""

import os, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *

r_ = random.Random(34)
st = Station(
    34,
    name="Luyten's Star",
    unit_m=25,
    **SIRIUS,
    pitch=[0.14, 0.16],
    bay=5,
    tile=5,
    glow=3.0,
    fillLight=1.7,
    mats=dict(
        hull=dict(relief=0.03, double=True),
        dark=dict(relief=0.02, double=True),
        brass=dict(double=True),
        frost=dict(double=True),
    ),
    nocast=["edge"],
    star=STARS["M"],
    sun=[44, 4],
    view=dict(
        desktop=dict(hang=48, lean=6, roll=-34, fill=0.82, cy=0.49),
        phone=dict(hang=38, lean=0, roll=-34, fill=0.74, cy=0.50),
    ),
)
W = "bow tie"
st.group(W, 1.7)
HALF = 34  # degrees each side of a wedge's middle
RF = 9.0
DEPTH = 1.72
# The curved floor: a dark polished frame with thin brass edges
fl = st.part("floor", "dark", texel=1.8)
rim_section(
    fl,
    [
        (RF + 0.25, -DEPTH),
        (RF + 0.25, DEPTH),
        (RF + 0.10, DEPTH + 0.10),
        (RF - 0.12, DEPTH + 0.10),
        (RF - 0.12, -DEPTH - 0.10),
        (RF + 0.10, -DEPTH - 0.10),
    ],
    HALF,
    3,
    [DARK, STEEL, DARK, hexc("#55564f"), DARK, STEEL],
)
for a in (-11, 0, 11):
    fl.box((RF + 0.28, 0, 0), (0.12, 0.16, 2 * DEPTH), STEEL, RZ(a))
eg = st.part("edge", "brass", texel=0.8)
for s in (-1, 1):
    band_z = s * (DEPTH + 0.12)
    rim_section(
        eg,
        [
            (RF + 0.06, band_z - 0.03),
            (RF + 0.06, band_z + 0.03),
            (RF - 0.10, band_z + 0.03),
            (RF - 0.10, band_z - 0.03),
        ],
        HALF,
        3,
        [BRASS],
    )
fr = st.part(
    "frame", "dark", texel=1.6
)  # the wedge's side: a tapering dark frame with cross braces
for z in (-DEPTH + 0.1, DEPTH - 0.1):
    fr.box(((RF + 2.2) / 2, 0, z), (RF - 2.2, 0.20, 0.22), hexc("#55564f"))
for x in (3.2, 4.7, 6.2, 7.7):
    fr.box((x, 0, 0), (0.14, 0.14, 2 * DEPTH - 0.2), STEEL)
fb = st.part("frame edge", "brass", texel=0.6)
for z in (-DEPTH - 0.03, DEPTH + 0.03):
    fb.box(((RF + 2.2) / 2, 0, z), (RF - 2.4, 0.07, 0.05), BRASS)
box = st.part("container", texel=1.2)  # a unit long on Z, with doors at both ends
box.plain = "scaled"  # or the first one's shadows would show on every copy
box.box((0, 0, 0), (1, 1, 1), MID)
for s in (-1, 1):
    for y in (-0.23, 0.23):
        q = [
            (-0.40, y - 0.18, s * 0.504),
            (0.40, y - 0.18, s * 0.504),
            (0.40, y + 0.18, s * 0.504),
            (-0.40, y + 0.18, s * 0.504),
        ]
        box.face(q[::s], tuple(v * 0.70 for v in MID))
FADED = [
    hexc(c) for c in ("#7f8150", "#a8623c", "#b0904f", "#83827a", "#8c8a68", "#93583c", "#a7a294")
]
LAY = 0.52
for w_ in (0, 180):
    base = RZ(w_)
    for a in (-HALF / 2, HALF / 2):
        st.put("floor", base @ RZ(a), W)
        st.put("edge", base @ RZ(a), W)
    for a in (-HALF, HALF):
        st.put("frame", base @ RZ(a), W)
        st.put("frame edge", base @ RZ(a), W)
    for s in (-1, 1):
        for k in range(11):  # rows of containers, stepping down toward the street
            r = RF - 0.40 - LAY * k
            wide = 0.90
            free = math.radians(HALF - 1.6) * r - 0.16 - (0.42 + 0.03 * k)
            n = int(free / wide)
            if n < 1:
                continue
            for i in range(n):  # counted from the outer edge
                steps_down = {0: 11, 1: 9, 2: 7, 3: 5, 4: 4}.get(i, 4)
                if k >= steps_down - (r_.random() < 0.25):
                    continue
                ang = math.degrees((math.radians(HALF - 1.6) * r - 0.16 - (i + 0.5) * wide) / r)
                for zs in (-1, 1):
                    if r_.random() < 0.05 and k > 2:
                        continue
                    c = vary(r_.choice(FADED), 0.14, r_)
                    m = base @ RZ(s * ang) @ T(r, 0, zs * 0.86)
                    st.put(
                        "container",
                        m @ S(LAY - 0.05, wide - 0.07, 1.62),
                        W,
                        to(c, k=1.25),
                        small=k % 2 == 1,
                    )
        for i in range(4):  # straps over the stacks
            top = {0: 10.4, 1: 8.4, 2: 6.4, 3: 4.4}[i]
            r1 = RF - 0.14
            r0 = RF - 0.14 - LAY * top
            ang = math.degrees(
                (math.radians(HALF - 1.6) * (r0 + 1.4) - 0.16 - (i + 0.5) * 0.9) / (r0 + 1.4)
            )
            for zs in (-1, 1):
                block(
                    st,
                    base @ RZ(s * ang) @ T((r0 + r1) / 2, 0, zs * 1.70),
                    (r1 - r0, 0.07, 0.05),
                    NEAR_BLACK,
                    W,
                    True,
                )
    # The trading street down the middle, with gold lamps
    for k in range(5):
        x = RF - 0.55 - k * 1.25
        block(
            st,
            base @ T(x, 0, 0),
            (0.07, 0.62, 2 * DEPTH - 0.3),
            hexc("#55564f"),
            W,
            False,
            "dark",
        )
        for zs in (-1, 1):
            st.lamp(base @ T(x - 0.18, 0, zs * 1.45) @ S(0.22, 0.30, 0.16), W, (1.95, 1.18, 0.34))
            st.lamp(base @ T(x - 0.70, 0.18 * zs, zs * 1.60) @ S(0.11), W, (1.95, 1.18, 0.34), True)
    for y in (-0.36, 0.36):
        block(
            st,
            base @ T((RF + 2.0) / 2, y, DEPTH - 0.1),
            (RF - 2.1, 0.08, 0.12),
            STEEL,
            W,
            False,
            "dark",
        )
        block(
            st,
            base @ T((RF + 2.0) / 2, y, -DEPTH + 0.1),
            (RF - 2.1, 0.08, 0.12),
            STEEL,
            W,
            False,
            "dark",
        )
# Each wedge is held by brackets on the hub, further out than the vault door, which stands still
for w_ in (0, 180):
    for z in (-1.2, 1.2):
        for a in (-HALF, HALF):
            block(st, RZ(w_ + a) @ T(2.4, 0, z), (0.36, 0.26, 1.0), STEEL, W, False, "dark")
        block(st, RZ(w_) @ T(2.4, 0, z), (0.36, 0.86, 1.0), STEEL, W, False, "dark")
# The turning hub is a dark ring round the still cold store
h = st.part("knot", "dark", texel=1.4)
h.lathe(
    [
        (1.95, 1.05, STEEL),
        (2.25, 1.05, BRASS),
        (2.32, 0.92, DARK),
        (2.62, 0.62, STEEL),
        (2.62, -0.62, DARK),
        (2.32, -0.92, STEEL),
        (1.95, -1.05, DARK),
        (0.9, -1.05, STEEL),
    ],
    28,
    down=True,
)
st.put("knot", Matrix(), W)
for i in range(24):
    for s in (1, -1):
        st.strip(RZ(15 * i) @ T(2.10, 0, s * 1.062) @ RY(-90 * s) @ RX(90 - 90 * s), 0.36, 0.12, W)
# Still: the cold store, its vault door half open on a great hinge, and frost over all of it
v = st.part("vault", "dark", texel=1.4)
v.plain = True  # or the brackets that turn round it would leave their shade on it
v.lathe(
    [
        (1.88, 0.2, DARK),
        (1.88, 1.25, STEEL),
        (1.80, 1.38, STEEL),
        (1.42, 1.38, DARK),
        (1.36, 1.30, STEEL),
        (1.36, 0.55, SOOT),
        (0, 0.55, SOOT),
    ],
    28,
)
st.put("vault")
ice = st.part("frost ring", "frost", texel=0.8)
fz = random.Random(4)
prof_out = [1.30 - fz.uniform(0.0, 0.42) for _ in range(28)]
for i in range(28):
    a0, a1 = [math.tau * (i + q) / 28 for q in (0, 1)]
    o0, o1 = prof_out[i], prof_out[(i + 1) % 28]
    P3 = lambda r, a, z: (r * math.cos(a), r * math.sin(a), z)
    ice.face(
        [P3(o0, a0, 0.62), P3(1.36, a0, 1.31), P3(1.36, a1, 1.31), P3(o1, a1, 0.62)][::-1],
        hexc("#e3ebe9"),
    )
    w0, w1 = [1.86 - 0.32 * abs(math.sin(j * 2.3)) for j in (i, (i + 1) % 28)]
    ice.face(
        [P3(1.37, a0, 1.392), P3(w0, a0, 1.392), P3(w1, a1, 1.392), P3(1.37, a1, 1.392)],
        hexc("#dfe8e6"),
    )
ice.lathe(
    [(1.36, 0.60, hexc("#b9c9cb")), (0.9, 0.58, hexc("#cfdcdc")), (0, 0.57, hexc("#8fa3a8"))], 14
)
st.put("frost ring")
door = st.part("door", "brass", texel=1.6)
door.lathe(
    [
        (1.30, -0.32, BRASS),
        (1.30, -0.05, BRASS),
        (1.62, 0.0, hexc("#c79c4e")),
        (1.62, 0.26, BRASS),
        (1.50, 0.34, hexc("#c79c4e")),
        (1.12, 0.34, BRASS),
        (1.05, 0.26, hexc("#8a6a30")),
        (0.62, 0.26, BRASS),
        (0.55, 0.40, hexc("#c79c4e")),
        (0.20, 0.40, BRASS),
        (0.16, 0.62, hexc("#c79c4e")),
        (0, 0.62, BRASS),
    ],
    28,
)
door.lathe([(1.30, -0.32, hexc("#d9e2e0")), (0, -0.32, hexc("#d9e2e0"))], 28, down=True)
for i in range(8):
    door.box((1.31, 0, 0.36), (0.26, 0.20, 0.10), hexc("#d8ae5c"), RZ(45 * i))
for i in range(5):  # the wheel that shuts it
    door.box((0.42, 0, 0.62), (0.75, 0.07, 0.07), hexc("#d8ae5c"), RZ(72 * i))
OPEN = 262  # hinged on the side nearest to us, so that the door shows its brass face when it stands open
HINGE = RZ(OPEN) @ T(1.78, 0, 1.6) @ RY(52) @ T(-1.72, 0, 0)
st.put("door", HINGE)
rim_f = st.part("door frost", "frost", texel=0.6)
for i in range(28):
    a0, a1 = [math.tau * (i + q) / 28 for q in (0, 1)]
    w0, w1 = [1.60 - 0.34 * abs(math.sin(j * 1.7 + 0.4)) for j in (i, (i + 1) % 28)]
    rim_f.face(
        [P3(w0, a0, 0.352), P3(1.52, a0, 0.350), P3(1.52, a1, 0.350), P3(w1, a1, 0.352)],
        hexc("#e3ebe9"),
    )
    rim_f.face(
        [
            P3(1.64, a0, -0.02),
            P3(1.64, a1, -0.02),
            P3(1.64, a1, 0.20),
            P3(1.64, a0, 0.20 - 0.1 * (i % 2)),
        ],
        hexc("#e3ebe9"),
    )
st.put("door frost", HINGE)
for y in (-0.3, 0.3):
    rod(st, RZ(OPEN) @ Vector((1.72, y, 1.0)), RZ(OPEN) @ Vector((1.86, y, 1.62)), 0.11, BRASS)
for i in range(6):  # cold lamps in the store
    st.lamp(RZ(60 * i) @ T(1.02, 0, 0.72) @ S(0.16, 0.34, 0.08), tint=(0.9, 1.3, 1.5))
# A still collar stands on three legs in front of the door, clear of its swing
d = st.part("dock", "dark", texel=1.1)
d.lathe(
    [
        (0.45, 4.55, DARK),
        (0.78, 4.55, STEEL),
        (0.92, 4.7, DARK),
        (0.92, 5.1, STEEL),
        (0.80, 5.24, BRASS),
        (0.50, 5.24, SOOT),
        (0.45, 5.0, SOOT),
        (0, 5.0, SOOT),
    ],
    20,
)
d.lathe([(0.45, 4.55, DARK), (0, 4.55, DARK)], 20, down=True)
st.put("dock")
for a in (20, 120, 200):
    rod(st, RZ(a) @ Vector((1.80, 0, 1.3)), RZ(a) @ Vector((0.82, 0, 4.7)), 0.07, STEEL)
barge(st.part("barge", texel=0.9))
shuttle(st, T(0, 0, 5.2), "barge", 1.9, small=True)
for i in range(3):
    st.lamp(RZ(120 * i) @ T(0.86, 0, 5.24) @ S(0.11), tint=(1.95, 1.18, 0.34))
st.bake(ao=0.5, wear=0.45, grime=0.4).save()
