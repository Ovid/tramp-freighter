"""Station 67, LP 944-20: two wrecked freighters welded nose to nose, still turning. One unit is 20 m."""

import os, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *

r_ = random.Random(67)
st = Station(
    67,
    name="LP 944-20",
    unit_m=20,
    **OUTER,
    pitch=[0.15, 0.18],
    bay=4,
    tile=5,
    glow=3.0,
    fillLight=2.4,
    mats=dict(hull=dict(relief=0.05, double=True), dark=dict(double=True)),
    nocast=["tear"],
    star=dict(**STARS["late"]) | dict(size=0.6),
    sun=[42, 4],
    view=dict(
        desktop=dict(hang=48, lean=6, roll=-48, fill=0.74, cy=0.48),
        phone=dict(hang=30, lean=0, roll=-46, fill=0.62, cy=0.48),
    ),
)
W = "wrecks"
st.group(W, 1.6)
GREEN, BROWN = hexc("#65673f"), hexc("#7d4529")
# One hull section, a unit long. X runs from the bow, at the join, to the engines, which are at the bottom
sec = lambda x, w, d, k: [(x, y, z) for _, y, z in chamfer_ring(w, d, k)]
hs = st.part("hull section", texel=2.2)
hs.plain = "scaled"  # or the first one's shadows would show on every copy
n = 6
hs.loft(
    [
        sec(0.02, 2.36, 2.0, 0.42),
        sec(0.07, 2.5, 2.14, 0.45),
        sec(0.93, 2.5, 2.14, 0.45),
        sec(0.98, 2.36, 2.0, 0.42),
    ],
    lambda i, j: vary(MID, 0.12, r_),
    caps=(True, True),
)
for x in (0.10, 0.90):  # ring frames
    hs.loft(
        [sec(x - 0.022, 2.66, 2.30, 0.48), sec(x + 0.022, 2.66, 2.30, 0.48)],
        tuple(v * 0.72 for v in MID),
    )
for s in (-1, 1):  # a sunken row for the windows on the broad side, and a hatch on the other
    hs.box((0.36, -0.2, s * 1.075), (0.15, 1.35, 0.02), NEAR_BLACK)
    hs.box((0.66, s * 0.30, s * 1.09), (0.26, 0.55, 0.06), tuple(v * 0.8 for v in MID))
    hs.box((0.5, s * 1.27, 0.35), (0.62, 0.08, 0.5), tuple(v * 0.85 for v in MID))
bow = st.part("bow", texel=1.6)
bow.loft(
    [sec(0.9, 1.35, 1.25, 0.28), sec(1.7, 2.1, 1.75, 0.4), sec(2.3, 2.46, 2.10, 0.45)],
    lambda i, j: vary(MID, 0.14, r_),
    caps=(True, True),
)
bow.box((1.9, 0, 0.95), (0.35, 1.2, 0.22), NEAR_BLACK)
bow.box((2.15, 0, 1.02), (0.4, 1.5, 0.24), tuple(v * 0.8 for v in MID))
# The engine block, with three bells torn open
eb = st.part("engines", texel=1.6)
eb.loft(
    [
        sec(8.88, 2.2, 1.9, 0.35),
        sec(9.12, 2.8, 2.5, 0.4),
        sec(9.85, 2.8, 2.5, 0.4),
        sec(10.05, 2.3, 2.0, 0.35),
    ],
    lambda i, j: vary(MID, 0.1, r_),
)
for y in (-0.95, 0, 0.95):
    eb.box((9.5, y, 0), (0.55, 0.28, 2.74), tuple(v * 0.7 for v in MID))
for a in (-1, 1):
    eb.box((9.45, a * 1.5, 0), (0.8, 0.24, 1.5), tuple(v * 0.75 for v in MID))
