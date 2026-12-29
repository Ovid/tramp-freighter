"""Station 57, Ross 780: a patched balloon with a hull slung beneath it, in a planet's sky. One unit is 20 m, and up is Z."""

import os, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *

r_ = random.Random(57)
st = Station(
    57,
    name="Ross 780",
    unit_m=20,
    **OUTER,
    pitch=[0.12, 0.17],
    bay=30,
    tile=5,
    glow=2.6,
    fillLight=3.0,
    air=dict(top="#0c1012", haze="#1d150e", deep="#0a0807", lit="#33291c", shade="#19130e"),
    nofit=["pipe", "pipe top", "broken end", "tug", "rod", "lamp"],
    nocast=["rod", "tape"],
    mats=dict(
        fabric=dict(relief=0.03, tileMix=0.45, double=True), hull=dict(relief=0.04, double=True)
    ),
    star=STARS["M"] | dict(size=1.25),
    sun=[52, 5],
    view=dict(
        desktop=dict(hang=0, lean=0, roll=18, el=-3, target=[0, -2.0, 0], fill=0.52, cy=0.50),
        phone=dict(hang=0, lean=0, roll=18, el=-2, target=[0, -1.0, 0], fill=0.37, cy=0.53),
    ),
)
B = "drift balloon"  # the whole station sways, by a degree or two
st.group(B, 0, drift=2)
CR, RU, OL = hexc("#b9a888"), hexc("#8f5538"), hexc("#74734f")
R = 10.0
# Twelve gores of patched fabric, drawn in between load tapes, and narrowing at the bottom
P = lambda t: (
    R * math.sin(t) * (1 - 0.30 * max(0, -math.cos(t)) ** 1.6),
    R * math.cos(t) if t < math.pi / 2 else R * 1.30 * math.cos(t),
)
TS = [math.radians(a) for a in (0.5, 14, 30, 46, 62, 78, 94, 110, 126, 140, 152, 162)]
for k in range(2):
    g = st.part(f"gore {k}", "fabric", texel=1.0)
    CH = 4

    def pt(i, j):
        rad, z = P(TS[j])
        a = math.radians(-15 + 30 * i / CH)
        bulge = 1 + 0.028 * math.sin(math.pi * i / CH) * math.sin(TS[j])
        return (rad * bulge * math.cos(a), rad * bulge * math.sin(a), z)

    for j in range(len(TS) - 1):
        for i in range(CH):
            c = (
                (CR, CR, CR, RU, OL)[(j * (3 + k) + (i // 2) * 2 + k) % 5]
                if (j + k) % 3 == 0
                else MID
            )
            c = MID if c is CR else tuple(v * 1.02 for v in c)
            g.face([pt(i, j), pt(i, j + 1), pt(i + 1, j + 1), pt(i + 1, j)], vary(c, 0.09, r_))
tp = st.part("tape", texel=0.5)
q = [Vector((P(t)[0] * 1.012 + 0.02, 0, P(t)[1] * 1.008)) for t in TS]
for a, b in zip(q, q[1:]):
    tp.face(
        [(a.x, -0.09, a.z), (b.x, -0.09, b.z), (b.x, 0.09, b.z), (a.x, 0.09, a.z)], hexc("#57503f")
    )
TINTS = [CR, CR, OL, CR, RU, CR, CR, OL, CR, CR, RU, CR]
for i in range(12):
    st.parts[
        f"gore {i % 2}"
    ].plain = True  # or the shadows of its first copy's patches would show on all six
    st.put(f"gore {i % 2}", RZ(30 * i), B, to(vary(TINTS[i], 0.10, r_), k=1.12))
    st.put("tape", RZ(30 * i + 15), B)
pa = st.part("patch", "fabric", texel=0.7)
pa.loft(
    [
        [
            (x, y, 0.10 * (1 - 4 * x * x - 4 * y * y)) for y in (-0.5, 0, 0.5)
        ]  # round both ways, like the skin
        for x in (-0.5, 0, 0.5)
    ],
    MID,
    closed=False,
    caps=(False, False),
)
for i in range(22):  # big patches, sewn on over the years
    t, a = math.radians(r_.uniform(40, 128)), r_.uniform(0, 360)
    rad, z = P(t)
    (r0, z0), (r1, z1) = P(t - 0.01), P(t + 0.01)
    d = Vector((z0 - z1, 0, r1 - r0)).normalized()  # straight out of the skin, which isn't a sphere
    puff = 1 + 0.028 * math.sin(math.pi * ((a + 15) % 30) / 30) * math.sin(t)  # as in pt()
    m = RZ(a) @ facing((rad * puff, 0, z), d, r_.uniform(-12, 12))
    st.put(
        "patch",
        m @ S(r_.uniform(1.4, 2.8), r_.uniform(1.2, 2.2), 1),
        B,
        to(vary(r_.choice((RU, OL, CR, hexc("#a08a66"))), 0.12, r_)),
        small=i % 3 == 0,
    )
ne = st.part("neck", texel=0.9)
r0, z0 = P(TS[-1])
ne.lathe(
    [
        (r0 + 0.15, z0 + 0.3, STEEL),
        (r0 + 0.2, z0 - 0.15, STEEL),
        (r0 * 0.86, z0 - 0.75, hexc("#5f594a")),
        (r0 * 0.62, z0 - 1.05, STEEL),
        (0, z0 - 1.05, SOOT),
    ],
    20,
)
st.put("neck", None, B)
# The hull: long, low, and level, built from whatever turned up
HZ = z0 - 3.3
cb = st.part("cabin", texel=1.5)
cb.plain = "scaled"  # or the first one's shadows would show on every copy
cabin(cb, 3.0, 1.9, 1.5, MID, r_)
long = [(-7.4, 0), (-4.4, 0), (-1.4, 0), (1.6, 0), (4.6, 0), (7.6, 0)]
for i, (x, y) in enumerate(long):
    m = T(x, y, HZ) @ S(1, 1.15, 1.0 if i % 2 else 1.12)
    st.put("cabin", m, B, to(vary((RU, CR, OL, CR, RU, GRAY)[i], 0.1, r_), k=1.05))
    for s in (-1, 1):
        if (i, s) != (3, 1) and i != 4:
            for d in (-0.7, 0.7) if i % 2 else (0.3,):
                st.strip(T(x + d, s * 1.105, HZ + 0.88) @ RZ(90 * s), 1.05, 0.24, B)
for x, y, a, k in ((-3.0, -0.2, 0, 0.86), (3.4, 0.2, 0, 0.8), (0.3, 0, 90, 0.62)):
    st.put(
        "cabin", T(x, y, HZ + 1.55) @ RZ(a) @ S(k), B, to(vary(r_.choice((OL, GRAY, CR)), 0.1, r_))
    )
ta = st.part("tank", texel=0.9)
ta.plain = "scaled"  # or the first one's shadows would show on every copy
capsule(ta, 0.55, 2.8, 9, STONE)
for x, y, z in (
    (-5.2, -1.45, 0.35),
    (-5.2, 1.45, 0.35),
    (5.4, -1.45, 0.35),
    (5.4, 1.45, 0.35),
    (1.0, 1.5, 0.35),
):
    st.put("tank", T(x, y, HZ + z), B, to(vary(r_.choice((CR, RU, OL)), 0.1, r_), STONE, 1.1))
block(st, T(0, 0, HZ - 0.10), (18.2, 1.0, 0.22), STEEL, B)
for s in (-1, 1):
    truss(
        st, (-9.0, s * 1.25, HZ - 0.15), (9.0, s * 1.25, HZ - 0.15), 0.42, 14, (1.0, 0.85, 0.7), B
    )
for i in range(12):  # cables, from the load tapes down to the hull
    a = math.radians(30 * i + 15)
    rt, zt = P(TS[-3])
    x = 8.6 * math.cos(a)
    rod(
        st,
        (rt * math.cos(a), rt * math.sin(a), zt),
        (x, 1.1 * (1 if math.sin(a) > 0 else -1), HZ + 1.3),
        0.055,
        STEEL,
        B,
    )
    if i % 2:
        rod(
            st,
            (r0 * 0.9 * math.cos(a), r0 * 0.9 * math.sin(a), z0 - 0.4),
            (0.55 * x, 0.6 * (1 if math.sin(a) > 0 else -1), HZ + 1.5),
            0.04,
            STEEL,
            B,
            True,
        )
# Six long pipes, frosted near their tops. One is snapped off short
pp = st.part("pipe", texel=0.8)
pp.plain = "scaled"  # or the first one's shadows would show on every copy
pp.cyl(0.24, 0.24, -1, 0, 9, MID, caps=(True, False))
for z in (-0.25, -0.5, -0.75):
    pp.lathe(
        [
            (0.24, z - 0.004, STEEL),
            (0.31, z - 0.003, STEEL),
            (0.31, z + 0.003, STEEL),
            (0.24, z + 0.004, STEEL),
        ],
        9,
    )
pt_ = st.part("pipe top", "tank", texel=0.8)
pt_.lathe(
    [(0.26, -2.6, hexc("#a9a89c")), (0.33, -1.9, PALE), (0.36, -0.9, PALE), (0.33, 0, PALE)], 9
)
be = st.part("broken end", texel=0.7)
for i in range(6):
    a = 60 * i
    be.face(
        [(0.24, -0.13, 0), (0.24, 0.13, 0), (0.42 + 0.1 * (i % 2), 0.03, -0.5 - 0.25 * (i % 3))][
            ::-1
        ],
        (RUST, SOOT)[i % 2],
        RZ(a),
    )
for i, (x, y, L) in enumerate(
    (
        (-8.2, 0.5, 17),
        (-6.4, -0.6, 19.5),
        (-4.6, 0.6, 18),
        (-2.8, -0.5, 3.6),
        (-1.0, 0.6, 20),
        (0.8, -0.5, 16.5),
    )
):
    m = T(x, y, HZ - 0.2)
    st.put("pipe", m @ S(1, 1, L), B, to(vary((GRAY, RU, STONE)[i % 3], 0.1, r_)))
    st.put("pipe top", m, B)
    if i == 3:
        st.put("broken end", m @ T(0, 0, -L), B)
# On the underside, away from the pipes: two cradles. A tug hangs from the one that works
crd = st.part("cradle", texel=0.9)
crd.box((0, 0, -0.5), (0.35, 0.35, 1.0), STEEL)
crd.box((0, 0, -1.0), (2.4, 0.3, 0.25), HAZARD)
for s in (-1, 1):
    crd.box((s * 1.1, 0, -1.55), (0.22, 0.34, 1.1), STEEL)
    crd.box((s * 0.92, 0, -2.02), (0.5, 0.34, 0.16), STEEL)
st.put("cradle", T(6.4, 0, HZ - 0.2) @ RZ(90), B)
st.put("cradle", T(3.4, 0, HZ - 0.2) @ RZ(90) @ S(0.8, 0.8, 0.7), B, (0.7, 0.55, 0.45))
tug(st.part("tug", texel=0.9), OLIVE)
st.put("tug", T(6.4, 0, HZ - 1.85) @ RY(-90) @ S(3.0), B, small=True)
turret(st.part("turret", texel=0.8))
st.put("turret", T(8.4, 0, HZ + 1.55) @ S(1.1), B)
st.lamp(T(-9.05, 0, HZ + 1.0) @ S(0.34), B, BLUE_LAMP)
st.lamp(T(6.4, -0.75, HZ - 1.25) @ S(0.22), B, (1.95, 0.95, 0.25))
st.lamp(T(9.1, -0.6, HZ + 1.2) @ S(0.22), B, RED_LAMP)
st.bake(ao=1.0, wear=0.45, grime=0.5).save()