bell = st.part("bell", "dark", texel=1.0)
prof = [(0.20, 0.0), (0.30, 0.22), (0.42, 0.55), (0.50, 0.85)]
N = 11
cut = [r_.uniform(0.30, 1.0) if 2 < i < 7 else r_.uniform(0.85, 1.0) for i in range(N)]
for (r0, z0), (r1, z1) in zip(prof, prof[1:]):
    last = z1 == 0.85
    for i in range(N):
        a, b = math.tau * i / N, math.tau * (i + 1) / N
        ka, kb = (cut[i], cut[(i + 1) % N]) if last else (1, 1)
        q = lambda r, z, t: (r * math.cos(t), r * math.sin(t), z)
        za, zb = z0 + (z1 - z0) * ka, z0 + (z1 - z0) * kb
        if last and i == 4:
            continue
        bell.face(
            [q(r0, z0, a), q(r0, z0, b), q(r1, zb, b), q(r1, za, a)],
            (hexc("#6f6a60"), hexc("#56514a"), hexc("#40382f"))[prof.index((r0, z0))],
        )
tear = st.part("tear", texel=0.8)
ragged(tear, Matrix(), 1.0, 0.5, MID, r_, teeth=6)
for b in range(2):
    m = RZ(180 * b)
    base = (GREEN, BROWN)[b]
    st.put("bow", m, W, to(base, k=0.95))
    st.put("engines", m, W, to(tuple(0.6 * u + 0.4 * v for u, v in zip(base, GRAY)), k=0.8))
    order = [6.0, 3.95, 2.3, 7.45]
    for k, x in enumerate(order):
        L = (1.5, 1.6, 1.6, 1.5)[k]
        fat = (1.0, 1.08, 1.0, 0.94)[k]
        st.put(
            "hull section",
            m @ T(x, 0, 0) @ RX(180 * ((k + b) % 2)) @ S(L, fat, fat),
            W,
            to(vary(base, 0.10, r_), k=(1.0, 0.88, 1.08, 0.95)[k]),
        )
        for s in (1, -1):
            if (k, s) in ((0, 1), (1, 1), (2, -1), (3, -1), (2, 1)):
                f = -1 if (k + b) % 2 else 1
                st.strip(
                    m
                    @ T(x + 0.36 * L, -0.2 * f * fat, s * (1.075 * fat + 0.025))
                    @ RY(-90 * s)
                    @ RX(90 - 90 * s),
                    1.28,
                    0.15,
                    W,
                )
    # Between the second and third sections the skin is gone, and the frames show
    for y in (-1.0, 1.0):
        for z in (-0.8, 0.8):
            rod(st, m @ Vector((5.4, y, z)), m @ Vector((6.1, y, z)), 0.09, STEEL, W)
    block(st, m @ T(5.75, 0.1, 0), (0.6, 0.9, 1.0), NEAR_BLACK, W)
    rod(st, m @ Vector((5.45, -1.0, -0.8)), m @ Vector((6.05, 1.0, -0.8)), 0.05, RUST, W)
    for q in range(7):
        a = r_.choice((0, 180))
        x, dx = r_.choice(((5.48, 1), (6.10, -1)))
        y = r_.uniform(-0.8, 0.8)
        st.put(
            "tear",
            m
            @ RX(a)
            @ T(x, y, 1.06)
            @ RZ(-90 * dx)
            @ RX(r_.uniform(-25, 25))
            @ S(r_.uniform(0.5, 0.9), 0.55, 1),
            W,
            to(base, k=0.8),
            small=q > 3,
        )
    for q in range(4):
        st.put(
            "tear",
            m @ RX(90 * q) @ T(10.0, 0, 1.05) @ RZ(-90) @ RX(-20) @ S(1.4, 0.7, 1),
            W,
            to(base, k=0.55),
            small=True,
        )
    st.put("bell", m @ T(10.0, 0, 0) @ RY(90) @ RZ(70 + 40 * b) @ S(1.5, 1.5, 1.45), W)
    for s in (-1, 1):
        st.put(
            "bell",
            m @ T(10.0, s * 0.92, s * 0.25) @ RY(90 + s * 5) @ RZ(200 * s) @ S(0.9),
            W,
            (0.9, 0.85, 0.8),
        )
    # Holes patched with cargo doors
    for q in range(15):
        x = r_.choice((2.75, 3.4, 4.35, 5.0, 6.45, 7.0, 7.85, 8.5))
        f = r_.randrange(4)
        off = (1.10, 1.30)[f % 2]
        at = (
            m @ T(x + r_.uniform(-0.1, 0.1), 0, 0) @ RX(90 * f) @ T(0, r_.uniform(-0.55, 0.55), off)
        )
        block(
            st,
            at,
            (r_.uniform(0.35, 0.65), r_.uniform(0.35, 0.8), 0.07),
            vary(r_.choice((GRAY, OCHRE, GREEN, BROWN, hexc("#5f6b66"))), 0.15, r_),
            W,
            q % 2 == 0,
        )
    # What is left of a mast, a pipe run, and a cargo boom
    rod(st, m @ Vector((3.0, 1.32, 0.2)), m @ Vector((8.8, 1.32, 0.2)), 0.07, (RUST, GRAY)[b], W)
    rod(st, m @ Vector((8.2, -0.5, 1.1)), m @ Vector((7.3 - b, -1.0, 2.0)), 0.06, STEEL, W, True)
    st.lamp(m @ T(9.5, 0, 1.42) @ S(0.16), W, (1.8, 0.75, 0.2))
    st.lamp(m @ T(9.5, 0, -1.42) @ S(0.16), W, (1.8, 0.75, 0.2))
# The scrap collar round the join
col = st.part("collar", texel=1.4)
col.lathe(
    [
        (0.75, 1.55, STEEL),
        (1.35, 1.55, GRAY),
        (1.72, 1.30, STEEL),
        (1.80, 0.9, hexc("#8a7a5c")),
        (1.80, 0.35, GRAY),
        (1.92, 0.30, STEEL),
        (1.92, -0.30, hexc("#7a6248")),
        (1.80, -0.35, STEEL),
        (1.80, -0.9, hexc("#77705c")),
        (1.72, -1.30, GRAY),
        (1.35, -1.55, STEEL),
        (0.75, -1.55, GRAY),
    ],
    3,
    0,
    60,
    down=True,
)
col.box((1.84, 0, 0.62), (0.14, 0.5, 0.4), OCHRE, RZ(20))
col.box((1.84, 0, -0.62), (0.12, 0.7, 0.36), OLIVE, RZ(38))
for i in range(6):
    st.put("collar", RZ(60 * i), W, r_.choice(((1, 1, 1), (0.85, 0.8, 0.72), (1.05, 0.98, 0.85))))
for i in range(5):
    st.strip(RZ(72 * i + 20) @ T(1.12, 0, 1.557) @ RY(-90), 0.6, 0.14, W)
# Still: the port, one tug, and a turret on the opposite side
d = st.part("dock", texel=1.1)
d.lathe(
    [
        (0.60, 1.4, STEEL),
        (0.60, 2.2, GRAY),
        (0.90, 2.35, STEEL),
        (0.90, 2.75, hexc("#8a7a5c")),
        (0.78, 2.88, STEEL),
        (0.46, 2.88, NEAR_BLACK),
        (0.42, 2.7, SOOT),
        (0, 2.7, SOOT),
    ],
    16,
)
st.put("dock")
b = st.part("turret base", texel=0.8)
b.lathe(
    [
        (0.60, 1.4, STEEL),
        (0.60, 1.95, GRAY),
        (0.85, 2.05, STEEL),
        (0.85, 2.25, NEAR_BLACK),
        (0, 2.25, STEEL),
    ],
    14,
)
st.put("turret base", RX(180))
turret(st.part("turret", texel=0.7))
st.put("turret", RX(180) @ T(0, 0, 2.25) @ RZ(60) @ S(1.3))
tug(st.part("tug", texel=0.8), GRAY)
shuttle(st, T(0, 0, 2.8), "tug", 1.7, small=True)
st.lamp(RZ(35) @ T(0.82, 0, 2.90) @ S(0.15), tint=BLUE_LAMP)
st.lamp(RZ(215) @ T(0.82, 0, 2.90) @ S(0.11), tint=(1.7, 0.8, 0.25))
st.bake(ao=0.5, wear=0.6, grime=0.6).save()
